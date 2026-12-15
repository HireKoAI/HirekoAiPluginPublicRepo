// JSON-line logger on stderr. stdout carries MCP messages only.
// Secrets are never written: a field named like a credential is replaced by its fingerprint.
import { createHash } from 'node:crypto';

const FINGERPRINT_HEX_LENGTH = 12;
const CREDENTIAL_FIELD_NAMES = new Set([
  'accessToken', 'idToken', 'refreshToken', 'Authorization', 'authorization',
  'access_token', 'id_token', 'refresh_token',
]);

export function fingerprintSecret(secret) {
  return createHash('sha256').update(String(secret)).digest('hex').slice(0, FINGERPRINT_HEX_LENGTH);
}

function redactCredentialFields(fieldName, fieldValue) {
  return CREDENTIAL_FIELD_NAMES.has(fieldName) ? `fingerprint:${fingerprintSecret(fieldValue)}` : fieldValue;
}

export function createLogger({ standardError, clock }) {
  const writerFor = (level) => (event, fields = {}) => {
    const entry = { timeEpochMilliseconds: clock.nowEpochMilliseconds(), level, event, ...fields };
    standardError.write(`${JSON.stringify(entry, redactCredentialFields)}\n`);
  };
  return { info: writerFor('info'), warn: writerFor('warn'), error: writerFor('error') };
}
