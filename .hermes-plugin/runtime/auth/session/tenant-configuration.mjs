// Loads a company's public sign-in settings from its recruiter dashboard's tenant_configuration.json
// (its URL comes from package-config.json). The Cognito region is the prefix of the user pool id,
// so it is never assumed.

import { HirekoUserError } from '../../errors/hireko-errors.mjs';

const TENANT_CONFIGURATION_TIMEOUT_MILLISECONDS = 10000;
// The shared contract's user_pool_id_pattern (contracts/device-login-contract.json); the region is the prefix.
const USER_POOL_ID_PATTERN = /^(?<region>[a-z]{2}-[a-z]+-\d)_[A-Za-z0-9]+$/;
const CLIENT_ID_PATTERN = /^[a-z0-9]{1,128}$/;

const FAILURE_MESSAGES_BY_STATUS = {
  404: (dashboardOrigin) =>
    `Unknown company: ${dashboardOrigin} has no Hireko recruiter site. ` +
    'Check the company name, the <company> in recruiter-<company>... (your recruiter site address).',
};

export async function fetchTenantConfiguration({ fetchFunction, dashboardOrigin, configurationUrl }) {
  const response = await fetchFunction(configurationUrl, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(TENANT_CONFIGURATION_TIMEOUT_MILLISECONDS),
  }).catch((error) => rejectUnreachableDashboard(dashboardOrigin, error));
  rejectUnsuccessfulResponse(response, dashboardOrigin);
  const configurationDocument = await response.json().catch(() => undefined);
  return cognitoSettingsFrom(Object(Object(configurationDocument).cognito), dashboardOrigin);
}

function rejectUnreachableDashboard(dashboardOrigin, error) {
  throw new HirekoUserError(`Could not reach ${dashboardOrigin} to load its sign-in settings (${error.message}).`);
}

function rejectUnsuccessfulResponse(response, dashboardOrigin) {
  if (response.ok) return;
  throw new HirekoUserError(failureMessageFor(response.status, dashboardOrigin));
}

function failureMessageFor(httpStatus, dashboardOrigin) {
  const messageBuilder = FAILURE_MESSAGES_BY_STATUS[httpStatus] ?? unavailableConfigurationMessage;
  return messageBuilder(dashboardOrigin, httpStatus);
}

function unavailableConfigurationMessage(dashboardOrigin, httpStatus) {
  return `${dashboardOrigin} did not return its sign-in settings (HTTP ${httpStatus}). Try again shortly.`;
}

function cognitoSettingsFrom(cognitoSection, dashboardOrigin) {
  const cognitoUserPoolId = requireMatch(cognitoSection.cognito_user_pool_id, USER_POOL_ID_PATTERN, dashboardOrigin);
  const cognitoClientId = requireMatch(cognitoSection.cognito_client_id, CLIENT_ID_PATTERN, dashboardOrigin);
  return {
    cognitoClientId,
    cognitoRegion: USER_POOL_ID_PATTERN.exec(cognitoUserPoolId).groups.region,
    cognitoUserPoolId,
  };
}

function requireMatch(value, pattern, dashboardOrigin) {
  if (matchesPattern(value, pattern)) return value;
  throw new HirekoUserError(`${dashboardOrigin} returned sign-in settings this plugin cannot use.`);
}

function matchesPattern(value, pattern) {
  return typeof value === 'string' && pattern.test(value);
}
