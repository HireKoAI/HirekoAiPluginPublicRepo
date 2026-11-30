import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { startBrowserLogin } from '../index.mjs';

const origin = 'https://recruiter-callback-test.beta.hireko.ai';
const accessToken = 'test-access+with/slash=and&symbols';

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { connection: 'close', ...options.headers }
  });
  return { status: response.status, headers: response.headers, body: await response.text() };
}

async function withLogin(check) {
  const previousHome = process.env.HIREKO_HOME;
  const home = await mkdtemp(path.join(os.tmpdir(), 'hireko-callback-test-'));
  process.env.HIREKO_HOME = home;
  let onOpen, onError;
  const opened = new Promise((resolve, reject) => { onOpen = resolve; onError = reject; });
  const login = startBrowserLogin('callback-test', 'beta', {
    openBrowser: onOpen,
    listenPort: 8793,
    timeoutMs: 2000
  });
  // Observe failures even when an HTTP assertion fails before awaiting the login.
  login.catch(onError);
  try {
    const url = new URL(await opened);
    assert.equal(url.origin, origin);
    const state = url.searchParams.get('state');
    const port = Number(state.split('.')[1]);
    const callback = `http://127.0.0.1:${port}/oauth/callback`;
    await check({ callback, state, home });
    assert.equal((await login).success, true);
    const saved = JSON.parse(await readFile(path.join(home, 'credentials/callback-test.json'), 'utf8'));
    assert.equal(saved.accessToken, accessToken);
  } finally {
    await login.catch(() => {});
    if (previousHome === undefined) delete process.env.HIREKO_HOME;
    else process.env.HIREKO_HOME = previousHome;
    await rm(home, { recursive: true, force: true });
  }
}

function postForm(callback, state, fields = {}) {
  return request(callback, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', origin },
    body: new URLSearchParams({ state, access_token: accessToken, ...fields }).toString()
  });
}

test('accepts the dashboard form POST and persists refresh tokens', async () => {
  await withLogin(async ({ callback, state, home }) => {
    const response = await postForm(callback, state, { refresh_token: 'test-refresh', expires_in: '3600' });
    assert.equal(response.status, 200);
    assert.match(response.body, /Login Successful/);
    assert.equal(response.headers.get('access-control-allow-origin'), origin);
    const saved = JSON.parse(await readFile(path.join(home, 'credentials/callback-test.json'), 'utf8'));
    assert.equal(saved.refreshToken, 'test-refresh');
    assert.ok(saved.expiresAt > Date.now() + 3500 * 1000);
  });
});

test('accepts the dashboard GET fallback and clears token parameters from browser history', async () => {
  await withLogin(async ({ callback, state }) => {
    const query = new URLSearchParams({ state, access_token: accessToken });
    const response = await request(`${callback}?${query}`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
    assert.match(response.body, /history\.replaceState/);
    assert.ok(!response.body.includes(accessToken));
  });
});

for (const field of ['accessToken', 'access_token']) {
  test(`continues accepting JSON callbacks with ${field}`, async () => {
    await withLogin(async ({ callback, state }) => {
      const response = await request(callback, {
        method: 'POST',
        headers: { 'content-type': 'application/json; charset=utf-8', origin },
        body: JSON.stringify({ state, [field]: accessToken })
      });
      assert.equal(response.status, 200);
    });
  });
}

test('rejects invalid callbacks without ending the pending login', async () => {
  await withLogin(async ({ callback, state, home }) => {
    assert.equal((await postForm(callback, 'stale-state')).status, 400);
    const query = new URLSearchParams({ state: 'stale-state', access_token: accessToken });
    assert.equal((await request(`${callback}?${query}`)).status, 400);
    assert.equal((await request(callback)).status, 400);
    assert.equal((await postForm(callback, state, { access_token: '' })).status, 400);
    assert.equal((await request(callback, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: '{invalid-json'
    })).status, 400);
    assert.equal((await request(callback, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: 'null'
    })).status, 400);
    assert.equal((await request(callback, { method: 'PUT' })).status, 405);
    assert.equal((await request(callback.replace('/oauth/callback', '/unrelated'))).status, 404);
    assert.deepEqual(await readdir(home), []);
    assert.equal((await postForm(callback, state)).status, 200);
  });
});

test('handles callback and ping browser preflights without consuming the login', async () => {
  await withLogin(async ({ callback, state }) => {
    for (const endpoint of [callback, callback.replace('/callback', '/ping')]) {
      const response = await request(endpoint, {
        method: 'OPTIONS',
        headers: {
          origin,
          'access-control-request-method': endpoint === callback ? 'POST' : 'GET',
          'access-control-request-headers': 'content-type',
          'access-control-request-private-network': 'true'
        }
      });
      assert.equal(response.status, 204);
      assert.equal(response.headers.get('access-control-allow-origin'), origin);
      assert.equal(response.headers.get('access-control-allow-private-network'), 'true');
      assert.match(response.headers.get('access-control-allow-methods'), /GET.*POST.*OPTIONS/);
    }
    const ping = await request(callback.replace('/callback', '/ping'), { headers: { origin } });
    assert.equal(ping.status, 200);
    assert.equal((await postForm(callback, state)).status, 200);
  });
});

test('explains a missing callback on timeout and releases the listener', async () => {
  await assert.rejects(startBrowserLogin('callback-test', 'beta', {
    openBrowser: () => {}, listenPort: 8793, timeoutMs: 50
  }), /No valid callback.*same computer/);
  await withLogin(async ({ callback, state }) => {
    assert.equal((await postForm(callback, state)).status, 200);
  });
});
