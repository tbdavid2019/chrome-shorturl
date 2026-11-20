// Background script for Chrome extension
if (typeof importScripts === 'function' && !globalThis.ShortUrlUtils) {
  importScripts('utils.js');
}

// Public demo/default token seeded on fresh install only for out-of-the-box aiurl.tw usage
const DEFAULT_PUBLIC_TOKEN = 'OtwD-9Gk-dn1';

const BG_TRANSLATIONS = {
  en: {
    menuShortenLink: 'Shorten URL',
    menuShortenPage: 'Shorten current page URL',
    notifSuccessTitle: 'URL Shortened',
    notifErrorTitle: 'Error',
    notifCopied: 'Short link copied:',
    notifCopyManual: 'Short link created (open History to copy):',
    notifFailed: 'Failed to shorten URL:',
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
    noUrlFound: '找不到有效網址',
    untitledPage: '未命名頁面',
    rightClickPrefix: '右鍵：'
  }
};

const getBgLanguage = () => {
  const uiLang = chrome.i18n?.getUILanguage?.()?.toLowerCase() || '';
  return uiLang.includes('zh') ? 'zh-TW' : 'en';
};

const bgT = (key) => {
  const lang = getBgLanguage();
  return BG_TRANSLATIONS[lang]?.[key] || BG_TRANSLATIONS.en[key] || key;
};

chrome.runtime.onInstalled.addListener((details) => {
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
      title: bgT('menuShortenLink'),
      contexts: ['link']
    }, logCreateError);

    chrome.contextMenus.create({
      id: 'shorten-page-url',
      title: bgT('menuShortenPage'),
      contexts: ['page']
    }, logCreateError);
  });

  // Seed default endpoint & demo token strictly on fresh install (never re-inject on extension updates)
  if (details?.reason === 'install') {
    chrome.storage.sync.get(['baseUrl', 'token'], (result) => {
      if (chrome.runtime.lastError) {
        console.warn('storage.sync.get warning:', chrome.runtime.lastError.message);
        return;
      }
      const updates = {};
      if (!result?.baseUrl) {
        updates.baseUrl = ShortUrlUtils.DEFAULT_BASE_URL;
      }
      if (!result?.token) {
        updates.token = DEFAULT_PUBLIC_TOKEN;
      }
      if (Object.keys(updates).length > 0) {
        chrome.storage.sync.set(updates, () => {
          if (chrome.runtime.lastError) {
            console.warn('storage.sync.set warning:', chrome.runtime.lastError.message);
          }
        });
      }
    });
  }

  void ShortUrlUtils.migrateHistoryIfNeeded().catch((error) => {
    console.warn('Background history migration failed:', error);
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.action === 'shortenUrl') {
    (async () => {
      try {
        const { baseUrl, token, backupUrl, backupToken } = await chrome.storage.sync.get([
          'baseUrl',
          'token',
          'backupUrl',
          'backupToken'
        ]);

        const resultData = await ShortUrlUtils.shortenUrlWithFallback({
          url: message.url,
          baseUrl,
          token,
          backupUrl,
          backupToken,
          comment: message.comment || null,
          slug: message.slug || null,
          expiration: message.expiration || null
        });

        await ShortUrlUtils.prependHistoryItem({
          original: resultData.normalizedUrl,
          short: resultData.shortLink,
          apiOrigin: resultData.apiOrigin,
          title: message.title || bgT('untitledPage'),
          comment: message.comment || '',
          slug: message.slug || '',
          expiration: message.expiration || '',
          createdAt: Date.now()
        });

        sendResponse({
          ok: true,
          shortLink: resultData.shortLink,
          normalizedUrl: resultData.normalizedUrl,
          apiOrigin: resultData.apiOrigin
        });
      } catch (error) {
        sendResponse({ ok: false, error: error.message });
      }
    })();
    return true;
  }

  if (message?.action === 'restoreSessions') {
    (async () => {
      const ids = Array.isArray(message.sessionIds) ? message.sessionIds : [];
      let restoredCount = 0;
      for (const id of ids) {
        if (!id) continue;
        try {
          await chrome.sessions.restore(id);
          restoredCount += 1;
        } catch (err) {
          console.warn('Session restore item error:', err);
        }
      }
      sendResponse({ ok: true, restoredCount });
    })();
    return true;
  }

  return false;
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'shorten-url' && info.menuItemId !== 'shorten-page-url') {
    return;
  }

  const url = info.menuItemId === 'shorten-url' ? info.linkUrl : tab?.url;
  if (!url) {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: bgT('notifErrorTitle'),
      message: `${bgT('notifFailed')} ${bgT('noUrlFound')}`
    });
    return;
  }

  const { baseUrl, token, backupUrl, backupToken } = await chrome.storage.sync.get([
    'baseUrl',
    'token',
    'backupUrl',
    'backupToken'
  ]);

  try {
    const comment = `${bgT('rightClickPrefix')} ${tab?.title || bgT('untitledPage')}`;
    const resultData = await ShortUrlUtils.shortenUrlWithFallback({
      url,
      baseUrl,
      token,
      backupUrl,
      backupToken,
      comment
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

    await ShortUrlUtils.prependHistoryItem({
      original: resultData.normalizedUrl,
      short: shortLink,
      apiOrigin: resultData.apiOrigin,
      title: tab?.title || bgT('untitledPage'),
      comment,
      slug: '',
      expiration: '',
      createdAt: Date.now()
    });

    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: bgT('notifSuccessTitle'),
      message: copied
        ? `${bgT('notifCopied')} ${shortLink}`
        : `${bgT('notifCopyManual')} ${shortLink}`
    });
  } catch (error) {
    console.error('Error shortening URL:', error);
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: bgT('notifErrorTitle'),
      message: `${bgT('notifFailed')} ${error.message}`
    });
  }
});
