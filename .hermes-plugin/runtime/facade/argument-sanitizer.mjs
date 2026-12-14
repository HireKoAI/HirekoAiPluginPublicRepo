// The facade derives tenant and stage from the signed-in session and the URL. The proxy never forwards
// a model-supplied tenant or stage, and hides both from the tool schemas the model sees.
import { asPlainObject } from '../mcp-stdio/json-rpc.mjs';

const SESSION_DERIVED_ARGUMENT_NAMES = new Set(['tenant', 'stage']);

function isModelSettable(argumentName) {
  return !SESSION_DERIVED_ARGUMENT_NAMES.has(argumentName);
}

export function droppedArgumentNames(toolArguments) {
  return Object.keys(asPlainObject(toolArguments)).filter((argumentName) => !isModelSettable(argumentName));
}

export function withoutTenantAndStage(toolArguments) {
  const keptEntries = Object.entries(asPlainObject(toolArguments)).filter(([argumentName]) => isModelSettable(argumentName));
  return Object.fromEntries(keptEntries);
}

function requiredWithoutTenantAndStage(requiredNames) {
  return Array.isArray(requiredNames) ? { required: requiredNames.filter(isModelSettable) } : {};
}

export function schemaWithoutTenantAndStage(inputSchema) {
  const schema = asPlainObject(inputSchema);
  return {
    type: 'object',
    ...schema,
    properties: withoutTenantAndStage(schema.properties),
    ...requiredWithoutTenantAndStage(schema.required),
  };
}
