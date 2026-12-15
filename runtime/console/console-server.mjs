// The local settings console: a 127.0.0.1 page to sign in, sign out and see
// the session status. Every path sits under /console/<console key>/, the
// Host header must be 127.0.0.1:<port> (against DNS rebinding), and every
// POST needs the X-Hireko-Console header plus no Origin or the same origin.
// No response ever carries a credential.

import { createServer } from 'node:http';

import { LOOPBACK_ADDRESS, listenOnFirstFreePort, readRequestBody, setResponseHeaders } from '../auth/loopback/loopback-listener.mjs';
import { renderConsolePage } from './console-page.mjs';

const CONSOLE_KEY_BYTES = 16;
const MAXIMUM_CONSOLE_BODY_BYTES = 16384;

const CONSOLE_RESPONSE_HEADERS = [
  ['Cache-Control', 'no-store'],
  ['Referrer-Policy', 'no-referrer'],
  ['X-Content-Type-Options', 'nosniff'],
  ['X-Frame-Options', 'DENY'],
  [
    'Content-Security-Policy',
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'",
  ],
];

const CONSOLE_ROUTES = {
  'GET ': (consoleState, request, response) => sendHtml(response, renderConsolePage(consoleState.pageFields)),
  'GET api/status': async (consoleState, request, response) => sendJson(response, 200, await consoleStatus(consoleState)),
  'POST api/login': (consoleState, request, response) => guardedPost(consoleState, request, response, consoleSignIn),
  'POST api/logout': (consoleState, request, response) => guardedPost(consoleState, request, response, consoleSignOut),
};

export function createConsoleServer({ sessionManager, packageConfig, randomBytes, openBrowser, firstPort = 8800, lastPort = 8809, logger }) {
  const consoleToken = randomBytes(CONSOLE_KEY_BYTES).toString('hex');
  const consoleState = {
    sessionManager, packageConfig, openBrowser, logger, portRange: { firstPort, lastPort },
    pageFields: { consoleToken, stage: packageConfig.stage }, pathPrefix: `/console/${consoleToken}/`, url: null,
  };
  return {
    open: () => openConsole(consoleState),
    currentUrl: () => consoleState.url,
    close: () => closeConsole(consoleState),
  };
}

async function openConsole(consoleState) {
  consoleState.starting ??= startConsole(consoleState);
  const url = await consoleState.starting;
  consoleState.openBrowser(url);
  return url;
}

async function startConsole(consoleState) {
  consoleState.server = createServer((request, response) => routeConsoleRequest(consoleState, request, response));
  consoleState.port = await listenOnFirstFreePort(consoleState.server, consoleState.portRange, consoleState.logger);
  consoleState.expectedHost = `${LOOPBACK_ADDRESS}:${consoleState.port}`;
  consoleState.url = `http://${consoleState.expectedHost}${consoleState.pathPrefix}`;
  consoleState.logger.info('console_started', { port: consoleState.port });
  return consoleState.url;
}

function closeConsole(consoleState) {
  const server = consoleState.server;
  return server === undefined ? Promise.resolve() : stopServer(consoleState, server);
}

function stopServer(consoleState, server) {
  Object.assign(consoleState, { server: undefined, starting: undefined, url: null });
  server.closeAllConnections();
  return new Promise((resolve) => server.close(() => resolve()));
}

function routeConsoleRequest(consoleState, request, response) {
  setResponseHeaders(response, CONSOLE_RESPONSE_HEADERS);
  const responder = request.headers.host === consoleState.expectedHost ? routeFor(consoleState, request) : refuseHost;
  Promise.resolve()
    .then(() => responder(consoleState, request, response))
    .catch((error) => sendJson(response, 400, { message: error.message }));
}

function routeFor(consoleState, request) {
  const pathname = new URL(request.url, `http://${consoleState.expectedHost}`).pathname;
  return pathname.startsWith(consoleState.pathPrefix) ? routeWithinPrefix(consoleState, request, pathname) : respondNotFound;
}

function routeWithinPrefix(consoleState, request, pathname) {
  const routeKey = `${request.method} ${pathname.slice(consoleState.pathPrefix.length)}`;
  return CONSOLE_ROUTES[routeKey] ?? respondNotFound;
}

function refuseHost(consoleState, request, response) {
  sendJson(response, 403, { message: 'This console only answers on its own 127.0.0.1 address.' });
}

function respondNotFound(consoleState, request, response) {
  sendJson(response, 404, { message: 'Not Found' });
}

async function guardedPost(consoleState, request, response, action) {
  const allowed = isTrustedPost(consoleState, request);
  return allowed ? runAction(consoleState, request, response, action) : refuseOrigin(response);
}

function isTrustedPost(consoleState, request) {
  const origin = request.headers.origin;
  return request.headers['x-hireko-console'] === consoleState.pageFields.consoleToken && [undefined, `http://${consoleState.expectedHost}`].includes(origin);
}

function refuseOrigin(response) {
  sendJson(response, 403, { message: 'Requests must come from the console page itself.' });
}

async function runAction(consoleState, request, response, action) {
  const payload = Object(JSON.parse((await readRequestBody(request, MAXIMUM_CONSOLE_BODY_BYTES)) || '{}'));
  const outcome = await action(consoleState, payload).catch((error) => ({ ok: false, message: error.message }));
  sendJson(response, 200, outcome);
}

async function consoleSignIn(consoleState, payload) {
  const session = await consoleState.sessionManager.signIn(String(payload.tenant ?? ''));
  return { ok: true, message: `Signed in to Hireko for ${session.tenant}.` };
}

async function consoleSignOut(consoleState) {
  await consoleState.sessionManager.signOut();
  return { ok: true, message: 'Signed out of Hireko.' };
}

async function consoleStatus(consoleState) {
  const status = await consoleState.sessionManager.status();
  return { ...status, stage: consoleState.packageConfig.stage, packageVersion: consoleState.packageConfig.packageVersion };
}

function sendHtml(response, html) {
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
}

function sendJson(response, httpStatus, body) {
  response.writeHead(httpStatus, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
}
