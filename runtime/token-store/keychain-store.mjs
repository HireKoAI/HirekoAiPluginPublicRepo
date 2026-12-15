// Session storage in the macOS login Keychain through the `security` tool.
// The session JSON is split into chunks of chunkBytes, each stored as one
// generic password (account <stage>.<chunkIndex>). Writes go through
// `security -i` with the commands on standard input, so no secret is ever
// a process argument. Reads use find-generic-password -w, whose secret
// arrives on standard output.

const SECURITY_COMMAND = 'security';
const MAXIMUM_CHUNK_COUNT = 64;
const SECURITY_OUTPUT_LIMIT_BYTES = 1048576;

export function createKeychainStore({ execFileFunction, serviceName, chunkBytes = 1536 }) {
  const keychain = { execFileFunction, serviceName, chunkBytes };
  return {
    load: (stage) => loadSession(keychain, stage),
    save: (stage, session) => saveSession(keychain, stage, session),
    clear: (stage) => clearSession(keychain, stage),
  };
}

async function loadSession(keychain, stage) {
  const encodedChunks = await readChunks(keychain, stage, 0, []);
  return encodedChunks.length === 0 ? undefined : decodeSession(encodedChunks);
}

async function saveSession(keychain, stage, session) {
  const previousChunkCount = (await readChunks(keychain, stage, 0, [])).length;
  const encodedChunks = encodeSession(session, keychain.chunkBytes);
  const addCommands = encodedChunks.map((encodedChunk, chunkIndex) =>
    addPasswordCommand(keychain.serviceName, accountName(stage, chunkIndex), encodedChunk),
  );
  const deleteCommands = chunkIndexesFrom(encodedChunks.length, previousChunkCount).map((chunkIndex) =>
    deletePasswordCommand(keychain.serviceName, accountName(stage, chunkIndex)),
  );
  await runSecurity(keychain.execFileFunction, ['-i'], scriptFrom([...addCommands, ...deleteCommands]));
}

async function clearSession(keychain, stage) {
  const previousChunkCount = (await readChunks(keychain, stage, 0, [])).length;
  const deleteCommands = chunkIndexesFrom(0, previousChunkCount).map((chunkIndex) =>
    deletePasswordCommand(keychain.serviceName, accountName(stage, chunkIndex)),
  );
  await runSecurity(keychain.execFileFunction, ['-i'], scriptFrom(deleteCommands));
}

async function readChunks(keychain, stage, chunkIndex, collectedChunks) {
  const encodedChunk = await readChunkWithinLimit(keychain, stage, chunkIndex);
  return encodedChunk === undefined
    ? collectedChunks
    : readChunks(keychain, stage, chunkIndex + 1, [...collectedChunks, encodedChunk]);
}

function readChunkWithinLimit(keychain, stage, chunkIndex) {
  return chunkIndex < MAXIMUM_CHUNK_COUNT ? readChunk(keychain, stage, chunkIndex) : Promise.resolve(undefined);
}

function readChunk(keychain, stage, chunkIndex) {
  const findArguments = ['find-generic-password', '-s', keychain.serviceName, '-a', accountName(stage, chunkIndex), '-w'];
  return runSecurity(keychain.execFileFunction, findArguments, '').then(
    (standardOutput) => standardOutput.trim(),
    (error) => {
      if (error.code === 44) return undefined;
      throw error;
    },
  );
}

function accountName(stage, chunkIndex) {
  return `${stage}.${chunkIndex}`;
}

function encodeSession(session, chunkBytes) {
  const sessionBytes = Buffer.from(JSON.stringify(session), 'utf8');
  const chunkCount = Math.ceil(sessionBytes.length / chunkBytes);
  return chunkIndexesFrom(0, chunkCount).map((chunkIndex) =>
    sessionBytes.subarray(chunkIndex * chunkBytes, (chunkIndex + 1) * chunkBytes).toString('base64url'),
  );
}

function decodeSession(encodedChunks) {
  const sessionBytes = Buffer.concat(encodedChunks.map((encodedChunk) => Buffer.from(encodedChunk, 'base64url')));
  try {
    return JSON.parse(sessionBytes.toString('utf8'));
  } catch {
    return undefined;
  }
}

function chunkIndexesFrom(firstIndex, endIndex) {
  return Array.from({ length: Math.max(0, endIndex - firstIndex) }, (unused, offset) => firstIndex + offset);
}

function addPasswordCommand(serviceName, account, encodedChunk) {
  return ['add-generic-password', '-U', '-s', serviceName, '-a', account, '-w', encodedChunk].join(' ');
}

function deletePasswordCommand(serviceName, account) {
  return ['delete-generic-password', '-s', serviceName, '-a', account].join(' ');
}

function scriptFrom(commands) {
  return commands.map((command) => `${command}\n`).join('');
}

function runSecurity(execFileFunction, commandArguments, standardInputText) {
  return new Promise((resolve, reject) => {
    const child = execFileFunction(
      SECURITY_COMMAND,
      commandArguments,
      { encoding: 'utf8', maxBuffer: SECURITY_OUTPUT_LIMIT_BYTES },
      (error, standardOutput) => settleSecurityRun({ resolve, reject }, error, standardOutput),
    );
    child.stdin.end(standardInputText);
  });
}

function settleSecurityRun(settlers, error, standardOutput) {
  if (error == null) return settlers.resolve(String(standardOutput));
  return settlers.reject(error);
}
