// The one-shot 127.0.0.1 listener that receives the recruiter dashboard's
// sign-in hand-off. It binds the first free port in its range, checks the
// state value in constant time, and answers CORS only for the exact
// dashboard origin. It closes itself after a hand-off or after its lifetime.

import { createServer } from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';

import { HirekoUserError } from '../../errors/hireko-errors.mjs';
import { failurePage, readCallbackFields, successPage } from './callback-request.mjs';

export const LOOPBACK_ADDRESS = '127.0.0.1';
const MAXIMUM_REQUEST_BODY_BYTES = 65536;
const STATE_NONCE_BYTES = 16;

const COMMON_RESPONSE_HEADERS = [
  ['Cache-Control', 'no-store'],
  ['Referrer-Policy', 'no-referrer'],
  ['X-Content-Type-Options', 'nosniff'],
  ['Vary', 'Origin'],
  // One-shot listener: never keep a connection alive. A pooled socket would outlive close() and be
  // reused against the next listener bound to the same port, failing with "other side closed".
  ['Connection', 'close'],
];

const CORS_RESPONSE_HEADERS = [
  ['Access-Control-Allow-Methods', 'GET, POST, OPTIONS'],
  ['Access-Control-Allow-Headers', 'Content-Type'],
  ['Access-Control-Allow-Private-Network', 'true'],
];

const ROUTES = {
  'OPTIONS /oauth/callback': respondToPreflight,
  'OPTIONS /oauth/ping': respondToPreflight,
  'GET /oauth/ping': respondToPing,
  // POST only: the dashboard posts by fetch, or by a top-level form POST when the fetch is blocked.
  // There is no GET route, so a session never travels in a URL or the browser history.
  'POST /oauth/callback': respondToCallback,
};

const CALLBACK_VERDICT_RESPONDERS = {
  accepted: acceptCallback,
  'state-mismatch': (listener, response) =>
    rejectCallback(listener, response, 'state-mismatch', 'This sign-in link is not the one your assistant is waiting for.'),
  'missing-access-credential': (listener, response) =>
    rejectCallback(listener, response, 'missing-access-credential', 'The sign-in finished without a usable session.'),
};

export async function startLoopbackListener({
  dashboardOrigin,
  tenant,
  firstPort = 8700,
  lastPort = 8799,
  randomBytes,
  lifetimeMilliseconds = 300000,
  logger,
}) {
  const listener = createListenerRecord({ dashboardOrigin, tenant, logger });
  const server = createServer((request, response) => routeRequest(listener, request, response));
  listener.server = server;
  listener.port = await listenOnFirstFreePort(server, { firstPort, lastPort }, logger);
  listener.state = `hkdev.${listener.port}.${randomBytes(STATE_NONCE_BYTES).toString('hex')}`;
  scheduleLifetimeEnd(listener, lifetimeMilliseconds);
  logger.info('loopback_listener_started', { port: listener.port });
  return { port: listener.port, state: listener.state, completion: listener.completion, close: () => closeListener(listener) };
}

export async function listenOnFirstFreePort(server, portRange, logger) {
  const boundPort = await listenFromPort(server, portRange, portRange.firstPort);
  server.on('error', (error) => logger.warn('local_server_error', { port: boundPort, message: error.message }));
  return boundPort;
}

export async function readRequestBody(request, maximumBytes) {
  const received = { chunks: [], byteCount: 0, maximumBytes };
  for await (const chunk of request) appendWithinLimit(received, chunk);
  return Buffer.concat(received.chunks).toString('utf8');
}

export function setResponseHeaders(response, headerEntries) {
  response.setHeaders(new Map(headerEntries));
}

function createListenerRecord({ dashboardOrigin, tenant, logger }) {
  const listener = { dashboardOrigin, tenant: tenant ?? new URL(dashboardOrigin).hostname, logger };
  listener.completion = new Promise((resolve, reject) => Object.assign(listener, { resolve, reject }));
  listener.completion.catch(() => undefined);
  return listener;
}

async function listenFromPort(server, portRange, candidatePort) {
  rejectExhaustedPortRange(portRange, candidatePort);
  const boundPort = await listenOnPort(server, candidatePort).catch(skipPortInUse);
  return boundPort ?? listenFromPort(server, portRange, candidatePort + 1);
}

function rejectExhaustedPortRange({ firstPort, lastPort }, candidatePort) {
  if (candidatePort <= lastPort) return;
  throw new HirekoUserError(`No free local port between ${firstPort} and ${lastPort}; close other sign-in windows and try again.`);
}

function listenOnPort(server, port) {
  return new Promise((resolve, reject) => {
    const onError = (error) => settleListen(server, onListening, () => reject(error));
    const onListening = () => settleListen(server, onError, () => resolve(port));
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, LOOPBACK_ADDRESS);
  });
}

function settleListen(server, otherHandler, settle) {
  server.off('error', otherHandler);
  server.off('listening', otherHandler);
  settle();
}

function skipPortInUse(error) {
  if (error.code === 'EADDRINUSE') return undefined;
  throw error;
}

function appendWithinLimit(received, chunk) {
  received.byteCount += chunk.length;
  if (received.byteCount > received.maximumBytes) throw new HirekoUserError('Request body is too large.');
  received.chunks.push(chunk);
}

function scheduleLifetimeEnd(listener, lifetimeMilliseconds) {
  listener.lifetimeTimer = setTimeout(() => expireListener(listener, lifetimeMilliseconds), lifetimeMilliseconds);
  listener.lifetimeTimer.unref();
}

function expireListener(listener, lifetimeMilliseconds) {
  const seconds = Math.round(lifetimeMilliseconds / 1000);
  listener.reject(new HirekoUserError(`The sign-in window closed after ${seconds} s without a hand-off. Run login again.`));
  closeListener(listener);
}

function closeListener(listener) {
  clearTimeout(listener.lifetimeTimer);
  listener.reject(new HirekoUserError('The sign-in listener was closed before the sign-in finished.'));
  listener.server.closeAllConnections();
  return new Promise((resolve) => listener.server.close(() => resolve()));
}

function routeRequest(listener, request, response) {
  setResponseHeaders(response, COMMON_RESPONSE_HEADERS);
  applyCorsHeaders(listener, request, response);
  const requestUrl = new URL(request.url, `http://${LOOPBACK_ADDRESS}:${listener.port}`);
  const responder = ROUTES[`${request.method} ${requestUrl.pathname}`] ?? respondNotFound;
  Promise.resolve()
    .then(() => responder(listener, request, response))
    .catch(() => rejectCallback(listener, response, 'unreadable-request', 'Could not read the sign-in response. Please retry.'));
}

function applyCorsHeaders(listener, request, response) {
  if (request.headers.origin !== listener.dashboardOrigin) return;
  setResponseHeaders(response, [['Access-Control-Allow-Origin', listener.dashboardOrigin], ...CORS_RESPONSE_HEADERS]);
}

function respondToPreflight(listener, request, response) {
  response.writeHead(204).end();
}

function respondToPing(listener, request, response) {
  response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ status: 'ok' }));
}

function respondNotFound(listener, request, response) {
  response.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not Found');
}

async function respondToCallback(listener, request, response) {
  const bodyText = await readRequestBody(request, MAXIMUM_REQUEST_BODY_BYTES);
  const callbackFields = readCallbackFields({
    method: request.method,
    contentType: request.headers['content-type'],
    bodyText,
  });
  CALLBACK_VERDICT_RESPONDERS[judgeCallback(listener, callbackFields)](listener, response, callbackFields);
}

function judgeCallback(listener, callbackFields) {
  return stateMatches(listener.state, callbackFields.state) ? tokenVerdict(callbackFields) : 'state-mismatch';
}

function tokenVerdict(callbackFields) {
  return callbackFields.tokens === undefined ? 'missing-access-credential' : 'accepted';
}

function stateMatches(expectedState, receivedState) {
  return timingSafeEqual(sha256Digest(expectedState), sha256Digest(String(receivedState)));
}

function sha256Digest(text) {
  return createHash('sha256').update(text).digest();
}

function acceptCallback(listener, response, callbackFields) {
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(successPage(listener.tenant));
  listener.logger.info('loopback_sign_in_received', { port: listener.port });
  listener.resolve(callbackFields.tokens);
  response.once('finish', () => closeListener(listener));
}

function rejectCallback(listener, response, reason, message) {
  listener.logger.warn('loopback_callback_rejected', { port: listener.port, reason });
  response.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' }).end(failurePage(message));
}
