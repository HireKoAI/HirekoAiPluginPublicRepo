// MCP CallToolResult builders and the error-to-text mapping the model sees.
import { HirekoError } from '../errors/hireko-errors.mjs';

function textOf(value) {
  return typeof value === 'string' ? value : JSON.stringify(value, null, 2);
}

export function textResult(value) {
  return { content: [{ type: 'text', text: textOf(value) }] };
}

export function errorResult(message) {
  return { content: [{ type: 'text', text: message }], isError: true };
}

function unexpectedErrorMessage(error) {
  return `The Hireko local proxy hit an unexpected error: ${String(error instanceof Error ? error.message : error)}`;
}

export function userFacingMessageFor(error) {
  return error instanceof HirekoError ? error.message : unexpectedErrorMessage(error);
}
