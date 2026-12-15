// JSON-RPC 2.0 message builders and JSON value guards shared by the stdio server and the facade client.

export const JSON_RPC_ERROR_CODES = Object.freeze({
  parseError: -32700,
  invalidRequest: -32600,
  methodNotFound: -32601,
  invalidParams: -32602,
  internalError: -32603,
});

const EMPTY_OBJECT = Object.freeze({});

export function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]';
}

export function asPlainObject(value) {
  return isPlainObject(value) ? value : EMPTY_OBJECT;
}

export function optionalField(fieldName, fieldValue) {
  return fieldValue == null ? EMPTY_OBJECT : { [fieldName]: fieldValue };
}

export function requestMessage(id, method, params) {
  return { jsonrpc: '2.0', id, method, ...optionalField('params', params) };
}

export function resultMessage(id, result) {
  return { jsonrpc: '2.0', id, result };
}

export function errorMessage(id, code, message, data) {
  return { jsonrpc: '2.0', id, error: { code, message, ...optionalField('data', data) } };
}

export function notificationMessage(method, params) {
  return { jsonrpc: '2.0', method, ...optionalField('params', params) };
}
