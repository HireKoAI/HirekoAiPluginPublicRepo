// Owns the signed-in session for this package's stage: loads it from the
// token store, renews it before it expires, signs in through the browser,
// and decides how to recover from an unauthorized facade answer.
// Interactive sign-in only ever starts for a call the user made.

import { SignInPendingError, SignInRequiredError } from '../../errors/hireko-errors.mjs';
import { fingerprintSecret } from '../../logging/logger.mjs';
import { refreshWithCognito, revokeWithCognito } from './cognito-refresh.mjs';

const PROACTIVE_REFRESH_MARGIN_MILLISECONDS = 60000;

const SIGNED_OUT_STATUS = { signedIn: false, tenant: null, expiresAtEpochMilliseconds: null };

const RECOVERY_POLICIES_BY_REASON = {
  'expired-token': (manager, userInitiated) =>
    manager.refreshSession().then(
      () => true,
      () => manager.signInAgainIfAllowed(userInitiated),
    ),
  'refused-credential': (manager, userInitiated) => manager.signInAgainIfAllowed(userInitiated),
  'missing-credentials': (manager, userInitiated) => manager.signInAgainIfAllowed(userInitiated),
};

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
    currentSession: undefined, lastKnownTenant: undefined, credentialEpoch: 0,
    signedInListeners: [], adoptionsByAttempt: new WeakMap(),
  };
  Object.assign(manager, internalOperations(manager));
  return publicInterface(manager);
}

function publicInterface(manager) {
  return {
    status: async () => describeSession(manager, await manager.loadSession()),
    currentCredentials: () => currentCredentials(manager),
    signIn: (tenant) => signIn(manager, tenant),
    signOut: () => signOut(manager),
    recoverFromUnauthorized: ({ reason, userInitiated }) => recoverFromUnauthorized(manager, reason, userInitiated),
    onSignedIn: (listener) => manager.signedInListeners.push(listener),
  };
}

function internalOperations(manager) {
  return {
    loadSession: () => loadSession(manager),
    refreshSession: () => refreshSingleFlight(manager),
    signInAgainIfAllowed: (userInitiated) => signInAgainIfAllowed(manager, userInitiated),
  };
}

async function loadSession(manager) {
  manager.initialLoad ??= readStoredSession(manager);
  await manager.initialLoad;
  return manager.currentSession;
}

async function readStoredSession(manager) {
  const storedSession = await manager.tokenStore.load(manager.packageConfig.stage).catch((error) => {
    manager.logger.warn('session_load_failed', { message: error.message });
  });
  rememberSession(manager, storedSession);
}

function rememberSession(manager, session) {
  manager.currentSession = session;
  manager.lastKnownTenant = Object(session).tenant ?? manager.lastKnownTenant;
  manager.credentialEpoch += 1;
}

function describeSession(manager, session) {
  const sessionStatus = session === undefined ? SIGNED_OUT_STATUS : signedInStatus(session);
  return { ...sessionStatus, tokenStore: manager.tokenStore.kind };
}

function signedInStatus(session) {
  return { signedIn: true, tenant: session.tenant, expiresAtEpochMilliseconds: session.expiresAtEpochMilliseconds };
}

async function currentCredentials(manager) {
  const session = await manager.loadSession();
  return session === undefined ? null : credentialsFrom(manager, await renewIfExpiringSoon(manager, session));
}

function renewIfExpiringSoon(manager, session) {
  const remainingMilliseconds = session.expiresAtEpochMilliseconds - manager.clock.nowEpochMilliseconds();
  return remainingMilliseconds > PROACTIVE_REFRESH_MARGIN_MILLISECONDS ? session : renewOrKeep(manager, session);
}

function renewOrKeep(manager, session) {
  return manager.refreshSession().catch((error) => {
    manager.logger.warn('session_refresh_failed', { message: error.message });
    return session;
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
  });
  const renewedSession = await adoptSession(manager, { ...session, ...renewedFields });
  manager.logger.info('session_refreshed', { tenant: renewedSession.tenant, access: fingerprintSecret(renewedSession.accessToken) });
  return renewedSession;
}

function requireSession(session) {
  if (session !== undefined) return session;
  throw new SignInRequiredError('You are not signed in to Hireko. Call the login tool with your company name.');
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
    .catch((error) => manager.logger.warn('signed_in_listener_failed', { message: error.message }));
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
  manager.lastKnownTenant = undefined;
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

function recoverFromUnauthorized(manager, reason, userInitiated) {
  const recoveryPolicy = RECOVERY_POLICIES_BY_REASON[reason] ?? declineRecovery;
  return recoveryPolicy(manager, userInitiated);
}

async function declineRecovery() {
  return false;
}

async function signInAgainIfAllowed(manager, userInitiated) {
  await manager.loadSession();
  const tenant = manager.lastKnownTenant;
  return mayOpenBrowserSignIn(userInitiated, tenant) ? signIn(manager, tenant).then(() => true) : declineRecovery();
}

function mayOpenBrowserSignIn(userInitiated, tenant) {
  return userInitiated === true && tenant !== undefined;
}
