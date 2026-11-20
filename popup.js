// Popup script - Undo Closed Tabs & Short URL
document.addEventListener('DOMContentLoaded', async () => {
  const translations = {
    en: {
      restoreLast: 'Restore Last Closed Tab',
      tabRestoreTitle: 'Restore Tabs',
      tabShortenTitle: 'Short URL',
      searchTabsPlaceholder: 'Search closed tabs by title or URL...',
      refreshTabs: 'Refresh',
      restoreAll: 'Restore All',
      confirmAgain: 'Confirm?',
      confirmDeleteShort: 'Sure?',
      windowTitle: 'Window',
      tabsCount: 'tabs',
      expandWindow: 'View Tabs',
      collapseWindow: 'Hide Tabs',
      noSearchMatch: 'No matching closed tabs found',
      shortenCurrentHint: 'One tap for the active tab',
      shortenCurrentBtn: 'Shorten Current Tab',
      generateQr: 'Generate URL QR Code',
      qrHint: 'QR code for your latest short link',
      qrNeedUrl: 'Please shorten a URL first',
      qrError: 'Unable to generate QR code for this URL',
      customTitle: 'Custom URL',
      customUrlPlaceholder: 'Enter any URL to shorten...',
      advancedShow: 'Show advanced options',
      advancedHide: 'Hide advanced options',
      commentPlaceholder: 'Add comment (optional)...',
      slugPlaceholder: 'Custom short code (optional)...',
      expireNone: 'No expiration',
      expire1h: '1 hour',
      expire24h: '24 hours',
      expire7d: '7 days',
      expire30d: '30 days',
      expire1y: '1 year',
      shortenCustomBtn: 'Shorten Custom URL',
      recentUrls: 'Recent URLs',
      viewAll: 'View All',
      clear: 'Clear',
      languageAuto: '🌐 Auto',
      openSettings: 'Backend Settings',
      noClosedTabs: 'No recently closed tabs found',
      closedTabsError: 'Unable to load closed tabs',
      infoNoClosed: 'No closed tabs to restore',
      errorRestore: 'Error restoring tab:',
      restoreTab: 'Restore',
      noShortened: 'No shortened URLs yet',
      statsVisits: 'visits',
      statsVisitors: 'visitors',
      statsReferers: 'referers',
      copy: 'Copy',
      copied: 'Copied!',
      clipboardCopyFailed: 'Short link created (copy failed, click link to open)',
      shortUrlLabel: 'Short URL:',
      enterUrlAlert: 'Please enter a URL',
      invalidUrl: 'Please enter a valid http(s) URL',
      deleteSuccess: 'URL deleted successfully',
      deleteLocalOnly: 'Removed from local history (no matching API config)',
      deleteError: 'Failed to delete URL:',
      historyCleared: 'History cleared',
      tabsRestored: 'Restored closed tabs',
      timeDaySuffix: 'd ago',
      timeHourSuffix: 'h ago',
      timeMinuteSuffix: 'm ago',
      timeNow: 'Just now',
      configureApi: 'Please configure API settings first',
      editTitle: 'Edit this URL',
      deleteTitle: 'Delete this URL',
      pageLabel: 'Page:',
      customDefaultComment: 'Custom URL',
      untitledPage: 'Untitled Page',
      downloadQr: 'Download QR Code',
      shortening: 'Shortening...',
      popupTitle: 'Undo Closed Tabs & Short URL',
      showMore: 'Show More (+)',
      recentClosedCount: 'Recently Closed ({count})'
    },
    'zh-TW': {
      restoreLast: '還原上一個關閉的分頁',
      tabRestoreTitle: '還原分頁',
      tabShortenTitle: '縮短網址',
      searchTabsPlaceholder: '搜尋關閉的分頁標題或網址...',
      refreshTabs: '重新整理',
      restoreAll: '全部還原',
      confirmAgain: '再點確認',
      confirmDeleteShort: '確認?',
      windowTitle: '視窗',
      tabsCount: '個分頁',
      expandWindow: '查看分頁',
      collapseWindow: '收合分頁',
      noSearchMatch: '沒有符合搜尋條件的已關閉分頁',
      shortenCurrentHint: '一鍵縮短目前的分頁',
      shortenCurrentBtn: '縮短目前分頁',
      generateQr: '產生網址 QR Code',
      qrHint: '為最新短網址產生 QR Code',
      qrNeedUrl: '請先產生短網址',
      qrError: '無法為此網址產生 QR Code',
      customTitle: '自訂網址',
      customUrlPlaceholder: '輸入想縮短的網址...',
      advancedShow: '展開進階參數',
      advancedHide: '收合進階參數',
      commentPlaceholder: '備註（選填）...',
      slugPlaceholder: '自訂短網址代碼（選填）...',
      expireNone: '不設定到期',
      expire1h: '1 小時',
      expire24h: '24 小時',
      expire7d: '7 天',
      expire30d: '30 天',
      expire1y: '1 年',
      shortenCustomBtn: '縮短自訂網址',
      recentUrls: '近期產生',
      viewAll: '查看全部',
      clear: '清除',
      languageAuto: '🌐 自動',
      openSettings: '後端設定',
      noClosedTabs: '目前沒有已關閉的分頁',
      closedTabsError: '無法載入已關閉分頁',
      infoNoClosed: '沒有可還原的分頁',
      errorRestore: '復原分頁失敗：',
      restoreTab: '還原',
      noShortened: '尚未產生短網址',
      statsVisits: '次點擊',
      statsVisitors: '訪客',
      statsReferers: '來源',
      copy: '複製',
      copied: '已複製！',
      clipboardCopyFailed: '已產生短網址（自動複製失敗，請手動複製）',
      shortUrlLabel: '短網址：',
      enterUrlAlert: '請先輸入網址',
      invalidUrl: '請輸入有效的 http(s) 網址',
      deleteSuccess: '刪除成功',
      deleteLocalOnly: '已從本機紀錄移除（未設定對應網域 API）',
      deleteError: '刪除失敗：',
      historyCleared: '已清除所有歷史紀錄',
      tabsRestored: '已還原關閉的分頁',
      timeDaySuffix: '天前',
      timeHourSuffix: '小時前',
      timeMinuteSuffix: '分鐘前',
      timeNow: '剛剛',
      configureApi: '請先設定 API 與 Token',
      editTitle: '編輯這筆短網址',
      deleteTitle: '刪除這筆短網址',
      pageLabel: '頁面：',
      customDefaultComment: '自訂網址',
      untitledPage: '未命名頁面',
      downloadQr: '下載 QR Code',
      shortening: '縮短中...',
      popupTitle: '還原分頁與短網址',
      showMore: '顯示更多分頁 (+)',
      recentClosedCount: '最近關閉 ({count})'
    }
  };

  let activeLanguage = 'en';
  let userLanguagePreference = 'auto';
  const t = (key) => translations[activeLanguage]?.[key] || translations.en[key] || key;

  // DOM Elements - Navigation & Panels
  const navBtnRestore = document.getElementById('nav-btn-restore');
  const navBtnShorten = document.getElementById('nav-btn-shorten');
  const panelRestore = document.getElementById('panel-restore');
  const panelShorten = document.getElementById('panel-shorten');
  const tabCountBadge = document.getElementById('tab-count-badge');
  const shortcutBadge = document.getElementById('shortcut-badge');

  // DOM Elements - Restore Panel
  const restoreLastTabBtn = document.getElementById('restore-last-tab-btn');
  const tabSearchInput = document.getElementById('tab-search-input');
  const refreshTabsBtn = document.getElementById('refresh-tabs-btn');
  const restoreAllTabsBtn = document.getElementById('restore-all-tabs-btn');
  const closedTabsSummary = document.getElementById('closed-tabs-summary');
  const closedTabsList = document.getElementById('closed-tabs-list');

  // DOM Elements - Shorten Panel
  const historyList = document.getElementById('history-list');
  const optionsBtn = document.getElementById('options-btn');
  const shortenCurrentBtn = document.getElementById('shorten-current-btn');
  const shortenCustomBtn = document.getElementById('shorten-custom-btn');
  const customUrlInput = document.getElementById('custom-url');
  const customCommentInput = document.getElementById('custom-comment');
  const customSlugInput = document.getElementById('custom-slug');
  const expirationSelect = document.getElementById('expiration-select');
  const languageSelect = document.getElementById('language-select');
  const advancedToggle = document.getElementById('advanced-toggle');
  const advancedFields = document.getElementById('advanced-fields');
  const resultDiv = document.getElementById('result');
  const clearHistoryBtn = document.getElementById('clear-history-btn');
  const viewAllBtn = document.getElementById('view-all-btn');
  const generateQrBtn = document.getElementById('generate-qr-btn');
  const qrContainer = document.getElementById('qr-container');
  const qrCodeEl = document.getElementById('qr-code');
  const qrLinkEl = document.getElementById('qr-link');
  const downloadQrBtn = document.getElementById('download-qr-btn');
  const popupToast = document.getElementById('popup-toast');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');

  // Capture pristine button templates once on init to prevent re-entrancy label corruption
  const initialCurrentBtnHtml = shortenCurrentBtn ? shortenCurrentBtn.innerHTML : '';
  const initialCustomBtnHtml = shortenCustomBtn ? shortenCustomBtn.innerHTML : '';

  let historyLoadSequence = 0;
  let activeTab = 'restore';
  let historyLoaded = false;
  let isShortening = false;
  let isAdvancedOpen = false;
  let lastShortUrl = '';
  let sessionsCache = [];
  let closedTabsMaxResults = 10;
  let searchKeyword = '';
  let toastTimerId = null;
  let resultTimerId = null;
  const confirmCtrl = ShortUrlUtils.createConfirmController();

  // Detect OS for shortcut badge
  const isMac = navigator.userAgent.includes('Mac') || navigator.platform.includes('Mac');
  if (shortcutBadge) {
    shortcutBadge.textContent = isMac ? '⌘+Shift+T' : 'Ctrl+Shift+T';
  }

  // Inline non-closing status banner
  const showPopupNotice = (message, type = 'info') => {
    if (!popupToast) return;
    if (toastTimerId) {
      clearTimeout(toastTimerId);
      toastTimerId = null;
    }
    popupToast.textContent = message;
    popupToast.dataset.type = type;
    popupToast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    popupToast.hidden = false;
    toastTimerId = setTimeout(() => {
      popupToast.hidden = true;
      toastTimerId = null;
    }, 3500);
  };

  // Safe DOM result rendering (no untrusted innerHTML)
  const renderResult = ({ label, text = '', linkUrl = '', autoHideMs = 0 }) => {
    if (!resultDiv) return;
    if (resultTimerId) {
      clearTimeout(resultTimerId);
      resultTimerId = null;
    }
    resultDiv.textContent = '';

    const strong = document.createElement('strong');
    strong.textContent = label;
    resultDiv.appendChild(strong);

    if (linkUrl && ShortUrlUtils.isSafeHttpUrl(linkUrl)) {
      resultDiv.appendChild(document.createTextNode(' '));
      const anchor = document.createElement('a');
      anchor.href = linkUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = linkUrl;
      resultDiv.appendChild(anchor);
    } else if (text) {
      resultDiv.appendChild(document.createTextNode(` ${text}`));
    }

    resultDiv.style.display = 'block';
    if (autoHideMs > 0) {
      resultTimerId = setTimeout(() => {
        resultDiv.style.display = 'none';
        resultTimerId = null;
      }, autoHideMs);
    }
  };

  // Theme Management
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', async () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      ShortUrlUtils.applyTheme(newTheme, themeToggleBtn);
      await chrome.storage.sync.set({ themePreference: newTheme });
    });
  }

  // Tab Switcher Management
  const switchTab = (tabName, { persist = true } = {}) => {
    const normalizedTab = tabName === 'shorten' ? 'shorten' : 'restore';
    activeTab = normalizedTab;
    if (normalizedTab === 'restore') {
      navBtnRestore.classList.add('active');
      navBtnRestore.setAttribute('aria-selected', 'true');
      navBtnShorten.classList.remove('active');
      navBtnShorten.setAttribute('aria-selected', 'false');
      panelRestore.classList.add('active');
      panelShorten.classList.remove('active');
    } else {
      navBtnShorten.classList.add('active');
      navBtnShorten.setAttribute('aria-selected', 'true');
      navBtnRestore.classList.remove('active');
      navBtnRestore.setAttribute('aria-selected', 'false');
      panelShorten.classList.add('active');
      panelRestore.classList.remove('active');
      if (!historyLoaded) {
        void loadHistory();
      }
    }
    if (persist) {
      chrome.storage.local.set({ activePopupTab: normalizedTab });
    }
  };

  navBtnRestore.addEventListener('click', () => switchTab('restore'));
  navBtnShorten.addEventListener('click', () => switchTab('shorten'));

  // Translations
  const updateAdvancedToggleLabel = () => {
    const label = advancedToggle?.querySelector('[data-i18n="advancedToggle"]');
    if (!label) return;
    label.textContent = isAdvancedOpen ? t('advancedHide') : t('advancedShow');
  };

  const applyTranslations = () => {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      if (el.dataset.i18n === 'advancedToggle') return;
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      const text = t(key);
      if (text) el.placeholder = text;
    });
    document.querySelectorAll('option[data-i18n]').forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });
    updateAdvancedToggleLabel();
  };

  // Format time ago
  const timeAgo = (timestamp) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}${t('timeDaySuffix')}`;
    if (hours > 0) return `${hours}${t('timeHourSuffix')}`;
    if (minutes > 0) return `${minutes}${t('timeMinuteSuffix')}`;
    return t('timeNow');
  };

  const renderClosedTabsMessage = (message) => {
    closedTabsList.textContent = '';
    const msgEl = document.createElement('div');
    msgEl.className = 'no-history';
    msgEl.textContent = message;
    closedTabsList.appendChild(msgEl);
  };

  const getFilteredSessions = () => {
    if (!sessionsCache || sessionsCache.length === 0) return [];
    if (!searchKeyword) return sessionsCache;
    return sessionsCache.filter(session => {
      if (session.tab) {
        const titleMatch = (session.tab.title || '').toLowerCase().includes(searchKeyword);
        const urlMatch = (session.tab.url || '').toLowerCase().includes(searchKeyword);
        return titleMatch || urlMatch;
      } else if (session.window && session.window.tabs) {
        return session.window.tabs.some(tab =>
          (tab.title || '').toLowerCase().includes(searchKeyword) ||
          (tab.url || '').toLowerCase().includes(searchKeyword)
        );
      }
      return false;
    });
  };

  const updateClosedTabsUI = (sessions) => {
    sessionsCache = sessions || [];
    if (tabCountBadge) {
      tabCountBadge.textContent = sessionsCache.length;
    }
    renderClosedTabs();
  };

  const loadClosedTabs = async () => {
    try {
      const sessions = await chrome.sessions.getRecentlyClosed({ maxResults: 25 });
      updateClosedTabsUI(sessions);
    } catch (error) {
      console.error('Error loading closed tabs:', error);
      if (tabCountBadge) {
        tabCountBadge.textContent = 0;
      }
      renderClosedTabsMessage(t('closedTabsError'));
    }
  };

  const restoreIconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle; margin-right:4px;"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><polyline points="3 3 3 8 8 8"></polyline></svg>';

  const renderClosedTabs = () => {
    confirmCtrl.disarmAll();
    closedTabsList.textContent = '';

    if (!sessionsCache || sessionsCache.length === 0) {
      closedTabsSummary.textContent = t('recentClosedCount').replace('{count}', 0);
      renderClosedTabsMessage(t('noClosedTabs'));
      return;
    }

    const filtered = getFilteredSessions();
    closedTabsSummary.textContent = t('recentClosedCount').replace('{count}', filtered.length);

    if (filtered.length === 0) {
      renderClosedTabsMessage(t('noSearchMatch'));
      return;
    }

    const visibleSessions = filtered.slice(0, closedTabsMaxResults);
    const fragment = document.createDocumentFragment();

    visibleSessions.forEach((session) => {
      if (session.tab) {
        const item = document.createElement('div');
        item.className = 'closed-tab-item';

        const favicon = document.createElement('img');
        favicon.className = 'closed-tab-favicon';
        favicon.width = 16;
        favicon.height = 16;
        favicon.loading = 'lazy';
        favicon.decoding = 'async';
        favicon.alt = '';
        favicon.style.width = '16px';
        favicon.style.height = '16px';
        favicon.style.borderRadius = '4px';
        favicon.style.flexShrink = '0';

        if (session.tab.favIconUrl && ShortUrlUtils.isSafeFaviconUrl(session.tab.favIconUrl)) {
          favicon.src = session.tab.favIconUrl;
        } else {
          favicon.src = 'icons/icon16.png';
        }

        favicon.onerror = () => {
          favicon.onerror = null;
          favicon.src = 'icons/icon16.png';
        };

        const info = document.createElement('div');
        info.className = 'closed-tab-info';

        const title = document.createElement('div');
        title.className = 'closed-tab-title';
        title.textContent = session.tab.title || t('untitledPage');
        title.title = session.tab.title || '';

        const url = document.createElement('div');
        url.className = 'closed-tab-url';
        url.textContent = session.tab.url || '';
        url.title = session.tab.url || '';

        info.appendChild(title);
        info.appendChild(url);

        const time = document.createElement('div');
        time.className = 'closed-tab-time';
        time.textContent = timeAgo(session.lastModified * 1000);

        const restoreBtn = document.createElement('button');
        restoreBtn.className = 'restore-btn';
        restoreBtn.innerHTML = restoreIconSvg;
        restoreBtn.appendChild(document.createTextNode(t('restoreTab')));

        const doRestore = async (e) => {
          if (e) e.stopPropagation();
          try {
            await chrome.sessions.restore(session.tab.sessionId);
            await loadClosedTabs();
          } catch (error) {
            showPopupNotice(`${t('errorRestore')} ${error.message}`, 'error');
          }
        };

        restoreBtn.onclick = doRestore;
        item.onclick = doRestore;

        item.appendChild(favicon);
        item.appendChild(info);
        item.appendChild(time);
        item.appendChild(restoreBtn);

        fragment.appendChild(item);
      } else if (session.window) {
        const windowTabs = session.window.tabs || [];
        const itemContainer = document.createElement('div');
        itemContainer.style.display = 'flex';
        itemContainer.style.flexDirection = 'column';

        const item = document.createElement('div');
        item.className = 'closed-tab-item window-item';

        const windowIcon = document.createElement('span');
        windowIcon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--primary); vertical-align: middle;"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>';
        windowIcon.style.display = 'inline-flex';
        windowIcon.style.alignItems = 'center';
        windowIcon.style.flexShrink = '0';

        const info = document.createElement('div');
        info.className = 'closed-tab-info';

        const title = document.createElement('div');
        title.className = 'closed-tab-title';
        title.textContent = `${t('windowTitle')} (${windowTabs.length} ${t('tabsCount')})`;

        const previewBtn = document.createElement('button');
        previewBtn.className = 'window-expand-btn';
        const previewLabel = document.createElement('span');
        previewLabel.textContent = t('expandWindow');
        previewBtn.appendChild(previewLabel);
        previewBtn.insertAdjacentHTML('beforeend', ' <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>');

        info.appendChild(title);
        info.appendChild(previewBtn);

        const time = document.createElement('div');
        time.className = 'closed-tab-time';
        time.textContent = timeAgo(session.lastModified * 1000);

        const restoreBtn = document.createElement('button');
        restoreBtn.className = 'restore-btn';
        restoreBtn.innerHTML = restoreIconSvg;
        restoreBtn.appendChild(document.createTextNode(t('restoreTab')));

        const doRestoreWindow = async (e) => {
          if (e) e.stopPropagation();
          try {
            await chrome.sessions.restore(session.window.sessionId);
            await loadClosedTabs();
          } catch (error) {
            showPopupNotice(`${t('errorRestore')} ${error.message}`, 'error');
          }
        };

        restoreBtn.onclick = doRestoreWindow;
        item.onclick = doRestoreWindow;

        item.appendChild(windowIcon);
        item.appendChild(info);
        item.appendChild(time);
        item.appendChild(restoreBtn);
        itemContainer.appendChild(item);

        const previewList = document.createElement('div');
        previewList.className = 'window-tabs-preview';
        windowTabs.forEach(tab => {
          const subItem = document.createElement('div');
          subItem.className = 'sub-tab-item';

          const bullet = document.createElement('span');
          bullet.style.opacity = '0.6';
          bullet.textContent = '•';

          const subTitle = document.createElement('span');
          subTitle.className = 'sub-tab-title';
          subTitle.title = tab.url || '';
          subTitle.textContent = tab.title || tab.url || '';

          subItem.appendChild(bullet);
          subItem.appendChild(document.createTextNode(' '));
          subItem.appendChild(subTitle);
          previewList.appendChild(subItem);
        });

        previewBtn.onclick = (e) => {
          e.stopPropagation();
          const isOpen = previewList.classList.toggle('open');
          previewLabel.textContent = isOpen ? t('collapseWindow') : t('expandWindow');
        };

        itemContainer.appendChild(previewList);
        fragment.appendChild(itemContainer);
      }
    });

    if (filtered.length > closedTabsMaxResults) {
      const showMoreDiv = document.createElement('div');
      showMoreDiv.style.textAlign = 'center';
      showMoreDiv.style.margin = '8px 0';

      const showMoreBtn = document.createElement('button');
      showMoreBtn.className = 'button secondary';
      showMoreBtn.style.width = 'auto';
      showMoreBtn.style.padding = '6px 14px';
      showMoreBtn.style.fontSize = '12px';
      showMoreBtn.style.borderRadius = '6px';
      showMoreBtn.style.cursor = 'pointer';
      showMoreBtn.style.display = 'inline-flex';
      showMoreBtn.style.alignItems = 'center';
      showMoreBtn.style.gap = '4px';
      showMoreBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>';
      showMoreBtn.appendChild(document.createTextNode(` ${t('showMore')}`));

      showMoreBtn.onclick = (e) => {
        e.preventDefault();
        closedTabsMaxResults += 5;
        renderClosedTabs();
      };

      showMoreDiv.appendChild(showMoreBtn);
      fragment.appendChild(showMoreDiv);
    }

    closedTabsList.appendChild(fragment);
  };

  if (tabSearchInput) {
    tabSearchInput.addEventListener('input', (e) => {
      searchKeyword = e.target.value.trim().toLowerCase();
      renderClosedTabs();
    });
  }

  if (refreshTabsBtn) {
    refreshTabsBtn.addEventListener('click', async () => {
      await loadClosedTabs();
    });
  }

  if (restoreAllTabsBtn) {
    restoreAllTabsBtn.addEventListener('click', async () => {
      const targetSessions = getFilteredSessions();
      if (targetSessions.length === 0) {
        showPopupNotice(searchKeyword ? t('noSearchMatch') : t('infoNoClosed'));
        return;
      }

      await confirmCtrl.armOrConfirm(restoreAllTabsBtn, t('confirmAgain'), async () => {
        const sessionIds = targetSessions
          .map(s => (s.tab ? s.tab.sessionId : s.window?.sessionId))
          .filter(Boolean);

        if (chrome.runtime && typeof chrome.runtime.sendMessage === 'function') {
          try {
            await chrome.runtime.sendMessage({ action: 'restoreSessions', sessionIds });
          } catch {
            for (const id of sessionIds) {
              try {
                await chrome.sessions.restore(id);
              } catch (err) {
                console.warn('Session restore item error:', err);
              }
            }
          }
        } else {
          for (const id of sessionIds) {
            try {
              await chrome.sessions.restore(id);
            } catch (err) {
              console.warn('Session restore item error:', err);
            }
          }
        }

        await loadClosedTabs();
        showPopupNotice(t('tabsRestored'), 'success');
      });
    });
  }

  if (restoreLastTabBtn) {
    restoreLastTabBtn.addEventListener('click', async () => {
      try {
        const sessions = await chrome.sessions.getRecentlyClosed({ maxResults: 1 });
        if (sessions && sessions.length > 0) {
          const session = sessions[0];
          if (session.tab) {
            await chrome.sessions.restore(session.tab.sessionId);
          } else if (session.window) {
            await chrome.sessions.restore(session.window.sessionId);
          }
          await loadClosedTabs();
        } else {
          showPopupNotice(t('infoNoClosed'));
        }
      } catch (error) {
        console.error('Error restoring tab:', error);
        showPopupNotice(`${t('errorRestore')} ${error.message}`, 'error');
      }
    });
  }

  // Scoped keyboard shortcuts inside popup
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      confirmCtrl.disarmAll();
      return;
    }
    if (e.key !== 'Enter' || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) {
      return;
    }
    if (activeTab !== 'restore') return;
    const activeEl = document.activeElement;
    const tag = activeEl?.tagName?.toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A' || activeEl?.isContentEditable) {
      return;
    }
    if (restoreLastTabBtn) restoreLastTabBtn.click();
  });

  // Short URL features
  const updateQrButtonState = () => {
    if (!generateQrBtn) return;
    const disabled = !lastShortUrl;
    generateQrBtn.disabled = disabled;
    generateQrBtn.style.opacity = disabled ? 0.6 : 1;
  };

  const setLastShortUrl = (url) => {
    lastShortUrl = url && ShortUrlUtils.isSafeHttpUrl(url) ? url : '';
    updateQrButtonState();
    if (!lastShortUrl && qrContainer) {
      qrContainer.classList.add('hidden');
    }
  };

  const renderQr = (url) => {
    if (!qrContainer || !qrCodeEl || !qrLinkEl) return;
    if (!url || !ShortUrlUtils.isSafeHttpUrl(url)) {
      qrContainer.classList.add('hidden');
      return;
    }
    qrCodeEl.textContent = '';
    qrLinkEl.href = url;
    qrLinkEl.rel = 'noopener noreferrer';
    qrLinkEl.textContent = url;
    try {
      new QRCode(qrCodeEl, {
        text: url,
        width: 140,
        height: 140,
        colorDark: '#17324d',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
      qrContainer.classList.remove('hidden');
    } catch (error) {
      console.error('QR generation error:', error);
      qrCodeEl.textContent = '';
      qrContainer.classList.add('hidden');
      showPopupNotice(t('qrError'), 'error');
    }
  };

  // Load history from chrome.storage.local (lazy-loaded on Shorten tab; progressive origin-routed async stats)
  const statsIconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:4px; color: currentColor;"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>';

  const setStatsText = (statsEl, visits, visitors, referers) => {
    statsEl.innerHTML = statsIconSvg;
    statsEl.appendChild(document.createTextNode(`${visits} ${t('statsVisits')} • ${visitors} ${t('statsVisitors')} • ${referers} ${t('statsReferers')}`));
  };

  const loadHistory = async () => {
    confirmCtrl.disarmAll();
    historyLoaded = true;
    const loadId = ++historyLoadSequence;
    let history;
    let apiConfig;
    try {
      [history, apiConfig] = await Promise.all([
        ShortUrlUtils.getHistory(),
        chrome.storage.sync.get(['baseUrl', 'token', 'backupUrl', 'backupToken'])
      ]);
    } catch (error) {
      historyLoaded = false;
      console.error('Error loading history:', error);
      return;
    }

    if (loadId !== historyLoadSequence) return;

    historyList.textContent = '';

    if (history && history.length > 0) {
      const recentHistory = history.slice(0, 10);
      const hasCurrentLast = Boolean(lastShortUrl && history.some(item => item.short === lastShortUrl));
      if (!hasCurrentLast) {
        if (qrContainer) qrContainer.classList.add('hidden');
        setLastShortUrl(recentHistory[0].short);
      }

      const fragment = document.createDocumentFragment();
      const statsEntries = [];

      recentHistory.forEach(item => {
        const li = document.createElement('li');
        li.className = 'history-item';

        const content = document.createElement('div');
        content.className = 'history-content';

        const header = document.createElement('div');
        header.className = 'history-header';
        const timeSpan = document.createElement('span');
        timeSpan.textContent = timeAgo(item.createdAt);
        header.appendChild(timeSpan);

        const title = document.createElement('div');
        title.className = 'history-title';
        title.textContent = item.title || t('untitledPage');
        title.title = item.title || item.original || '';

        const stats = document.createElement('div');
        stats.className = 'history-stats';
        setStatsText(stats, '-', '-', '-');
        statsEntries.push({ item, statsEl: stats });

        const links = document.createElement('div');
        links.className = 'history-links';

        const shortLink = document.createElement('a');
        shortLink.href = ShortUrlUtils.isSafeHttpUrl(item.short) ? item.short : '#';
        shortLink.textContent = item.short || '';
        shortLink.target = '_blank';
        shortLink.rel = 'noopener noreferrer';
        shortLink.title = `Original: ${item.original || ''}`;

        const copyBtn = document.createElement('button');
        copyBtn.textContent = t('copy');
        copyBtn.className = 'copy-btn';
        copyBtn.onclick = async () => {
          try {
            await navigator.clipboard.writeText(item.short);
            copyBtn.textContent = t('copied');
            copyBtn.classList.add('copied');
            setTimeout(() => {
              copyBtn.textContent = t('copy');
              copyBtn.classList.remove('copied');
            }, 1500);
          } catch {
            showPopupNotice(t('clipboardCopyFailed'), 'error');
          }
        };

        links.appendChild(shortLink);
        links.appendChild(copyBtn);

        const historyActions = document.createElement('div');
        historyActions.className = 'history-actions';

        const miniEditBtn = document.createElement('button');
        miniEditBtn.className = 'mini-btn';
        miniEditBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>';
        miniEditBtn.title = t('editTitle');
        miniEditBtn.onclick = (e) => {
          e.preventDefault();
          const historyUrl = chrome.runtime.getURL('history.html') + `?edit=${encodeURIComponent(item.short)}`;
          chrome.tabs.create({ url: historyUrl });
        };

        const miniDeleteBtn = document.createElement('button');
        miniDeleteBtn.className = 'mini-btn delete';
        miniDeleteBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';
        miniDeleteBtn.title = t('deleteTitle');
        miniDeleteBtn.onclick = async (e) => {
          e.preventDefault();
          await confirmCtrl.armOrConfirm(miniDeleteBtn, t('confirmDeleteShort'), async () => {
            await deleteUrlFromPopup(item);
          });
        };

        historyActions.appendChild(miniEditBtn);
        historyActions.appendChild(miniDeleteBtn);

        content.appendChild(header);
        content.appendChild(title);
        content.appendChild(stats);
        content.appendChild(links);
        content.appendChild(historyActions);

        li.appendChild(content);
        fragment.appendChild(li);
      });

      historyList.appendChild(fragment);

      void ShortUrlUtils.mapWithConcurrency(statsEntries, 4, async ({ item, statsEl }) => {
        if (loadId !== historyLoadSequence) return;
        const statsData = await ShortUrlUtils.getUrlStats(item.short, apiConfig, item.apiOrigin);
        if (loadId !== historyLoadSequence) return;
        setStatsText(statsEl, statsData.visits, statsData.visitors, statsData.referers);
      });
    } else {
      setLastShortUrl('');
      const noHistory = document.createElement('li');
      noHistory.className = 'no-history';
      noHistory.textContent = t('noShortened');
      historyList.appendChild(noHistory);
    }
  };

  // Delegate shortening to background.js when available so closing the popup mid-fetch never loses history
  const executeShortenViaBackgroundOrLocal = async ({ url, title, comment, slug, expiration }) => {
    if (chrome.runtime && typeof chrome.runtime.sendMessage === 'function') {
      const response = await chrome.runtime.sendMessage({
        action: 'shortenUrl',
        url,
        title,
        comment,
        slug,
        expiration
      });
      if (!response || !response.ok) {
        throw new Error(response?.error || 'Shorten request failed');
      }
      return response.shortLink;
    }

    const { baseUrl, token, backupUrl, backupToken } = await chrome.storage.sync.get([
      'baseUrl',
      'token',
      'backupUrl',
      'backupToken'
    ]);
    const resultData = await ShortUrlUtils.shortenUrlWithFallback({
      url,
      baseUrl,
      token,
      backupUrl,
      backupToken,
      comment,
      slug,
      expiration
    });
    await ShortUrlUtils.prependHistoryItem({
      original: resultData.normalizedUrl,
      short: resultData.shortLink,
      apiOrigin: resultData.apiOrigin,
      title: title || t('untitledPage'),
      comment: comment || '',
      slug: slug || '',
      expiration: expiration || '',
      createdAt: Date.now()
    });
    return resultData.shortLink;
  };

  // Shorten URL function with re-entrancy lock
  const shortenUrl = async (url, title = null, comment = null, slug = null, expiration = null) => {
    if (isShortening) return null;
    isShortening = true;

    shortenCurrentBtn.disabled = true;
    shortenCustomBtn.disabled = true;
    shortenCurrentBtn.style.opacity = '0.6';
    shortenCustomBtn.style.opacity = '0.6';
    shortenCurrentBtn.textContent = `⏳ ${t('shortening')}`;
    shortenCustomBtn.textContent = `⏳ ${t('shortening')}`;

    try {
      const shortLink = await executeShortenViaBackgroundOrLocal({ url, title, comment, slug, expiration });

      setLastShortUrl(shortLink);
      if (qrContainer) qrContainer.classList.add('hidden');

      renderResult({ label: t('shortUrlLabel'), linkUrl: shortLink });

      try {
        await navigator.clipboard.writeText(shortLink);
      } catch (clipboardError) {
        console.warn('Clipboard copy failed:', clipboardError);
        showPopupNotice(t('clipboardCopyFailed'), 'info');
      }

      await loadHistory();
      return shortLink;
    } catch (error) {
      console.error('Error shortening URL:', error);
      renderResult({ label: 'Error:', text: error.message });
      return null;
    } finally {
      isShortening = false;
      shortenCurrentBtn.disabled = false;
      shortenCustomBtn.disabled = false;
      shortenCurrentBtn.style.opacity = '1';
      shortenCustomBtn.style.opacity = '1';
      shortenCurrentBtn.innerHTML = initialCurrentBtnHtml;
      shortenCustomBtn.innerHTML = initialCustomBtnHtml;
      applyTranslations();
    }
  };

  generateQrBtn.addEventListener('click', () => {
    if (!lastShortUrl) {
      showPopupNotice(t('qrNeedUrl'), 'info');
      return;
    }
    renderQr(lastShortUrl);
  });

  if (downloadQrBtn) {
    downloadQrBtn.addEventListener('click', () => {
      const img = qrCodeEl.querySelector('img');
      const canvas = qrCodeEl.querySelector('canvas');
      let dataUrl = '';
      if (img && img.src) {
        dataUrl = img.src;
      } else if (canvas) {
        dataUrl = canvas.toDataURL('image/png');
      }

      if (dataUrl) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `qrcode-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        showPopupNotice(t('qrNeedUrl'), 'info');
      }
    });
  }

  shortenCurrentBtn.addEventListener('click', async () => {
    if (isShortening) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !ShortUrlUtils.isSafeHttpUrl(tab.url)) {
      showPopupNotice(t('invalidUrl'), 'error');
      return;
    }
    const comment = `${t('pageLabel')} ${tab.title || ''}`.trim();
    await shortenUrl(tab.url, tab.title, comment);
  });

  shortenCustomBtn.addEventListener('click', async () => {
    if (isShortening) return;
    const url = customUrlInput.value.trim();
    const comment = customCommentInput.value.trim();
    const slug = customSlugInput.value.trim();
    const expiration = expirationSelect.value;

    if (!url) {
      showPopupNotice(t('enterUrlAlert'), 'error');
      return;
    }

    try {
      ShortUrlUtils.normalizeHttpUrl(url);
    } catch {
      showPopupNotice(t('invalidUrl'), 'error');
      return;
    }

    const shortLink = await shortenUrl(url, null, comment || t('customDefaultComment'), slug, expiration);
    if (shortLink) {
      customUrlInput.value = '';
      customCommentInput.value = '';
      customSlugInput.value = '';
      expirationSelect.value = '';
    }
  });

  if (customUrlInput) {
    customUrlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        shortenCustomBtn.click();
      }
    });
  }

  clearHistoryBtn.addEventListener('click', async () => {
    await confirmCtrl.armOrConfirm(clearHistoryBtn, t('confirmAgain'), async () => {
      await ShortUrlUtils.saveHistory([]);
      setLastShortUrl('');
      if (qrContainer) qrContainer.classList.add('hidden');
      await loadHistory();
      showPopupNotice(t('historyCleared'), 'success');
    });
  });

  viewAllBtn.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('history.html') });
  });

  optionsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  const deleteUrlFromPopup = async (item) => {
    try {
      const apiConfig = await chrome.storage.sync.get(['baseUrl', 'token', 'backupUrl', 'backupToken']);
      const deleteOutcome = await ShortUrlUtils.deleteShortUrl({ item, settings: apiConfig });

      await ShortUrlUtils.removeHistoryItem(ShortUrlUtils.getHistoryItemKey(item));
      if (lastShortUrl === item.short) {
        setLastShortUrl('');
      }
      await loadHistory();

      if (!deleteOutcome.deletedRemote && deleteOutcome.reason === 'PROVIDER_MISMATCH') {
        showPopupNotice(t('deleteLocalOnly'), 'info');
      } else {
        renderResult({ label: t('deleteSuccess'), autoHideMs: 3000 });
      }
    } catch (error) {
      console.error('Failed to delete URL:', error);
      renderResult({ label: t('deleteError'), text: error.message });
    }
  };

  advancedToggle.addEventListener('click', () => {
    isAdvancedOpen = !isAdvancedOpen;
    advancedFields.classList.toggle('open', isAdvancedOpen);
    updateAdvancedToggleLabel();
  });

  languageSelect.addEventListener('change', async () => {
    confirmCtrl.disarmAll();
    userLanguagePreference = languageSelect.value;
    await chrome.storage.sync.set({ languagePreference: userLanguagePreference });
    activeLanguage = ShortUrlUtils.resolveLanguage(userLanguagePreference);
    applyTranslations();
    await loadClosedTabs();
    if (activeTab === 'shorten') {
      await loadHistory();
    } else {
      historyLoaded = false;
    }
  });

  if (chrome.storage?.onChanged?.addListener) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'local' && changes.history && historyLoaded) {
        void loadHistory();
      }
    });
  }

  updateQrButtonState();

  const [syncPrefs, localState, initialSessions] = await Promise.all([
    chrome.storage.sync.get(['themePreference', 'languagePreference']),
    chrome.storage.local.get('activePopupTab'),
    chrome.sessions.getRecentlyClosed({ maxResults: 25 }).catch((error) => {
      console.error('Error loading closed tabs:', error);
      return null;
    })
  ]);

  ShortUrlUtils.applyTheme(syncPrefs.themePreference || 'light', themeToggleBtn);

  userLanguagePreference = syncPrefs.languagePreference || 'auto';
  activeLanguage = ShortUrlUtils.resolveLanguage(userLanguagePreference);
  if (languageSelect) languageSelect.value = userLanguagePreference;
  applyTranslations();

  if (initialSessions === null) {
    if (tabCountBadge) tabCountBadge.textContent = 0;
    renderClosedTabsMessage(t('closedTabsError'));
  } else {
    updateClosedTabsUI(initialSessions);
  }

  const initialTab = localState.activePopupTab === 'shorten' ? 'shorten' : 'restore';
  switchTab(initialTab, { persist: false });
});
