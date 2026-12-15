// Renews a Cognito session with the REFRESH_TOKEN_AUTH flow, and revokes it on sign-out (RevokeToken),
// by plain HTTPS requests to the regional cognito-idp JSON API. No AWS SDK.

import { HirekoError } from '../../errors/hireko-errors.mjs';

const COGNITO_REFRESH_TIMEOUT_MILLISECONDS = 10000;
const DEFAULT_EXPIRES_IN_SECONDS = 3600;

export class RefreshRejectedError extends HirekoError {
  constructor(reason) {
    super(`Hireko could not renew the session (${reason}). Sign in again with the login tool.`);
    this.name = 'RefreshRejectedError';
  }
}

export class RefreshUnavailableError extends HirekoError {
  constructor() {
    super('Hireko sign-in renewal is temporarily unavailable. Try the request again shortly.');
  }
}

export async function refreshWithCognito({ fetchFunction, clock, cognitoRegion, cognitoClientId, refreshToken }) {
  requireRefreshCredential(refreshToken);
  const requestInit = buildRefreshRequestInit(cognitoClientId, refreshToken);
  const response = await fetchFunction(cognitoEndpointFor(cognitoRegion), requestInit).catch(rejectUnreachableCognito);
  const responseBody = Object(await response.json().catch(() => undefined));
  const authenticationResult = requireAuthenticationResult(response, responseBody);
  return refreshedSessionFields(authenticationResult, clock);
}

/** Ends the session at Cognito (and every access token issued from it). Never throws: 'revoked' | 'failed'. */
export async function revokeWithCognito({ fetchFunction, cognitoRegion, cognitoClientId, refreshToken }) {
  const requestInit = cognitoRequestInit('RevokeToken', { Token: refreshToken, ClientId: cognitoClientId });
  const response = await fetchFunction(cognitoEndpointFor(cognitoRegion), requestInit).catch(() => undefined);
  return response?.ok ? 'revoked' : 'failed';
}

function requireRefreshCredential(refreshToken) {
  if (typeof refreshToken === 'string' && refreshToken.length > 0) return;
  throw new RefreshRejectedError('no refresh credential is stored');
}

function cognitoEndpointFor(cognitoRegion) {
  return new URL(`https://cognito-idp.${cognitoRegion}.amazonaws.com/`);
}

function buildRefreshRequestInit(cognitoClientId, refreshToken) {
  return cognitoRequestInit('InitiateAuth', {
    AuthFlow: 'REFRESH_TOKEN_AUTH',
    ClientId: cognitoClientId,
    AuthParameters: { REFRESH_TOKEN: refreshToken },
  });
}

function cognitoRequestInit(operation, requestBody) {
  return {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-amz-json-1.1',
      'X-Amz-Target': `AWSCognitoIdentityProviderService.${operation}`,
    },
    body: JSON.stringify(requestBody),
    signal: AbortSignal.timeout(COGNITO_REFRESH_TIMEOUT_MILLISECONDS),
  };
}

function rejectUnreachableCognito() {
  throw new RefreshUnavailableError();
}

function requireAuthenticationResult(response, responseBody) {
  const authenticationResult = Object(responseBody.AuthenticationResult);
  if (hasAccessCredential(response, authenticationResult)) return authenticationResult;
  const reason = String(responseBody.__type ?? '').split('#').at(-1);
  if (response.status === 400 && isSessionRejection(reason, responseBody.message)) {
    throw new RefreshRejectedError(reason);
  }
  if (response.status === 400 && ['NotAuthorizedException', 'InvalidParameterException', 'ResourceNotFoundException'].includes(reason)) {
    throw new HirekoError('Hireko could not validate the sign-in configuration. Contact your Hireko administrator if this continues.');
  }
  throw new RefreshUnavailableError();
}

// Answers that only a new sign-in can clear. Retrying them would leave the recruiter waiting forever.
const SIGN_IN_REQUIRED_REASONS = ['UserNotFoundException', 'PasswordResetRequiredException', 'UserNotConfirmedException'];

function isSessionRejection(reason, message) {
  if (SIGN_IN_REQUIRED_REASONS.includes(reason)) return true;
  if (reason !== 'NotAuthorizedException') return false;
  return /invalid refresh token|refresh token.*(?:expired|revoked|invalid)|user is disabled/i.test(String(message));
}

function hasAccessCredential(response, authenticationResult) {
  return response.ok && typeof authenticationResult.AccessToken === 'string' && authenticationResult.AccessToken.length > 0;
}

function refreshedSessionFields(authenticationResult, clock) {
  const expiresInSeconds = Number(authenticationResult.ExpiresIn) || DEFAULT_EXPIRES_IN_SECONDS;
  return withoutUndefinedFields({
    accessToken: authenticationResult.AccessToken,
    idToken: authenticationResult.IdToken,
    refreshToken: authenticationResult.RefreshToken,
    expiresAtEpochMilliseconds: clock.nowEpochMilliseconds() + expiresInSeconds * 1000,
  });
}

function withoutUndefinedFields(fields) {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}

// This only correlates sessions. The facade independently authenticates every access token.
export function accountBinding(bindings, session) {
  if (!session) return null;
  if (bindings.has(session)) return bindings.get(session);
  const binding = tokenAccount(session) ?? Symbol('opaque sign-in');
  bindings.set(session, binding);
  return binding;
}

function tokenAccount(session) {
  try {
    const [, payload] = session.accessToken.split('.');
    const { iss, sub } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (typeof iss === 'string' && iss && typeof sub === 'string' && sub) {
      return JSON.stringify([session.tenant, iss, sub]);
    }
  } catch {
    // A credential without an issuer and subject can only be followed through its own silent renewal.
  }
  return undefined;
}

export function renewedSessionWithBinding(bindings, session, renewedFields) {
  const renewed = { ...session, ...renewedFields };
  // Cognito issued this result for this exact session's refresh token.
  bindings.set(renewed, tokenAccount(renewed) ?? accountBinding(bindings, session));
  return renewed;
}

export function declineRejectedRefresh(error) {
  if (error instanceof RefreshRejectedError) return false;
  throw error;
}
