// Where the proxy keeps its files. HIREKO_HOME wins, then PLUGIN_DATA, then ~/.<productName>
// (the same layout the earlier Hermes package used).
import path from 'node:path';

function isNonEmptyText(value) {
  return typeof value === 'string' && value.length > 0;
}

export function resolveProductHome({ environment, homeDirectory, productName }) {
  const candidateHomes = [environment.HIREKO_HOME, environment.PLUGIN_DATA, path.join(homeDirectory, `.${productName}`)];
  return candidateHomes.find(isNonEmptyText);
}

export function credentialsDirectory(productHome) {
  return path.join(productHome, 'credentials');
}

export function credentialFilePath(productHome, stage) {
  return path.join(credentialsDirectory(productHome), `local-proxy.${stage}.json`);
}

export function toolCatalogCachePath(productHome, stage) {
  return path.join(productHome, 'local-proxy', `${stage}.tools.json`);
}
