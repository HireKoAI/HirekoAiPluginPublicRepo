// The settings page served by the local console. Plain HTML and a small
// script; it talks only to its own /console/<key>/api/ endpoints, sending the
// console key in a header so other web pages cannot drive it.

const HTML_ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const CONSOLE_SCRIPT = `
const consoleKey = document.querySelector('meta[name="hireko-console"]').content;
const statusView = document.getElementById('status-view');
const messageView = document.getElementById('message-view');

async function callConsoleApi(apiPath, method, payload) {
  const requestInit = { method, headers: { 'Content-Type': 'application/json', 'X-Hireko-Console': consoleKey } };
  requestInit.body = JSON.stringify(payload);
  const response = await fetch('api/' + apiPath, requestInit);
  return response.json();
}

async function refreshStatus() {
  const status = await fetch('api/status').then((response) => response.json());
  statusView.textContent = JSON.stringify(status, null, 2);
}

async function runAction(actionPromise) {
  messageView.textContent = 'Working...';
  const outcome = await actionPromise;
  messageView.textContent = outcome.message;
  await refreshStatus();
}

document.getElementById('login-form').addEventListener('submit', (submitEvent) => {
  submitEvent.preventDefault();
  const tenant = document.getElementById('tenant-input').value;
  messageView.textContent = 'Finish the sign-in in the browser tab that opens.';
  runAction(callConsoleApi('login', 'POST', { tenant }));
});

document.getElementById('logout-button').addEventListener('click', () => {
  runAction(callConsoleApi('logout', 'POST', {}));
});

refreshStatus();
`;

export function renderConsolePage({ consoleToken, stage }) {
  return [
    '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8">\n<meta name="referrer" content="no-referrer">',
    `<meta name="hireko-console" content="${escapeHtml(consoleToken)}">`,
    '<title>Hireko local settings</title>',
    '</head><body style="font-family: sans-serif; max-width: 640px; margin: 40px auto;">',
    `<h2>Hireko local settings (${escapeHtml(stage)})</h2>`,
    '<form id="login-form">',
    '<label for="tenant-input">Company name, the &lt;company&gt; in recruiter-&lt;company&gt;.&lt;your Hireko domain&gt;</label><br>',
    '<input id="tenant-input" name="tenant" autocomplete="organization" required>',
    '<button type="submit">Sign in</button>',
    '</form>',
    '<p><button id="logout-button" type="button">Sign out</button></p>',
    '<p id="message-view"></p>',
    '<pre id="status-view">Loading...</pre>',
    `<script>${CONSOLE_SCRIPT}</script>`,
    '</body></html>',
  ].join('\n');
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}
