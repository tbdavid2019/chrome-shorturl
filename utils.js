// Shared utility module for Service Worker, Extension Pages, and Node tests
(function (global) {
  'use strict';

  const DEFAULT_BASE_URL = 'https://glsoft.ai/api/link/create';
  const DEFAULT_BACKUP_PLACEHOLDER_URL = 'https://aiurl.tw/api/link/create';
  const DEFAULT_HOST_ORIGINS = ['https://glsoft.ai/*', 'https://aiurl.tw/*'];
  const HISTORY_MAX_ITEMS = 500;
  const DEFAULT_FETCH_TIMEOUT_MS = 8000;
  const MAX_URL_LENGTH = 8192;
  const MAX_TEXT_LENGTH = 500;
  const MAX_FAVICON_DATA_URI_LENGTH = 100000;
  const RESERVED_NON_HTTP_SCHEMES = new Set([
    'javascript', 'data', 'file', 'vbscript', 'blob', 'about', 'chrome', 'chrome-extension', 'edge', 'mailto', 'tel', 'ftp'
  ]);

  const EXPIRATION_OPTIONS = [
    { value: '', labelKey: 'expirationNever' },
    { value: '1 hour', labelKey: 'expiration1h' },
    { value: '1 day', labelKey: 'expiration1d' },
    { value: '1 week', labelKey: 'expiration1w' },
    { value: '1 month', labelKey: 'expiration1m' }
  ];

  const ICONS = {
    sun: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>',
    moon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
    stats: '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>',
    edit: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>',
    trash: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
    check: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    alert: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
    xCircle: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
    clock: '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
    comment: '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
    tag: '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>',
    globe: '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
    eye: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    eyeOff: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>',
    lock: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
    save: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>',
    x: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    refresh: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>',
    copy: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
    qr: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="3" height="3"></rect><line x1="19" y1="14" x2="21" y2="14"></line><line x1="19" y1="19" x2="21" y2="19"></line><line x1="14" y1="21" x2="17" y2="21"></line></svg>',
    info: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
  };

  const SUN_SVG = ICONS.sun;
  const MOON_SVG = ICONS.moon;

  const hasControlChars = (str) => /[\u0000-\u001f\u007f]/.test(str);

  const truncateText = (value, maxLength = MAX_TEXT_LENGTH) => {
    if (typeof value !== 'string') return '';
    return value.length > maxLength ? value.slice(0, maxLength) : value;
  };

  const isSafeHttpUrl = (rawUrl) => {
    if (typeof rawUrl !== 'string') return false;
    const trimmed = rawUrl.trim();
    if (!trimmed || trimmed.length > MAX_URL_LENGTH || hasControlChars(trimmed)) return false;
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
    if (!trimmed || trimmed.length > MAX_URL_LENGTH || hasControlChars(trimmed)) return false;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  // Allow only size-capped raster base64 data URIs (explicitly rejecting SVG) or HTTPS URLs (no plaintext HTTP)
  const isSafeFaviconUrl = (rawUrl) => {
    if (typeof rawUrl !== 'string') return false;
    const trimmed = rawUrl.trim();
    if (!trimmed || hasControlChars(trimmed)) return false;
    if (/^data:image\/(?:png|jpeg|jpg|gif|webp|x-icon|vnd\.microsoft\.icon);base64,/i.test(trimmed)) {
      return trimmed.length <= MAX_FAVICON_DATA_URI_LENGTH;
    }
    return isSafeHttpsUrl(trimmed);
  };

  // Build Chrome MV3 local _favicon/ cache URL (zero external proxy requests)
  const buildChromeFaviconUrl = (pageUrl, size = 32) => {
    if (!isSafeHttpUrl(pageUrl)) return '';
    if (typeof chrome === 'undefined' || !chrome.runtime || typeof chrome.runtime.getURL !== 'function') {
      return '';
    }
    try {
      const endpoint = new URL(chrome.runtime.getURL('_favicon/'));
      endpoint.searchParams.set('pageUrl', pageUrl.trim());
      endpoint.searchParams.set('size', String(size));
      return endpoint.toString();
    } catch {
      return '';
    }
  };

  const getFaviconCandidates = (pageUrl = '', favIconUrl = '', options = {}) => {
    const { size = 32, fallbackUrl = 'icons/icon16.png' } = options;
    const candidates = [];
    const pushUnique = (candidate) => {
      if (typeof candidate === 'string' && candidate && !candidates.includes(candidate)) {
        candidates.push(candidate);
      }
    };

    if (favIconUrl && isSafeFaviconUrl(favIconUrl)) {
      pushUnique(favIconUrl.trim());
    }

    const chromeFaviconUrl = buildChromeFaviconUrl(pageUrl, size);
    if (chromeFaviconUrl) {
      pushUnique(chromeFaviconUrl);
    }

    const origin = getUrlOrigin(pageUrl);
    if (origin && isSafeHttpsUrl(origin)) {
      pushUnique(`${origin}/favicon.ico`);
    }

    if (fallbackUrl) {
      pushUnique(fallbackUrl);
    }

    return candidates;
  };

  const createFaviconElement = ({
    pageUrl = '',
    favIconUrl = '',
    size = 32,
    displaySize = 16,
    className = 'site-favicon',
    fallbackUrl = 'icons/icon16.png',
    hideOnError = false
  } = {}) => {
    const img = document.createElement('img');
    if (className) img.className = className;
    img.width = displaySize;
    img.height = displaySize;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.alt = '';
    img.style.width = `${displaySize}px`;
    img.style.height = `${displaySize}px`;
    img.style.borderRadius = displaySize <= 14 ? '3px' : '4px';
    img.style.flexShrink = '0';

    const candidates = getFaviconCandidates(pageUrl, favIconUrl, { size, fallbackUrl });
    if (candidates.length === 0) {
      if (hideOnError) {
        img.style.display = 'none';
      }
      return img;
    }

    let idx = 0;
    const tryNext = () => {
      if (idx < candidates.length) {
        img.src = candidates[idx++];
      } else {
        img.onerror = null;
        if (hideOnError) {
          img.style.display = 'none';
        }
      }
    };

    img.onerror = tryNext;
    tryNext();
    return img;
  };

  const isValidSlug = (slug) => {
    if (typeof slug !== 'string') return false;
    const trimmed = slug.trim();
    if (!trimmed || trimmed.length > 200) return false;
    if (hasControlChars(trimmed)) return false;
    if (/[\s/\\?#@]/.test(trimmed)) return false;
    if (trimmed.includes('..')) return false;
    return true;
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
    if (trimmed.length > MAX_URL_LENGTH) {
      throw new Error('URL exceeds maximum length');
    }
    if (hasControlChars(trimmed)) {
      throw new Error('Invalid characters in URL');
    }
    if (/^[\\/]{2,}/.test(trimmed)) {
      throw new Error('Invalid URL format');
    }

    const schemeMatch = trimmed.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
    if (schemeMatch) {
      const candidateScheme = schemeMatch[1].toLowerCase();
      if (RESERVED_NON_HTTP_SCHEMES.has(candidateScheme)) {
        throw new Error('Unsupported URL protocol');
      }
      const looksLikeHostPort = /^([a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*|localhost):(\d{1,5})(\/|$|\?|#)/i.test(trimmed);
      if (candidateScheme === 'http' || candidateScheme === 'https' || !looksLikeHostPort) {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          throw new Error('Unsupported URL protocol');
        }
        return parsed.toString();
      }
    }

    const withHttps = `https://${trimmed}`;
    const parsed = new URL(withHttps);
    if (!parsed.hostname || !/^(?:localhost|\d{1,3}(?:\.\d{1,3}){3}|\[.*\]|.+\..+)$/i.test(parsed.hostname)) {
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
    if (!isSafeHttpsUrl(baseUrl)) {
      throw new Error('API endpoint must use HTTPS');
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
    if (!isSafeHttpsUrl(rawUrl)) return null;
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
      if (pattern && !DEFAULT_HOST_ORIGINS.includes(pattern)) {
        patterns.add(pattern);
      }
    }
    return Array.from(patterns);
  };

  const createAbortControllerWithTimeout = (callerSignal, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS) => {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    let timerId = null;
    let timedOut = false;

    const onCallerAbort = () => {
      if (controller && !controller.signal.aborted) {
        controller.abort(callerSignal?.reason);
      }
    };

    if (controller) {
      if (callerSignal) {
        if (callerSignal.aborted) {
          onCallerAbort();
        } else if (typeof callerSignal.addEventListener === 'function') {
          callerSignal.addEventListener('abort', onCallerAbort, { once: true });
        }
      }
      if (timeoutMs > 0) {
        timerId = setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs);
      }
    }

    const cleanup = () => {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      if (callerSignal && typeof callerSignal.removeEventListener === 'function') {
        callerSignal.removeEventListener('abort', onCallerAbort);
      }
    };

    return {
      signal: controller ? controller.signal : callerSignal,
      didTimeout: () => timedOut,
      cleanup
    };
  };

  const normalizeAbortError = (error, didTimeout) => {
    if (error && error.name === 'AbortError') {
      if (didTimeout) {
        const timeoutErr = new Error('Request timed out');
        timeoutErr.isTimeout = true;
        return timeoutErr;
      }
      return error;
    }
    return error;
  };

  const fetchWithTimeout = async (url, options = {}, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS) => {
    const guard = createAbortControllerWithTimeout(options.signal, timeoutMs);
    try {
      const fetchOpts = guard.signal ? { ...options, signal: guard.signal } : options;
      return await fetch(url, fetchOpts);
    } catch (error) {
      throw normalizeAbortError(error, guard.didTimeout());
    } finally {
      guard.cleanup();
    }
  };

  const fetchResponseTextWithTimeout = async (url, options = {}, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS) => {
    const guard = createAbortControllerWithTimeout(options.signal, timeoutMs);
    try {
      const fetchOpts = guard.signal ? { ...options, signal: guard.signal } : options;
      const response = await fetch(url, fetchOpts);
      let text = '';
      if (typeof response.text === 'function') {
        text = await response.text();
      } else if (typeof response.json === 'function') {
        const parsed = await response.json();
        text = parsed === undefined || parsed === null ? '' : JSON.stringify(parsed);
      }
      return { response, text };
    } catch (error) {
      throw normalizeAbortError(error, guard.didTimeout());
    } finally {
      guard.cleanup();
    }
  };

  const buildHttpError = (response, bodyText = '') => {
    const status = Number(response?.status) || 0;
    const err = new Error(`HTTP error! status: ${status}`);
    err.status = status;
    const retryAfter = typeof response?.headers?.get === 'function' ? response.headers.get('retry-after') : null;
    if (retryAfter) {
      err.retryAfter = retryAfter;
    }
    if (typeof bodyText === 'string' && bodyText.trim()) {
      const snippet = bodyText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
      if (snippet) {
        try {
          const parsed = JSON.parse(bodyText);
          const msg = parsed?.message || parsed?.error || '';
          err.serverMessage = typeof msg === 'string' ? msg.trim().slice(0, 200) : snippet;
        } catch {
          err.serverMessage = snippet;
        }
      }
    }
    return err;
  };

  const isRetryableFailoverError = (error) => {
    if (!error) return false;
    if (error.name === 'AbortError' && !error.isTimeout) return false;
    if (error.isTimeout) return true;
    const status = Number(error.status) || 0;
    if (status === 0) return true;
    if (status === 429 || status >= 500) return true;
    return false;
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
      if (!apiUrl || !token || !isSafeHttpsUrl(apiUrl)) continue;
      const origin = getUrlOrigin(apiUrl);
      if (origin && origin === targetOrigin) {
        return { apiUrl, token, origin, role: candidate.role };
      }
    }

    return null;
  };

  const shortenViaApi = async ({ url, apiUrl, apiToken, comment = null, slug = null, expiration = null, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS, signal = undefined }) => {
    if (!isSafeHttpsUrl(apiUrl) || !apiToken || !String(apiToken).trim()) {
      const err = new Error('API settings are not configured');
      err.code = 'MISSING_API_CONFIG';
      throw err;
    }

    const targetUrl = normalizeHttpUrl(url);
    const trimmedSlug = typeof slug === 'string' ? slug.trim() : '';
    if (trimmedSlug && !isValidSlug(trimmedSlug)) {
      const err = new Error('Invalid custom slug');
      err.code = 'INVALID_SLUG';
      throw err;
    }

    const requestBody = { url: targetUrl };
    if (comment) requestBody.comment = truncateText(String(comment));
    if (trimmedSlug) requestBody.slug = trimmedSlug;
    if (expiration) requestBody.expiration = truncateText(String(expiration), 40);

    const parsedEndpoint = new URL(apiUrl.trim());
    const cleanRequestUrl = `${parsedEndpoint.origin}${parsedEndpoint.pathname}`;

    const { response, text } = await fetchResponseTextWithTimeout(
      cleanRequestUrl,
      {
        method: 'POST',
        headers: {
          authorization: `Bearer ${String(apiToken).trim()}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify(requestBody),
        signal
      },
      timeoutMs
    );

    if (!response.ok) {
      throw buildHttpError(response, text);
    }

    let data;
    try {
      data = text && text.trim() ? JSON.parse(text) : {};
    } catch {
      throw new Error('Invalid JSON response from API');
    }

    const returnedSlug = data?.link?.slug;
    if (!isValidSlug(returnedSlug)) {
      throw new Error('Invalid response: missing or unsafe slug field');
    }

    const shortLink = `${deriveApiEndpoint(cleanRequestUrl, '')}/${returnedSlug.trim()}`;
    const apiOrigin = getUrlOrigin(cleanRequestUrl);
    if (!isSafeHttpsUrl(shortLink) || getUrlOrigin(shortLink) !== apiOrigin) {
      throw new Error('Invalid short link URL returned by API');
    }

    return {
      ...data,
      shortLink,
      normalizedUrl: targetUrl,
      apiOrigin
    };
  };

  const shortenUrlWithFallback = async ({ url, baseUrl, token, backupUrl, backupToken, comment = null, slug = null, expiration = null, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS, signal = undefined }) => {
    try {
      return await shortenViaApi({ url, apiUrl: baseUrl, apiToken: token, comment, slug, expiration, timeoutMs, signal });
    } catch (primaryError) {
      const canFailover = Boolean(backupUrl && backupToken) && isRetryableFailoverError(primaryError);
      if (canFailover) {
        try {
          return await shortenViaApi({ url, apiUrl: backupUrl, apiToken: backupToken, comment, slug, expiration, timeoutMs, signal });
        } catch (backupError) {
          const combined = new Error(`Primary API failed (${primaryError.message}) & Backup API also failed (${backupError.message})`);
          combined.status = backupError.status || primaryError.status || 0;
          combined.primaryError = primaryError;
          combined.backupError = backupError;
          throw combined;
        }
      }
      throw primaryError;
    }
  };

  const getUrlStatsDetailed = async (shortUrl, settings = {}, explicitApiOrigin = null, options = {}) => {
    try {
      const provider = resolveProviderForShortUrl(shortUrl, settings, explicitApiOrigin);
      if (!provider) {
        return { ok: false, reason: 'PROVIDER_MISMATCH', stats: null };
      }

      const slug = extractSlug(shortUrl);
      if (!slug || !isValidSlug(slug)) {
        return { ok: false, reason: 'INVALID_SLUG', stats: null };
      }

      const statsUrl = `${deriveApiEndpoint(provider.apiUrl, '/api/stats/counters')}?slug=${encodeURIComponent(slug)}`;
      const { response, text } = await fetchResponseTextWithTimeout(
        statsUrl,
        {
          method: 'GET',
          headers: {
            authorization: `Bearer ${String(provider.token).trim()}`,
            'content-type': 'application/json'
          },
          signal: options?.signal
        },
        options?.timeoutMs || DEFAULT_FETCH_TIMEOUT_MS
      );

      if (!response.ok) {
        const httpErr = buildHttpError(response, text);
        return { ok: false, reason: 'HTTP_ERROR', status: httpErr.status, error: httpErr.message, stats: null };
      }

      let data;
      try {
        data = text && text.trim() ? JSON.parse(text) : {};
      } catch {
        return { ok: false, reason: 'INVALID_JSON', error: 'Invalid JSON response', stats: null };
      }

      if (Array.isArray(data?.data) && data.data.length > 0) {
        return {
          ok: true,
          reason: null,
          stats: {
            visits: parseInt(data.data[0].visits, 10) || 0,
            visitors: parseInt(data.data[0].visitors, 10) || 0,
            referers: parseInt(data.data[0].referers, 10) || 0
          }
        };
      }

      return {
        ok: true,
        reason: null,
        stats: { visits: 0, visitors: 0, referers: 0 }
      };
    } catch (error) {
      if (error && error.name === 'AbortError' && !error.isTimeout) {
        return { ok: false, reason: 'ABORTED', error: error.message, stats: null };
      }
      console.error('Failed to get stats:', error);
      return {
        ok: false,
        reason: error?.isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
        status: error?.status || 0,
        error: error?.message || 'Unknown error',
        stats: null
      };
    }
  };

  // Returns { visits, visitors, referers } on success, or null when lookup fails / provider mismatches
  const getUrlStats = async (shortUrl, settings = {}, explicitApiOrigin = null, options = {}) => {
    const result = await getUrlStatsDetailed(shortUrl, settings, explicitApiOrigin, options);
    return result.ok ? result.stats : null;
  };

  const parseOptionalJsonText = (rawText) => {
    if (typeof rawText !== 'string' || !rawText.trim()) return {};
    try {
      return JSON.parse(rawText);
    } catch {
      throw new Error('Invalid JSON response from API');
    }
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
    if (trimmedSlug && !isValidSlug(trimmedSlug)) {
      const err = new Error('Invalid custom slug');
      err.code = 'INVALID_SLUG';
      throw err;
    }

    const trimmedComment = truncateText(typeof newComment === 'string' ? newComment.trim() : '');
    const trimmedExpiration = truncateText(typeof newExpiration === 'string' ? newExpiration.trim() : '', 40);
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

    const { response, text } = await fetchResponseTextWithTimeout(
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
      throw buildHttpError(response, text);
    }

    const data = parseOptionalJsonText(text);
    const returnedSlug = data?.link?.slug || trimmedSlug || originalSlug;
    let updatedShort = item.short;

    if (data?.shortLink) {
      if (isSafeHttpsUrl(data.shortLink) && getUrlOrigin(data.shortLink) === provider.origin) {
        updatedShort = data.shortLink;
      } else {
        throw new Error('API returned a short link from an unexpected origin');
      }
    } else if (data?.link?.slug) {
      if (!isValidSlug(data.link.slug)) {
        throw new Error('Invalid slug returned by API');
      }
      updatedShort = `${deriveApiEndpoint(provider.apiUrl, '')}/${data.link.slug.trim()}`;
    } else if (trimmedSlug && trimmedSlug !== originalSlug) {
      updatedShort = `${deriveApiEndpoint(provider.apiUrl, '')}/${trimmedSlug}`;
    }

    if (!isSafeHttpsUrl(updatedShort) || getUrlOrigin(updatedShort) !== provider.origin) {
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
    const { response, text } = await fetchResponseTextWithTimeout(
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

    if (response.status === 404) {
      return { deletedRemote: false, reason: 'REMOTE_NOT_FOUND', status: 404 };
    }

    if (!response.ok) {
      throw buildHttpError(response, text);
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

  const sanitizeHistoryEntry = (entry) => {
    if (!entry || typeof entry !== 'object') return entry;
    const shortVal = typeof entry.short === 'string' ? entry.short.slice(0, MAX_URL_LENGTH) : '';
    const originalVal = typeof entry.original === 'string' ? entry.original.slice(0, MAX_URL_LENGTH) : '';
    const idVal = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : createHistoryItemId();
    const originVal = typeof entry.apiOrigin === 'string' && entry.apiOrigin.trim()
      ? entry.apiOrigin.trim()
      : (getUrlOrigin(shortVal) || '');
    return {
      ...entry,
      id: idVal,
      apiOrigin: originVal,
      short: shortVal,
      original: originalVal,
      title: truncateText(typeof entry.title === 'string' ? entry.title : ''),
      comment: truncateText(typeof entry.comment === 'string' ? entry.comment : ''),
      slug: truncateText(typeof entry.slug === 'string' ? entry.slug : '', 200),
      expiration: truncateText(typeof entry.expiration === 'string' ? entry.expiration : '', 40),
      createdAt: Number.isFinite(Number(entry.createdAt)) ? Number(entry.createdAt) : Date.now()
    };
  };

  const ensureHistoryIds = (items) => {
    if (!Array.isArray(items)) return { items: [], changed: false };
    let changed = false;
    const next = items.map((item) => {
      if (!item || typeof item !== 'object') return item;
      if (typeof item.id === 'string' && item.id.trim()) return item;
      changed = true;
      return { ...item, id: createHistoryItemId() };
    });
    return { items: next, changed };
  };

  const writeHistoryLocal = async (items, markMigrated = false) => {
    const payload = { history: items };
    if (markMigrated) {
      payload.historyMigratedFromSync = true;
    }
    try {
      await chrome.storage.local.set(payload);
    } catch (error) {
      const msg = String(error?.message || '');
      if (/quota/i.test(msg) && items.length > 50) {
        const trimmed = items.slice(0, Math.max(50, Math.floor(items.length * 0.8)));
        await chrome.storage.local.set({ ...payload, history: trimmed });
        return trimmed;
      }
      throw error;
    }
    return items;
  };

  const migrateHistoryUnlocked = async () => {
    const localData = await chrome.storage.local.get(['history', 'historyMigratedFromSync']);
    const { items: localHistory, changed: idsAdded } = ensureHistoryIds(Array.isArray(localData?.history) ? localData.history : []);
    if (localData?.historyMigratedFromSync === true) {
      if (idsAdded) {
        return await writeHistoryLocal(localHistory, false);
      }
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
      merged.push(typeof item.id === 'string' && item.id.trim() ? item : { ...item, id: createHistoryItemId() });
    }

    merged.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
    const trimmed = merged.slice(0, HISTORY_MAX_ITEMS);

    await writeHistoryLocal(trimmed, true);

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
    const normalized = ensureHistoryIds(Array.isArray(items) ? items : []).items.slice(0, HISTORY_MAX_ITEMS);
    return await writeHistoryLocal(normalized, false);
  });

  const prependHistoryItem = async (entry) => withHistoryLock(async () => {
    const current = await migrateHistoryUnlocked();
    const stamped = sanitizeHistoryEntry(entry);
    const nextHistory = [stamped, ...current].slice(0, HISTORY_MAX_ITEMS);
    return await writeHistoryLocal(nextHistory, false);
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
    const saved = updatedItem ? await writeHistoryLocal(nextHistory, false) : current;
    return { history: saved, updatedItem };
  });

  const removeHistoryItem = async (targetKey) => withHistoryLock(async () => {
    const current = await migrateHistoryUnlocked();
    const nextHistory = current.filter(item => !matchesHistoryTarget(item, targetKey));
    if (nextHistory.length === current.length) return current;
    return await writeHistoryLocal(nextHistory, false);
  });

  const mergeHistoryStats = async (statsByKey) => withHistoryLock(async () => {
    const current = await migrateHistoryUnlocked();
    if (!statsByKey || typeof statsByKey !== 'object') return current;
    const now = Date.now();
    let changed = false;
    const nextHistory = current.map((item) => {
      const key = getHistoryItemKey(item);
      const candidate = statsByKey[key] || statsByKey[item.id] || statsByKey[item.short];
      // Strictly skip null/invalid results so cached stats are never wiped on error
      if (!candidate || typeof candidate !== 'object') return item;
      changed = true;
      return {
        ...item,
        stats: {
          visits: parseInt(candidate.visits, 10) || 0,
          visitors: parseInt(candidate.visitors, 10) || 0,
          referers: parseInt(candidate.referers, 10) || 0
        },
        statsUpdatedAt: now
      };
    });
    if (!changed) return current;
    return await writeHistoryLocal(nextHistory, false);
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

  const EXPIRATION_MS_MAP = {
    '1 hour': 3600 * 1000,
    '1 day': 24 * 3600 * 1000,
    '1 week': 7 * 24 * 3600 * 1000,
    '1 month': 30 * 24 * 3600 * 1000
  };

  const formatExpiryInfo = (expiration, createdAt, lang = 'en') => {
    if (!expiration || typeof expiration !== 'string') return null;
    const key = expiration.trim();
    const durationMs = EXPIRATION_MS_MAP[key];
    const baseTs = Number(createdAt);
    if (!durationMs || !Number.isFinite(baseTs) || baseTs <= 0) {
      return { text: key, isExpired: false, expiresAt: null };
    }
    const expiresAt = baseTs + durationMs;
    const isExpired = Date.now() >= expiresAt;
    const dateStr = new Date(expiresAt).toLocaleString(lang === 'zh-TW' ? 'zh-TW' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    return {
      text: isExpired
        ? (lang === 'zh-TW' ? `已過期（${dateStr}）` : `Expired (${dateStr})`)
        : (lang === 'zh-TW' ? `到期：${dateStr}` : `Expires ${dateStr}`),
      isExpired,
      expiresAt
    };
  };

  const formatHttpErrorMessage = (error, lang = 'en') => {
    const isZh = lang === 'zh-TW';
    if (!error) return isZh ? '發生未知錯誤' : 'Unknown error';
    if (error.code === 'MISSING_API_CONFIG') {
      return isZh ? '請先於設定頁填入 HTTPS API 網址與 Token' : 'Configure an HTTPS API URL and token in Settings first.';
    }
    if (error.code === 'INVALID_SLUG') {
      return isZh ? '自訂短碼不可包含空白、斜線、問號、井號、@ 或 ..' : 'Custom slug cannot contain spaces, /, \\, ?, #, @, or ..';
    }
    if (error.isTimeout || /timed out/i.test(String(error.message || ''))) {
      return isZh ? 'API 連線逾時，請稍後重試或檢查網路' : 'Request timed out. Check your network and try again.';
    }
    const status = Number(error.status) || 0;
    const serverSuffix = error.serverMessage ? ` (${error.serverMessage})` : '';
    if (status === 400 || status === 422) {
      return isZh ? `請求格式無效 (HTTP ${status})${serverSuffix}` : `Invalid request (HTTP ${status})${serverSuffix}`;
    }
    if (status === 401 || status === 403) {
      return isZh ? `API Token 無效或權限不足 (HTTP ${status})，請至設定頁檢查` : `Invalid or unauthorized API token (HTTP ${status}). Check Settings.`;
    }
    if (status === 404) {
      return isZh ? `找不到該短網址或 API 端點 (HTTP 404)${serverSuffix}` : `Short link or API endpoint not found (HTTP 404)${serverSuffix}`;
    }
    if (status === 409) {
      return isZh ? `自訂短碼已被使用 (HTTP 409)，請換一個名稱` : `Custom slug already exists (HTTP 409). Try another slug.`;
    }
    if (status === 429) {
      const waitHint = error.retryAfter ? (isZh ? `，請於 ${error.retryAfter} 秒後再試` : `, retry after ${error.retryAfter}s`) : '';
      return isZh ? `請求過於頻繁 (HTTP 429)${waitHint}` : `Rate limit exceeded (HTTP 429)${waitHint}`;
    }
    if (status >= 500) {
      return isZh ? `短網址伺服器暫時異常 (HTTP ${status})，請稍後再試` : `Server error (HTTP ${status}). Please try again later.`;
    }
    return String(error.message || error);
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

  const applyDocumentLang = (lang) => {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = lang === 'zh-TW' ? 'zh-Hant-TW' : 'en';
    }
  };

  const applyTheme = (theme, toggleBtn, labels = null) => {
    if (typeof document === 'undefined') return;
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    if (toggleBtn) {
      toggleBtn.innerHTML = isDark ? ICONS.sun : ICONS.moon;
      const ariaText = labels
        ? (isDark ? labels.switchToLight : labels.switchToDark)
        : (isDark ? 'Switch to light theme' : 'Switch to dark theme');
      toggleBtn.setAttribute('aria-label', ariaText);
      toggleBtn.title = ariaText;
      toggleBtn.setAttribute('aria-pressed', String(isDark));
    }
  };

  const copyTextWithFeedback = async ({ text, button, copiedLabel, restoreHtml, onFailure }) => {
    try {
      await navigator.clipboard.writeText(text);
      if (button) {
        button.textContent = copiedLabel;
        button.classList?.add('copied');
        setTimeout(() => {
          button.innerHTML = restoreHtml;
          button.classList?.remove('copied');
        }, 1600);
      }
      return true;
    } catch (error) {
      if (typeof onFailure === 'function') {
        onFailure(error);
      } else {
        console.error('Copy failed:', error);
      }
      return false;
    }
  };

  const createConfirmController = (timeoutMs = 3500) => {
    const armedButtons = new Map();
    const pendingButtons = new Set();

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
      if (!button || pendingButtons.has(button)) return;
      if (armedButtons.has(button)) {
        disarm(button);
        pendingButtons.add(button);
        const prevDisabled = button.disabled;
        button.disabled = true;
        try {
          await onConfirm();
        } finally {
          pendingButtons.delete(button);
          button.disabled = prevDisabled;
        }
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
    DEFAULT_BACKUP_PLACEHOLDER_URL,
    DEFAULT_HOST_ORIGINS,
    HISTORY_MAX_ITEMS,
    DEFAULT_FETCH_TIMEOUT_MS,
    EXPIRATION_OPTIONS,
    ICONS,
    SUN_SVG,
    MOON_SVG,
    isSafeHttpUrl,
    isSafeHttpsUrl,
    isSafeFaviconUrl,
    buildChromeFaviconUrl,
    getFaviconCandidates,
    createFaviconElement,
    isValidSlug,
    getUrlOrigin,
    normalizeHttpUrl,
    extractSlug,
    deriveApiEndpoint,
    getOriginPattern,
    getCustomApiOriginPatterns,
    fetchWithTimeout,
    fetchResponseTextWithTimeout,
    isRetryableFailoverError,
    resolveProviderForShortUrl,
    shortenViaApi,
    shortenUrlWithFallback,
    getUrlStats,
    getUrlStatsDetailed,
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
    formatExpiryInfo,
    formatHttpErrorMessage,
    detectBrowserLanguage,
    resolveLanguage,
    applyDocumentLang,
    applyTheme,
    copyTextWithFeedback,
    createConfirmController
  };

  global.ShortUrlUtils = api;
})(typeof self !== 'undefined' ? self : globalThis);
