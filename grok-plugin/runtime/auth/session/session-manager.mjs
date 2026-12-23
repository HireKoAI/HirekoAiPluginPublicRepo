// Manages the package stage's stored session, silent renewal and interactive sign-in.
// Interactive sign-in only ever starts for a call the user made.

import { HirekoUserError, SignInPendingError, SignInRequiredError } from '../../errors/hireko-errors.mjs';
import { authFailureDetails, fingerprintSecret } from '../../logging/logger.mjs';
import { RefreshRejectedError, accountBinding, declineRejectedRefresh, renewedSessionWithBinding, refreshWithCognito, revokeWithCognito } from './cognito-refresh.mjs';

const PROACTIVE_REFRESH_MARGIN_MILLISECONDS = 60000;

const SIGNED_OUT_STATUS = { signedIn: false, tenant: null, expiresAtEpochMilliseconds: null };

export function createSessionManager({
  packageConfig,
  tokenStore,
  interactiveLogin,
  refreshFunction = refreshWithCognito,
  revokeFunction = revokeWithCognito,
  fetchFunction,
  clock,
  logger,
}) {
  const manager = {
    packageConfig, tokenStore, interactiveLogin, refreshFunction, revokeFunction, fetchFunction, clock, logger,
    currentSession: undefined, lastKnownSignIn: undefined, credentialEpoch: 0,
    accountBindings: new WeakMap(), signedInListeners: [], adoptionsByAttempt: new WeakMap(),
  };
  manager.loadSession = () => loadSession(manager);
  manager.refreshSession = () => refreshSingleFlight(manager);
  return publicInterface(manager);
}

function publicInterface(manager) {
  return {
    status: () => sessionStatus(manager),
    currentCredentials: (checkAccount) => currentCredentials(manager, checkAccount),
    checkActiveAccount: (checkAccount, { allowRenewalRecovery = false } = {}) => checkAccount(
      accountBinding(manager.accountBindings, manager.currentSession),
      allowRenewalRecovery ? manager.lastKnownSignIn?.account : undefined,
    ),
    signIn: (tenant) => signIn(manager, tenant),
    signOut: () => signOut(manager),
    recoverFromUnauthorized: (outcome) => recoverFromUnauthorized(manager, outcome),
    onSignedIn: (listener) => manager.signedInListeners.push(listener),
  };
}

async function loadSession(manager) {
  manager.initialLoad ??= readStoredSession(manager).catch((error) => {
    manager.initialLoad = undefined;
    throw error;
  });
  await manager.initialLoad;
  return manager.currentSession;
}

async function readStoredSession(manager) {
  const storedSession = await manager.tokenStore.load(manager.packageConfig.stage).catch((error) => {
    manager.logger.warn('session_load_failed', { errorName: error.name });
    throw new HirekoUserError('Hireko could not read the saved sign-in. Check your credential store and try again.');
  });
  rememberSession(manager, storedSession);
}

function rememberSession(manager, session) {
  manager.currentSession = session;
  if (session) manager.lastKnownSignIn = { tenant: session.tenant, account: accountBinding(manager.accountBindings, session) };
  manager.credentialEpoch += 1;
}

async function sessionStatus(manager) {
  const session = await manager.loadSession();
  if (session && session.expiresAtEpochMilliseconds <= manager.clock.nowEpochMilliseconds()) {
    await currentCredentials(manager);
  }
  return describeSession(manager, manager.currentSession);
}

function describeSession(manager, session) {
  const sessionStatus = session === undefined ? SIGNED_OUT_STATUS : signedInStatus(session);
  return { ...sessionStatus, tokenStore: manager.tokenStore.kind };
}

function signedInStatus(session) {
  return { signedIn: true, tenant: session.tenant, expiresAtEpochMilliseconds: session.expiresAtEpochMilliseconds };
}

async function currentCredentials(manager, checkAccount) {
  const session = await manager.loadSession();
  checkAccount?.(accountBinding(manager.accountBindings, session));
  if (!session) return null;
  const current = await renewIfExpiringSoon(manager, session);
  if (current) checkAccount?.(accountBinding(manager.accountBindings, current));
  return current ? credentialsFrom(manager, current) : null;
}

function renewIfExpiringSoon(manager, session) {
  const remainingMilliseconds = session.expiresAtEpochMilliseconds - manager.clock.nowEpochMilliseconds();
  if (remainingMilliseconds > 0 && !session.refreshToken) return session;
  return remainingMilliseconds > PROACTIVE_REFRESH_MARGIN_MILLISECONDS ? session : renewOrKeep(manager, session);
}

function renewOrKeep(manager, session) {
  return manager.refreshSession().catch((error) => {
    manager.logger.warn('session_refresh_failed', authFailureDetails(error));
    if (manager.currentSession !== session) return manager.currentSession;
    if (error instanceof RefreshRejectedError) return undefined;
    if (manager.clock.nowEpochMilliseconds() < session.expiresAtEpochMilliseconds) return session;
    throw error;
  });
}

function credentialsFrom(manager, session) {
  return {
    tenant: session.tenant,
    cognitoRegion: session.cognitoRegion,
    accessToken: session.accessToken,
    credentialEpoch: manager.credentialEpoch,
  };
}

function refreshSingleFlight(manager) {
  manager.pendingRefresh ??= performRefresh(manager).finally(() => {
    manager.pendingRefresh = undefined;
  });
  return manager.pendingRefresh;
}

async function performRefresh(manager) {
  const session = requireSession(await manager.loadSession());
  const renewedFields = await manager.refreshFunction({
    fetchFunction: manager.fetchFunction,
    clock: manager.clock,
    cognitoRegion: session.cognitoRegion,
    cognitoClientId: session.cognitoClientId,
    refreshToken: session.refreshToken,
  }).catch(async (error) => {
    if (error instanceof RefreshRejectedError) await invalidateSession(manager, session);
    throw error;
  });
  if (manager.currentSession !== session) return manager.currentSession;
  const renewed = renewedSessionWithBinding(manager.accountBindings, session, renewedFields);
  const renewedSession = await adoptSession(manager, renewed);
  manager.logger.info('session_refreshed', { tenant: renewedSession.tenant, access: fingerprintSecret(renewedSession.accessToken) });
  return renewedSession;
}

function requireSession(session) {
  if (session !== undefined) return session;
  throw new SignInRequiredError();
}

async function adoptSession(manager, session) {
  await manager.loadSession();
  await manager.tokenStore.save(manager.packageConfig.stage, session);
  rememberSession(manager, session);
  return session;
}

async function signIn(manager, tenant) {
  const attempt = await manager.interactiveLogin.begin(tenant);
  const waitMilliseconds = manager.packageConfig.interactiveLoginWaitMilliseconds;
  return waitWithin(adoptionFor(manager, attempt), waitMilliseconds, () => new SignInPendingError(attempt.loginUrl));
}

function adoptionFor(manager, attempt) {
  const adoption = manager.adoptionsByAttempt.get(attempt) ?? attempt.finished.then((session) => adoptSignedIn(manager, session));
  manager.adoptionsByAttempt.set(attempt, adoption);
  adoption.catch(() => undefined);
  return adoption;
}

async function adoptSignedIn(manager, session) {
  await adoptSession(manager, session);
  manager.logger.info('signed_in', { tenant: session.tenant, access: fingerprintSecret(session.accessToken) });
  manager.signedInListeners.forEach((listener) => notifySafely(manager, listener, session));
  return session;
}

function notifySafely(manager, listener, session) {
  Promise.resolve()
    .then(() => listener(session))
    .catch((error) => manager.logger.warn('signed_in_listener_failed', authFailureDetails(error)));
}

function waitWithin(promise, waitMilliseconds, pendingErrorFactory) {
  const waitWindow = {};
  const windowClosed = new Promise((resolve, reject) => {
    waitWindow.timer = setTimeout(() => reject(pendingErrorFactory()), waitMilliseconds);
  });
  return Promise.race([promise, windowClosed]).finally(() => clearTimeout(waitWindow.timer));
}

async function signOut(manager) {
  const signedOutSession = await manager.loadSession();
  await manager.tokenStore.clear(manager.packageConfig.stage);
  manager.currentSession = undefined;
  manager.lastKnownSignIn = undefined;
  manager.credentialEpoch += 1;
  manager.logger.info('signed_out', {});
  // After the local sign-out, so a slow Cognito never delays it nor touches a newer sign-in.
  await revokeAtCognito(manager, signedOutSession);
}

/** Sign-out ends the session at Cognito too; a Cognito outage never blocks the local sign-out. */
async function revokeAtCognito(manager, session) {
  if (typeof session?.refreshToken !== 'string') return;
  const outcome = await manager.revokeFunction({
    fetchFunction: manager.fetchFunction,
    cognitoRegion: session.cognitoRegion,
    cognitoClientId: session.cognitoClientId,
    refreshToken: session.refreshToken,
  });
  manager.logger.info('session_revoked_at_cognito', { outcome });
}

async function invalidateSession(manager, session) {
  if (!session || manager.currentSession !== session) return;
  const saved = await manager.tokenStore.load(manager.packageConfig.stage);
  if (manager.currentSession !== session) return;
  if (saved && (saved.accessToken !== session.accessToken || saved.refreshToken !== session.refreshToken)) {
    rememberSession(manager, saved);
    return;
  }
  rememberSession(manager, undefined);
  await manager.tokenStore.clear(manager.packageConfig.stage);
}

// A chain, cheapest first: a credential another request replaced, a silent renewal, then (user calls
// only) the browser. A facade 401 never deletes the sign-in (the facade also sends it when it cannot
// verify at all); only Cognito refusing the renewal does (performRefresh -> invalidateSession).
async function recoverFromUnauthorized(manager, { reason, userInitiated, credentialEpoch, signal, checkActiveAccount }) {
  if (!['expired-token', 'refused-credential', 'missing-credentials'].includes(reason)) return false;
  const session = await manager.loadSession();
  if (signal?.aborted) return false;
  checkActiveAccount?.({ allowRenewalRecovery: true });
  if (credentialEpoch !== undefined && manager.credentialEpoch !== credentialEpoch && session) return true;
  const renewable = reason === 'expired-token' || (reason === 'refused-credential' && Boolean(session?.refreshToken));
  if (session && renewable && await manager.refreshSession().then(() => true, declineRejectedRefresh)) return true;
  if (manager.currentSession && manager.currentSession !== session) return true;
  return signInAgainIfAllowed(manager, { userInitiated, signal, checkActiveAccount });
}

async function signInAgainIfAllowed(manager, { userInitiated, signal, checkActiveAccount }) {
  await manager.loadSession();
  const tenant = manager.lastKnownSignIn?.tenant;
  if (!userInitiated || tenant === undefined || signal?.aborted) return false;
  checkActiveAccount?.({ allowRenewalRecovery: true });
  await signIn(manager, tenant);
  return true;
}
