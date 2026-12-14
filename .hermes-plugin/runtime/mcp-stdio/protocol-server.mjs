// MCP server side of the stdio connection: initialize, ping, tools/list, tools/call.
// Requests run concurrently; each response carries its request id, so order does not matter.
import {
  JSON_RPC_ERROR_CODES, asPlainObject, errorMessage, notificationMessage, resultMessage,
} from './json-rpc.mjs';

export const SUPPORTED_PROTOCOL_VERSIONS = Object.freeze(['2025-06-18', '2025-03-26', '2024-11-05']);

const SERVER_INSTRUCTIONS = 'Hireko recruiter tools. If signed out, tell the recruiter directly: “Connect to Hireko to continue.” Offer to sign in now. For service outages or a denied action, show the returned error and next step. Use the login tool with the recruiter’s company name. Check the sign-in with status and sign out with logout. Never pass tenant or stage arguments: the proxy adds the signed-in company and the package stage itself.';

function negotiatedProtocolVersion(requestedVersion) {
  return SUPPORTED_PROTOCOL_VERSIONS.includes(requestedVersion) ? requestedVersion : SUPPORTED_PROTOCOL_VERSIONS[0];
}

function hasMethod(message) {
  return typeof asPlainObject(message).method === 'string';
}

function hasId(message) {
  return ['string', 'number'].includes(typeof asPlainObject(message).id);
}

const MESSAGE_KIND_BY_SHAPE = {
  true: { true: 'request', false: 'notification' },
  false: { true: 'response', false: 'invalid' },
};

function messageKindOf(message) {
  return MESSAGE_KIND_BY_SHAPE[hasMethod(message)][hasId(message)];
}

async function answerInitialize(serverContext, message) {
  serverContext.serverState.clientInitialized = true;
  const protocolVersion = negotiatedProtocolVersion(asPlainObject(message.params).protocolVersion);
  const capabilities = { tools: { listChanged: true } };
  return resultMessage(message.id, { protocolVersion, capabilities, serverInfo: serverContext.serverInfo, instructions: SERVER_INSTRUCTIONS });
}

async function answerToolsList(serverContext, message) {
  return resultMessage(message.id, { tools: await serverContext.toolRouter.listTools() });
}

async function answerToolsCall(serverContext, message) {
  const params = asPlainObject(message.params);
  if (typeof params.name !== 'string') {
    return errorMessage(message.id, JSON_RPC_ERROR_CODES.invalidParams, 'tools/call needs params.name (string)');
  }
  return resultMessage(message.id, await serverContext.toolRouter.callTool(params.name, asPlainObject(params.arguments)));
}

async function answerUnknownMethod(serverContext, message) {
  return errorMessage(message.id, JSON_RPC_ERROR_CODES.methodNotFound, `method not found: ${message.method}`);
}

const REQUEST_HANDLERS = new Map([
  ['initialize', answerInitialize],
  ['ping', async (serverContext, message) => resultMessage(message.id, {})],
  ['tools/list', answerToolsList],
  ['tools/call', answerToolsCall],
]);

function requestHandlerFor(method) {
  return REQUEST_HANDLERS.get(method) ?? answerUnknownMethod;
}

async function answerRequest(serverContext, message) {
  try {
    serverContext.transport.send(await requestHandlerFor(message.method)(serverContext, message));
  } catch (error) {
    serverContext.logger.error('request-failed', { method: message.method, errorName: error.name, errorMessage: error.message });
    serverContext.transport.send(errorMessage(message.id, JSON_RPC_ERROR_CODES.internalError, 'internal error'));
  }
}

const HANDLERS_BY_MESSAGE_KIND = {
  request: answerRequest,
  notification: async (serverContext, message) => serverContext.logger.info('client-notification', { method: message.method }),
  response: async (serverContext) => serverContext.logger.info('client-response-ignored'),
  invalid: async (serverContext) => serverContext.logger.warn('client-message-invalid'),
};

function notifyToolsChanged(serverContext) {
  return serverContext.serverState.clientInitialized
    && serverContext.transport.send(notificationMessage('notifications/tools/list_changed'));
}

export function createProtocolServer({ transport, toolRouter, serverInfo, logger }) {
  const serverContext = { transport, toolRouter, serverInfo, logger, serverState: { clientInitialized: false } };
  return {
    handleMessage: (message) => HANDLERS_BY_MESSAGE_KIND[messageKindOf(message)](serverContext, message),
    notifyToolsChanged: () => notifyToolsChanged(serverContext),
  };
}
