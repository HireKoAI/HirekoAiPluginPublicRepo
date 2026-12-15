// Reads the sign-in hand-off the recruiter dashboard sends to the loopback
// listener, and renders the small pages the browser shows afterwards.
// The pages never contain a credential value.

const DEFAULT_EXPIRES_IN_SECONDS = 3600;
const FORM_CONTENT_TYPE_PATTERN = /^\s*application\/x-www-form-urlencoded\b/i;

const CALLBACK_FIELD_ALIASES = {
  state: ['state'],
  accessToken: ['access_token', 'accessToken'],
  idToken: ['id_token', 'idToken'],
  refreshToken: ['refresh_token', 'refreshToken'],
  expiresIn: ['expires_in', 'expiresIn'],
};

const ABSENT_VALUES = [undefined, null, ''];

const HTML_ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// POST only: a session never travels in a URL (the dashboard posts by fetch, or by a top-level form POST).
const PAYLOAD_READERS_BY_METHOD = {
  POST: ({ contentType, bodyText }) => postBodyReaderFor(contentType)(bodyText),
};

export function readCallbackFields(callbackRequest) {
  const payload = readPayload(callbackRequest);
  return {
    state: firstStringValue(payload, CALLBACK_FIELD_ALIASES.state),
    tokens: callbackTokensFrom(payload),
  };
}

export function successPage(tenant) {
  return pageDocument('Signed in to Hireko', [
    `You are signed in to Hireko for <b>${escapeHtml(tenant)}</b>.`,
    'You can close this tab and go back to your assistant.',
  ]);
}

export function failurePage(reason) {
  return pageDocument('Hireko sign-in did not finish', [
    escapeHtml(reason),
    'Start a new sign-in from your assistant and use the new browser tab it opens.',
  ]);
}

function readPayload(callbackRequest) {
  const payloadReader = PAYLOAD_READERS_BY_METHOD[callbackRequest.method] ?? readNoPayload;
  return payloadReader(callbackRequest);
}

function readNoPayload() {
  return new Map();
}

function postBodyReaderFor(contentType) {
  return FORM_CONTENT_TYPE_PATTERN.test(String(contentType)) ? readFormBody : readJsonBody;
}

function readFormBody(bodyText) {
  return new Map(new URLSearchParams(bodyText));
}

function readJsonBody(bodyText) {
  try {
    return new Map(Object.entries(Object(JSON.parse(bodyText))));
  } catch {
    return new Map();
  }
}

function callbackTokensFrom(payload) {
  const accessToken = firstStringValue(payload, CALLBACK_FIELD_ALIASES.accessToken);
  return accessToken === undefined ? undefined : completeTokens(payload, accessToken);
}

function completeTokens(payload, accessToken) {
  return {
    accessToken,
    idToken: firstStringValue(payload, CALLBACK_FIELD_ALIASES.idToken),
    refreshToken: firstStringValue(payload, CALLBACK_FIELD_ALIASES.refreshToken),
    expiresInSeconds: expiresInSecondsFrom(payload),
  };
}

function firstStringValue(payload, aliases) {
  return aliases.map((alias) => payload.get(alias)).find(isNonEmptyString);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function expiresInSecondsFrom(payload) {
  const expiresIn = Number(CALLBACK_FIELD_ALIASES.expiresIn.map((alias) => payload.get(alias)).find(isPresent));
  return isPositiveFiniteNumber(expiresIn) ? expiresIn : DEFAULT_EXPIRES_IN_SECONDS;
}

function isPositiveFiniteNumber(value) {
  return Number.isFinite(value) && value > 0;
}

function isPresent(value) {
  return !ABSENT_VALUES.includes(value);
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}

function pageDocument(title, paragraphs) {
  return [
    '<!DOCTYPE html>',
    '<html lang="en"><head><meta charset="utf-8">',
    '<meta name="referrer" content="no-referrer">',
    `<title>${title}</title>`,
    "<script>history.replaceState(null, '', '/oauth/callback');</script>",
    '</head><body style="font-family: sans-serif; text-align: center; padding: 48px;">',
    `<h2>${title}</h2>`,
    ...paragraphs.map((paragraph) => `<p>${paragraph}</p>`),
    '</body></html>',
  ].join('\n');
}
