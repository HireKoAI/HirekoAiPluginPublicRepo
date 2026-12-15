// Streamable HTTP client for the facade: POST with a JSON body, JSON responses only.
// There is deliberately no GET code path: the facade answers GET with 405 and offers no SSE stream.
import { FacadeTimeoutError, FacadeUnreachableError } from '../errors/hireko-errors.mjs';
import { optionalField } from '../mcp-stdio/json-rpc.mjs';
import { classifyFacadeResponse } from './response-classifier.mjs';

function errorForFailedFetch(fetchError, timeoutMilliseconds) {
  const isTimeout = fetchError.name === 'TimeoutError';
  return isTimeout ? new FacadeTimeoutError(timeoutMilliseconds) : new FacadeUnreachableError(fetchError.message);
}

async function readResponse(response) {
  return {
    httpStatus: response.status,
    contentType: response.headers.get('content-type'),
    mcpSessionId: response.headers.get('mcp-session-id'),
    bodyText: await response.text(),
  };
}

async function postAndRead({ fetchFunction, timeoutMilliseconds }, { url, headers, message }) {
  const requestInit = { method: 'POST', headers, body: JSON.stringify(message), signal: AbortSignal.timeout(timeoutMilliseconds) };
  try {
    return await readResponse(await fetchFunction(url, requestInit));
  } catch (fetchError) {
    throw errorForFailedFetch(fetchError, timeoutMilliseconds);
  }
}

async function postJsonRpc(transportContext, request) {
  const response = await postAndRead(transportContext, request);
  const outcome = classifyFacadeResponse(response);
  transportContext.logger.info('facade-response', { method: request.message.method, httpStatus: response.httpStatus, kind: outcome.kind });
  return { ...outcome, ...optionalField('mcpSessionId', response.mcpSessionId) };
}

export function createFacadeTransport({ fetchFunction, timeoutMilliseconds, logger }) {
  const transportContext = { fetchFunction, timeoutMilliseconds, logger };
  return { postJsonRpc: (request) => postJsonRpc(transportContext, request) };
}
