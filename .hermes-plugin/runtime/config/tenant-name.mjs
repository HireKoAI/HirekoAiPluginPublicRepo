// The tenant is the Hireko company name: the <company> in recruiter-<company>... (your recruiter site address).
import { HirekoUserError } from '../errors/hireko-errors.mjs';

// The shared contract's tenant rule (contracts/device-login-contract.json): recruiter-<tenant> fits one DNS label.
const TENANT_NAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,51}[a-z0-9])?$/;

function textOrEmpty(rawValue) {
  return typeof rawValue === 'string' ? rawValue : '';
}

export function normalizeTenantName(rawValue) {
  const candidateTenant = textOrEmpty(rawValue).trim().toLowerCase();
  if (!TENANT_NAME_PATTERN.test(candidateTenant)) {
    throw new HirekoUserError(`${JSON.stringify(candidateTenant)} is not a Hireko company name. Use the <company> part of recruiter-<company>... (your recruiter site address): lower-case letters, digits and inner hyphens, at most 53 characters.`);
  }
  return candidateTenant;
}
