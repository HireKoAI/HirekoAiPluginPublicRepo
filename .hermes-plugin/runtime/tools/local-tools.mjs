// Tools answered by the proxy itself: sign in, sign-in status, sign out and the settings console.
import { normalizeTenantName } from '../config/tenant-name.mjs';
import { HirekoUserError } from '../errors/hireko-errors.mjs';
import { textResult } from './tool-results.mjs';

export const LOCAL_TOOL_NAMES = Object.freeze(['login', 'status', 'logout', 'open_console']);

const NO_ARGUMENTS_SCHEMA = Object.freeze({ type: 'object', properties: {}, additionalProperties: false });

const LOCAL_TOOL_DEFINITIONS = Object.freeze([
  {
    name: 'login',
    description: 'Sign in to Hireko in the browser. Pass only the company name (optional when it was chosen at install). Hireko tools appear after sign-in; if they do not, restart the client once.',
    inputSchema: {
      type: 'object',
      properties: { tenant: { type: 'string', description: 'Your Hireko company name. For example, use acme if your recruiter site address starts with recruiter-acme. Omit it to use the company chosen at install.' } },
      additionalProperties: false,
    },
  },
  { name: 'status', description: 'Show whether you are signed in to Hireko, the company, the package stage and when the sign-in expires.', inputSchema: NO_ARGUMENTS_SCHEMA },
  { name: 'logout', description: 'Sign out of Hireko and remove the stored sign-in from this computer.', inputSchema: NO_ARGUMENTS_SCHEMA },
  { name: 'open_console', description: 'Open the local Hireko settings page in the browser (sign in, sign out, status).', inputSchema: NO_ARGUMENTS_SCHEMA },
]);

function loginTenant(toolArguments, installTenant) {
  const requestedTenant = toolArguments?.tenant;
  if (typeof requestedTenant === 'string' && requestedTenant.trim()) return normalizeTenantName(requestedTenant);
  if (installTenant) return installTenant;
  throw new HirekoUserError('Which Hireko company? Pass the company name: the <company> part of your recruiter site address (recruiter-<company>...).');
}

async function login(localToolsContext, toolArguments) {
  const { sessionManager, packageConfig, installTenant } = localToolsContext;
  const storedSession = await sessionManager.signIn(loginTenant(toolArguments, installTenant));
  return textResult({
    signedIn: true,
    tenant: storedSession.tenant,
    stage: packageConfig.stage,
    expiresAtEpochMilliseconds: storedSession.expiresAtEpochMilliseconds,
    nextStep: 'The Hireko tools are loading into the tool list. If they do not appear, restart the client once.',
  });
}

async function status(localToolsContext) {
  const { sessionManager, consoleServer, packageConfig, toolCatalog } = localToolsContext;
  const sessionStatus = await sessionManager.status();
  return textResult({
    signedIn: sessionStatus.signedIn,
    ...(!sessionStatus.signedIn && { nextStep: 'Connect to Hireko to continue. Use the login tool to sign in with your company.' }),
    tenant: sessionStatus.tenant,
    stage: packageConfig.stage,
    expiresAtEpochMilliseconds: sessionStatus.expiresAtEpochMilliseconds,
    tokenStore: sessionStatus.tokenStore,
    consoleUrl: consoleServer.currentUrl(),
    facadeToolCount: toolCatalog.current().length,
    packageVersion: packageConfig.packageVersion,
  });
}

async function logout(localToolsContext) {
  await localToolsContext.sessionManager.signOut();
  return textResult({ signedIn: false, stage: localToolsContext.packageConfig.stage });
}

async function openConsole(localToolsContext) {
  return textResult({ consoleUrl: await localToolsContext.consoleServer.open() });
}

const LOCAL_TOOL_HANDLERS = new Map([
  ['login', login],
  ['status', status],
  ['logout', logout],
  ['open_console', openConsole],
]);

export function createLocalTools({ sessionManager, consoleServer, packageConfig, toolCatalog, installTenant }) {
  const localToolsContext = { sessionManager, consoleServer, packageConfig, toolCatalog, installTenant };
  return {
    definitions: () => LOCAL_TOOL_DEFINITIONS,
    call: (toolName, toolArguments) => LOCAL_TOOL_HANDLERS.get(toolName)(localToolsContext, toolArguments),
  };
}
