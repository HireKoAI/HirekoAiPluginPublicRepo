// JSON-line logger on stderr. stdout carries MCP messages only.
// Fingerprint session tokens for correlation. Omit passwords and other credential values.
import { createHash } from 'node:crypto';

const FINGERPRINT_HEX_LENGTH = 12;
const TOKEN_FIELDS = new Set(['accesstoken', 'idtoken', 'refreshtoken']);
const PRIVATE_FIELDS = new Set([
  'password', 'passcode', 'secret', 'clientsecret', 'secrethash', 'apikey', 'xapikey',
  'authorization', 'proxyauthorization', 'cookie', 'setcookie', 'username', 'token', 'codeverifier',
]);

export function fingerprintSecret(secret) {
  return createHash('sha256').update(String(secret)).digest('hex').slice(0, FINGERPRINT_HEX_LENGTH);
}

function redactCredentialFields(fieldName, fieldValue) {
  const key = fieldName.replace(/[-_]/g, '').toLowerCase();
  if (TOKEN_FIELDS.has(key)) return `fingerprint:${fingerprintSecret(fieldValue)}`;
  return PRIVATE_FIELDS.has(key) ? '[redacted]' : fieldValue;
}

export function authFailureDetails(error) {
  if (!(error instanceof Error)) return { errorName: 'UnknownError' };
  const frames = error.stack?.split('\n').slice(error.message.split('\n').length);
  return { errorName: error.name, stack: frames?.filter((line) => line.startsWith('    at ')) };
}

export function createLogger({ standardError, clock }) {
  const writerFor = (level) => (event, fields = {}) => {
    const entry = { timeEpochMilliseconds: clock.nowEpochMilliseconds(), level, event, ...fields };
    standardError.write(`${JSON.stringify(entry, redactCredentialFields)}\n`);
  };
  return { info: writerFor('info'), warn: writerFor('warn'), error: writerFor('error') };
}
