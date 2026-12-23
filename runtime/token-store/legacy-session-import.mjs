// One-time move of a session saved by the earlier Hermes plugin
// (<credentialsDirectory>/<tenant>.json) into the current token store.
// The legacy file carries no Cognito region or client id, so both are read
// from the access token's own claims (iss and client_id) and validated.
// The legacy file is deleted only after the session was saved.

import { join } from 'node:path';
import { authFailureDetails } from '../logging/logger.mjs';

const LEGACY_FILE_NAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.json$/;
const COGNITO_ISSUER_HOST_PATTERN = /^cognito-idp\.(?<region>[a-z]{2}(?:-[a-z]+)+-\d)\.amazonaws\.com$/;
const CLIENT_ID_PATTERN = /^[a-z0-9]{1,128}$/;
const STORED_SESSION_SCHEMA_VERSION = 1;

export async function importLegacySession({ fileSystem, credentialsDirectory, stage, tokenStore, logger }) {
  const fileNames = (await fileSystem.listFileNames(credentialsDirectory)).filter(isLegacyFileName);
  const candidates = await Promise.all(fileNames.map((fileName) => readCandidate(fileSystem, credentialsDirectory, fileName)));
  const newestCandidate = candidates.filter((candidate) => isImportable(candidate, stage)).sort(byNewestFirst)[0];
  return newestCandidate === undefined ? false : moveIntoStore({ fileSystem, stage, tokenStore, logger }, newestCandidate);
}

function isLegacyFileName(fileName) {
  return LEGACY_FILE_NAME_PATTERN.test(fileName);
}

async function readCandidate(fileSystem, credentialsDirectory, fileName) {
  const filePath = join(credentialsDirectory, fileName);
  const legacyRecord = parseObject(await fileSystem.readText(filePath));
  return { filePath, legacyRecord, cognitoClaims: cognitoClaimsFrom(legacyRecord.accessToken) };
}

function parseObject(text) {
  try {
    return Object(JSON.parse(text));
  } catch {
    return {};
  }
}

function cognitoClaimsFrom(accessToken) {
  const claims = parseObject(Buffer.from(jwtPayloadSegment(accessToken), 'base64url').toString('utf8'));
  return { cognitoRegion: regionFromIssuer(claims.iss), cognitoClientId: claims.client_id };
}

function jwtPayloadSegment(accessToken) {
  return String(String(accessToken).split('.')[1] ?? '');
}

function regionFromIssuer(issuer) {
  return COGNITO_ISSUER_HOST_PATTERN.exec(issuerHostname(issuer))?.groups.region;
}

function issuerHostname(issuer) {
  try {
    return new URL(issuer).hostname;
  } catch {
    return '';
  }
}

function isImportable({ legacyRecord, cognitoClaims }, stage) {
  return [
    legacyRecord.stage === stage,
    typeof legacyRecord.tenant === 'string',
    typeof legacyRecord.refreshToken === 'string',
    typeof cognitoClaims.cognitoRegion === 'string',
    CLIENT_ID_PATTERN.test(String(cognitoClaims.cognitoClientId)),
  ].every(Boolean);
}

function byNewestFirst(left, right) {
  return savedAtOf(right.legacyRecord) - savedAtOf(left.legacyRecord);
}

function savedAtOf(legacyRecord) {
  return numberOrZero(legacyRecord.savedAt ?? legacyRecord.expiresAt);
}

function numberOrZero(value) {
  return Number.isFinite(Number(value)) ? Number(value) : 0;
}

function optionalString(value) {
  return typeof value === 'string' ? value : undefined;
}

async function moveIntoStore({ fileSystem, stage, tokenStore, logger }, candidate) {
  const saved = await tokenStore.save(stage, storedSessionFrom(candidate, stage)).then(
    () => true,
    (error) => reportImportFailure(logger, error),
  );
  return saved && removeLegacyFile(fileSystem, candidate.filePath, logger);
}

function reportImportFailure(logger, error) {
  logger.warn('legacy_session_import_failed', authFailureDetails(error));
  return false;
}

async function removeLegacyFile(fileSystem, filePath, logger) {
  await fileSystem.removeFile(filePath);
  logger.info('legacy_session_imported', {});
  return true;
}

function storedSessionFrom({ legacyRecord, cognitoClaims }, stage) {
  return {
    schemaVersion: STORED_SESSION_SCHEMA_VERSION,
    stage,
    tenant: legacyRecord.tenant,
    cognitoRegion: cognitoClaims.cognitoRegion,
    cognitoClientId: cognitoClaims.cognitoClientId,
    accessToken: legacyRecord.accessToken,
    idToken: optionalString(legacyRecord.idToken),
    refreshToken: legacyRecord.refreshToken,
    expiresAtEpochMilliseconds: numberOrZero(legacyRecord.expiresAt),
    signedInAtEpochMilliseconds: savedAtOf(legacyRecord),
  };
}
