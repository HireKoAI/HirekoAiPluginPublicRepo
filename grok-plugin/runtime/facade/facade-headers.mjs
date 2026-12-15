// Headers sent on every request to the Hireko facade (docs/mcp-client-contract.md section 3).
// AuthorizationTenant always equals the {tenant} path segment, because both come from the signed-in session.
import { optionalField } from '../mcp-stdio/json-rpc.mjs';

export function buildFacadeHeaders({ credentials, mcpSessionId, protocolVersion }) {
  return {
    Authorization: `Bearer ${credentials.accessToken}`,
    AuthorizationTenant: credentials.tenant,
    AuthorizationRegion: credentials.cognitoRegion,
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'MCP-Protocol-Version': protocolVersion,
    ...optionalField('Mcp-Session-Id', mcpSessionId),
  };
}
