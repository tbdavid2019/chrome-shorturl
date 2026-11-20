// Shared utility module for Service Worker, Extension Pages, and Node tests
(function (global) {
  'use strict';

  const DEFAULT_BASE_URL = 'https://aiurl.tw/api/link/create';
  const DEFAULT_HOST_ORIGINS = ['https://aiurl.tw/*', 'https://glsoft.ai/*'];
  const HISTORY_MAX_ITEMS = 500;
  const DEFAULT_FETCH_TIMEOUT_MS = 8000;

  const SUN_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: currentColor;"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';
  const MOON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: currentColor;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

  const isSafeHttpUrl = (rawUrl) => {
    if (typeof rawUrl !== 'string') return false;
    const trimmed = rawUrl.trim();
    if (!trimmed) return false;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const isSafeHttpsUrl = (rawUrl) => {
    if (typeof rawUrl !== 'string') return false;
    const trimmed = rawUrl.trim();
    if (!trimmed) return false;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  // Allow only raster base64 data URIs (explicitly rejecting data:image/svg+xml) or http(s) URLs
  const isSafeFaviconUrl = (rawUrl) => {
    if (typeof rawUrl !== 'string') return false;
    const trimmed = rawUrl.trim();
    if (!trimmed) return false;
    if (/^data:image\/(?:png|jpeg|jpg|gif|webp|x-icon|vnd\.microsoft\.icon);base64,/i.test(trimmed)) {
      return true;
    }
    return isSafeHttpUrl(trimmed);
  };

  const getUrlOrigin = (rawUrl) => {
    if (!isSafeHttpUrl(rawUrl)) return null;
    try {
      return new URL(rawUrl.trim()).origin;
    } catch {
      return null;
    }
  };

  const normalizeHttpUrl = (rawUrl) => {
    if (typeof rawUrl !== 'string') {
      throw new Error('Empty URL');
    }
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      throw new Error('Empty URL');
    }

    const hasExplicitScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^[^/:]+:\d+(\/|$)/.test(trimmed);
    if (hasExplicitScheme) {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Unsupported URL protocol');
      }
      return parsed.toString();
    }

    const withHttps = `https://${trimmed}`;
    const parsed = new URL(withHttps);
    if (!parsed.hostname) {
      throw new Error('Invalid URL');
    }
    return parsed.toString();
  };

  const extractSlug = (shortUrl) => {
    if (typeof shortUrl !== 'string' || !shortUrl.trim()) return '';
    try {
      const parsed = new URL(shortUrl.trim());
      const parts = parsed.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
      return parts.length ? parts[parts.length - 1] : '';
    } catch {
      const parts = shortUrl.trim().replace(/\/+$/, '').split('/').filter(Boolean);
      return parts.length ? parts[parts.length - 1] : '';
    }
  };

  const deriveApiEndpoint = (baseUrl, endpointPath = '') => {
    if (!isSafeHttpUrl(baseUrl)) {
      throw new Error('Invalid API base URL');
    }
    const parsed = new URL(baseUrl.trim());
    const cleanBase = `${parsed.origin}${parsed.pathname}`
      .replace(/\/api\/link\/create\/?$/i, '')
      .replace(/\/+$/, '');
    if (!endpointPath) return cleanBase;
    const normalizedPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
    return `${cleanBase}${normalizedPath}`;
  };

  const getOriginPattern = (rawUrl) => {
    if (!isSafeHttpUrl(rawUrl)) return null;
    try {
      return `${new URL(rawUrl.trim()).origin}/*`;
    } catch {
      return null;
    }
  };

  const getCustomApiOriginPatterns = (urls) => {
    const patterns = new Set();
    const list = Array.isArray(urls) ? urls : [urls];
    for (const rawUrl of list) {
      const pattern = getOriginPattern(rawUrl);
      if (pattern && pattern.startsWith('https://') && !DEFAULT_HOST_ORIGINS.includes(pattern)) {
        patterns.add(pattern);
      }
    }
    return Array.from(patterns);
  };

  const fetchWithTimeout = async (url, options = {}, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS) => {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    let timerId = null;
    if (controller && timeoutMs > 0) {
      timerId = setTimeout(() => {
        controller.abort();
      }, timeoutMs);
    }

    try {
      const fetchOpts = controller ? { ...options, signal: controller.signal } : options;
      return await fetch(url, fetchOpts);
    } catch (error) {
      if (error && error.name === 'AbortError') {
        throw new Error('Request timed out');
      }
      throw error;
    } finally {
      if (timerId !== null) {
        clearTimeout(timerId);
      }
    }
  };

  const resolveProviderForShortUrl = (shortUrl, settings = {}, explicitApiOrigin = null) => {
    const targetOrigin = getUrlOrigin(explicitApiOrigin) || getUrlOrigin(shortUrl);
    if (!targetOrigin) return null;

    const candidates = [
      { role: 'primary', apiUrl: settings?.baseUrl, token: settings?.token },
      { role: 'backup', apiUrl: settings?.backupUrl, token: settings?.backupToken }
    ];

    for (const candidate of candidates) {
      const apiUrl = typeof candidate.apiUrl === 'string' ? candidate.apiUrl.trim() : '';
      const token = typeof candidate.token === 'string' ? candidate.token.trim() : '';
      if (!apiUrl || !token || !isSafeHttpUrl(apiUrl)) continue;
      const origin = getUrlOrigin(apiUrl);
      if (origin && origin === targetOrigin) {
        return { apiUrl, token, origin, role: candidate.role };
      }
    }

    return null;
  };

  const shortenViaApi = async ({ url, apiUrl, apiToken, comment = null, slug = null, expiration = null, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS }) => {
    if (!isSafeHttpUrl(apiUrl) || !apiToken || !String(apiToken).trim()) {
      throw new Error('API settings are not configured');
    }

    const targetUrl = normalizeHttpUrl(url);
    const requestBody = { url: targetUrl };
    if (comment) requestBody.comment = comment;
    if (slug) requestBody.slug = slug;
    if (expiration) requestBody.expiration = expiration;

    const response = await fetchWithTimeout(
      apiUrl.trim(),
      {
        method: 'POST',
        headers: {
          authorization: `Bearer ${String(apiToken).trim()}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      },
      timeoutMs
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (!data || !data.link || !data.link.slug) {
      throw new Error('Invalid response: no link or slug field');
    }

    const shortLink = `${deriveApiEndpoint(apiUrl, '')}/${data.link.slug}`;
    if (!isSafeHttpUrl(shortLink)) {
      throw new Error('Invalid short link URL returned by API');
    }

    return {
      ...data,
      shortLink,
      normalizedUrl: targetUrl,
      apiOrigin: getUrlOrigin(apiUrl)
    };
  };

  const shortenUrlWithFallback = async ({ url, baseUrl, token, backupUrl, backupToken, comment = null, slug = null, expiration = null, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS }) => {
    try {
      return await shortenViaApi({ url, apiUrl: baseUrl, apiToken: token, comment, slug, expiration, timeoutMs });
    } catch (primaryError) {
      if (backupUrl && backupToken) {
        try {
          return await shortenViaApi({ url, apiUrl: backupUrl, apiToken: backupToken, comment, slug, expiration, timeoutMs });
        } catch (backupError) {
          throw new Error(`Primary API failed (${primaryError.message}) & Backup API also failed (${backupError.message})`);
        }
      }
      throw primaryError;
    }
  };

  const getUrlStats = async (shortUrl, settingsOrBaseUrl, maybeTokenOrOrigin = null, explicitApiOrigin = null) => {
    try {
      let apiUrl;
      let token;

      if (settingsOrBaseUrl && typeof settingsOrBaseUrl === 'object') {
        const provider = resolveProviderForShortUrl(shortUrl, settingsOrBaseUrl, maybeTokenOrOrigin || explicitApiOrigin);
        if (!provider) {
          return { visits: 0, visitors: 0, referers: 0 };
        }
        apiUrl = provider.apiUrl;
        token = provider.token;
      } else {
        apiUrl = settingsOrBaseUrl;
        token = maybeTokenOrOrigin;
      }

      if (!shortUrl || !apiUrl || !token || !isSafeHttpUrl(apiUrl)) {
        return { visits: 0, visitors: 0, referers: 0 };
      }

      const slug = extractSlug(shortUrl);
      if (!slug) {
        return { visits: 0, visitors: 0, referers: 0 };
      }

      const statsUrl = `${deriveApiEndpoint(apiUrl, '/api/stats/counters')}?slug=${encodeURIComponent(slug)}`;
      const response = await fetchWithTimeout(statsUrl, {
        method: 'GET',
        headers: {
          authorization: `Bearer ${String(token).trim()}`,
          'content-type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.data && data.data.length > 0) {
        return {
          visits: parseInt(data.data[0].visits, 10) || 0,
          visitors: parseInt(data.data[0].visitors, 10) || 0,
          referers: parseInt(data.data[0].referers, 10) || 0
        };
      }

      return { visits: 0, visitors: 0, referers: 0 };
    } catch (error) {
      console.error('Failed to get stats:', error);
      return { visits: 0, visitors: 0, referers: 0 };
    }
  };

  const parseOptionalJsonResponse = async (response) => {
    if (typeof response.text === 'function') {
      const raw = await response.text();
      if (!raw || !raw.trim()) return {};
      try {
        return JSON.parse(raw);
      } catch {
        return {};
      }
    }
    if (typeof response.json === 'function') {
      try {
        return (await response.json()) || {};
      } catch {
        return {};
      }
    }
    return {};
  };

  const editShortUrl = async ({ item, newUrl, newComment = '', newSlug = '', newExpiration = '', settings = {}, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS }) => {
    const provider = resolveProviderForShortUrl(item?.short, settings, item?.apiOrigin);
    if (!provider) {
      const err = new Error('No matching API credentials for this link origin');
      err.code = 'PROVIDER_MISMATCH';
      throw err;
    }

    const normalizedUrl = normalizeHttpUrl(newUrl);
    const originalSlug = extractSlug(item.short);
    const trimmedSlug = typeof newSlug === 'string' ? newSlug.trim() : '';
    const trimmedComment = typeof newComment === 'string' ? newComment.trim() : '';
    const trimmedExpiration = typeof newExpiration === 'string' ? newExpiration.trim() : '';
    const editApiUrl = deriveApiEndpoint(provider.apiUrl, '/api/link/edit');

    const requestBody = {
      url: normalizedUrl,
      slug: trimmedSlug || originalSlug,
      comment: trimmedComment,
      expiration: trimmedExpiration
    };
    if (trimmedSlug && trimmedSlug !== originalSlug) {
      requestBody.oldSlug = originalSlug;
    }

    const response = await fetchWithTimeout(
      editApiUrl,
      {
        method: 'PUT',
        headers: {
          authorization: `Bearer ${provider.token}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      },
      timeoutMs
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await parseOptionalJsonResponse(response);
    const returnedSlug = data?.link?.slug || trimmedSlug || originalSlug;
    let updatedShort = item.short;

    if (data?.shortLink && isSafeHttpUrl(data.shortLink)) {
      updatedShort = data.shortLink;
    } else if (data?.link?.slug) {
      updatedShort = `${deriveApiEndpoint(provider.apiUrl, '')}/${data.link.slug}`;
    } else if (trimmedSlug && trimmedSlug !== originalSlug) {
      updatedShort = `${deriveApiEndpoint(provider.apiUrl, '')}/${trimmedSlug}`;
    }

    if (!isSafeHttpUrl(updatedShort)) {
      updatedShort = item.short;
    }

    return {
      original: normalizedUrl,
      comment: trimmedComment,
      slug: returnedSlug,
      expiration: trimmedExpiration,
      short: updatedShort,
      apiOrigin: provider.origin
    };
  };

  const deleteShortUrl = async ({ item, settings = {}, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS }) => {
    const provider = resolveProviderForShortUrl(item?.short, settings, item?.apiOrigin);
    if (!provider) {
      return { deletedRemote: false, reason: 'PROVIDER_MISMATCH' };
    }

    const slug = extractSlug(item.short);
    const deleteApiUrl = deriveApiEndpoint(provider.apiUrl, '/api/link/delete');
    const response = await fetchWithTimeout(
      deleteApiUrl,
      {
        method: 'POST',
        headers: {
          authorization: `Bearer ${provider.token}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify({ slug })
      },
      timeoutMs
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return { deletedRemote: true };
  };

  // Serialized history storage (navigator.locks when available, else promise queue)
  let historyLockChain = Promise.resolve();

  const withHistoryLock = async (fn) => {
    const locksApi = typeof navigator !== 'undefined' ? navigator.locks : null;
    if (locksApi && typeof locksApi.request === 'function') {
      return locksApi.request('shorturl-history', fn);
    }

    const run = historyLockChain.then(fn, fn);
    historyLockChain = run.catch(() => {});
    return run;
  };

  const createHistoryItemId = () => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `h_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  };

  const getHistoryItemKey = (item) => {
    if (!item || typeof item !== 'object') return '';
    return item.id || `${item.createdAt || 0}|${item.short || ''}`;
  };

  const ensureHistoryIds = (items) => {
    if (!Array.isArray(items)) return [];
    return items.map((item) => {
      if (!item || typeof item !== 'object') return item;
      if (item.id) return item;
      return { ...item, id: createHistoryItemId() };
    });
  };

  const migrateHistoryUnlocked = async () => {
    const localData = await chrome.storage.local.get(['history', 'historyMigratedFromSync']);
    const localHistory = ensureHistoryIds(Array.isArray(localData?.history) ? localData.history : []);
    if (localData?.historyMigratedFromSync === true) {
      return localHistory;
    }

    let syncHistory = [];
    let syncReadSucceeded = false;
    try {
      const syncData = await chrome.storage.sync.get('history');
      syncReadSucceeded = true;
      if (Array.isArray(syncData?.history)) {
        syncHistory = syncData.history;
      }
    } catch (error) {
      console.warn('Unable to read legacy sync history; will retry later:', error);
    }

    // Do NOT mark migrated when sync.get fails so legacy records are never orphaned
    if (!syncReadSucceeded) {
      return localHistory;
    }

    const seen = new Set();
    const merged = [];
    for (const item of [...localHistory, ...syncHistory]) {
      if (!item || typeof item !== 'object') continue;
      const dedupeKey = `${item.short || ''}|${item.createdAt || ''}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      merged.push(item.id ? item : { ...item, id: createHistoryItemId() });
    }

    merged.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
    const trimmed = merged.slice(0, HISTORY_MAX_ITEMS);

    await chrome.storage.local.set({
      history: trimmed,
      historyMigratedFromSync: true
    });

    if (syncHistory.length > 0) {
      try {
        await chrome.storage.sync.remove('history');
      } catch (error) {
        console.warn('Unable to clear legacy sync history:', error);
      }
    }

    return trimmed;
  };

  const migrateHistoryIfNeeded = async () => withHistoryLock(migrateHistoryUnlocked);

  const getHistory = async () => withHistoryLock(migrateHistoryUnlocked);

  const saveHistory = async (items) => withHistoryLock(async () => {
    const normalized = ensureHistoryIds(Array.isArray(items) ? items : []).slice(0, HISTORY_MAX_ITEMS);
    await chrome.storage.local.set({
      history: normalized,
      historyMigratedFromSync: true
    });
    return normalized;
  });

  const prependHistoryItem = async (entry) => withHistoryLock(async () => {
    const current = await migrateHistoryUnlocked();
    const stamped = entry && typeof entry === 'object'
      ? {
          id: entry.id || createHistoryItemId(),
          apiOrigin: entry.apiOrigin || getUrlOrigin(entry.short) || '',
          ...entry
        }
      : entry;
    const nextHistory = [stamped, ...current].slice(0, HISTORY_MAX_ITEMS);
    await chrome.storage.local.set({
      history: nextHistory,
      historyMigratedFromSync: true
    });
    return nextHistory;
  });

  const matchesHistoryTarget = (item, targetKey) => {
    if (!item || !targetKey) return false;
    return item.id === targetKey || item.short === targetKey || getHistoryItemKey(item) === targetKey;
  };

  const updateHistoryItem = async (targetKey, updater) => withHistoryLock(async () => {
    const current = await migrateHistoryUnlocked();
    let updatedItem = null;
    const nextHistory = current.map((item) => {
      if (!updatedItem && matchesHistoryTarget(item, targetKey)) {
        updatedItem = updater(item);
        return updatedItem;
      }
      return item;
    });
    await chrome.storage.local.set({
      history: nextHistory,
      historyMigratedFromSync: true
    });
    return { history: nextHistory, updatedItem };
  });

  const removeHistoryItem = async (targetKey) => withHistoryLock(async () => {
    const current = await migrateHistoryUnlocked();
    const nextHistory = current.filter(item => !matchesHistoryTarget(item, targetKey));
    await chrome.storage.local.set({
      history: nextHistory,
      historyMigratedFromSync: true
    });
    return nextHistory;
  });

  const mergeHistoryStats = async (statsByKey) => withHistoryLock(async () => {
    const current = await migrateHistoryUnlocked();
    if (!statsByKey || typeof statsByKey !== 'object') return current;
    const now = Date.now();
    const nextHistory = current.map((item) => {
      const key = getHistoryItemKey(item);
      const stats = statsByKey[key] || statsByKey[item.id] || statsByKey[item.short];
      if (!stats) return item;
      return {
        ...item,
        stats,
        statsUpdatedAt: now
      };
    });
    await chrome.storage.local.set({
      history: nextHistory,
      historyMigratedFromSync: true
    });
    return nextHistory;
  });

  const mapWithConcurrency = async (items, concurrency, workerFn, onProgress) => {
    const list = Array.isArray(items) ? items : [];
    if (list.length === 0) return [];

    const limit = Math.max(1, Math.min(Number(concurrency) || 1, list.length));
    const results = new Array(list.length);
    let nextIndex = 0;
    let completed = 0;

    const runWorker = async () => {
      while (nextIndex < list.length) {
        const currentIndex = nextIndex++;
        results[currentIndex] = await workerFn(list[currentIndex], currentIndex);
        completed += 1;
        if (typeof onProgress === 'function') {
          onProgress(completed, list.length);
        }
      }
    };

    await Promise.all(Array.from({ length: limit }, () => runWorker()));
    return results;
  };

  const detectBrowserLanguage = () => {
    const lang = (typeof navigator !== 'undefined' ? navigator.language : '')?.toLowerCase() || '';
    if (lang.includes('zh')) return 'zh-TW';
    return 'en';
  };

  const resolveLanguage = (preference) => {
    if (preference && preference !== 'auto') return preference;
    return detectBrowserLanguage();
  };

  const applyTheme = (theme, toggleBtn) => {
    if (typeof document === 'undefined') return;
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      if (toggleBtn) toggleBtn.innerHTML = SUN_SVG;
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      if (toggleBtn) toggleBtn.innerHTML = MOON_SVG;
    }
  };

  const createConfirmController = (timeoutMs = 3500) => {
    const armedButtons = new Map();

    const disarm = (button) => {
      const state = armedButtons.get(button);
      if (!state) return;
      clearTimeout(state.timerId);
      armedButtons.delete(button);
      button.classList?.remove('confirming');
      if (button.dataset) {
        delete button.dataset.confirming;
      }
      button.innerHTML = state.originalHtml;
    };

    const disarmAll = () => {
      for (const button of Array.from(armedButtons.keys())) {
        disarm(button);
      }
    };

    const armOrConfirm = async (button, confirmLabel, onConfirm) => {
      if (!button) return;
      if (armedButtons.has(button)) {
        disarm(button);
        await onConfirm();
        return;
      }

      const originalHtml = button.innerHTML;
      button.classList?.add('confirming');
      if (button.dataset) {
        button.dataset.confirming = 'true';
      }
      button.textContent = confirmLabel;

      const timerId = setTimeout(() => {
        disarm(button);
      }, timeoutMs);

      armedButtons.set(button, { originalHtml, timerId });
    };

    return { armOrConfirm, disarm, disarmAll };
  };

  const api = {
    DEFAULT_BASE_URL,
    DEFAULT_HOST_ORIGINS,
    HISTORY_MAX_ITEMS,
    DEFAULT_FETCH_TIMEOUT_MS,
    SUN_SVG,
    MOON_SVG,
    isSafeHttpUrl,
    isSafeHttpsUrl,
    isSafeFaviconUrl,
    getUrlOrigin,
    normalizeHttpUrl,
    extractSlug,
    deriveApiEndpoint,
    getOriginPattern,
    getCustomApiOriginPatterns,
    fetchWithTimeout,
    resolveProviderForShortUrl,
    shortenViaApi,
    shortenUrlWithFallback,
    getUrlStats,
    editShortUrl,
    deleteShortUrl,
    withHistoryLock,
    createHistoryItemId,
    getHistoryItemKey,
    migrateHistoryIfNeeded,
    getHistory,
    saveHistory,
    prependHistoryItem,
    updateHistoryItem,
    removeHistoryItem,
    mergeHistoryStats,
    mapWithConcurrency,
    detectBrowserLanguage,
    resolveLanguage,
    applyTheme,
    createConfirmController
  };

  global.ShortUrlUtils = api;
  global.getUrlStats = getUrlStats;
})(typeof self !== 'undefined' ? self : globalThis);
