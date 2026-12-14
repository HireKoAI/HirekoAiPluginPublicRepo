// Picks the session store for this computer: the macOS Keychain on darwin,
// a private 0600 file elsewhere. The first load on an empty store moves a
// session saved by the earlier Hermes plugin into it, once.

import { credentialsDirectory as credentialsDirectoryOf } from '../config/product-paths.mjs';
import { createFileStore } from './file-store.mjs';
import { createKeychainStore } from './keychain-store.mjs';
import { importLegacySession } from './legacy-session-import.mjs';

const SILENT_LOGGER = { info() {}, warn() {}, error() {} };

const STORE_BUILDERS_BY_PLATFORM = {
  darwin: ({ execFileFunction, productName }) => ({
    kind: 'macos-keychain',
    store: createKeychainStore({ execFileFunction, serviceName: `${productName}.local-proxy` }),
  }),
};

function buildFileStore({ fileSystem, credentialsDirectory }) {
  return { kind: 'file', store: createFileStore({ fileSystem, credentialsDirectory }) };
}

export function createTokenStore({ platform, execFileFunction, fileSystem, productHome, productName, logger = SILENT_LOGGER }) {
  const credentialsDirectory = credentialsDirectoryOf(productHome);
  const buildStore = STORE_BUILDERS_BY_PLATFORM[platform] ?? buildFileStore;
  const { kind, store } = buildStore({ execFileFunction, productName, fileSystem, credentialsDirectory });
  const importer = { fileSystem, credentialsDirectory, tokenStore: store, logger, attemptedStages: new Set() };
  return {
    kind,
    load: async (stage) => (await store.load(stage)) ?? importLegacyOnce(importer, stage),
    save: (stage, session) => store.save(stage, session),
    clear: (stage) => store.clear(stage),
  };
}

async function importLegacyOnce(importer, stage) {
  if (importer.attemptedStages.has(stage)) return undefined;
  importer.attemptedStages.add(stage);
  return importThenLoad(importer, stage);
}

async function importThenLoad(importer, stage) {
  const imported = await importLegacySession({ ...importer, stage });
  return imported ? importer.tokenStore.load(stage) : undefined;
}
