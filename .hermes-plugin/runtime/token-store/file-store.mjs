// Session storage in a private file for systems without the macOS Keychain:
// <credentialsDirectory>/local-proxy.<stage>.json, mode 0600, inside a 0700
// directory, written to a temporary file first and then renamed into place.

import { join } from 'node:path';

const PRIVATE_FILE_MODE = 0o600;
const PRIVATE_DIRECTORY_MODE = 0o700;

export function createFileStore({ fileSystem, credentialsDirectory }) {
  const store = { fileSystem, credentialsDirectory };
  return {
    load: (stage) => loadSession(store, stage),
    save: (stage, session) => saveSession(store, stage, session),
    clear: (stage) => fileSystem.removeFile(sessionFilePath(store, stage)),
  };
}

function sessionFilePath(store, stage) {
  return join(store.credentialsDirectory, `local-proxy.${stage}.json`);
}

async function loadSession(store, stage) {
  const sessionText = await store.fileSystem.readText(sessionFilePath(store, stage));
  return sessionText === undefined ? undefined : parseSession(sessionText);
}

function parseSession(sessionText) {
  try {
    return JSON.parse(sessionText);
  } catch {
    return undefined;
  }
}

async function saveSession(store, stage, session) {
  await store.fileSystem.ensureDirectory(store.credentialsDirectory, { directoryMode: PRIVATE_DIRECTORY_MODE });
  await store.fileSystem.writeTextAtomic(sessionFilePath(store, stage), JSON.stringify(session), {
    fileMode: PRIVATE_FILE_MODE,
  });
}
