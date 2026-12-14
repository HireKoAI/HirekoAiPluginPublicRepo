// Reads and validates runtime/package-config.json, which the marketplace assembler writes per host and stage.
// Nothing here has a default: a missing or invalid value stops the proxy (exit code 78).
import { fileURLToPath } from 'node:url';
import { PackageConfigError } from '../errors/hireko-errors.mjs';
import { isPlainObject } from '../mcp-stdio/json-rpc.mjs';

const SUPPORTED_SCHEMA_VERSION = 1;
const API_GATEWAY_LIMIT_MILLISECONDS = 29000;
const SUPPORTED_HOSTS = new Set(['claude', 'codex', 'cursor', 'hermes', 'grok', 'antigravity']);
const PRODUCT_NAME_PATTERN = /^[A-Za-z0-9._-]+$/;
const STAGE_PATTERN = /^[a-z0-9-]+$/;
const SAMPLE_TENANT = 'sample-company';
const SAMPLE_STAGE = 'sample-stage';
const SAMPLE_HINT = 'sample-host';
const HINT_PATTERN = /^[a-z0-9-]{1,32}$/;

function isNonEmptyText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function matchesPattern(pattern) {
  return (value) => typeof value === 'string' && pattern.test(value);
}

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function isBelowGatewayLimit(value) {
  return isPositiveInteger(value) && value < API_GATEWAY_LIMIT_MILLISECONDS;
}

function fillWithSamples(template) {
  return template.replaceAll('{stage}', SAMPLE_STAGE).replaceAll('{tenant}', SAMPLE_TENANT);
}

function succeeds(check) {
  try {
    return check();
  } catch {
    return false;
  }
}

function hasPlaceholders(value, placeholders) {
  return typeof value === 'string' && placeholders.every((placeholder) => value.includes(placeholder));
}

// The fleet standard: the path carries /stage/{stage}/tenant/{tenant}/, in that order, before any query.
const TENANT_SCOPED_TEMPLATE_PATH = /^[^?#]*\/stage\/\{stage\}\/tenant\/\{tenant\}(\/|$|[?#])/;

function isFacadeMcpUrlTemplate(value) {
  return typeof value === 'string' && TENANT_SCOPED_TEMPLATE_PATH.test(value)
    && succeeds(() => new URL(fillWithSamples(value)).protocol === 'https:');
}

function isOriginOnly(filledTemplate) {
  const parsedUrl = new URL(filledTemplate);
  return parsedUrl.protocol === 'https:' && parsedUrl.origin === filledTemplate;
}

function isDashboardOriginTemplate(value) {
  return hasPlaceholders(value, ['{tenant}']) && succeeds(() => isOriginOnly(fillWithSamples(value)));
}

function isHttpsTemplate(placeholders) {
  return (value) => hasPlaceholders(value, placeholders)
    && succeeds(() => new URL(fillWithSamples(value).replaceAll('{hint}', SAMPLE_HINT)).protocol === 'https:');
}

const FIELD_RULES = [
  ['schemaVersion', (value) => value === SUPPORTED_SCHEMA_VERSION, `must be ${SUPPORTED_SCHEMA_VERSION}`],
  ['productName', matchesPattern(PRODUCT_NAME_PATTERN), 'must be a non-empty name of letters, digits, dot, underscore or hyphen'],
  ['serverName', isNonEmptyText, 'must be a non-empty string'],
  ['host', (value) => SUPPORTED_HOSTS.has(value), `must be one of ${[...SUPPORTED_HOSTS].join(', ')}`],
  ['stage', matchesPattern(STAGE_PATTERN), 'must match ^[a-z0-9-]+$'],
  ['packageVersion', isNonEmptyText, 'must be a non-empty string'],
  ['facadeMcpUrlTemplate', isFacadeMcpUrlTemplate, 'must be an https URL template containing {stage} and {tenant}'],
  ['recruiterDashboardOriginTemplate', isDashboardOriginTemplate, 'must be an https origin template containing {tenant}, with no path'],
  ['recruiterDashboardLocalProxyLoginUrlTemplate', isHttpsTemplate(['{tenant}', '{hint}']), 'must be an https URL template containing {tenant} and {hint}'],
  ['recruiterDashboardTenantConfigurationUrlTemplate', isHttpsTemplate(['{tenant}']), 'must be an https URL template containing {tenant}'],
  ['localProxyHint', matchesPattern(HINT_PATTERN), 'must match ^[a-z0-9-]{1,32}$'],
  ['interactiveLoginWaitMilliseconds', isPositiveInteger, 'must be a positive integer'],
  ['facadeRequestTimeoutMilliseconds', isBelowGatewayLimit, `must be a positive integer below ${API_GATEWAY_LIMIT_MILLISECONDS} (the API Gateway limit)`],
];

function violationsOf(rawObject) {
  return FIELD_RULES
    .filter(([fieldName, isValid]) => !isValid(rawObject[fieldName]))
    .map(([fieldName, , requirement]) => `${fieldName} ${requirement}`);
}

function requirePlainObject(rawObject) {
  if (!isPlainObject(rawObject)) {
    throw new PackageConfigError('Invalid package config: expected a JSON object.');
  }
  return rawObject;
}

export function validatePackageConfig(rawObject) {
  const violations = violationsOf(requirePlainObject(rawObject));
  if (violations.length > 0) {
    throw new PackageConfigError(`Invalid package config: ${violations.join('; ')}.`);
  }
  return Object.freeze(Object.fromEntries(FIELD_RULES.map(([fieldName]) => [fieldName, rawObject[fieldName]])));
}

function parsePackageConfigText(configText, configPath) {
  try {
    return JSON.parse(configText);
  } catch (parseError) {
    throw new PackageConfigError(`Package config at ${configPath} is not valid JSON (${parseError.message}).`);
  }
}

function requireConfigText(configText, configPath) {
  if (configText === undefined) {
    throw new PackageConfigError(`Package config not found at ${configPath}. The plugin package is incomplete; reinstall it from the marketplace.`);
  }
  return configText;
}

export async function loadPackageConfig({ fileSystem, packageConfigUrl }) {
  const configPath = fileURLToPath(packageConfigUrl);
  const configText = requireConfigText(await fileSystem.readText(configPath), configPath);
  return validatePackageConfig(parsePackageConfigText(configText, configPath));
}
