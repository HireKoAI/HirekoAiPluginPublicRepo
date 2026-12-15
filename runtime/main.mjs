#!/usr/bin/env node
// Composition root of the Hireko local proxy. Every marketplace package launches this file over stdio.
// Node built-ins only; every side effect is passed in through the dependency bag.
import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { realpathSync } from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { createBrowserOpener } from './auth/loopback/browser-opener.mjs';
import { createInteractiveLogin } from './auth/session/interactive-login.mjs';
import { createSessionManager } from './auth/session/session-manager.mjs';
import { loadPackageConfig } from './config/package-config.mjs';
import { resolveProductHome, toolCatalogCachePath } from './config/product-paths.mjs';
import { createConsoleServer } from './console/console-server.mjs';
import { PackageConfigError } from './errors/hireko-errors.mjs';
import { createFacadeSession } from './facade/facade-session.mjs';
import { createFacadeTransport } from './facade/facade-transport.mjs';
import { createLogger } from './logging/logger.mjs';
import { createLineTransport } from './mcp-stdio/line-transport.mjs';
import { createProtocolServer } from './mcp-stdio/protocol-server.mjs';
import { createNodeFileSystem } from './platform/node-file-system.mjs';
import { createTokenStore } from './token-store/token-store.mjs';
import { createLocalTools } from './tools/local-tools.mjs';
import { installTenantFrom } from './config/install-tenant.mjs';
import { createToolCatalog } from './tools/tool-catalog.mjs';
import { createToolRouter } from './tools/tool-router.mjs';

const MINIMUM_NODE_MAJOR_VERSION = 20;
const CONFIGURATION_ERROR_EXIT_CODE = 78;
const STARTUP_FAILURE_EXIT_CODE = 1;

function buildAuthServices(dependencies, packageConfig, logger) {
  const { fetchFunction, clock, fileSystem, execFileFunction, openBrowser, platform } = dependencies;
  const productHome = resolveProductHome({ ...dependencies, productName: packageConfig.productName });
  const tokenStore = createTokenStore({ platform, execFileFunction, fileSystem, productHome, productName: packageConfig.productName, logger });
  const interactiveLogin = createInteractiveLogin({ packageConfig, fetchFunction, clock, openBrowser, randomBytes: dependencies.randomBytes, logger });
  const sessionManager = createSessionManager({ packageConfig, tokenStore, interactiveLogin, fetchFunction, clock, logger });
  const consoleServer = createConsoleServer({ sessionManager, packageConfig, randomBytes: dependencies.randomBytes, openBrowser, logger });
  return { productHome, sessionManager, consoleServer };
}

async function buildToolServices(dependencies, packageConfig, logger, authServices) {
  const { sessionManager, consoleServer, productHome } = authServices;
  const transport = createFacadeTransport({ fetchFunction: dependencies.fetchFunction, timeoutMilliseconds: packageConfig.facadeRequestTimeoutMilliseconds, logger });
  const facadeSession = createFacadeSession({ packageConfig, transport, sessionManager, logger });
  const toolCatalog = createToolCatalog({ fileSystem: dependencies.fileSystem, cacheFilePath: toolCatalogCachePath(productHome, packageConfig.stage), logger });
  await toolCatalog.load();
  const installTenant = installTenantFrom(dependencies.environment, logger);
  const localTools = createLocalTools({ sessionManager, consoleServer, packageConfig, toolCatalog, installTenant });
  return createToolRouter({ localTools, facadeSession, toolCatalog, logger });
}

function startStdioServer({ standardInput, standardOutput }, packageConfig, logger, toolRouter) {
  const stdio = {};
  stdio.inputEnded = new Promise((resolve) => { stdio.signalInputEnded = resolve; });
  const onMessage = (message) => stdio.protocolServer.handleMessage(message);
  const onEnd = () => {
    stdio.protocolServer?.close();
    stdio.signalInputEnded();
  };
  stdio.lineTransport = createLineTransport({ standardInput, standardOutput, logger, onMessage, onEnd });
  const serverInfo = { name: packageConfig.serverName, version: packageConfig.packageVersion };
  stdio.protocolServer = createProtocolServer({ transport: stdio.lineTransport, toolRouter, serverInfo, logger });
  return stdio;
}

async function closeLocalProxy(stdio, authServices) {
  stdio.lineTransport.close();
  await authServices.consoleServer.close();
}

export async function startLocalProxy(dependencies) {
  const logger = createLogger(dependencies);
  const packageConfig = await loadPackageConfig(dependencies);
  const authServices = buildAuthServices(dependencies, packageConfig, logger);
  const toolRouter = await buildToolServices(dependencies, packageConfig, logger, authServices);
  const stdio = startStdioServer(dependencies, packageConfig, logger, toolRouter);
  toolRouter.onToolsChanged(() => stdio.protocolServer.notifyToolsChanged());
  authServices.sessionManager.onSignedIn(() => toolRouter.discoverInBackground());
  logger.info('local-proxy-started', { host: packageConfig.host, stage: packageConfig.stage, packageVersion: packageConfig.packageVersion });
  const backgroundDiscovery = toolRouter.discoverInBackground();
  return { inputEnded: stdio.inputEnded, backgroundDiscovery, close: () => closeLocalProxy(stdio, authServices) };
}

function createRealDependencies() {
  const clock = { nowEpochMilliseconds: () => Date.now() };
  const browserLogger = createLogger({ standardError: process.stderr, clock });
  return {
    fetchFunction: (input, init) => globalThis.fetch(input, init),
    clock,
    fileSystem: createNodeFileSystem(),
    execFileFunction: execFile,
    randomBytes,
    openBrowser: createBrowserOpener({ platform: process.platform, execFileFunction: execFile, logger: browserLogger }),
    environment: process.env,
    homeDirectory: os.homedir(),
    platform: process.platform,
    standardInput: process.stdin,
    standardOutput: process.stdout,
    standardError: process.stderr,
    packageConfigUrl: new URL('./package-config.json', import.meta.url),
  };
}

function exitCodeFor(error) {
  return error instanceof PackageConfigError ? CONFIGURATION_ERROR_EXIT_CODE : STARTUP_FAILURE_EXIT_CODE;
}

function reportStartupFailure(error) {
  process.stderr.write(`Hireko local proxy could not start: ${error.message}\n`);
  process.exitCode = exitCodeFor(error);
}

async function runUntilInputEnds() {
  const localProxy = await startLocalProxy(createRealDependencies());
  await localProxy.inputEnded;
  await localProxy.close();
  process.exit(0);
}

function requireSupportedNode() {
  if (Number.parseInt(process.versions.node, 10) < MINIMUM_NODE_MAJOR_VERSION) {
    throw new Error(`Node ${MINIMUM_NODE_MAJOR_VERSION} or newer is required; this is Node ${process.versions.node}. Install a current Node from nodejs.org.`);
  }
}

async function runFromCommandLine() {
  try {
    requireSupportedNode();
    await runUntilInputEnds();
  } catch (error) {
    reportStartupFailure(error);
  }
}

function launchedDirectly() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (launchedDirectly()) {
  runFromCommandLine();
}
