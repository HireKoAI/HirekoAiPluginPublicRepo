// The Hireko company chosen when the plugin was installed, if the host asked for it: Claude Code's
// userConfig.tenant, or HIREKO_TENANT passed through by Hermes from the user's .env. It only pre-fills
// the company for the login tool, and it can never stop the proxy from starting:
//   unset, empty, or an unexpanded placeholder such as "${HIREKO_TENANT}"  -> ask at login
//   malformed                                                              -> logged, then ask at login
import { normalizeTenantName } from './tenant-name.mjs';

export const INSTALL_TENANT_VARIABLE = 'HIREKO_TENANT';
const UNEXPANDED_PLACEHOLDER = /^\$\{[^}]*\}$/;

export function installTenantFrom(environment, logger) {
  const rawTenant = environment?.[INSTALL_TENANT_VARIABLE];
  if (!isProvided(rawTenant)) return undefined;
  try {
    return normalizeTenantName(rawTenant);
  } catch (error) {
    logger?.warn('install_tenant_ignored', { reason: error.message });
    return undefined;
  }
}

function isProvided(rawTenant) {
  return typeof rawTenant === 'string' && rawTenant.trim() !== '' && !UNEXPANDED_PLACEHOLDER.test(rawTenant.trim());
}
