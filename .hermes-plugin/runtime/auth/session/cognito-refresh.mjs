// Renews a Cognito session with the REFRESH_TOKEN_AUTH flow, and revokes it on sign-out (RevokeToken),
// by plain HTTPS requests to the regional cognito-idp JSON API. No AWS SDK.

const COGNITO_REFRESH_TIMEOUT_MILLISECONDS = 10000;
const DEFAULT_EXPIRES_IN_SECONDS = 3600;

export class RefreshRejectedError extends Error {
  constructor(reason) {
    super(`Hireko could not renew the session (${reason}). Sign in again with the login tool.`);
    this.name = 'RefreshRejectedError';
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
  if (typeof refreshToken === 'string') return;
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

function rejectUnreachableCognito(error) {
  throw new RefreshRejectedError(`Cognito was unreachable: ${error.message}`);
}

function requireAuthenticationResult(response, responseBody) {
  const authenticationResult = Object(responseBody.AuthenticationResult);
  if (hasAccessCredential(response, authenticationResult)) return authenticationResult;
  throw new RefreshRejectedError(rejectionReason(response, responseBody));
}

function rejectionReason(response, responseBody) {
  return String(responseBody.__type ?? `HTTP ${response.status}`);
}

function hasAccessCredential(response, authenticationResult) {
  return response.ok && typeof authenticationResult.AccessToken === 'string';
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
