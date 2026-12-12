// MCP client session with the Hireko facade. Runs initialize once per (tenant, credential epoch),
// recovers from one 401 or one missing-tenant 400 per call, and maps every other outcome to a clear error.
import {
  FacadeInvalidArgumentsError, FacadeProtocolError, FacadeStageMismatchError, SignInRequiredError,
} from '../errors/hireko-errors.mjs';
import { fillFacadeMcpUrl } from '../config/url-templates.mjs';
import { fingerprintSecret } from '../logging/logger.mjs';
import {
  asPlainObject, notificationMessage, optionalField, requestMessage,
} from '../mcp-stdio/json-rpc.mjs';
import { buildFacadeHeaders } from './facade-headers.mjs';
import { droppedArgumentNames, withoutTenantAndStage } from './argument-sanitizer.mjs';

const CLIENT_PROTOCOL_VERSION = '2025-06-18';
const MAXIMUM_TOOL_LIST_PAGES = 20;
const MISSING_CREDENTIALS_OUTCOME = Object.freeze({ kind: 'missing-credentials', httpStatus: 0 });
const CONNECTED_OUTCOME = Object.freeze({ kind: 'result', httpStatus: 200 });
const STORED_SIGN_IN_REFUSED = 'Hireko did not accept the stored sign-in. Call the login tool with your company name to sign in again.';

const MESSAGE_BUILDERS = {
  request: (sessionContext, request) => requestMessage(sessionContext.nextRequestId++, request.method, request.params),
  notification: (sessionContext, request) => notificationMessage(request.method, request.params),
};

function protocolVersionOf(connection) {
  return asPlainObject(connection).protocolVersion ?? CLIENT_PROTOCOL_VERSION;
}

function postToFacade(sessionContext, credentials, request) {
  const { packageConfig, transport, logger, connection } = sessionContext;
  const headers = buildFacadeHeaders({ credentials, mcpSessionId: asPlainObject(connection).mcpSessionId, protocolVersion: protocolVersionOf(connection) });
  const message = MESSAGE_BUILDERS[request.kind](sessionContext, request);
  logger.info('facade-request', { method: request.method, tenant: credentials.tenant, stage: packageConfig.stage, credentialFingerprint: fingerprintSecret(credentials.accessToken) });
  return transport.postJsonRpc({ url: fillFacadeMcpUrl(packageConfig, credentials.tenant), headers, message });
}

function isCurrentConnection(connection, credentials) {
  const currentConnection = asPlainObject(connection);
  return currentConnection.tenant === credentials.tenant && currentConnection.credentialEpoch === credentials.credentialEpoch;
}

function initializeRequest(packageConfig) {
  const clientInfo = { name: `${packageConfig.serverName}-local-proxy`, version: packageConfig.packageVersion };
  return { kind: 'request', method: 'initialize', params: { protocolVersion: CLIENT_PROTOCOL_VERSION, capabilities: {}, clientInfo } };
}

async function recordConnection(sessionContext, credentials, initializeOutcome) {
  const negotiatedVersion = asPlainObject(initializeOutcome.result).protocolVersion;
  sessionContext.connection = { tenant: credentials.tenant, credentialEpoch: credentials.credentialEpoch, mcpSessionId: initializeOutcome.mcpSessionId, protocolVersion: negotiatedVersion };
  const initializedOutcome = await postToFacade(sessionContext, credentials, { kind: 'notification', method: 'notifications/initialized' });
  sessionContext.logger.info('facade-initialized', { tenant: credentials.tenant, protocolVersion: negotiatedVersion, notificationKind: initializedOutcome.kind });
  return initializeOutcome;
}

async function openConnection(sessionContext, credentials) {
  sessionContext.connection = undefined;
  const initializeOutcome = await postToFacade(sessionContext, credentials, initializeRequest(sessionContext.packageConfig));
  return initializeOutcome.kind === 'result' ? recordConnection(sessionContext, credentials, initializeOutcome) : initializeOutcome;
}

function ensureConnection(sessionContext, credentials) {
  return isCurrentConnection(sessionContext.connection, credentials) ? CONNECTED_OUTCOME : openConnection(sessionContext, credentials);
}

async function attemptWithCredentials(sessionContext, credentials, request) {
  const connectionOutcome = await ensureConnection(sessionContext, credentials);
  return connectionOutcome.kind === 'result' ? postToFacade(sessionContext, credentials, request) : connectionOutcome;
}

async function attemptRequest(sessionContext, request) {
  const credentials = await sessionContext.sessionManager.currentCredentials();
  return credentials ? attemptWithCredentials(sessionContext, credentials, request) : MISSING_CREDENTIALS_OUTCOME;
}

function recoverCredentials(sessionContext, outcome, userInitiated) {
  return sessionContext.sessionManager.recoverFromUnauthorized({ reason: outcome.kind, userInitiated });
}

async function resendWithRebuiltHeaders(sessionContext) {
  sessionContext.connection = undefined;
  sessionContext.logger.warn('facade-missing-tenant-retry', { stage: sessionContext.packageConfig.stage });
  return true;
}

const RECOVERY_BY_KIND = new Map([
  ['expired-token', recoverCredentials],
  ['refused-credential', recoverCredentials],
  ['missing-credentials', recoverCredentials],
  ['missing-tenant', resendWithRebuiltHeaders],
]);

function recoveryFor(outcomeKind) {
  return RECOVERY_BY_KIND.get(outcomeKind) ?? (async () => false);
}

async function sendWithOneRetry(sessionContext, request, userInitiated) {
  const firstOutcome = await attemptRequest(sessionContext, request);
  const retryAllowed = await recoveryFor(firstOutcome.kind)(sessionContext, firstOutcome, userInitiated);
  return retryAllowed ? attemptRequest(sessionContext, request) : firstOutcome;
}

function rpcErrorField(outcome, fieldName) {
  return asPlainObject(outcome.rpcError)[fieldName];
}

function throwError(error) {
  throw error;
}

const RESULT_OR_ERROR_BY_KIND = new Map([
  ['result', (sessionContext, outcome) => outcome.result],
  ['stage-mismatch', (sessionContext) => throwError(new FacadeStageMismatchError(sessionContext.packageConfig.stage))],
  ['invalid-arguments', (sessionContext, outcome) => throwError(new FacadeInvalidArgumentsError(rpcErrorField(outcome, 'message')))],
  ['expired-token', () => throwError(new SignInRequiredError(STORED_SIGN_IN_REFUSED))],
  ['refused-credential', () => throwError(new SignInRequiredError(STORED_SIGN_IN_REFUSED))],
  ['missing-credentials', () => throwError(new SignInRequiredError())],
  ['missing-tenant', () => throwError(new FacadeProtocolError('Hireko reported a missing AuthorizationTenant header even after the proxy resent it. Try again; if it keeps happening, sign out and sign in again.'))],
  ['rpc-error', (sessionContext, outcome) => throwError(new FacadeProtocolError(`Hireko returned JSON-RPC error ${rpcErrorField(outcome, 'code')}: ${rpcErrorField(outcome, 'message')}`))],
]);

function unusableOutcome(sessionContext, outcome) {
  throw new FacadeProtocolError(`Hireko answered HTTP ${outcome.httpStatus} with a response this proxy cannot use (it needs a JSON-RPC response in a JSON body).`);
}

async function sendRequest(sessionContext, request, userInitiated) {
  const finalOutcome = await sendWithOneRetry(sessionContext, request, userInitiated);
  const resultOrError = RESULT_OR_ERROR_BY_KIND.get(finalOutcome.kind) ?? unusableOutcome;
  return resultOrError(sessionContext, finalOutcome);
}

function toolsOf(page) {
  return Array.isArray(page.tools) ? page.tools : [];
}

function cursorOf(page) {
  return typeof page.nextCursor === 'string' ? page.nextCursor : undefined;
}

function nextCursorWithinBudget(page, pagesLeft) {
  return pagesLeft > 1 ? cursorOf(page) : undefined;
}

async function listToolPages(sessionContext, { userInitiated, cursor, collectedTools, pagesLeft }) {
  const request = { kind: 'request', method: 'tools/list', params: optionalField('cursor', cursor) };
  const page = asPlainObject(await sendRequest(sessionContext, request, userInitiated));
  const tools = [...collectedTools, ...toolsOf(page)];
  const nextCursor = nextCursorWithinBudget(page, pagesLeft);
  return nextCursor === undefined ? tools : listToolPages(sessionContext, { userInitiated, cursor: nextCursor, collectedTools: tools, pagesLeft: pagesLeft - 1 });
}

function callFacadeTool(sessionContext, toolName, toolArguments) {
  sessionContext.logger.info('facade-tool-call', { tool: toolName, droppedArgumentNames: droppedArgumentNames(toolArguments) });
  const request = { kind: 'request', method: 'tools/call', params: { name: toolName, arguments: withoutTenantAndStage(toolArguments) } };
  return sendRequest(sessionContext, request, true);
}

export function createFacadeSession({ packageConfig, transport, sessionManager, logger }) {
  const sessionContext = { packageConfig, transport, sessionManager, logger, connection: undefined, nextRequestId: 1 };
  return {
    listTools: ({ userInitiated }) => listToolPages(sessionContext, { userInitiated, cursor: undefined, collectedTools: [], pagesLeft: MAXIMUM_TOOL_LIST_PAGES }),
    callTool: (toolName, toolArguments) => callFacadeTool(sessionContext, toolName, toolArguments),
  };
}
