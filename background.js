// Background script for Chrome extension
if (typeof importScripts === 'function' && !globalThis.ShortUrlUtils) {
  importScripts('utils.js');
}

// Optional public demo tokens (injected from .env ONLY into packaged zip by scripts/package.sh; keep empty in git)
const DEFAULT_PRIMARY_TOKEN = ''; // glsoft.ai
const DEFAULT_BACKUP_TOKEN = ''; // aiurl.tw

const BG_TRANSLATIONS = {
  en: {
    menuShortenLink: 'Shorten URL',
    menuShortenPage: 'Shorten current page URL',
    notifSuccessTitle: 'URL Shortened',
    notifErrorTitle: 'Error',
    notifCopied: 'Short link copied:',
    notifCopyManual: 'Short link created (open History to copy):',
    notifFailed: 'Failed to shorten URL:',
    notifRestorePartial: 'Restored {restored} tab(s); {failed} failed.',
    noUrlFound: 'No URL found',
    untitledPage: 'Untitled Page',
    rightClickPrefix: 'Right-click:'
  },
  'zh-TW': {
    menuShortenLink: '縮短連結網址',
    menuShortenPage: '縮短目前頁面網址',
    notifSuccessTitle: '已產生短網址',
    notifErrorTitle: '縮短失敗',
    notifCopied: '已複製短網址：',
    notifCopyManual: '已建立短網址（請至歷史紀錄複製）：',
    notifFailed: '無法縮短網址：',
    notifRestorePartial: '已還原 {restored} 個分頁，{failed} 個失敗。',
    noUrlFound: '找不到有效網址',
    untitledPage: '未命名頁面',
    rightClickPrefix: '右鍵：'
  }
};

const inFlightShortens = new Map();

const getBrowserBgLanguage = () => {
  const uiLang = chrome.i18n?.getUILanguage?.()?.toLowerCase() || '';
  return uiLang.includes('zh') ? 'zh-TW' : 'en';
};

const resolveBgLanguage = async () => {
  try {
    const res = await chrome.storage.sync.get('languagePreference');
    const pref = res?.languagePreference;
    if (pref === 'zh-TW' || pref === 'en') return pref;
  } catch {
    // Fall back to browser UI locale
  }
  return getBrowserBgLanguage();
};

const bgT = (key, lang = getBrowserBgLanguage()) => {
  return BG_TRANSLATIONS[lang]?.[key] || BG_TRANSLATIONS.en[key] || key;
};

const notify = (payload) => {
  try {
    chrome.notifications.create(payload, () => {
      if (chrome.runtime?.lastError) {
        console.warn('notifications.create warning:', chrome.runtime.lastError.message);
      }
    });
  } catch (err) {
    console.warn('notifications.create failed:', err);
  }
};

const rebuildContextMenus = async () => {
  const lang = await resolveBgLanguage();
  chrome.contextMenus.removeAll(() => {
    if (chrome.runtime.lastError) {
      console.warn('contextMenus.removeAll warning:', chrome.runtime.lastError.message);
    }

    const logCreateError = () => {
      if (chrome.runtime.lastError) {
        console.warn('contextMenus.create warning:', chrome.runtime.lastError.message);
      }
    };

    chrome.contextMenus.create({
      id: 'shorten-url',
      title: bgT('menuShortenLink', lang),
      contexts: ['link']
    }, logCreateError);

    chrome.contextMenus.create({
      id: 'shorten-page-url',
      title: bgT('menuShortenPage', lang),
      contexts: ['page']
    }, logCreateError);
  });
};

const runDeduplicatedShorten = async ({ url, title, comment, slug, expiration, lang }) => {
  const settings = await chrome.storage.sync.get([
    'baseUrl',
    'token',
    'backupUrl',
    'backupToken'
  ]);

  const dedupeKey = JSON.stringify([
    String(url || '').trim(),
    String(slug || '').trim(),
    String(expiration || '').trim(),
    String(comment || '').trim(),
    String(settings?.baseUrl || '').trim()
  ]);

  if (inFlightShortens.has(dedupeKey)) {
    return inFlightShortens.get(dedupeKey);
  }

  const task = (async () => {
    const resultData = await ShortUrlUtils.shortenUrlWithFallback({
      url,
      baseUrl: settings?.baseUrl,
      token: settings?.token,
      backupUrl: settings?.backupUrl,
      backupToken: settings?.backupToken,
      comment: comment || null,
      slug: slug || null,
      expiration: expiration || null
    });

    await ShortUrlUtils.prependHistoryItem({
      original: resultData.normalizedUrl,
      short: resultData.shortLink,
      apiOrigin: resultData.apiOrigin,
      title: title || bgT('untitledPage', lang),
      comment: comment || '',
      slug: slug || '',
      expiration: expiration || '',
      createdAt: Date.now()
    });

    return resultData;
  })().finally(() => {
    inFlightShortens.delete(dedupeKey);
  });

  inFlightShortens.set(dedupeKey, task);
  return task;
};

const LEGACY_DEFAULT_ORIGINS = new Set(['https://aiurl.tw', 'http://aiurl.tw']);

const migrateOrSeedApiDefaults = (reason = 'update') => {
  chrome.storage.sync.get(
    ['baseUrl', 'token', 'backupUrl', 'backupToken', 'migratedPrimaryToGlsoftV25'],
    (result) => {
      if (chrome.runtime.lastError) {
        console.warn('storage.sync.get warning:', chrome.runtime.lastError.message);
        return;
      }

      const updates = {};
      if (reason === 'install') {
        if (!result?.baseUrl) {
          updates.baseUrl = ShortUrlUtils.DEFAULT_BASE_URL;
        }
        if (!result?.token && DEFAULT_PRIMARY_TOKEN) {
          updates.token = DEFAULT_PRIMARY_TOKEN;
        }
        if (!result?.backupUrl && DEFAULT_BACKUP_TOKEN) {
          updates.backupUrl = ShortUrlUtils.DEFAULT_BACKUP_PLACEHOLDER_URL;
        }
        if (!result?.backupToken && DEFAULT_BACKUP_TOKEN) {
          updates.backupToken = DEFAULT_BACKUP_TOKEN;
        }
        if (!result?.migratedPrimaryToGlsoftV25) {
          updates.migratedPrimaryToGlsoftV25 = true;
        }
      } else if (!result?.migratedPrimaryToGlsoftV25) {
        const currentBaseUrl = typeof result?.baseUrl === 'string' ? result.baseUrl.trim() : '';
        const currentOrigin = ShortUrlUtils.getUrlOrigin(currentBaseUrl);

        if (!currentBaseUrl || LEGACY_DEFAULT_ORIGINS.has(currentOrigin)) {
          updates.baseUrl = ShortUrlUtils.DEFAULT_BASE_URL;

          if (LEGACY_DEFAULT_ORIGINS.has(currentOrigin)) {
            if (!result?.backupUrl) {
              updates.backupUrl = ShortUrlUtils.DEFAULT_BACKUP_PLACEHOLDER_URL;
            }
            if (!result?.backupToken) {
              if (result?.token) {
                updates.backupToken = result.token;
              } else if (DEFAULT_BACKUP_TOKEN) {
                updates.backupToken = DEFAULT_BACKUP_TOKEN;
              }
            }
            updates.token = DEFAULT_PRIMARY_TOKEN || '';
          } else {
            if (!result?.token && DEFAULT_PRIMARY_TOKEN) {
              updates.token = DEFAULT_PRIMARY_TOKEN;
            }
            if (!result?.backupUrl && DEFAULT_BACKUP_TOKEN) {
              updates.backupUrl = ShortUrlUtils.DEFAULT_BACKUP_PLACEHOLDER_URL;
            }
            if (!result?.backupToken && DEFAULT_BACKUP_TOKEN) {
              updates.backupToken = DEFAULT_BACKUP_TOKEN;
            }
          }
        }

        updates.migratedPrimaryToGlsoftV25 = true;
      }

      if (Object.keys(updates).length > 0) {
        chrome.storage.sync.set(updates, () => {
          if (chrome.runtime.lastError) {
            console.warn('storage.sync.set warning:', chrome.runtime.lastError.message);
          }
        });
      }
    }
  );
};

chrome.runtime.onInstalled.addListener((details) => {
  void rebuildContextMenus();

  migrateOrSeedApiDefaults(details?.reason === 'install' ? 'install' : 'update');

  void ShortUrlUtils.migrateHistoryIfNeeded().catch((error) => {
    console.warn('Background history migration failed:', error);
  });
});

if (chrome.runtime?.onStartup?.addListener) {
  chrome.runtime.onStartup.addListener(() => {
    migrateOrSeedApiDefaults('update');
  });
}

if (chrome.storage?.onChanged?.addListener) {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'sync' && changes.languagePreference) {
      void rebuildContextMenus();
    }
  });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (sender?.id && chrome.runtime?.id && sender.id !== chrome.runtime.id) {
    return false;
  }

  if (message?.action === 'shortenUrl') {
    (async () => {
      const lang = await resolveBgLanguage();
      try {
        const resultData = await runDeduplicatedShorten({
          url: message.url,
          title: message.title,
          comment: message.comment,
          slug: message.slug,
          expiration: message.expiration,
          lang
        });

        sendResponse({
          ok: true,
          shortLink: resultData.shortLink,
          normalizedUrl: resultData.normalizedUrl,
          apiOrigin: resultData.apiOrigin
        });
      } catch (error) {
        sendResponse({
          ok: false,
          error: ShortUrlUtils.formatHttpErrorMessage(error, lang),
          status: error?.status || 0,
          code: error?.code || ''
        });
      }
    })();
    return true;
  }

  if (message?.action === 'restoreSessions') {
    (async () => {
      const ids = Array.isArray(message.sessionIds)
        ? message.sessionIds.filter((id) => typeof id === 'string' && id.trim().length > 0)
        : [];
      let restoredCount = 0;
      let failedCount = 0;
      for (const id of ids) {
        try {
          await chrome.sessions.restore(id);
          restoredCount += 1;
        } catch (err) {
          failedCount += 1;
          console.warn('Session restore item error:', err);
        }
      }
      sendResponse({ ok: failedCount === 0, restoredCount, failedCount });
    })();
    return true;
  }

  return false;
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'shorten-url' && info.menuItemId !== 'shorten-page-url') {
    return;
  }

  const lang = await resolveBgLanguage();
  const isPageAction = info.menuItemId === 'shorten-page-url';
  const url = isPageAction ? tab?.url : info.linkUrl;
  if (!url) {
    notify({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: bgT('notifErrorTitle', lang),
      message: `${bgT('notifFailed', lang)} ${bgT('noUrlFound', lang)}`
    });
    return;
  }

  try {
    // Only attach tab.title as API comment when shortening the page itself (avoid leaking host title on link right-clicks)
    const comment = isPageAction
      ? `${bgT('rightClickPrefix', lang)} ${tab?.title || bgT('untitledPage', lang)}`
      : '';
    const title = isPageAction ? (tab?.title || bgT('untitledPage', lang)) : url;

    const resultData = await runDeduplicatedShorten({
      url,
      title,
      comment,
      slug: '',
      expiration: '',
      lang
    });
    const shortLink = resultData.shortLink;

    // Copy via active page scripting only on the clicked http(s) tab
    let copied = false;
    try {
      if (tab?.id && ShortUrlUtils.isSafeHttpUrl(tab.url)) {
        const execResults = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: (text) => {
            if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
              return false;
            }
            return navigator.clipboard.writeText(text).then(() => true, () => false);
          },
          args: [shortLink]
        });
        copied = Boolean(execResults?.[0]?.result);
      }
    } catch (clipboardError) {
      console.log('Clipboard write via scripting unavailable on this tab:', clipboardError);
    }

    notify({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: bgT('notifSuccessTitle', lang),
      message: copied
        ? `${bgT('notifCopied', lang)} ${shortLink}`
        : `${bgT('notifCopyManual', lang)} ${shortLink}`
    });
  } catch (error) {
    console.error('Error shortening URL:', error);
    notify({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: bgT('notifErrorTitle', lang),
      message: `${bgT('notifFailed', lang)} ${ShortUrlUtils.formatHttpErrorMessage(error, lang)}`
    });
  }
});
