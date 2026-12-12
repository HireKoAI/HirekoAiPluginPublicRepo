// The only module that touches the real file system. Everything else receives this adapter.
import { promises as fileSystemPromises } from 'node:fs';
import { randomUUID } from 'node:crypto';

const MISSING_ENTRY_CODE = 'ENOENT';

function fallbackWhenMissing(error, fallbackValue) {
  if (error.code !== MISSING_ENTRY_CODE) {
    throw error;
  }
  return fallbackValue;
}

async function valueUnlessMissing(operation, fallbackValue) {
  try {
    return await operation();
  } catch (error) {
    return fallbackWhenMissing(error, fallbackValue);
  }
}

async function writeThenRename(temporaryPath, targetPath, text, fileMode) {
  await fileSystemPromises.writeFile(temporaryPath, text, { encoding: 'utf8', mode: fileMode });
  await fileSystemPromises.chmod(temporaryPath, fileMode);
  await fileSystemPromises.rename(temporaryPath, targetPath);
}

function removeFile(filePath) {
  return valueUnlessMissing(() => fileSystemPromises.unlink(filePath), undefined);
}

async function writeTextAtomic(targetPath, text, { fileMode }) {
  const temporaryPath = `${targetPath}.${randomUUID()}.tmp`;
  try {
    await writeThenRename(temporaryPath, targetPath, text, fileMode);
  } catch (error) {
    await removeFile(temporaryPath);
    throw error;
  }
}

async function ensureDirectory(directoryPath, { directoryMode }) {
  await fileSystemPromises.mkdir(directoryPath, { recursive: true, mode: directoryMode });
  await fileSystemPromises.chmod(directoryPath, directoryMode);
}

export function createNodeFileSystem() {
  return {
    readText: (filePath) => valueUnlessMissing(() => fileSystemPromises.readFile(filePath, 'utf8'), undefined),
    writeTextAtomic,
    ensureDirectory,
    removeFile,
    listFileNames: (directoryPath) => valueUnlessMissing(() => fileSystemPromises.readdir(directoryPath), []),
  };
}
