// Merges the local tools with the facade tools and routes each call. Local names win on a collision.
// Discovery runs in the background and never opens a browser.
import { setTimeout as waitMilliseconds } from 'node:timers/promises';
import { schemaWithoutTenantAndStage } from '../facade/argument-sanitizer.mjs';
import { errorResult, userFacingMessageFor } from './tool-results.mjs';

function sanitizedFacadeTool(facadeTool) {
  return { ...facadeTool, inputSchema: schemaWithoutTenantAndStage(facadeTool.inputSchema) };
}

function mergedTools(routerContext) {
  const localDefinitions = routerContext.localTools.definitions();
  const localNames = new Set(localDefinitions.map((localTool) => localTool.name));
  const facadeTools = routerContext.toolCatalog.current().filter((facadeTool) => !localNames.has(facadeTool.name));
  return [...localDefinitions, ...facadeTools.map(sanitizedFacadeTool)];
}

async function waitForFirstDiscovery(routerContext) {
  routerContext.firstListPending = false;
  const stopWaiting = new AbortController();
  const giveUp = waitMilliseconds(routerContext.discoveryWaitMilliseconds, undefined, { signal: stopWaiting.signal }).catch(() => undefined);
  await Promise.race([routerContext.discoveryInFlight, giveUp]);
  stopWaiting.abort();
}

async function listTools(routerContext) {
  await (routerContext.firstListPending ? waitForFirstDiscovery(routerContext) : undefined);
  return mergedTools(routerContext);
}

function isLocalTool(routerContext, toolName) {
  return routerContext.localTools.definitions().some((localTool) => localTool.name === toolName);
}

function toolHandlerFor(routerContext, toolName) {
  return isLocalTool(routerContext, toolName) ? routerContext.localTools.call : routerContext.facadeSession.callTool;
}

async function callTool(routerContext, toolName, toolArguments) {
  try {
    return await toolHandlerFor(routerContext, toolName)(toolName, toolArguments);
  } catch (error) {
    routerContext.logger.warn('tool-call-failed', { tool: toolName, errorName: error.name });
    return errorResult(userFacingMessageFor(error));
  }
}

async function discoverTools(routerContext) {
  try {
    await routerContext.toolCatalog.replace(await routerContext.facadeSession.listTools({ userInitiated: false }));
    routerContext.toolsChangedListeners.forEach((listener) => listener());
  } catch (error) {
    routerContext.logger.warn('tool-discovery-skipped', { errorName: error.name, errorMessage: error.message });
  }
}

function discoverInBackground(routerContext) {
  routerContext.discoveryInFlight = discoverTools(routerContext);
  return routerContext.discoveryInFlight;
}

export function createToolRouter({ localTools, facadeSession, toolCatalog, logger, discoveryWaitMilliseconds = 5000 }) {
  const routerContext = {
    localTools, facadeSession, toolCatalog, logger, discoveryWaitMilliseconds,
    discoveryInFlight: Promise.resolve(), firstListPending: true, toolsChangedListeners: [],
  };
  return {
    listTools: () => listTools(routerContext),
    callTool: (toolName, toolArguments) => callTool(routerContext, toolName, toolArguments),
    discoverInBackground: () => discoverInBackground(routerContext),
    onToolsChanged: (listener) => routerContext.toolsChangedListeners.push(listener),
  };
}
