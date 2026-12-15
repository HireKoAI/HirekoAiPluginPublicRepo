// Turns one facade HTTP response into a FacadeOutcome kind (docs/mcp-client-contract.md sections 3.1 and 5).
import { JSON_RPC_ERROR_CODES, asPlainObject } from '../mcp-stdio/json-rpc.mjs';

const EXPIRED_TOKEN_DESCRIPTION = 'The access token expired';
const MISSING_TENANT_ERROR = 'invalid_request';
// The facade's own 403 body for a wrong stage (docs/mcp-client-contract.md section 5); any other 403 is unexpected.
const STAGE_MISMATCH_MESSAGE = 'stage does not match this deployment';

function isJsonContentType(contentType) {
  return typeof contentType === 'string' && contentType.toLowerCase().includes('application/json');
}

function parseJsonObject(bodyText) {
  try {
    return asPlainObject(JSON.parse(bodyText));
  } catch {
    return asPlainObject(undefined);
  }
}

function parseJsonBody(contentType, bodyText) {
  return isJsonContentType(contentType) ? parseJsonObject(bodyText) : asPlainObject(undefined);
}

function errorDataOf(body) {
  return asPlainObject(asPlainObject(body.error).data);
}

const RPC_ERROR_KIND_BY_CODE = new Map([[JSON_RPC_ERROR_CODES.invalidParams, 'invalid-arguments']]);

function kindOfRpcError(rpcError) {
  return RPC_ERROR_KIND_BY_CODE.get(asPlainObject(rpcError).code) ?? 'rpc-error';
}

function kindOfResultBody(body) {
  return 'result' in body ? 'result' : 'unexpected';
}

function kindOfSuccessBody(body) {
  return 'error' in body ? kindOfRpcError(body.error) : kindOfResultBody(body);
}

function kindOfUnauthorized(body) {
  const data = errorDataOf(body);
  if (data.error_description === EXPIRED_TOKEN_DESCRIPTION) return 'expired-token';
  return data.error === 'invalid_token' ? 'refused-credential' : 'unexpected';
}

function kindOfBadRequest(body) {
  return errorDataOf(body).error === MISSING_TENANT_ERROR ? 'missing-tenant' : 'unexpected';
}

function kindOfForbidden(body) {
  return asPlainObject(body.error).message === STAGE_MISMATCH_MESSAGE ? 'stage-mismatch' : 'unexpected';
}

const KIND_BY_HTTP_STATUS = new Map([
  [200, kindOfSuccessBody],
  [202, () => 'accepted'],
  [400, kindOfBadRequest],
  [401, kindOfUnauthorized],
  [403, kindOfForbidden],
]);

export function classifyFacadeResponse({ httpStatus, contentType, bodyText }) {
  const body = parseJsonBody(contentType, bodyText);
  const kindOf = KIND_BY_HTTP_STATUS.get(httpStatus) ?? (() => 'unexpected');
  return { kind: kindOf(body), httpStatus, result: body.result, rpcError: body.error };
}

export function requestsSearchSkill(result) {
  if (result?.isError !== true) return false;
  const content = asPlainObject(result.structuredContent);
  const action = asPlainObject(content.nextAction);
  if (content.status !== 'validation_failed' || action.type !== 'request_input') return false;
  if (!Array.isArray(action.fields) || action.fields.length !== 1) return false;
  const field = asPlainObject(action.fields[0]);
  return field.name === 'skills' && typeof field.prompt === 'string';
}
