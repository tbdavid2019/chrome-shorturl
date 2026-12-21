import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function makeClassList() {
  const set = new Set();
  return {
    add: (...classes) => classes.forEach(c => set.add(c)),
    remove: (...classes) => classes.forEach(c => set.delete(c)),
    toggle: (c, force) => {
      if (force === undefined) {
        if (set.has(c)) {
          set.delete(c);
          return false;
        }
        set.add(c);
        return true;
      }
      if (force) {
        set.add(c);
        return true;
      }
      set.delete(c);
      return false;
    },
    contains: (c) => set.has(c)
  };
}

function createDomEnv(options = {}) {
  const {
    elementIds = [],
    initialSearch = '',
    initialReadyState = 'interactive'
  } = options;

  const docListeners = {};
  const winListeners = {};
  const elementsById = new Map();

  function makeEl(tag, id = '') {
    const listeners = {};
    const attrs = {};
    const children = [];
    const el = {
      tagName: tag.toUpperCase(),
      id,
      type: tag === 'input' ? 'text' : '',
      className: '',
      style: {},
      dataset: {},
      value: '',
      href: '',
      src: '',
      title: '',
      target: '',
      rel: '',
      hidden: false,
      disabled: false,
      selected: false,
      _textContent: '',
      get textContent() {
        return this._textContent;
      },
      set textContent(val) {
        this._textContent = String(val);
        children.length = 0;
      },
      _innerHTML: '',
      get innerHTML() {
        return this._innerHTML;
      },
      set innerHTML(val) {
        this._innerHTML = String(val);
        if (val === '') {
          this._textContent = '';
          children.length = 0;
        }
      },
      children,
      classList: makeClassList(),
      setAttribute: (k, v) => {
        attrs[k] = String(v);
        if (k === 'id') {
          el.id = String(v);
          elementsById.set(el.id, el);
        }
      },
      getAttribute: (k) => attrs[k] ?? null,
      hasAttribute: (k) => Object.prototype.hasOwnProperty.call(attrs, k),
      appendChild: (child) => {
        if (child && child.tagName === '#FRAGMENT') {
          for (const fc of child.children) {
            children.push(fc);
            fc.parentNode = el;
          }
        } else if (child) {
          children.push(child);
          child.parentNode = el;
        }
        return child;
      },
      remove: () => {
        if (el.parentNode && Array.isArray(el.parentNode.children)) {
          const idx = el.parentNode.children.indexOf(el);
          if (idx !== -1) el.parentNode.children.splice(idx, 1);
        }
      },
      insertAdjacentHTML: () => {},
      scrollIntoView: () => {},
      addEventListener: (ev, fn) => {
        (listeners[ev] ||= []).push(fn);
      },
      dispatchEvent: async (ev) => {
        const eventObj = typeof ev === 'string'
          ? { type: ev, target: el, key: '', preventDefault() {}, stopPropagation() {} }
          : { target: el, preventDefault() {}, stopPropagation() {}, ...ev };
        for (const fn of listeners[eventObj.type] || []) {
          await fn(eventObj);
        }
        if (typeof el[`on${eventObj.type}`] === 'function') {
          await el[`on${eventObj.type}`](eventObj);
        }
      },
      click: async () => {
        await el.dispatchEvent({ type: 'click' });
      },
      querySelector: (selector) => {
        if (selector.startsWith('#')) return findByIdInTree(el, selector.slice(1));
        if (selector.startsWith('.')) return findByClassInTree(el, selector.slice(1));
        return findByTagInTree(el, selector);
      },
      querySelectorAll: () => []
    };
    if (id) elementsById.set(id, el);
    return el;
  }

  function findByIdInTree(node, targetId) {
    if (!node || !node.children) return null;
    for (const child of node.children) {
      if (child.id === targetId) return child;
      const found = findByIdInTree(child, targetId);
      if (found) return found;
    }
    return null;
  }

  function findByClassInTree(node, targetClass) {
    if (!node || !node.children) return null;
    for (const child of node.children) {
      if ((child.className || '').split(/\s+/).includes(targetClass)) return child;
      const found = findByClassInTree(child, targetClass);
      if (found) return found;
    }
    return null;
  }

  function findByTagInTree(node, targetTag) {
    if (!node || !node.children) return null;
    const upper = targetTag.toUpperCase();
    for (const child of node.children) {
      if (child.tagName === upper) return child;
      const found = findByTagInTree(child, targetTag);
      if (found) return found;
    }
    return null;
  }

  for (const id of elementIds) {
    makeEl('div', id);
  }

  const headEl = makeEl('head');
  const bodyEl = makeEl('body');
  const htmlEl = makeEl('html');

  const documentMock = {
    readyState: initialReadyState,
    documentElement: htmlEl,
    head: headEl,
    body: bodyEl,
    activeElement: bodyEl,
    title: '',
    getElementById: (id) => {
      if (elementsById.has(id)) return elementsById.get(id);
      for (const root of elementsById.values()) {
        const found = findByIdInTree(root, id);
        if (found) return found;
      }
      return findByIdInTree(headEl, id) || findByIdInTree(bodyEl, id) || null;
    },
    createElement: (tag) => makeEl(tag),
    createTextNode: (text) => ({ nodeType: 3, textContent: String(text) }),
    createDocumentFragment: () => ({
      tagName: '#FRAGMENT',
      children: [],
      appendChild(c) {
        this.children.push(c);
        return c;
      }
    }),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: (ev, fn) => {
      (docListeners[ev] ||= []).push(fn);
    },
    dispatchEvent: async (ev) => {
      const eventObj = typeof ev === 'string'
        ? { type: ev, preventDefault() {}, stopPropagation() {} }
        : { preventDefault() {}, stopPropagation() {}, ...ev };
      for (const fn of docListeners[eventObj.type] || []) {
        await fn(eventObj);
      }
    }
  };

  const windowMock = {
    location: { search: initialSearch },
    close: () => {},
    addEventListener: (ev, fn) => {
      (winListeners[ev] ||= []).push(fn);
    },
    dispatchEvent: async (ev) => {
      const eventObj = typeof ev === 'string' ? { type: ev } : ev;
      for (const fn of winListeners[eventObj.type] || []) {
        await fn(eventObj);
      }
    }
  };

  return {
    documentMock,
    windowMock,
    elementsById,
    headEl,
    bodyEl,
    htmlEl,
    makeEl,
    docListeners,
    winListeners
  };
}

function createChromeMock(initialSync = {}, initialLocal = {}, opts = {}) {
  const syncStore = structuredClone(initialSync);
  const localStore = structuredClone(initialLocal);
  const syncGetCalls = [];
  const syncSetCalls = [];
  const syncRemoveCalls = [];
  const localGetCalls = [];
  const localSetCalls = [];
  const sessionsCalls = [];
  const permissionsContainsCalls = [];
  const permissionsRequestCalls = [];
  const notificationCalls = [];
  const contextMenuCreated = [];
  const onChangedListeners = [];
  const messageListeners = [];
  let contextMenusRemovedCount = 0;

  const grantedOrigins = new Set(opts.grantedOrigins || []);
  const sessionsList = opts.sessions || [];
  const restoredSessions = [];
  const openedTabs = [];

  const getFromStore = (store, keys) => {
    if (keys === null || keys === undefined) return structuredClone(store);
    if (typeof keys === 'string') {
      return keys in store ? { [keys]: structuredClone(store[keys]) } : {};
    }
    if (Array.isArray(keys)) {
      const out = {};
      for (const k of keys) {
        if (k in store) out[k] = structuredClone(store[k]);
      }
      return out;
    }
    const out = {};
    for (const [k, defVal] of Object.entries(keys)) {
      out[k] = k in store ? structuredClone(store[k]) : defVal;
    }
    return out;
  };

  const emitStoreChanges = (areaName, oldStore, updates) => {
    const changes = {};
    for (const [k, newVal] of Object.entries(updates)) {
      changes[k] = { oldValue: oldStore[k], newValue: structuredClone(newVal) };
    }
    for (const fn of onChangedListeners) {
      fn(changes, areaName);
    }
  };

  const isManifestOptionalOriginAllowed = (originPattern) => {
    return typeof originPattern === 'string' && originPattern.startsWith('https://');
  };

  const chromeMock = {
    i18n: {
      getUILanguage: () => opts.uiLanguage || 'en-US'
    },
    runtime: {
      lastError: null,
      getURL: (p) => `chrome-extension://test-id/${p}`,
      openOptionsPage: () => {},
      onInstalled: {
        _listeners: [],
        addListener(fn) { this._listeners.push(fn); }
      },
      onMessage: {
        addListener(fn) { messageListeners.push(fn); }
      },
      sendMessage: opts.sendMessage
    },
    storage: {
      onChanged: {
        addListener(fn) { onChangedListeners.push(fn); }
      },
      sync: {
        QUOTA_BYTES: 102400,
        get: (keys, cb) => {
          syncGetCalls.push(keys);
          if (opts.failSyncGet) {
            if (typeof cb === 'function') {
              chromeMock.runtime.lastError = { message: 'Sync unavailable' };
              cb({});
              chromeMock.runtime.lastError = null;
              return undefined;
            }
            return Promise.reject(new Error('Sync unavailable'));
          }
          const res = getFromStore(syncStore, keys);
          if (typeof cb === 'function') {
            cb(res);
            return undefined;
          }
          return Promise.resolve(res);
        },
        set: (obj, cb) => {
          syncSetCalls.push(obj);
          const prev = structuredClone(syncStore);
          Object.assign(syncStore, structuredClone(obj));
          emitStoreChanges('sync', prev, obj);
          if (typeof cb === 'function') {
            cb();
            return undefined;
          }
          return Promise.resolve();
        },
        remove: async (keys) => {
          syncRemoveCalls.push(keys);
          for (const k of Array.isArray(keys) ? keys : [keys]) {
            delete syncStore[k];
          }
        },
        getBytesInUse: async () => Buffer.byteLength(JSON.stringify(syncStore), 'utf8')
      },
      local: {
        QUOTA_BYTES: 10485760,
        get: async (keys) => {
          localGetCalls.push(keys);
          return getFromStore(localStore, keys);
        },
        set: async (obj) => {
          localSetCalls.push(obj);
          const prev = structuredClone(localStore);
          Object.assign(localStore, structuredClone(obj));
          emitStoreChanges('local', prev, obj);
        },
        getBytesInUse: async (key) => {
          if (key) {
            return Buffer.byteLength(JSON.stringify(localStore[key] ?? null), 'utf8');
          }
          return Buffer.byteLength(JSON.stringify(localStore), 'utf8');
        }
      }
    },
    sessions: {
      getRecentlyClosed: async (arg) => {
        sessionsCalls.push(arg);
        return structuredClone(sessionsList);
      },
      restore: async (id) => {
        restoredSessions.push(id);
        return {};
      }
    },
    tabs: {
      query: async () => opts.activeTabs || [],
      create: (info) => { openedTabs.push(info); }
    },
    permissions: {
      contains: async ({ origins }) => {
        permissionsContainsCalls.push(origins);
        return origins.every(o => grantedOrigins.has(o));
      },
      request: async ({ origins }) => {
        permissionsRequestCalls.push(origins);
        if (opts.denyPermissions) return false;
        if (!origins.every(isManifestOptionalOriginAllowed)) {
          throw new Error('Origin not allowed by optional_host_permissions');
        }
        origins.forEach(o => grantedOrigins.add(o));
        return true;
      }
    },
    contextMenus: {
      _onClicked: [],
      removeAll: (cb) => {
        contextMenusRemovedCount += 1;
        contextMenuCreated.length = 0;
        if (typeof cb === 'function') cb();
      },
      create: (item, cb) => {
        contextMenuCreated.push(item);
        if (typeof cb === 'function') cb();
      },
      onClicked: {
        addListener(fn) { chromeMock.contextMenus._onClicked.push(fn); }
      }
    },
    scripting: {
      executeScript: opts.executeScript || (async ({ func, args }) => [{ result: await func(...(args || [])) }])
    },
    notifications: {
      create: (payload) => {
        notificationCalls.push(payload);
      }
    }
  };

  return {
    chromeMock,
    syncStore,
    localStore,
    syncGetCalls,
    syncSetCalls,
    syncRemoveCalls,
    localGetCalls,
    localSetCalls,
    sessionsCalls,
    permissionsContainsCalls,
    permissionsRequestCalls,
    notificationCalls,
    contextMenuCreated,
    messageListeners,
    get contextMenusRemovedCount() { return contextMenusRemovedCount; },
    restoredSessions,
    openedTabs
  };
}

const flushMicrotasks = () => new Promise(resolve => setTimeout(resolve, 20));

test('manifest, local assets, HTML parity, and docs hygiene', () => {
  const manifest = JSON.parse(readRepoFile('manifest.json'));
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.version, '2.5.1');
  assert.equal(manifest.web_accessible_resources, undefined);
  assert.deepEqual(manifest.permissions, [
    'contextMenus',
    'storage',
    'activeTab',
    'clipboardWrite',
    'notifications',
    'scripting',
    'tabs',
    'sessions',
    'favicon'
  ]);

  const woff2Buf = fs.readFileSync(path.join(ROOT_DIR, 'fonts/jetbrains-mono-latin.woff2'));
  assert.equal(woff2Buf.subarray(0, 4).toString('ascii'), 'wOF2');
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'styles/fonts.css')));

  for (const htmlFile of ['popup.html', 'options.html', 'history.html']) {
    const html = readRepoFile(htmlFile);
    assert.ok(html.includes('href="styles/fonts.css"'), `${htmlFile} must link styles/fonts.css`);
    assert.ok(html.includes('href="styles/theme.css"'), `${htmlFile} must link styles/theme.css`);
    assert.equal(/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(html), false, `${htmlFile} must not contact Google Fonts`);
    assert.equal(/onload=|onclick=/.test(html), false, `${htmlFile} must not have inline handlers`);
    assert.ok(/<html\s+lang="/.test(html), `${htmlFile} must declare html lang`);
  }

  assert.equal(manifest.action.default_title, '__MSG_extName__');
  const enMsgs = JSON.parse(readRepoFile('_locales/en/messages.json'));
  const zhMsgs = JSON.parse(readRepoFile('_locales/zh_TW/messages.json'));
  assert.deepEqual(Object.keys(enMsgs).sort(), Object.keys(zhMsgs).sort());
  for (const [localeName, msgs] of [['en', enMsgs], ['zh_TW', zhMsgs]]) {
    assert.ok([...msgs.extDesc.message].length <= 132, `${localeName} extDesc must be <= 132 characters for Chrome Web Store`);
    assert.ok([...msgs.extName.message].length <= 75, `${localeName} extName must be <= 75 characters for Chrome Web Store`);
  }

  // Unused dead assets must stay removed
  for (const deadFile of ['libs/qrcode.mjs', 'icons/image.png', 'icons/image2.png', 'icons/icon.png']) {
    assert.equal(fs.existsSync(path.join(ROOT_DIR, deadFile)), false, `${deadFile} should be removed`);
  }

  const popupHtml = readRepoFile('popup.html');
  assert.ok(popupHtml.includes('.history-stats'), 'popup.html must style .history-stats');
  assert.ok(popupHtml.includes('.history-actions'), 'popup.html must style .history-actions');

  const gitignore = readRepoFile('.gitignore');
  assert.ok(/^\.env$/m.test(gitignore), '.gitignore must ignore .env');
  assert.ok(/^\/package\/$/m.test(gitignore), '.gitignore must ignore /package/');
  const envExample = readRepoFile('.env.example');
  assert.ok(envExample.includes('GLSOFT_PUBLIC_TOKEN=your_glsoft_public_token_here'), '.env.example must contain GLSOFT_PUBLIC_TOKEN placeholder');
  assert.ok(envExample.includes('AIURL_PUBLIC_TOKEN=your_aiurl_public_token_here'), '.env.example must contain AIURL_PUBLIC_TOKEN placeholder');
  assert.ok(readRepoFile('scripts/package.sh').includes('OUT_DIR="package"'), 'scripts/package.sh must output into package/');

  const readme = readRepoFile('README.md');
  assert.equal(/<<<<<<<|=======|>>>>>>>/.test(readme), false, 'README.md must have no merge conflict markers');
  assert.ok(readRepoFile('CHANGELOG.md').includes('## [2.5.0]'), 'CHANGELOG.md must document 2.5.0');
  assert.ok(readRepoFile('CHANGELOG.md').includes('## [2.4.0]'), 'CHANGELOG.md must document 2.4.0');
});

test('utils.js: HTTPS/SVG favicon guards, timeout failover, resilient migration, origin CRUD, and atomic stat merge', async () => {
  const chromeOpts = { failSyncGet: true };
  const chromeEnv = createChromeMock(
    {
      baseUrl: 'https://primary.example/api/link/create',
      token: 'pri-tok',
      backupUrl: 'https://backup.example/api/link/create',
      backupToken: 'bak-tok',
      history: [
        { short: 'https://primary.example/a', original: 'https://a.example', createdAt: 100 }
      ]
    },
    {},
    chromeOpts
  );

  const sandbox = {
    console,
    URL,
    AbortController,
    chrome: chromeEnv.chromeMock,
    fetch: async (url, init = {}) => {
      const sUrl = String(url);
      if (sUrl.startsWith('https://primary.example/api/link/create')) {
        return new Promise((resolve, reject) => {
          init.signal?.addEventListener('abort', () => {
            const err = new Error('Aborted');
            err.name = 'AbortError';
            reject(err);
          });
        });
      }
      if (sUrl.startsWith('https://backup.example/api/link/create')) {
        return { ok: true, json: async () => ({ link: { slug: 'bk1' } }) };
      }
      if (sUrl.startsWith('https://backup.example/api/link/edit')) {
        return { ok: true, status: 204, text: async () => '' };
      }
      return { ok: false, status: 404 };
    },
    setTimeout,
    clearTimeout
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(readRepoFile('utils.js'), sandbox, { filename: 'utils.js' });
  const utils = sandbox.ShortUrlUtils;

  // Favicon safety: reject svg+xml and plaintext http://, allow png data URI and https://
  assert.equal(utils.isSafeFaviconUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(utils.isSafeFaviconUrl('data:image/png;base64,AAA='), true);
  assert.equal(utils.isSafeFaviconUrl('http://example.com/favicon.ico'), false);
  assert.equal(utils.isSafeFaviconUrl('https://example.com/favicon.ico'), true);
  assert.equal(utils.isSafeHttpsUrl('http://localhost:3000'), false);
  assert.equal(utils.isSafeHttpsUrl('https://short.example.com/api/link/create'), true);
  assert.equal(utils.DEFAULT_BASE_URL, 'https://glsoft.ai/api/link/create');

  // Favicon candidates: reject svg+xml & plaintext http://, prioritize local Chrome _favicon/ cache + HTTPS origin fallback
  const ghCandidates = Array.from(utils.getFaviconCandidates('https://github.com/tbdavid2019/repo', ''));
  assert.deepEqual(ghCandidates, [
    'chrome-extension://test-id/_favicon/?pageUrl=https%3A%2F%2Fgithub.com%2Ftbdavid2019%2Frepo&size=32',
    'https://github.com/favicon.ico',
    'icons/icon16.png'
  ]);
  const svgRejectedCandidates = Array.from(utils.getFaviconCandidates('https://docs.example/page', 'data:image/svg+xml;base64,PHN2Zz4='));
  assert.equal(svgRejectedCandidates.some(u => u.includes('svg+xml')), false);
  assert.equal(svgRejectedCandidates[0], 'chrome-extension://test-id/_favicon/?pageUrl=https%3A%2F%2Fdocs.example%2Fpage&size=32');
  const httpPageCandidates = Array.from(utils.getFaviconCandidates('http://legacy.example/path', 'http://legacy.example/favicon.ico'));
  assert.deepEqual(httpPageCandidates, [
    'chrome-extension://test-id/_favicon/?pageUrl=http%3A%2F%2Flegacy.example%2Fpath&size=32',
    'icons/icon16.png'
  ]);

  // normalizeHttpUrl rejects dangerous schemes and control chars
  for (const bad of ['javascript:1', 'data:123', 'file:123', 'java\nscript:alert(1)', '///evil.com']) {
    assert.throws(() => utils.normalizeHttpUrl(bad), `Expected normalizeHttpUrl to reject: ${JSON.stringify(bad)}`);
  }

  // Runtime HTTPS enforcement & slug/origin validation
  assert.throws(() => utils.deriveApiEndpoint('http://insecure.example/api/link/create', '/api/link/edit'));
  assert.equal(utils.resolveProviderForShortUrl('http://insecure.example/a', { baseUrl: 'http://insecure.example/api/link/create', token: 't' }), null);
  assert.equal(utils.isValidSlug('../evil'), false);
  assert.equal(utils.isValidSlug('a/b'), false);
  assert.equal(utils.isValidSlug('good-slug_1'), true);

  // getUrlStats returns null on mismatch/error (never masks failures as 0/0/0)
  const mismatchStats = await utils.getUrlStats('https://unknown.example/x', chromeEnv.syncStore);
  assert.equal(mismatchStats, null);

  // Deterministic 4xx (400/401/409) must NOT fail over to backup API
  let backupCalledOn401 = false;
  const origFetch = sandbox.fetch;
  sandbox.fetch = async (url) => {
    if (String(url).startsWith('https://primary.example')) return { ok: false, status: 401, text: async () => '{"error":"bad token"}' };
    backupCalledOn401 = true;
    return { ok: true, text: async () => JSON.stringify({ link: { slug: 'should-not-run' } }) };
  };
  await assert.rejects(() => utils.shortenUrlWithFallback({
    url: 'https://example.com/no-leak',
    baseUrl: 'https://primary.example/api/link/create',
    token: 'bad-tok',
    backupUrl: 'https://backup.example/api/link/create',
    backupToken: 'bak-tok'
  }));
  assert.equal(backupCalledOn401, false);

  // deleteShortUrl treats 404 as REMOTE_NOT_FOUND so local deletion is unblocked
  sandbox.fetch = async () => ({ ok: false, status: 404, text: async () => '' });
  const del404 = await utils.deleteShortUrl({
    item: { short: 'https://backup.example/gone', apiOrigin: 'https://backup.example' },
    settings: chromeEnv.syncStore
  });
  assert.equal(del404.deletedRemote, false);
  assert.equal(del404.reason, 'REMOTE_NOT_FOUND');

  // editShortUrl rejects cross-origin shortLink response
  sandbox.fetch = async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ shortLink: 'https://phish.example/evil' }) });
  await assert.rejects(() => utils.editShortUrl({
    item: { short: 'https://backup.example/bk1', apiOrigin: 'https://backup.example' },
    newUrl: 'https://ok.example',
    settings: chromeEnv.syncStore
  }));
  sandbox.fetch = origFetch;

  // Migration transient failure MUST NOT mark historyMigratedFromSync = true
  const firstAttempt = await utils.migrateHistoryIfNeeded();
  assert.equal(firstAttempt.length, 0);
  assert.equal(chromeEnv.localStore.historyMigratedFromSync, undefined);

  // Retry succeeds once sync recovers
  chromeOpts.failSyncGet = false;
  const secondAttempt = await utils.migrateHistoryIfNeeded();
  assert.equal(secondAttempt.length, 1);
  assert.equal(chromeEnv.localStore.historyMigratedFromSync, true);
  assert.equal(chromeEnv.syncStore.history, undefined);

  // Stalled primary aborts on timeout and fails over to backup
  const shortened = await utils.shortenUrlWithFallback({
    url: 'example.com/test',
    baseUrl: 'https://primary.example/api/link/create',
    token: 'pri-tok',
    backupUrl: 'https://backup.example/api/link/create',
    backupToken: 'bak-tok',
    timeoutMs: 30
  });
  assert.equal(shortened.shortLink, 'https://backup.example/bk1');
  assert.equal(shortened.apiOrigin, 'https://backup.example');

  // Origin resolution routes backup link to backup credentials, fails closed on unknown origin
  const backupProvider = utils.resolveProviderForShortUrl('https://backup.example/bk1', chromeEnv.syncStore);
  assert.equal(backupProvider.role, 'backup');
  assert.equal(utils.resolveProviderForShortUrl('https://unknown.example/x', chromeEnv.syncStore), null);

  // editShortUrl handles 204 empty response & slug update
  const edited = await utils.editShortUrl({
    item: { short: 'https://backup.example/bk1', apiOrigin: 'https://backup.example' },
    newUrl: 'https://updated.example',
    newSlug: 'bk2',
    settings: chromeEnv.syncStore
  });
  assert.equal(edited.short, 'https://backup.example/bk2');

  // mergeHistoryStats preserves concurrent insertions and ignores null entries
  await utils.prependHistoryItem({ id: undefined, apiOrigin: '', short: 'https://primary.example/new', original: 'https://n.example', createdAt: 500 });
  const merged = await utils.mergeHistoryStats({
    [utils.getHistoryItemKey(secondAttempt[0])]: { visits: 7, visitors: 3, referers: 1 },
    'concurrent-1': null
  });
  assert.equal(merged.length, 2);
  assert.ok(merged[0].id, 'prependHistoryItem must keep generated id even when entry.id is undefined');
  assert.equal(merged[0].apiOrigin, 'https://primary.example', 'prependHistoryItem must derive apiOrigin when entry.apiOrigin is empty');
  assert.equal(merged[1].stats.visits, 7);

  // migrateHistoryUnlocked persists backfilled IDs even after migration flag is set
  await chromeEnv.chromeMock.storage.local.set({
    historyMigratedFromSync: true,
    history: [{ short: 'https://primary.example/no-id', original: 'https://a.example', createdAt: 1 }]
  });
  const afterBackfill = await utils.getHistory();
  assert.ok(afterBackfill[0].id);
  assert.equal(chromeEnv.localStore.history[0].id, afterBackfill[0].id);
});

test('options.js: no wildcard https://*/* trap on defaults, rejects http:// and empty baseUrl, requests exact origin', async () => {
  const dom = createDomEnv({
    elementIds: [
      'base-url', 'token', 'backup-url', 'backup-token', 'save-btn', 'status',
      'toggle-token', 'toggle-backup-token', 'request-permissions-btn',
      'permissions-status', 'language-select', 'theme-toggle-btn'
    ]
  });

  const chromeEnv = createChromeMock({
    baseUrl: 'https://aiurl.tw/api/link/create',
    token: 'tok-123',
    themePreference: 'light',
    languagePreference: 'en'
  });

  const sandbox = {
    console,
    URL,
    document: dom.documentMock,
    window: dom.windowMock,
    navigator: { language: 'en-US' },
    chrome: chromeEnv.chromeMock,
    setTimeout,
    clearTimeout
  };
  sandbox.globalThis = sandbox;

  vm.runInNewContext(readRepoFile('utils.js'), sandbox, { filename: 'utils.js' });
  vm.runInNewContext(readRepoFile('options.js'), sandbox, { filename: 'options.js' });

  await dom.documentMock.dispatchEvent('DOMContentLoaded');
  await flushMicrotasks();

  // Default domain: request-permissions-btn must be disabled and NEVER request https://*/*
  assert.equal(dom.elementsById.get('request-permissions-btn').disabled, true);
  assert.equal(chromeEnv.permissionsContainsCalls.length, 0);

  // Reject empty baseUrl and http:// URL
  dom.elementsById.get('base-url').value = '';
  await dom.elementsById.get('save-btn').click();
  dom.elementsById.get('base-url').value = 'http://localhost:3000/api/link/create';
  await dom.elementsById.get('save-btn').click();
  await flushMicrotasks();
  assert.equal(chromeEnv.syncSetCalls.length, 0);

  // Saving custom HTTPS URL enables permission button and requests ONLY that origin
  dom.elementsById.get('base-url').value = 'https://short.example.com/api/link/create';
  await dom.elementsById.get('save-btn').click();
  await flushMicrotasks();
  assert.equal(chromeEnv.syncStore.baseUrl, 'https://short.example.com/api/link/create');
  assert.equal(dom.elementsById.get('request-permissions-btn').disabled, false);

  await dom.elementsById.get('request-permissions-btn').click();
  await flushMicrotasks();
  assert.equal(JSON.stringify(chromeEnv.permissionsRequestCalls), JSON.stringify([['https://short.example.com/*']]));
  assert.equal(dom.elementsById.get('request-permissions-btn').disabled, true);
});

test('background.js: update never re-injects demo token, handles shortenUrl/restoreSessions messages and truthful notifications', async () => {
  const chromeEnv = createChromeMock(
    {
      baseUrl: 'https://custom.example/api/link/create',
      token: '',
      backupUrl: 'https://backup.example/api/link/create',
      backupToken: 'backup-tok'
    },
    {},
    {}
  );

  const sandbox = {
    console,
    URL,
    AbortController,
    chrome: chromeEnv.chromeMock,
    importScripts: () => {},
    fetch: async () => ({ ok: true, json: async () => ({ link: { slug: 'msg1' } }) }),
    setTimeout,
    clearTimeout
  };
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;

  vm.runInNewContext(readRepoFile('utils.js'), sandbox, { filename: 'utils.js' });
  vm.runInNewContext(readRepoFile('background.js'), sandbox, { filename: 'background.js' });

  // Extension update MUST NOT re-inject DEFAULT_PUBLIC_TOKEN when token was intentionally empty
  for (const fn of chromeEnv.chromeMock.runtime.onInstalled._listeners) {
    fn({ reason: 'update' });
  }
  await flushMicrotasks();
  assert.equal(chromeEnv.syncStore.token, '');

  // Fresh install seeds glsoft.ai baseUrl only (no cross-service aiurl.tw demo token seeded)
  const freshEnv = createChromeMock({}, {});
  const freshSandbox = { ...sandbox, chrome: freshEnv.chromeMock };
  freshSandbox.self = freshSandbox;
  freshSandbox.globalThis = freshSandbox;
  vm.runInNewContext(readRepoFile('utils.js'), freshSandbox, { filename: 'utils.js' });
  vm.runInNewContext(readRepoFile('background.js'), freshSandbox, { filename: 'background.js' });
  for (const fn of freshEnv.chromeMock.runtime.onInstalled._listeners) {
    fn({ reason: 'install' });
  }
  await flushMicrotasks();
  assert.equal(freshEnv.syncStore.baseUrl, 'https://glsoft.ai/api/link/create');
  assert.equal(freshEnv.syncStore.token, undefined);
  assert.equal(freshEnv.syncStore.backupUrl, undefined);
  assert.equal(freshEnv.syncStore.backupToken, undefined);

  // Legacy v2.4.0 upgrade (aiurl.tw as primary) moves aiurl.tw + token to backup and switches primary to glsoft.ai ONCE
  const legacyEnv = createChromeMock({
    baseUrl: 'https://aiurl.tw/api/link/create',
    token: 'legacy-aiurl-tok'
  }, {});
  const legacySandbox = { ...sandbox, chrome: legacyEnv.chromeMock };
  legacySandbox.self = legacySandbox;
  legacySandbox.globalThis = legacySandbox;
  vm.runInNewContext(readRepoFile('utils.js'), legacySandbox, { filename: 'utils.js' });
  vm.runInNewContext(readRepoFile('background.js'), legacySandbox, { filename: 'background.js' });
  for (const fn of legacyEnv.chromeMock.runtime.onInstalled._listeners) {
    fn({ reason: 'update' });
  }
  await flushMicrotasks();
  assert.equal(legacyEnv.syncStore.baseUrl, 'https://glsoft.ai/api/link/create');
  assert.equal(legacyEnv.syncStore.token, '');
  assert.equal(legacyEnv.syncStore.backupUrl, 'https://aiurl.tw/api/link/create');
  assert.equal(legacyEnv.syncStore.backupToken, 'legacy-aiurl-tok');
  assert.equal(legacyEnv.syncStore.migratedPrimaryToGlsoftV25, true);

  // Subsequent updates after migration preserve user's intentional choice (even if set back to aiurl.tw)
  await legacyEnv.chromeMock.storage.sync.set({ baseUrl: 'https://aiurl.tw/api/link/create', token: 'manual-tok' });
  for (const fn of legacyEnv.chromeMock.runtime.onInstalled._listeners) {
    fn({ reason: 'update' });
  }
  await flushMicrotasks();
  assert.equal(legacyEnv.syncStore.baseUrl, 'https://aiurl.tw/api/link/create');
  assert.equal(legacyEnv.syncStore.token, 'manual-tok');

  // Runtime shortenUrl message fails over to backup & persists apiOrigin to local storage
  const msgHandler = chromeEnv.messageListeners[0];
  const msgReply = await new Promise((resolve) => {
    const keepOpen = msgHandler({ action: 'shortenUrl', url: 'example.com/from-popup', title: 'Popup Page' }, {}, resolve);
    assert.equal(keepOpen, true);
  });
  assert.equal(msgReply.ok, true);
  assert.equal(msgReply.shortLink, 'https://backup.example/msg1');
  assert.equal(chromeEnv.localStore.history[0].apiOrigin, 'https://backup.example');

  // Context menu click on chrome:// tab notifies manual-copy truthfully & omits host tab.title comment on link right-click
  const onClick = chromeEnv.chromeMock.contextMenus._onClicked[0];
  await onClick(
    { menuItemId: 'shorten-url', linkUrl: 'https://example.org/article' },
    { id: 9, url: 'chrome://settings', title: 'Private Host Title' }
  );
  await flushMicrotasks();
  assert.ok(chromeEnv.notificationCalls[0].message.includes('open History to copy'));
  assert.equal(chromeEnv.localStore.history[0].comment, '');

  // restoreSessions reports truthful restoredCount/failedCount
  const restoreReply = await new Promise((resolve) => {
    msgHandler({ action: 'restoreSessions', sessionIds: ['valid-1', '', null] }, {}, resolve);
  });
  assert.equal(restoreReply.ok, true);
  assert.equal(restoreReply.restoredCount, 1);
  assert.equal(restoreReply.failedCount, 0);
});

test('popup.js: filtered Restore All, double-click lock, origin-routed delete, stale QR clear, QR try/catch, zero external fonts', async () => {
  const dom = createDomEnv({
    elementIds: [
      'nav-btn-restore', 'nav-btn-shorten', 'panel-restore', 'panel-shorten',
      'tab-count-badge', 'shortcut-badge', 'restore-last-tab-btn', 'tab-search-input',
      'refresh-tabs-btn', 'restore-all-tabs-btn', 'closed-tabs-summary', 'closed-tabs-list',
      'history-list', 'options-btn', 'shorten-current-btn', 'shorten-custom-btn',
      'custom-url', 'custom-comment', 'custom-slug', 'expiration-select',
      'language-select', 'advanced-toggle', 'advanced-fields', 'result',
      'clear-history-btn', 'view-all-btn', 'generate-qr-btn', 'qr-container',
      'qr-code', 'qr-link', 'download-qr-btn', 'theme-toggle-btn', 'popup-toast'
    ]
  });
  const advLabel = dom.makeEl('span');
  advLabel.dataset.i18n = 'advancedToggle';
  dom.elementsById.get('advanced-toggle').querySelector = () => advLabel;
  dom.elementsById.get('shorten-current-btn').innerHTML = '<span>Shorten Current Tab</span>';
  dom.elementsById.get('shorten-custom-btn').innerHTML = '<span>Shorten Custom URL</span>';

  const deletedRequests = [];
  let releaseShortenFetch;

  const chromeEnv = createChromeMock(
    {
      themePreference: 'light',
      languagePreference: 'en',
      baseUrl: 'https://primary.example/api/link/create',
      token: 'pri-tok',
      backupUrl: 'https://backup.example/api/link/create',
      backupToken: 'bak-tok'
    },
    {
      activePopupTab: 'restore',
      historyMigratedFromSync: true,
      history: [
        { id: 'id-bak', short: 'https://backup.example/bk1', original: 'https://example.com/1', title: 'Backup Item', apiOrigin: 'https://backup.example', createdAt: Date.now() - 2000 },
        { id: 'id-unk', short: 'https://retired.example/old', original: 'https://example.com/2', title: 'Retired Item', apiOrigin: 'https://retired.example', createdAt: Date.now() - 4000 }
      ]
    },
    {
      activeTabs: [{ id: 1, url: 'https://active.example/page', title: 'Active Page' }],
      sessions: [
        { lastModified: 1000, tab: { sessionId: 's-match', title: 'Docs Match', url: 'https://docs.example', favIconUrl: 'data:image/svg+xml;base64,PHN2Zz4=' } },
        { lastModified: 999, tab: { sessionId: 's-other', title: 'Other Tab', url: 'https://other.example', favIconUrl: 'data:image/png;base64,AAA=' } }
      ],
      sendMessage: async (msg) => {
        if (msg.action === 'restoreSessions') {
          for (const id of msg.sessionIds) await chromeEnv.chromeMock.sessions.restore(id);
          return { ok: true, restoredCount: msg.sessionIds.length };
        }
        if (msg.action === 'shortenUrl') {
          await new Promise(r => { releaseShortenFetch = r; });
          await chromeEnv.chromeMock.storage.local.set({
            history: [
              { id: 'id-new', short: 'https://primary.example/new1', original: msg.url, title: msg.title, apiOrigin: 'https://primary.example', createdAt: Date.now() },
              ...chromeEnv.localStore.history
            ]
          });
          return { ok: true, shortLink: 'https://primary.example/new1' };
        }
        return { ok: false };
      }
    }
  );

  let qrShouldThrow = false;
  const sandbox = {
    console,
    URL,
    AbortController,
    document: dom.documentMock,
    window: dom.windowMock,
    navigator: { userAgent: 'Mac', platform: 'MacIntel', language: 'en-US', clipboard: { writeText: async () => {} } },
    chrome: chromeEnv.chromeMock,
    fetch: async (url) => {
      const sUrl = String(url);
      if (sUrl.includes('/api/stats/counters')) {
        return { ok: true, json: async () => ({ data: [{ visits: '1', visitors: '1', referers: '1' }] }) };
      }
      if (sUrl.includes('/api/link/delete')) {
        deletedRequests.push(sUrl);
        return { ok: true, json: async () => ({}) };
      }
      return { ok: false, status: 404 };
    },
    QRCode: function () {
      if (qrShouldThrow) throw new Error('code length overflow');
    },
    setTimeout,
    clearTimeout
  };
  sandbox.QRCode.CorrectLevel = { M: 0 };
  sandbox.globalThis = sandbox;

  vm.runInNewContext(readRepoFile('utils.js'), sandbox, { filename: 'utils.js' });
  vm.runInNewContext(readRepoFile('popup.js'), sandbox, { filename: 'popup.js' });

  await dom.documentMock.dispatchEvent('DOMContentLoaded');
  await flushMicrotasks();

  // Window load must NOT inject any Google Fonts link
  await dom.windowMock.dispatchEvent('load');
  await flushMicrotasks();
  assert.equal(dom.headEl.children.length, 0);

  // SVG data URI favIconUrl must be rejected; use local Chrome _favicon/ cache -> origin /favicon.ico -> icons/icon16.png, while PNG data URI is allowed
  const closedItems = dom.elementsById.get('closed-tabs-list').children;
  const img0 = closedItems[0].children[0];
  assert.equal(img0.src, 'chrome-extension://test-id/_favicon/?pageUrl=https%3A%2F%2Fdocs.example&size=32');
  await img0.onerror();
  assert.equal(img0.src, 'https://docs.example/favicon.ico');
  await img0.onerror();
  assert.equal(img0.src, 'icons/icon16.png');
  assert.equal(closedItems[1].children[0].src, 'data:image/png;base64,AAA=');

  // Search filter + Restore All restores ONLY matching filtered session
  const searchInput = dom.elementsById.get('tab-search-input');
  searchInput.value = 'docs';
  await searchInput.dispatchEvent({ type: 'input' });
  await dom.elementsById.get('restore-all-tabs-btn').click();
  await dom.elementsById.get('restore-all-tabs-btn').click();
  await flushMicrotasks();
  assert.equal(JSON.stringify(chromeEnv.restoredSessions), JSON.stringify(['s-match']));

  // Switch to shorten tab, verify double-click shorten lock doesn't corrupt button text
  await dom.elementsById.get('nav-btn-shorten').click();
  await flushMicrotasks();

  const p1 = dom.elementsById.get('shorten-current-btn').click();
  const p2 = dom.elementsById.get('shorten-current-btn').click();
  await flushMicrotasks();
  releaseShortenFetch();
  await Promise.all([p1, p2]);
  await flushMicrotasks();
  assert.equal(dom.elementsById.get('shorten-current-btn').innerHTML, '<span>Shorten Current Tab</span>');

  // QR generation error is caught gracefully and shows inline toast
  qrShouldThrow = true;
  await dom.elementsById.get('generate-qr-btn').click();
  assert.equal(dom.elementsById.get('popup-toast').hidden, false);

  // Generate normal QR on latest short link, then delete that link -> QR container must hide
  qrShouldThrow = false;
  await dom.elementsById.get('generate-qr-btn').click();
  assert.equal(dom.elementsById.get('qr-container').classList.contains('hidden'), false);

  const histChildren = dom.elementsById.get('history-list').children;
  // Delete item 0 (primary newest) -> hides QR
  const delBtn0 = histChildren[0].children[0].children[4].children[1];
  await delBtn0.click();
  await delBtn0.click();
  await flushMicrotasks();
  assert.equal(dom.elementsById.get('qr-container').classList.contains('hidden'), true);

  // Delete backup-origin item -> hits backup.example/api/link/delete, NOT primary.example
  const delBtnBak = dom.elementsById.get('history-list').children[0].children[0].children[4].children[1];
  await delBtnBak.click();
  await delBtnBak.click();
  await flushMicrotasks();
  assert.equal(deletedRequests[1], 'https://backup.example/api/link/delete');

  // Delete unknown/retired-origin item -> removes locally without hitting primary.example!
  const prevDeletes = deletedRequests.length;
  const delBtnUnk = dom.elementsById.get('history-list').children[0].children[0].children[4].children[1];
  await delBtnUnk.click();
  await delBtnUnk.click();
  await flushMicrotasks();
  assert.equal(deletedRequests.length, prevDeletes);
  assert.equal(chromeEnv.localStore.history.length, 0);
});

test('history.js: concurrent write safety during refreshStats/saveEdit, F5 lock, search-safe edit by key, and bottom-right toast', async () => {
  const dom = createDomEnv({
    elementIds: [
      'history-container', 'empty-state', 'total-count', 'storage-info',
      'search-box', 'export-btn', 'clear-all-btn', 'refresh-stats-btn',
      'back-link', 'theme-toggle-btn'
    ]
  });
  dom.elementsById.get('refresh-stats-btn').innerHTML = '<span>Refresh All</span>';

  const chromeEnv = createChromeMock(
    {
      themePreference: 'light',
      languagePreference: 'en',
      baseUrl: 'https://primary.example/api/link/create',
      token: 'pri-tok',
      backupUrl: 'https://backup.example/api/link/create',
      backupToken: 'bak-tok'
    },
    {
      historyMigratedFromSync: true,
      history: [
        { id: 'h1', short: 'https://backup.example/b1', original: 'https://example.com/1', title: 'Alpha', comment: 'c1', slug: 'b1', apiOrigin: 'https://backup.example', createdAt: 200 },
        { id: 'h2', short: 'https://primary.example/p2', original: 'https://example.com/2', title: 'Beta', comment: 'c2', slug: 'p2', apiOrigin: 'https://primary.example', createdAt: 100 }
      ]
    }
  );

  const statsResolvers = [];
  let releaseEdit;
  const editUrls = [];

  const sandbox = {
    console,
    URL,
    URLSearchParams,
    Blob,
    AbortController,
    document: dom.documentMock,
    window: dom.windowMock,
    navigator: { language: 'en-US', clipboard: { writeText: async () => {} } },
    chrome: chromeEnv.chromeMock,
    fetch: async (url, init = {}) => {
      const sUrl = String(url);
      if (sUrl.includes('/api/stats/counters')) {
        await new Promise(r => { statsResolvers.push(r); });
        return { ok: true, json: async () => ({ data: [{ visits: '5', visitors: '2', referers: '1' }] }) };
      }
      if (sUrl.includes('/api/link/edit')) {
        editUrls.push(sUrl);
        await new Promise(r => { releaseEdit = r; });
        return { ok: true, status: 204, text: async () => '' };
      }
      return { ok: false, status: 404 };
    },
    setTimeout,
    clearTimeout
  };
  sandbox.globalThis = sandbox;

  vm.runInNewContext(readRepoFile('utils.js'), sandbox, { filename: 'utils.js' });
  vm.runInNewContext(readRepoFile('history.js'), sandbox, { filename: 'history.js' });

  await dom.documentMock.dispatchEvent('DOMContentLoaded');
  await flushMicrotasks();

  // Trigger rapid double F5 -> second call must be ignored & button HTML preserved
  await dom.documentMock.dispatchEvent({ type: 'keydown', key: 'F5' });
  await dom.documentMock.dispatchEvent({ type: 'keydown', key: 'F5' });
  await flushMicrotasks();

  // Concurrent item inserted from background while refreshStats is in flight
  await sandbox.ShortUrlUtils.prependHistoryItem({
    id: 'h-concurrent',
    short: 'https://primary.example/c3',
    original: 'https://example.com/3',
    title: 'Concurrent',
    apiOrigin: 'https://primary.example',
    createdAt: 300
  });

  // Resolve stats requests (2 items)
  for (let attempt = 0; attempt < 30 && chromeEnv.localStore.history.find(x => x.id === 'h1')?.stats?.visits !== 5; attempt++) {
    while (statsResolvers.length > 0) {
      statsResolvers.shift()();
    }
    await flushMicrotasks();
  }
  assert.equal(chromeEnv.localStore.history.find(x => x.id === 'h1')?.stats?.visits, 5);
  assert.equal(dom.elementsById.get('refresh-stats-btn').innerHTML, '<span>Refresh All</span>');
  assert.equal(chromeEnv.localStore.history.some(x => x.id === 'h-concurrent'), true, 'Concurrent item must survive refreshStats');

  // Toast container placed in body with .toast-container class (never overlapping top-right theme btn)
  const toastWrap = dom.bodyEl.children.find(c => c.className === 'toast-container');
  assert.ok(toastWrap);

  // Edit h1 (backup origin), change search filter mid-flight, verify h1 (not wrong index) updates and hits backup.example
  const h1Card = dom.elementsById.get('history-container').children.find(c => c.children[0].children[0].textContent === 'Alpha');
  const h1EditForm = h1Card.querySelector('.edit-form');
  assert.ok(h1EditForm);
  h1EditForm.querySelector('.edit-input').value = 'https://updated-alpha.example';
  const saveEditBtn = h1EditForm.querySelector('.save');
  assert.ok(saveEditBtn);
  const savePromise = saveEditBtn.onclick();
  await flushMicrotasks();

  // Change search filter mid-flight so indices shift!
  dom.elementsById.get('search-box').value = 'Beta';
  await dom.elementsById.get('search-box').dispatchEvent({ type: 'input' });
  releaseEdit();
  await savePromise;
  await flushMicrotasks();

  assert.equal(editUrls[0], 'https://backup.example/api/link/edit');
  const savedH1 = chromeEnv.localStore.history.find(x => x.id === 'h1');
  assert.equal(savedH1.original, 'https://updated-alpha.example/');
});
