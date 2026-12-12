// Browser sign-in through the recruiter dashboard. One attempt per company
// runs at a time: a second caller while an attempt is open gets the same
// login URL and the same finished promise.

import { buildDeviceLoginUrl, buildTenantConfigurationUrl, fillRecruiterDashboardOrigin } from '../../config/url-templates.mjs';
import { normalizeTenantName } from '../../config/tenant-name.mjs';
import { startLoopbackListener } from '../loopback/loopback-listener.mjs';
import { fetchTenantConfiguration } from './tenant-configuration.mjs';

const STORED_SESSION_SCHEMA_VERSION = 1;

export function createInteractiveLogin({
  packageConfig,
  fetchFunction,
  clock,
  openBrowser,
  startListener = startLoopbackListener,
  randomBytes,
  logger,
}) {
  const dependencies = { packageConfig, fetchFunction, clock, openBrowser, startListener, randomBytes, logger };
  const pendingAttemptsByTenant = new Map();
  return {
    async begin(rawTenant) {
      const tenant = normalizeTenantName(rawTenant);
      return pendingAttemptsByTenant.get(tenant) ?? startAttempt(dependencies, pendingAttemptsByTenant, tenant);
    },
  };
}

function startAttempt(dependencies, pendingAttemptsByTenant, tenant) {
  const attempt = launchAttempt(dependencies, tenant);
  pendingAttemptsByTenant.set(tenant, attempt);
  attempt
    .then((launchedAttempt) => launchedAttempt.finished)
    .finally(() => pendingAttemptsByTenant.delete(tenant))
    .catch(() => undefined);
  return attempt;
}

async function launchAttempt(dependencies, tenant) {
  const { packageConfig, fetchFunction, openBrowser, randomBytes, logger } = dependencies;
  const dashboardOrigin = fillRecruiterDashboardOrigin(packageConfig, tenant);
  const configurationUrl = buildTenantConfigurationUrl(packageConfig, tenant);
  const tenantConfiguration = await fetchTenantConfiguration({ fetchFunction, dashboardOrigin, configurationUrl });
  const listener = await dependencies.startListener({ dashboardOrigin, tenant, randomBytes, logger });
  const loginUrl = buildDeviceLoginUrl(packageConfig, tenant, listener.state).toString();
  const finished = listener.completion.then((tokens) =>
    storedSessionFrom({ dependencies, tenant, tenantConfiguration, tokens }),
  );
  finished.catch(() => undefined);
  openBrowser(loginUrl);
  logger.info('interactive_login_started', { tenant, port: listener.port });
  return { loginUrl, finished };
}

function storedSessionFrom({ dependencies, tenant, tenantConfiguration, tokens }) {
  const nowEpochMilliseconds = dependencies.clock.nowEpochMilliseconds();
  return {
    schemaVersion: STORED_SESSION_SCHEMA_VERSION,
    stage: dependencies.packageConfig.stage,
    tenant,
    cognitoRegion: tenantConfiguration.cognitoRegion,
    cognitoClientId: tenantConfiguration.cognitoClientId,
    accessToken: tokens.accessToken,
    idToken: tokens.idToken,
    refreshToken: tokens.refreshToken,
    expiresAtEpochMilliseconds: nowEpochMilliseconds + tokens.expiresInSeconds * 1000,
    signedInAtEpochMilliseconds: nowEpochMilliseconds,
  };
}
