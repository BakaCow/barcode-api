import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const source = await fs.readFile(new URL('../web/sw.js', import.meta.url), 'utf8');

const webRoot = new URL('../web/', import.meta.url);
const fileBytes = new Map();
function asset(path) {
  const file = path.endsWith('/') ? path + 'index.html' : path;
  if (!fileBytes.has(file)) fileBytes.set(file, fs.readFile(new URL(file, webRoot)));
  return fileBytes.get(file);
}

async function assertServes(response, path) {
  assert.ok(response?.ok, path);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), await asset(path));
}

const defaultScope = 'https://example.test/scan/';
function harness(scope = defaultScope, workerSource = source, stores = new Map()) {
  const listeners = new Map();
  const state = { failURL: null, failWrite: null, overrides: new Map(), offline: false, fetched: [], claimed: false, skipped: false };
  const fetch = async request => {
    const url = typeof request === 'string' ? request : request.url;
    state.fetched.push(url);
    if (state.offline || url === state.failURL) throw new Error('Network unavailable');
    const path = './' + new URL(url).pathname.slice(new URL(scope).pathname.length);
    return new Response(state.overrides.get(path) ?? await asset(path));
  };
  const caches = {
    async open(name) {
      if (state.failRead === 'open') throw new Error('Cache unavailable');
      if (!stores.has(name)) stores.set(name, new Map());
      const items = stores.get(name);
      return {
        async match(request) {
          if (state.failRead === 'match') throw new Error('Cache lookup failed');
          return items.get(typeof request === 'string' ? request : request.url)?.clone();
        },
        async put(request, response) {
          const url = typeof request === 'string' ? request : request.url;
          if (url === state.failWrite) throw new Error('Storage quota exceeded');
          items.set(url, response);
        },
        async addAll(requests) {
          // Match Cache.addAll's all-or-nothing semantics.
          const responses = await Promise.all(requests.map(fetch));
          requests.forEach((request, index) => items.set(request.url, responses[index]));
        },
      };
    },
    async keys() { return [...stores.keys()]; },
    async delete(name) { return stores.delete(name); },
  };
  const self = {
    registration: { scope },
    clients: { async claim() { state.claimed = true; } },
    async skipWaiting() { state.skipped = true; },
    addEventListener(type, callback) { listeners.set(type, callback); },
  };
  vm.runInNewContext(workerSource, { self, caches, fetch, URL, Request, Response, crypto: webcrypto });
  async function lifecycle(type) {
    let work;
    listeners.get(type)({ waitUntil(promise) { work = promise; } });
    await work;
  }
  async function message(type) {
    let work, answer;
    listeners.get('message')({ data: { type }, ports: [{ postMessage(value) { answer = value; } }],
      waitUntil(promise) { work = promise; } });
    await work;
    return answer;
  }
  async function request(path, options = {}) {
    let response;
    listeners.get('fetch')({ request: { url: new URL(path, scope).href, method: 'GET', mode: 'cors', ...options },
      respondWith(promise) { response = promise; } });
    return response ? await response : undefined;
  }
  return { state, stores, lifecycle, message, request };
}

test('precache is complete before offline-ready; failed install never claims readiness', async () => {
  const app = harness();
  assert.equal((await app.message('OFFLINE_STATUS')).ready, false);
  app.state.failURL = 'https://example.test/scan/vendor/zxing_reader.wasm';
  await assert.rejects(app.lifecycle('install'), /Network unavailable/);
  assert.equal((await app.message('OFFLINE_STATUS')).ready, false);
  assert.equal(app.state.claimed, false);
  assert.equal([...app.stores.values()][0].size, 0);
  app.state.failURL = null;
  await app.lifecycle('install');
  const status = await app.message('OFFLINE_STATUS');
  assert.equal(status.ready, true);
  assert.deepEqual(Array.from(status.features), ['code128-lab', 'live-pos', 'integration-examples', 'camera-controls', 'comparison-benchmark']);
  assert.equal(app.state.skipped, false);
});

test('missing cached assets remove offline-ready status', async () => {
  const app = harness();
  await app.lifecycle('install');
  [...app.stores.values()][0].delete('https://example.test/scan/vendor/zxing_reader.wasm');
  assert.equal((await app.message('OFFLINE_STATUS')).ready, false);
});

for (const path of ['./independent-reader.js', './vendor/zbar/index.js', './vendor/zbar/zbar.wasm', './engine/code128-engine.js',
  './qr-geometry.js', './qr-recovery.js', './linear-signal.js', './qr-signal.js', './qr-damage.js', './frame-fusion.js']) {
  test(`independent decoder assets are required for offline readiness: ${path}`, async () => {
    const app = harness();
    app.state.failURL = new URL(path, 'https://example.test/scan/').href;
    await assert.rejects(app.lifecycle('install'), /Network unavailable/);
    assert.equal((await app.message('OFFLINE_STATUS')).ready, false);
    app.state.failURL = null;
    await app.lifecycle('install');
    assert.equal((await app.message('OFFLINE_STATUS')).ready, true);
    app.state.offline = true;
    const before = app.state.fetched.length;
    assert.ok((await app.request(path))?.ok);
    assert.equal(app.state.fetched.length, before);
    [...app.stores.values()][0].delete(new URL(path, 'https://example.test/scan/').href);
    assert.equal((await app.message('OFFLINE_STATUS')).ready, false);
  });
}

test('explicit repair restores files after partial cache eviction', async () => {
  const app = harness();
  await app.lifecycle('install');
  const items = [...app.stores.values()][0];
  const total = items.size;
  items.delete('https://example.test/scan/vendor/zxing_reader.wasm');
  items.delete('https://example.test/scan/index.html');
  assert.equal((await app.message('OFFLINE_STATUS')).ready, false);
  const repaired = await app.message('REPAIR_OFFLINE');
  assert.equal(repaired.ready, true);
  assert.deepEqual(Array.from(repaired.features), ['code128-lab', 'live-pos', 'integration-examples', 'camera-controls', 'comparison-benchmark']);
  assert.equal(repaired.error, undefined);
  assert.equal(items.size, total);
  app.state.offline = true;
  await assertServes(await app.request('./', { mode: 'navigate' }), './index.html');
  await assertServes(await app.request('./vendor/zxing_reader.wasm'), './vendor/zxing_reader.wasm');
});

test('failed repair reports incomplete status while preserving usable cached files', async () => {
  const app = harness();
  await app.lifecycle('install');
  const items = [...app.stores.values()][0];
  items.delete('https://example.test/scan/vendor/zxing_reader.wasm');
  const before = [...items.keys()];
  app.state.failURL = 'https://example.test/scan/vendor/zxing_reader.wasm';
  const repaired = await app.message('REPAIR_OFFLINE');
  assert.equal(repaired.ready, false);
  assert.match(repaired.error, /Connect to the internet/);
  assert.deepEqual([...items.keys()], before);
  app.state.offline = true;
  await assertServes(await app.request('./', { mode: 'navigate' }), './index.html');
  await assertServes(await app.request('./app.js'), './app.js');
});

test('offline navigation and decoder assets work at a nested scope', async () => {
  const app = harness('https://example.test/barcode-api/');
  await app.lifecycle('install');
  await app.lifecycle('activate');
  app.state.offline = true;
  const before = app.state.fetched.length;
  await assertServes(await app.request('./', { mode: 'navigate' }), './index.html');
  await assertServes(await app.request('./vendor/zxing_reader.wasm'), './vendor/zxing_reader.wasm');
  assert.equal(app.state.fetched.length, before);
  assert.equal(app.state.claimed, true);
});

test('offline credits and license navigations return the document rather than the app shell', async () => {
  const app = harness();
  await app.lifecycle('install');
  app.state.offline = true;
  const before = app.state.fetched.length;
  for (const filename of ['THIRD-PARTY.txt', 'ZXING-WASM-LICENSE.txt',
    'ZXING-CPP-LICENSE.txt', 'ZXING-WASM-CPP-LICENSE.txt', 'PUBLIC-SANS-LICENSE.txt']) {
    const response = await app.request(`./vendor/${filename}`, { mode: 'navigate' });
    await assertServes(response, `./vendor/${filename}`);
  }
  assert.equal(app.state.fetched.length, before);
});

test('cached lab navigation serves lab pages rather than the main scanner shell', async () => {
  const app = harness('https://example.test/barcode-api/');
  await app.lifecycle('install');
  app.state.offline = true;
  const before = app.state.fetched.length;
  for (const path of ['./lab/', './lab/index.html']) {
    const response = await app.request(path, { mode: 'navigate' });
    await assertServes(response, path);
  }
  assert.equal(app.state.fetched.length, before);
});

test('unknown in-scope navigations pass through instead of displaying the app shell', async () => {
  const app = harness();
  await app.lifecycle('install');
  assert.equal(await app.request('./missing-page.html', { mode: 'navigate' }), undefined);
  app.state.offline = true;
  assert.equal(await app.request('./unrelated/', { mode: 'navigate' }), undefined);
});

test('camera controls and comparison assets work offline without caching vendor licenses or reports', async () => {
  const app = harness();
  await app.lifecycle('install');
  app.state.offline = true;
  for (const path of ['./sdk/capture-tools.js', './sdk/controls.js', './sdk/controls.css',
    './benchmark/', './benchmark/benchmark.js', './benchmark/adapters.mjs', './benchmark/metrics.mjs', './benchmark/recorder.mjs']) {
    assert.ok((await app.request(path))?.ok, path);
  }
  for (const path of ['./vendor/scanbot.js', './benchmark/license.txt', './benchmark/results.json']) {
    assert.equal(await app.request(path), undefined, path);
  }
});

test('does not intercept APIs, writes, cross-origin, out-of-scope, or unknown assets', async () => {
  const app = harness();
  await app.lifecycle('install');
  for (const [path, options] of [
    ['https://example.test/v1/barcodes/read', { method: 'POST' }],
    ['./v1/formats', {}], ['https://other.test/app.js', {}],
    ['/other/index.html', { mode: 'navigate' }], ['./private-data.json', {}],
    ['./app.js', { method: 'POST' }],
  ]) assert.equal(await app.request(path, options), undefined);
});

test('activation only removes old caches belonging to the same app scope', async () => {
  const app = harness();
  app.stores.set('barcode-camera:https://example.test/scan/:old', new Map());
  app.stores.set('barcode-camera:https://example.test/other/:old', new Map());
  app.stores.set('another-app', new Map());
  await app.lifecycle('install');
  await app.lifecycle('activate');
  assert.equal(app.stores.has('barcode-camera:https://example.test/scan/:old'), false);
  assert.equal(app.stores.has('barcode-camera:https://example.test/other/:old'), true);
  assert.equal(app.stores.has('another-app'), true);
  await app.message('ACTIVATE_UPDATE');
  assert.equal(app.state.skipped, true);
});

test('repair rejects another release before writing any entries', async () => {
  const app = harness();
  await app.lifecycle('install');
  const items = [...app.stores.values()][0];
  const missing = new URL('styles.css', defaultScope).href;
  app.state.overrides.set('./app.js', 'new release');
  const intact = await app.message('REPAIR_OFFLINE');
  assert.ok(intact.error);
  assert.equal(intact.ready, true);
  await assertServes(await app.request('./app.js'), './app.js');
  items.delete(missing);
  const repaired = await app.message('REPAIR_OFFLINE');
  assert.ok(repaired.error);
  assert.equal(repaired.ready, false);
  assert.equal(items.has(missing), false);
  await assertServes(await app.request('./app.js'), './app.js');
});

test('a failed reinstall leaves the installed release usable', async () => {
  const app = harness();
  await app.lifecycle('install');
  app.state.overrides.set('./app.js', 'new release');
  await assert.rejects(app.lifecycle('install'));
  app.state.offline = true;
  await assertServes(await app.request('./app.js'), './app.js');
  assert.equal((await app.message('OFFLINE_STATUS')).ready, true);
});

for (const [request, file, options] of [
  ['./app.js?reload=1', './app.js', {}],
  ['./', './index.html', { mode: 'navigate' }],
  ['./index.html?reload=1', './index.html', { mode: 'navigate' }],
]) {
  test(`a cache miss cannot serve or store different release bytes for ${request}`, async () => {
    const app = harness();
    await app.lifecycle('install');
    const items = [...app.stores.values()][0];
    const key = new URL(file, defaultScope).href;
    items.delete(key);
    app.state.overrides.set(file, 'new release');
    app.state.overrides.set('./', 'new release');
    const response = await app.request(request, options);
    assert.equal(response?.ok, false);
    assert.notEqual(await response.text(), 'new release');
    assert.equal(items.has(key), false);
    app.state.overrides.clear();
    await assertServes(await app.request(request, options), file);
    assert.equal(items.has(key), true);
  });
}

for (const failure of ['open', 'match', 'body']) {
  test(`a cache ${failure} failure falls back only to the pinned network asset`, async () => {
    const app = harness();
    await app.message('OFFLINE_STATUS');
    const items = [...app.stores.values()][0];
    const key = new URL('index.html', defaultScope).href;
    if (failure === 'body') {
      const unreadable = new ReadableStream({
        pull(controller) { controller.error(new Error('Stored body unreadable')); },
      });
      items.set(key, new Response(unreadable));
    } else {
      app.state.failRead = failure;
    }
    const cached = items.get(key);
    app.state.overrides.set('./index.html', 'changed shell');
    const rejected = await app.request('./', { mode: 'navigate' });
    assert.equal(rejected.status, 503);
    assert.notEqual(await rejected.text(), 'changed shell');
    assert.equal(items.get(key), cached);
    app.state.overrides.clear();
    await assertServes(await app.request('./', { mode: 'navigate' }), './index.html');
  });
}

test('status and repair check stored content after corruption or write failure', async () => {
  const app = harness();
  await app.lifecycle('install');
  const items = [...app.stores.values()][0];
  const key = new URL('app.js', defaultScope).href;
  items.set(key, new Response('broken'));
  assert.equal((await app.message('OFFLINE_STATUS')).ready, false);
  app.state.failWrite = key;
  const failed = await app.message('REPAIR_OFFLINE');
  assert.ok(failed.error);
  assert.equal(failed.ready, false);
  app.state.failWrite = null;
  assert.equal((await app.message('REPAIR_OFFLINE')).ready, true);
  await assertServes(await app.request('./app.js'), './app.js');
});

test('a regenerated release installs separately with the same display version', async t => {
  const old = harness();
  await old.lifecycle('install');
  const root = await fs.mkdtemp(join(tmpdir(), 'barcode-offline-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const tool = join(root, 'tools/update-offline-manifest.py');
  await fs.mkdir(join(root, 'tools'));
  await fs.copyFile(new URL('../tools/update-offline-manifest.py', import.meta.url), tool);
  await fs.cp(webRoot, join(root, 'web'), { recursive: true });
  await fs.writeFile(join(root, 'web/app.js'), 'new release');
  const python = process.env.PYTHON || (process.platform === 'win32' ? 'py' : 'python3');
  function generate(...args) { execFileSync(python, [tool, ...args], { stdio: 'pipe' }); }
  assert.throws(() => generate('--check'));
  generate();
  const nextSource = await fs.readFile(join(root, 'web/sw.js'), 'utf8');
  generate('--check');
  generate();
  assert.equal(await fs.readFile(join(root, 'web/sw.js'), 'utf8'), nextSource);
  const next = harness(defaultScope, nextSource, old.stores);
  assert.equal((await next.message('OFFLINE_STATUS')).ready, false);
  await assert.rejects(next.lifecycle('install'));
  assert.equal((await old.message('OFFLINE_STATUS')).ready, true);
  next.state.overrides.set('./app.js', 'new release');
  await next.lifecycle('install');
  assert.equal(old.stores.size, 2);
  const status = await next.message('OFFLINE_STATUS');
  assert.equal(status.version, (await old.message('OFFLINE_STATUS')).version);
  assert.equal(status.ready, true);
  assert.equal(next.state.skipped, false);
  await assertServes(await old.request('./app.js'), './app.js');
  assert.equal(await (await next.request('./app.js')).text(), 'new release');
  await next.lifecycle('activate');
  assert.equal(old.stores.size, 1);
});
