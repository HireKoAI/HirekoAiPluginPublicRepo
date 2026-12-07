// Fills the per-stage URL templates stamped into package-config.json by the marketplace assembler from
// z_setup_deploy_<stage>.sh. No URL, host or path is written in this code.
// {stage} always comes from the package config, never from a tool argument; {hint} names this host.
import { PackageConfigError } from '../errors/hireko-errors.mjs';
import { normalizeTenantName } from './tenant-name.mjs';

function requireHttpsUrl(urlText) {
  const parsedUrl = new URL(urlText);
  if (parsedUrl.protocol !== 'https:') {
    throw new PackageConfigError(`Hireko URLs must use https, got ${parsedUrl.protocol}`);
  }
  return parsedUrl;
}

function fillTenant(template, tenant) {
  return template.replaceAll('{tenant}', encodeURIComponent(normalizeTenantName(tenant)));
}

export function fillFacadeMcpUrl(packageConfig, tenant) {
  const withStage = packageConfig.facadeMcpUrlTemplate.replaceAll('{stage}', encodeURIComponent(packageConfig.stage));
  return requireHttpsUrl(fillTenant(withStage, tenant));
}

export function fillRecruiterDashboardOrigin(packageConfig, tenant) {
  return requireHttpsUrl(fillTenant(packageConfig.recruiterDashboardOriginTemplate, tenant)).origin;
}

// The RecruiterDashboard local-proxy sign-in page (from the stamped template) for this tenant, carrying the loopback state.
export function buildDeviceLoginUrl(packageConfig, tenant, state) {
  const withHint = packageConfig.recruiterDashboardLocalProxyLoginUrlTemplate.replaceAll('{hint}', encodeURIComponent(packageConfig.localProxyHint));
  const deviceLoginUrl = requireHttpsUrl(fillTenant(withHint, tenant));
  deviceLoginUrl.searchParams.set('state', state);
  return deviceLoginUrl;
}

export function buildTenantConfigurationUrl(packageConfig, tenant) {
  return requireHttpsUrl(fillTenant(packageConfig.recruiterDashboardTenantConfigurationUrlTemplate, tenant));
}
