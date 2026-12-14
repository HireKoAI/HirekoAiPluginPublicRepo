// The facade tool list, cached on disk per stage so a host that ignores tools/list_changed
// still sees the Hireko tools on its next start.
import path from 'node:path';
import { asPlainObject } from '../mcp-stdio/json-rpc.mjs';

const CACHE_SCHEMA_VERSION = 1;
const CACHE_FILE_MODE = 0o600;
const CACHE_DIRECTORY_MODE = 0o700;

function isToolDefinition(candidateTool) {
  return typeof asPlainObject(candidateTool).name === 'string';
}

function toolsInCache(parsedCache) {
  const cachedTools = asPlainObject(parsedCache).tools;
  return Array.isArray(cachedTools) ? cachedTools.filter(isToolDefinition) : [];
}

function parseCacheText(catalogContext, cacheText) {
  try {
    return toolsInCache(JSON.parse(cacheText));
  } catch {
    catalogContext.logger.warn('tool-catalog-cache-unreadable', { cacheFilePath: catalogContext.cacheFilePath });
    return [];
  }
}

async function loadCache(catalogContext) {
  const cacheText = await catalogContext.fileSystem.readText(catalogContext.cacheFilePath);
  catalogContext.tools = cacheText === undefined ? [] : parseCacheText(catalogContext, cacheText);
}

async function writeCache({ fileSystem, cacheFilePath }, tools) {
  await fileSystem.ensureDirectory(path.dirname(cacheFilePath), { directoryMode: CACHE_DIRECTORY_MODE });
  const cacheText = JSON.stringify({ schemaVersion: CACHE_SCHEMA_VERSION, tools });
  await fileSystem.writeTextAtomic(cacheFilePath, cacheText, { fileMode: CACHE_FILE_MODE });
}

async function replaceTools(catalogContext, tools) {
  catalogContext.tools = tools.filter(isToolDefinition);
  try {
    await writeCache(catalogContext, catalogContext.tools);
  } catch (error) {
    catalogContext.logger.warn('tool-catalog-cache-write-failed', { errorMessage: error.message });
  }
}

export function createToolCatalog({ fileSystem, cacheFilePath, logger }) {
  const catalogContext = { fileSystem, cacheFilePath, logger, tools: [] };
  return {
    load: () => loadCache(catalogContext),
    current: () => catalogContext.tools,
    replace: (tools) => replaceTools(catalogContext, tools),
  };
}
