// MCP client session with the Hireko facade. Runs initialize once per (tenant, credential epoch),
// recovers from a 401 (renew, then sign in) and a missing-tenant 400 at most once each per call, and maps every other outcome to a clear error.
import {
  FacadeInvalidArgumentsError, FacadeProtocolError, FacadeStageMismatchError, SignInPendingError, SignInRequiredError,
} from '../errors/hireko-errors.mjs';
import { fillFacadeMcpUrl } from '../config/url-templates.mjs';
import { fingerprintSecret } from '../logging/logger.mjs';
import {
  asPlainObject, notificationMessage, optionalField, requestMessage,
} from '../mcp-stdio/json-rpc.mjs';
import { buildFacadeHeaders } from './facade-headers.mjs';
import { canAskForSearchSkill, droppedArgumentNames, withoutTenantAndStage } from './argument-sanitizer.mjs';
import { requestsSearchSkill } from './response-classifier.mjs';

const CLIENT_PROTOCOL_VERSION = '2025-06-18';
const MAXIMUM_TOOL_LIST_PAGES = 20;
const MISSING_CREDENTIALS_OUTCOME = Object.freeze({ kind: 'missing-credentials', httpStatus: 0 });
const CONNECTED_OUTCOME = Object.freeze({ kind: 'result', httpStatus: 200 });
const REFUSED_AFTER_RENEWAL = 'Hireko could not accept your sign-in right now, even after renewing it. Your sign-in is kept, and this is usually temporary: try again in a moment. If it keeps happening, ask your Hireko administrator to check your access. If you were moved to a different company or account, call the logout tool and then the login tool.';
// Consecutive refusals of a freshly renewed credential, on calls the user made, before the browser sign-in is offered.
export const REFUSALS_BEFORE_SIGN_IN = 3;
// Answers that prove the facade accepted the credential.
const ACCEPTED_KINDS = new Set(['result', 'rpc-error', 'invalid-arguments']);
const STORED_SIGN_IN_REFUSED = 'Hireko did not accept the stored sign-in. Connect to Hireko to continue. Call the login tool with your company name to sign in again.';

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
  request.signal?.throwIfAborted();
  request.checkActiveAccount?.();
  return connectionOutcome.kind === 'result' ? postToFacade(sessionContext, credentials, request) : connectionOutcome;
}

async function attemptRequest(sessionContext, request, checkAccount) {
  request.signal?.throwIfAborted();
  const credentials = await sessionContext.sessionManager.currentCredentials(checkAccount);
  request.signal?.throwIfAborted();
  if (!credentials) return MISSING_CREDENTIALS_OUTCOME;
  const outcome = await attemptWithCredentials(sessionContext, credentials, request);
  return { ...outcome, credentialEpoch: credentials.credentialEpoch, tenant: credentials.tenant };
}

function recoverCredentials(sessionContext, outcome, userInitiated, { signal, checkActiveAccount }) {
  return sessionContext.sessionManager.recoverFromUnauthorized({ reason: outcome.kind, userInitiated, credentialEpoch: outcome.credentialEpoch, signal, checkActiveAccount });
}

async function resendWithRebuiltHeaders(sessionContext) {
  sessionContext.connection = undefined;
  sessionContext.logger.warn('facade-missing-tenant-retry', { stage: sessionContext.packageConfig.stage });
  return true;
}

const RECOVERY_BY_GROUP = new Map([
  ['credential', recoverCredentials],
  ['tenant', resendWithRebuiltHeaders],
]);

// Each kind of recovery runs at most once per call (plus the last-resort sign-in), so a call is sent at most four times. Every
// retried answer (401, missing-tenant 400) is refused before any tool runs, so nothing is replayed.
const RECOVERY_GROUP_BY_KIND = new Map([
  ['expired-token', 'credential'], ['refused-credential', 'credential'], ['missing-credentials', 'credential'],
  ['missing-tenant', 'tenant'],
]);

async function sendWithRecovery(sessionContext, request, userInitiated, checkAccount) {
  const recovered = new Set();
  let outcome = await attemptRequest(sessionContext, request, checkAccount);
  while (!request.signal?.aborted && await recoveredOnce(sessionContext, outcome, userInitiated, recovered, request)) {
    outcome = await attemptRequest(sessionContext, request, checkAccount);
  }
  request.signal?.throwIfAborted();
  if (recovered.has('credential') && await offerSignInIfRepeated(sessionContext, outcome, userInitiated, request)) {
    outcome = await attemptRequest(sessionContext, request, checkAccount);
  }
  noteFacadeAnswer(sessionContext, outcome);
  return recovered.has('credential') ? afterCredentialRecovery(outcome) : outcome;
}

async function recoveredOnce(sessionContext, outcome, userInitiated, recovered, request) {
  const group = RECOVERY_GROUP_BY_KIND.get(outcome.kind);
  const recover = RECOVERY_BY_GROUP.get(group);
  if (group === undefined || recovered.has(group) || !recover) return false;
  request.checkActiveAccount?.({ allowRenewalRecovery: group === 'credential' });
  const retryAllowed = await recover(sessionContext, outcome, userInitiated, request);
  if (retryAllowed) recovered.add(group);
  return retryAllowed;
}

// The last resort for a recruiter the facade keeps refusing after a fresh renewal (removed from the
// company, account disabled while Cognito still renews, moved to another company): on the
// REFUSALS_BEFORE_SIGN_IN-th refusal in a row on a user call, offer the browser sign-in for the same
// company, once per call. A new sign-in replaces the saved one only once it succeeds, so nothing is
// deleted. The count is in memory for this process only; an accepted answer or a new sign-in resets it,
// and so does the offer itself, so a dismissed browser is not reopened on every call. Background never counts.
async function offerSignInIfRepeated(sessionContext, outcome, userInitiated, request) {
  if (outcome.kind !== 'refused-credential' || !userInitiated || typeof outcome.tenant !== 'string') return false;
  request.checkActiveAccount?.({ allowRenewalRecovery: true });
  sessionContext.consecutiveRefusals += 1;
  if (sessionContext.consecutiveRefusals < REFUSALS_BEFORE_SIGN_IN) return false;
  sessionContext.consecutiveRefusals = 0;
  await sessionContext.sessionManager.signIn(outcome.tenant);
  return true;
}

function noteFacadeAnswer(sessionContext, outcome) {
  if (ACCEPTED_KINDS.has(outcome.kind)) sessionContext.consecutiveRefusals = 0;
}

// A credential renewed or signed in a moment ago that the facade still refuses: keep the saved sign-in.
function afterCredentialRecovery(outcome) {
  if (outcome.kind === 'refused-credential') throw new FacadeProtocolError(REFUSED_AFTER_RENEWAL);
  if (outcome.kind === 'expired-token') throw new FacadeProtocolError('Hireko reported that the renewed credential is already expired. Check the device clock and retry.');
  return outcome;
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
  if (outcome.httpStatus === 403) throw new FacadeProtocolError('Hireko denied access to this endpoint. Check access with your administrator.');
  if (outcome.httpStatus >= 500 || outcome.httpStatus === 429) {
    throw new FacadeProtocolError(`Hireko is temporarily unavailable (HTTP ${outcome.httpStatus}). Try again shortly.`);
  }
  throw new FacadeProtocolError(`Hireko answered HTTP ${outcome.httpStatus} with a response this proxy cannot use (it needs a JSON-RPC response in a JSON body).`);
}

function bindRequestAccount() {
  let original;
  return (account, recoveryAccount) => {
    if (original === undefined) original = account;
    if (account === null && recoveryAccount === original) return;
    if (account !== original) throw new FacadeProtocolError('Your Hireko sign-in changed. Check the active account and submit this request again.');
  };
}

async function sendRequest(sessionContext, request, userInitiated, checkAccount = bindRequestAccount()) {
  try {
    const outcome = await sendWithRecovery(sessionContext, request, userInitiated, checkAccount);
    const result = (RESULT_OR_ERROR_BY_KIND.get(outcome.kind) ?? unusableOutcome)(sessionContext, outcome);
    request.checkActiveAccount?.();
    return result;
  } catch (error) {
    const allowRenewalRecovery = error instanceof SignInPendingError || error instanceof SignInRequiredError;
    request.checkActiveAccount?.({ allowRenewalRecovery });
    throw error;
  }
}

function toolsOf(page) {
  return Array.isArray(page.tools) ? page.tools : [];
}

function nextCursorWithinBudget(page, pagesLeft) {
  return pagesLeft > 1 && typeof page.nextCursor === 'string' ? page.nextCursor : undefined;
}

async function listToolPages(sessionContext, { userInitiated, cursor, collectedTools, pagesLeft, checkAccount = bindRequestAccount() }) {
  const request = { kind: 'request', method: 'tools/list', params: optionalField('cursor', cursor) };
  const page = asPlainObject(await sendRequest(sessionContext, request, userInitiated, checkAccount));
  const tools = [...collectedTools, ...toolsOf(page)];
  const nextCursor = nextCursorWithinBudget(page, pagesLeft);
  return nextCursor === undefined ? tools : listToolPages(sessionContext, { userInitiated, cursor: nextCursor, collectedTools: tools, pagesLeft: pagesLeft - 1, checkAccount });
}

async function callFacadeTool(sessionContext, toolName, toolArguments, skillInput) {
  sessionContext.logger.info('facade-tool-call', { tool: toolName, droppedArgumentNames: droppedArgumentNames(toolArguments) });
  const argumentsForFacade = withoutTenantAndStage(toolArguments);
  const checkAccount = bindRequestAccount();
  const checkActiveAccount = skillInput ? (options) => sessionContext.sessionManager.checkActiveAccount(checkAccount, options) : undefined;
  const request = { kind: 'request', method: 'tools/call', signal: skillInput?.signal, checkActiveAccount,
    params: { name: toolName, arguments: argumentsForFacade } };
  const result = await sendRequest(sessionContext, request, true, checkAccount);
  checkActiveAccount?.();
  if (!skillInput || skillInput.signal?.aborted || !canAskForSearchSkill(request.params) || !requestsSearchSkill(result)) return result;
  const skill = await skillInput.askForSkill();
  checkActiveAccount();
  if (typeof skill !== 'string' || skill.trim() === '' || skillInput.signal?.aborted) return result;
  const params = { name: toolName, arguments: { ...argumentsForFacade, skills: [skill.trim()] } };
  return sendRequest(sessionContext, { ...request, params }, true, checkAccount);
}

export function createFacadeSession({ packageConfig, transport, sessionManager, logger }) {
  const sessionContext = { packageConfig, transport, sessionManager, logger, connection: undefined, nextRequestId: 1, consecutiveRefusals: 0 };
  sessionManager.onSignedIn?.(() => { sessionContext.consecutiveRefusals = 0; });
  return {
    listTools: ({ userInitiated }) => listToolPages(sessionContext, { userInitiated, cursor: undefined, collectedTools: [], pagesLeft: MAXIMUM_TOOL_LIST_PAGES }),
    callTool: (toolName, toolArguments, skillInput) => callFacadeTool(sessionContext, toolName, toolArguments, skillInput),
  };
}
