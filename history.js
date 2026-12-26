// History page script with local storage, live sync, origin-routed CRUD, honest stats refresh, and i18n support
document.addEventListener('DOMContentLoaded', async () => {
  const translations = {
    en: {
      historyTitle: 'URL History - Undo Closed Tabs & Short URL',
      backLink: 'Close Tab',
      historyTitleHeader: 'Short URL History',
      historySubtitle: 'Locally saved short links and cached stats. Press F5 or click Sync Stats to update.',
      refreshBtn: 'Sync Stats',
      exportBtn: 'Export JSON',
      clearAllBtn: 'Clear Local',
      searchPlaceholder: 'Search URLs, titles, or notes...',
      searchLabel: 'Search history',
      clearSearchBtn: 'Clear search',
      languageAuto: 'Language (Auto)',
      languageLabel: 'Language',
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
      emptyTitle: 'No URLs shortened yet',
      emptyDesc: 'Shorten a URL from the popup or right-click menu to see it here.',
      noMatchTitle: 'No matching URLs',
      noMatchDesc: 'No records match "{query}".',

      originalLabel: 'Original',
      shortLabel: 'Short',
      copyBtn: 'Copy',
      copiedBtn: 'Copied!',
      copyFailed: 'Copy failed',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      confirmAgain: 'Confirm Clear?',
      confirmDeleteShort: 'Delete?',

      statsVisits: 'visits',
      statsVisitors: 'visitors',
      statsReferers: 'referers',
      statsUnavailable: 'Stats unavailable',

      commentPrefix: 'Comment',
      slugPrefix: 'Slug',
      expiresPrefix: 'Expires',
      untitledPage: 'Untitled Page',

      editFormTitle: 'Edit URL Settings',
      editUrlLabel: 'Original URL:',
      editCommentLabel: 'Comment / Note:',
      editSlugLabel: 'Custom Slug:',
      editExpirationLabel: 'Expiration duration:',
      editSaveBtn: 'Save Changes',
      editCancelBtn: 'Cancel',

      successSaved: 'URL updated',
      successDeleted: 'URL deleted remotely and locally',
      deletedLocalOnly: 'Removed locally (no matching API credentials)',
      deletedRemoteMissing: 'Removed locally (link already absent remotely)',
      successCleared: 'Local history cleared (remote short links remain active)',
      errorSave: 'Failed to edit URL',
      errorDelete: 'Failed to delete URL',
      errorClear: 'Failed to clear history',
      errorLoadHistory: 'Failed to load history',
      providerMismatchEdit: 'Cannot edit: no matching HTTPS API credentials for this domain',
      urlRequired: 'Original URL is required',
      invalidUrl: 'Please enter a valid http(s) URL',
      noHistoryExport: 'No history to export',
      noHistoryClear: 'No history to clear',
      loadingStats: 'Loading...',
      loadingHistory: 'Loading history...',
      loadingProgress: 'Syncing stats',
      savingHistory: 'Saving...',
      refreshSuccess: '{updated} updated',
      refreshPartial: '{updated} updated, {failed} failed, {skipped} skipped',
      refreshAllFailed: 'Failed to refresh stats ({failed} failed, {skipped} skipped)',
      refreshFailed: 'Failed to refresh',
      refreshNoApi: 'History reloaded (no HTTPS API token configured for stats)',
      noUrlsFound: 'No URLs found',

      storageUsed: '{used} KB / {max} MB used',
      storageUnavailable: 'Storage info unavailable',

      expirationNone: 'No expiration',
      expiration1h: '1 hour',
      expiration24h: '24 hours',
      expiration7d: '7 days',
      expiration30d: '30 days',
      expiration1y: '1 year',
      urlsCountSuffix: ' links'
    },
    'zh-TW': {
      historyTitle: '短網址歷史紀錄 - 還原分頁與短網址',
      backLink: '關閉分頁',
      historyTitleHeader: '短網址歷史紀錄',
      historySubtitle: '本機保存的短網址與快取統計；按 F5 或點擊「同步統計」更新點擊數（清除本機不影響遠端）。',
      refreshBtn: '同步統計',
      exportBtn: '匯出 JSON',
      clearAllBtn: '清除本機',
      searchPlaceholder: '搜尋網址、標題或備註...',
      searchLabel: '搜尋歷史紀錄',
      clearSearchBtn: '清除搜尋',
      languageAuto: '語言（自動）',
      languageLabel: '介面語言',
      switchToLight: '切換為淺色主題',
      switchToDark: '切換為深色主題',
      emptyTitle: '尚未產生任何短網址',
      emptyDesc: '從彈窗或右鍵選單縮短網址後，紀錄會顯示在此處。',
      noMatchTitle: '找不到符合條件的紀錄',
      noMatchDesc: '沒有符合「{query}」的短網址紀錄。',

      originalLabel: '原始網址',
      shortLabel: '短網址',
      copyBtn: '複製',
      copiedBtn: '已複製！',
      copyFailed: '複製失敗',
      editBtn: '編輯',
      deleteBtn: '刪除',
      confirmAgain: '確定清除？',
      confirmDeleteShort: '確定刪除？',

      statsVisits: '次點擊',
      statsVisitors: '訪客',
      statsReferers: '來源',
      statsUnavailable: '尚無統計資料',

      commentPrefix: '備註',
      slugPrefix: '短碼',
      expiresPrefix: '到期',
      untitledPage: '未命名頁面',

      editFormTitle: '編輯短網址內容',
      editUrlLabel: '原始網址：',
      editCommentLabel: '備註說明：',
      editSlugLabel: '自訂代碼 (Slug)：',
      editExpirationLabel: '有效期限：',
      editSaveBtn: '儲存變更',
      editCancelBtn: '取消',

      successSaved: '短網址已更新',
      successDeleted: '已同步刪除遠端與本機短網址',
      deletedLocalOnly: '已從本機移除（未設定對應網域憑證）',
      deletedRemoteMissing: '已從本機移除（遠端已不存在）',
      successCleared: '已清除本機紀錄（遠端短網址仍有效）',
      errorSave: '更新短網址失敗',
      errorDelete: '刪除短網址失敗',
      errorClear: '清除歷史紀錄失敗',
      errorLoadHistory: '無法讀取歷史紀錄',
      providerMismatchEdit: '無法編輯：找不到此短網址網域對應的 HTTPS API 設定',
      urlRequired: '原始網址欄位不能為空',
      invalidUrl: '請輸入有效的 http(s) 網址',
      noHistoryExport: '目前沒有歷史紀錄可以匯出',
      noHistoryClear: '目前沒有歷史紀錄可清除',
      loadingStats: '載入中...',
      loadingHistory: '讀取歷史紀錄中...',
      loadingProgress: '同步統計中',
      savingHistory: '儲存中...',
      refreshSuccess: '已更新 {updated} 筆統計',
      refreshPartial: '已更新 {updated} 筆、失敗 {failed} 筆、略過 {skipped} 筆',
      refreshAllFailed: '統計同步失敗（失敗 {failed} 筆、略過 {skipped} 筆）',
      refreshFailed: '統計同步失敗',
      refreshNoApi: '紀錄已載入（尚未設定 HTTPS API Token，無法查詢統計）',
      noUrlsFound: '沒有找到任何網址',

      storageUsed: '已用 {used} KB / {max} MB',
      storageUnavailable: '無法取得儲存空間資訊',

      expirationNone: '不設定到期',
      expiration1h: '1 小時',
      expiration24h: '24 小時',
      expiration7d: '7 天',
      expiration30d: '30 天',
      expiration1y: '1 年',
      urlsCountSuffix: ' 筆網址'
    }
  };

  const historyContainer = document.getElementById('history-container');
  const emptyState = document.getElementById('empty-state');
  const noMatchState = document.getElementById('no-match-state');
  const noMatchDesc = document.getElementById('no-match-desc');
  const noMatchClearBtn = document.getElementById('no-match-clear-btn');
  const totalCount = document.getElementById('total-count');
  const storageInfo = document.getElementById('storage-info');
  const searchBox = document.getElementById('search-box');
  const searchClearBtn = document.getElementById('search-clear-btn');
  const exportBtn = document.getElementById('export-btn');
  const clearAllBtn = document.getElementById('clear-all-btn');
  const refreshStatsBtn = document.getElementById('refresh-stats-btn');
  const backLink = document.getElementById('back-link');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const languageSelect = document.getElementById('language-select');

  const initialRefreshBtnHtml = refreshStatsBtn ? refreshStatsBtn.innerHTML : '';

  let allHistory = [];
  let filteredHistory = [];
  let activeLanguage = 'en';
  let userLanguagePreference = 'auto';
  let currentTheme = 'light';
  let isRefreshingStats = false;
  let pendingBackgroundReload = false;
  let toastContainer = null;
  const editFormsByKey = new Map();
  const confirmCtrl = ShortUrlUtils.createConfirmController();

  const t = (key) => translations[activeLanguage]?.[key] || translations.en[key] || key;

  const getThemeLabels = () => ({
    switchToLight: t('switchToLight'),
    switchToDark: t('switchToDark')
  });

  const applyTranslations = () => {
    ShortUrlUtils.applyDocumentLang?.(activeLanguage);
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });

    const titleEl = document.querySelector('title[data-i18n]');
    if (titleEl) {
      document.title = t(titleEl.dataset.i18n);
    }

    if (searchBox) {
      searchBox.placeholder = t('searchPlaceholder');
    }
    if (totalCount) {
      totalCount.textContent = `${allHistory.length}${t('urlsCountSuffix')}`;
    }
    ShortUrlUtils.applyTheme(currentTheme, themeToggleBtn, getThemeLabels());
  };

  const getToastContainer = () => {
    if (toastContainer) return toastContainer;
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
    return toastContainer;
  };

  const showToast = (message, bgColor = 'var(--secondary)') => {
    const container = getToastContainer();
    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.style.background = bgColor;
    toast.style.color = bgColor === 'var(--primary)' ? 'var(--primary-text)' : '#ffffff';
    toast.setAttribute('role', bgColor === 'var(--danger)' ? 'alert' : 'status');
    toast.setAttribute('aria-live', bgColor === 'var(--danger)' ? 'assertive' : 'polite');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  };

  const formatDate = (timestamp) => {
    const ts = Number(timestamp);
    if (!Number.isFinite(ts) || ts <= 0) return '—';
    return new Date(ts).toLocaleString(activeLanguage === 'zh-TW' ? 'zh-TW' : 'en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStorageInfo = async () => {
    try {
      const usedBytes = await chrome.storage.local.getBytesInUse('history');
      const maxBytes = chrome.storage.local.QUOTA_BYTES || (10 * 1024 * 1024);
      const usedKB = (usedBytes / 1024).toFixed(1);
      const maxMB = (maxBytes / (1024 * 1024)).toFixed(1);
      return t('storageUsed').replace('{used}', usedKB).replace('{max}', maxMB);
    } catch {
      return t('storageUnavailable');
    }
  };

  const copyToClipboard = async (text, button) => {
    if (ShortUrlUtils.copyTextWithFeedback) {
      await ShortUrlUtils.copyTextWithFeedback({
        text,
        button,
        copiedLabel: t('copiedBtn'),
        restoreHtml: t('copyBtn'),
        onFailure: () => showToast(t('copyFailed'), 'var(--danger)')
      });
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      showToast(t('copyFailed'), 'var(--danger)');
    }
  };

  const statsIconSvg = ShortUrlUtils.ICONS?.stats || '';

  const buildEditForm = (item, itemKey, domSuffix) => {
    const editForm = document.createElement('div');
    editForm.className = 'edit-form';
    editForm.id = `edit-form-${domSuffix}`;

    const heading = document.createElement('h3');
    heading.style.cssText = 'margin: 0 0 12px 0; font-size: 14px; font-weight: 700; color: var(--text);';
    heading.textContent = t('editFormTitle');
    editForm.appendChild(heading);

    const makeFieldLabel = (text, forId) => {
      const lbl = document.createElement('label');
      lbl.setAttribute('for', forId);
      lbl.style.cssText = 'display:block; font-size:12px; font-weight:600; margin-bottom:4px; color:var(--text);';
      lbl.textContent = text;
      return lbl;
    };

    const makeTextInput = (id, value, type = 'text') => {
      const input = document.createElement('input');
      input.type = type;
      input.className = 'edit-input';
      input.id = id;
      input.value = value;
      return input;
    };

    const urlInput = makeTextInput(`edit-url-${domSuffix}`, item.original || '', 'url');
    const commentInput = makeTextInput(`edit-comment-${domSuffix}`, item.comment || '');
    const slugInput = makeTextInput(`edit-slug-${domSuffix}`, item.slug || '');

    editForm.appendChild(makeFieldLabel(t('editUrlLabel'), urlInput.id));
    editForm.appendChild(urlInput);

    editForm.appendChild(makeFieldLabel(t('editCommentLabel'), commentInput.id));
    editForm.appendChild(commentInput);

    editForm.appendChild(makeFieldLabel(t('editSlugLabel'), slugInput.id));
    editForm.appendChild(slugInput);

    const expSelect = document.createElement('select');
    expSelect.className = 'edit-input';
    expSelect.id = `edit-expiration-${domSuffix}`;
    expSelect.style.height = '38px';

    const expOptions = [
      ['', t('expirationNone')],
      ['1h', t('expiration1h')],
      ['24h', t('expiration24h')],
      ['7d', t('expiration7d')],
      ['30d', t('expiration30d')],
      ['1y', t('expiration1y')]
    ];
    for (const [val, labelText] of expOptions) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = labelText;
      if ((item.expiration || '') === val) {
        opt.selected = true;
      }
      expSelect.appendChild(opt);
    }

    editForm.appendChild(makeFieldLabel(t('editExpirationLabel'), expSelect.id));
    editForm.appendChild(expSelect);

    const editButtons = document.createElement('div');
    editButtons.className = 'edit-buttons';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'edit-btn save';
    saveBtn.id = `save-edit-btn-${domSuffix}`;
    saveBtn.innerHTML = ShortUrlUtils.ICONS?.save || '';
    saveBtn.appendChild(document.createTextNode(` ${t('editSaveBtn')}`));
    saveBtn.onclick = () => saveEdit(itemKey, { urlInput, commentInput, slugInput, expSelect }, saveBtn);

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'edit-btn cancel';
    cancelBtn.id = `cancel-edit-btn-${domSuffix}`;
    cancelBtn.innerHTML = ShortUrlUtils.ICONS?.x || '';
    cancelBtn.appendChild(document.createTextNode(` ${t('editCancelBtn')}`));
    cancelBtn.onclick = () => cancelEdit(itemKey);

    editButtons.appendChild(saveBtn);
    editButtons.appendChild(cancelBtn);
    editForm.appendChild(editButtons);

    let composing = false;
    let lastCompositionEndAt = -Infinity;
    editForm.addEventListener?.('compositionstart', () => { composing = true; });
    editForm.addEventListener?.('compositionend', () => { composing = false; lastCompositionEndAt = Date.now(); });
    editForm.addEventListener?.('focusout', () => { composing = false; });

    const onFormKeydown = (e) => {
      if (e.isComposing || composing || e.keyCode === 229 || Date.now() - lastCompositionEndAt < 120) {
        return;
      }
      if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
        e.preventDefault();
        saveBtn.click();
      }
    };
    editForm.addEventListener?.('keydown', onFormKeydown);

    editFormsByKey.set(itemKey, editForm);
    return editForm;
  };

  const getExpirationLabel = (code) => {
    if (code === '1h') return t('expiration1h');
    if (code === '24h') return t('expiration24h');
    if (code === '7d') return t('expiration7d');
    if (code === '30d') return t('expiration30d');
    if (code === '1y') return t('expiration1y');
    return code;
  };

  const renderHistory = (history) => {
    confirmCtrl.disarmAll();
    editFormsByKey.clear();
    historyContainer.textContent = '';

    const currentQuery = (searchBox ? searchBox.value : '').trim();
    if (searchClearBtn) {
      searchClearBtn.classList.toggle('hidden', currentQuery.length === 0);
    }

    if (history.length === 0) {
      historyContainer.classList.add('hidden');
      if (allHistory.length === 0 || !currentQuery) {
        emptyState?.classList.remove('hidden');
        noMatchState?.classList.add('hidden');
      } else {
        emptyState?.classList.add('hidden');
        if (noMatchDesc) {
          noMatchDesc.textContent = t('noMatchDesc').replace('{query}', currentQuery);
        }
        noMatchState?.classList.remove('hidden');
      }
      return;
    }

    emptyState?.classList.add('hidden');
    noMatchState?.classList.add('hidden');
    historyContainer.classList.remove('hidden');

    const fragment = document.createDocumentFragment();

    history.forEach((item, index) => {
      const itemKey = ShortUrlUtils.getHistoryItemKey(item);
      const historyItem = document.createElement('div');
      historyItem.className = 'history-item';

      const itemHeader = document.createElement('div');
      itemHeader.className = 'item-header';

      const title = document.createElement('h2');
      title.className = 'item-title';
      title.textContent = item.title || t('untitledPage');
      title.title = item.title || item.original || '';

      const date = document.createElement('div');
      date.className = 'item-date';
      date.textContent = formatDate(item.createdAt);

      itemHeader.appendChild(title);
      itemHeader.appendChild(date);
      historyItem.appendChild(itemHeader);

      const tagsContainer = document.createElement('div');
      tagsContainer.className = 'tags-row';

      const originHost = (() => {
        try {
          const origin = item.apiOrigin || ShortUrlUtils.getUrlOrigin(item.short);
          return origin ? new URL(origin).host : '';
        } catch {
          return '';
        }
      })();
      if (originHost) {
        const originTag = document.createElement('div');
        originTag.className = 'tag-info';
        originTag.innerHTML = ShortUrlUtils.ICONS?.globe || '';
        originTag.appendChild(document.createTextNode(originHost));
        tagsContainer.appendChild(originTag);
      }

      if (item.comment && String(item.comment).trim()) {
        const commentDiv = document.createElement('div');
        commentDiv.className = 'tag-info';
        commentDiv.innerHTML = ShortUrlUtils.ICONS?.comment || '';
        commentDiv.appendChild(document.createTextNode(`${t('commentPrefix')}: ${item.comment}`));
        tagsContainer.appendChild(commentDiv);
      }

      if (item.slug && String(item.slug).trim()) {
        const slugDiv = document.createElement('div');
        slugDiv.className = 'tag-info tag-slug';
        slugDiv.innerHTML = ShortUrlUtils.ICONS?.tag || '';
        slugDiv.appendChild(document.createTextNode(`${t('slugPrefix')}: ${item.slug}`));
        tagsContainer.appendChild(slugDiv);
      }

      if (item.expiration && String(item.expiration).trim()) {
        const codeMap = { '1h': '1 hour', '24h': '1 day', '7d': '1 week', '30d': '1 month' };
        const expiryInfo = ShortUrlUtils.formatExpiryInfo?.(codeMap[item.expiration] || item.expiration, item.createdAt, activeLanguage);
        const expirationDiv = document.createElement('div');
        expirationDiv.className = `tag-info ${expiryInfo?.isExpired ? 'tag-expired' : 'tag-expiration'}`;
        expirationDiv.innerHTML = ShortUrlUtils.ICONS?.clock || '';
        expirationDiv.appendChild(document.createTextNode(expiryInfo?.expiresAt ? expiryInfo.text : `${t('expiresPrefix')}: ${getExpirationLabel(item.expiration)}`));
        tagsContainer.appendChild(expirationDiv);
      }

      if (tagsContainer.children.length > 0) {
        historyItem.appendChild(tagsContainer);
      }

      const statsDiv = document.createElement('div');
      statsDiv.className = 'history-stats';
      statsDiv.innerHTML = statsIconSvg;
      if (item.stats && typeof item.stats === 'object') {
        statsDiv.appendChild(document.createTextNode(`${item.stats.visits} ${t('statsVisits')} • ${item.stats.visitors} ${t('statsVisitors')} • ${item.stats.referers} ${t('statsReferers')}`));
      } else {
        statsDiv.appendChild(document.createTextNode(t('statsUnavailable')));
      }
      historyItem.appendChild(statsDiv);

      const originalRow = document.createElement('div');
      originalRow.className = 'item-urls';

      const originalLabel = document.createElement('div');
      originalLabel.className = 'url-label';
      originalLabel.textContent = t('originalLabel');

      const originalValueWrap = document.createElement('div');
      originalValueWrap.style.display = 'flex';
      originalValueWrap.style.alignItems = 'center';
      originalValueWrap.style.gap = '8px';
      originalValueWrap.style.minWidth = '0';

      if (ShortUrlUtils.isSafeHttpUrl(item.original)) {
        originalValueWrap.appendChild(ShortUrlUtils.createFaviconElement({
          pageUrl: item.original,
          size: 32,
          displaySize: 16,
          className: 'site-favicon',
          fallbackUrl: '',
          hideOnError: true
        }));
      }

      const originalLink = document.createElement('a');
      originalLink.className = 'url-link';
      originalLink.href = ShortUrlUtils.isSafeHttpUrl(item.original) ? item.original : '#';
      originalLink.textContent = item.original || '';
      originalLink.target = '_blank';
      originalLink.rel = 'noopener noreferrer';
      originalValueWrap.appendChild(originalLink);

      const originalCopyBtn = document.createElement('button');
      originalCopyBtn.type = 'button';
      originalCopyBtn.className = 'copy-btn-small';
      originalCopyBtn.textContent = t('copyBtn');
      originalCopyBtn.onclick = () => copyToClipboard(item.original, originalCopyBtn);

      originalRow.appendChild(originalLabel);
      originalRow.appendChild(originalValueWrap);
      originalRow.appendChild(originalCopyBtn);

      const shortRow = document.createElement('div');
      shortRow.className = 'item-urls';

      const shortLabel = document.createElement('div');
      shortLabel.className = 'url-label';
      shortLabel.textContent = t('shortLabel');

      const shortLink = document.createElement('a');
      shortLink.className = 'url-link';
      shortLink.href = ShortUrlUtils.isSafeHttpUrl(item.short) ? item.short : '#';
      shortLink.textContent = item.short || '';
      shortLink.target = '_blank';
      shortLink.rel = 'noopener noreferrer';

      const shortCopyBtn = document.createElement('button');
      shortCopyBtn.type = 'button';
      shortCopyBtn.className = 'copy-btn-small';
      shortCopyBtn.textContent = t('copyBtn');
      shortCopyBtn.onclick = () => copyToClipboard(item.short, shortCopyBtn);

      shortRow.appendChild(shortLabel);
      shortRow.appendChild(shortLink);
      shortRow.appendChild(shortCopyBtn);

      const actionButtons = document.createElement('div');
      actionButtons.className = 'action-buttons';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'action-btn edit';
      editBtn.innerHTML = ShortUrlUtils.ICONS?.edit || '';
      editBtn.appendChild(document.createTextNode(t('editBtn')));
      editBtn.onclick = () => showEditForm(itemKey);

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'action-btn delete';
      deleteBtn.innerHTML = ShortUrlUtils.ICONS?.trash || '';
      deleteBtn.appendChild(document.createTextNode(t('deleteBtn')));
      deleteBtn.onclick = async () => {
        await confirmCtrl.armOrConfirm(deleteBtn, t('confirmDeleteShort'), async () => {
          await deleteUrl(itemKey);
        });
      };

      actionButtons.appendChild(editBtn);
      actionButtons.appendChild(deleteBtn);

      historyItem.appendChild(originalRow);
      historyItem.appendChild(shortRow);
      historyItem.appendChild(actionButtons);
      historyItem.appendChild(buildEditForm(item, itemKey, index));

      fragment.appendChild(historyItem);
    });

    historyContainer.appendChild(fragment);
  };

  const filterHistory = (searchTerm) => {
    const raw = typeof searchTerm === 'string' ? searchTerm : '';
    if (!raw.trim()) {
      filteredHistory = [...allHistory];
    } else {
      const term = raw.toLowerCase();
      filteredHistory = allHistory.filter(item =>
        (typeof item.title === 'string' && item.title.toLowerCase().includes(term)) ||
        (typeof item.comment === 'string' && item.comment.toLowerCase().includes(term)) ||
        (typeof item.original === 'string' && item.original.toLowerCase().includes(term)) ||
        (typeof item.short === 'string' && item.short.toLowerCase().includes(term)) ||
        (typeof item.slug === 'string' && item.slug.toLowerCase().includes(term))
      );
    }
    renderHistory(filteredHistory);
  };

  const updateMetaBar = async () => {
    totalCount.textContent = `${allHistory.length}${t('urlsCountSuffix')}`;
    storageInfo.textContent = await getStorageInfo();
  };

  const hasOpenEditForm = () => {
    for (const form of editFormsByKey.values()) {
      if (form.classList.contains('show')) return true;
    }
    return false;
  };

  const loadHistory = async () => {
    try {
      allHistory = await ShortUrlUtils.getHistory();
      pendingBackgroundReload = false;
      filterHistory(searchBox ? searchBox.value : '');
      await updateMetaBar();
    } catch (error) {
      console.error('Failed to load history:', error);
      historyContainer.textContent = '';
      const errWrap = document.createElement('div');
      errWrap.className = 'empty-state';
      const errHeading = document.createElement('h2');
      errHeading.textContent = t('errorLoadHistory');
      errWrap.appendChild(errHeading);
      historyContainer.appendChild(errWrap);
    }
  };

  const exportHistory = () => {
    if (allHistory.length === 0) {
      showToast(t('noHistoryExport'), 'var(--danger)');
      return;
    }

    const data = {
      exportDate: new Date().toISOString(),
      totalItems: allHistory.length,
      history: allHistory
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `url-history-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const clearAllHistory = async () => {
    if (allHistory.length === 0) {
      showToast(t('noHistoryClear'), 'var(--danger)');
      return;
    }

    await confirmCtrl.armOrConfirm(clearAllBtn, t('confirmAgain'), async () => {
      try {
        await ShortUrlUtils.saveHistory([]);
        await loadHistory();
        showToast(t('successCleared'), 'var(--secondary)');
      } catch (error) {
        console.error('Failed to clear history:', error);
        showToast(t('errorClear'), 'var(--danger)');
      }
    });
  };

  // Refresh statistics with honest per-item status tracking (never overwrites cached stats on error)
  const refreshStats = async () => {
    if (isRefreshingStats) return;
    isRefreshingStats = true;

    refreshStatsBtn.disabled = true;
    refreshStatsBtn.textContent = t('loadingStats');

    try {
      refreshStatsBtn.textContent = t('loadingHistory');
      const snapshot = await ShortUrlUtils.getHistory();
      allHistory = snapshot;

      if (snapshot.length === 0) {
        showToast(t('noUrlsFound'), 'var(--secondary)');
        return;
      }

      const apiConfig = await chrome.storage.sync.get(['baseUrl', 'token', 'backupUrl', 'backupToken']);
      const hasPrimary = Boolean(apiConfig.baseUrl && apiConfig.token && ShortUrlUtils.isSafeHttpsUrl(apiConfig.baseUrl));
      const hasBackup = Boolean(apiConfig.backupUrl && apiConfig.backupToken && ShortUrlUtils.isSafeHttpsUrl(apiConfig.backupUrl));

      if (!hasPrimary && !hasBackup) {
        filterHistory(searchBox ? searchBox.value : '');
        await updateMetaBar();
        showToast(t('refreshNoApi'), 'var(--secondary)');
        return;
      }

      refreshStatsBtn.textContent = `${t('loadingProgress')} (0/${snapshot.length})...`;

      const statsByKey = {};
      let updatedCount = 0;
      let skippedCount = 0;
      let failedCount = 0;

      await ShortUrlUtils.mapWithConcurrency(
        snapshot,
        5,
        async (item) => {
          const result = ShortUrlUtils.getUrlStatsDetailed
            ? await ShortUrlUtils.getUrlStatsDetailed(item.short, apiConfig, item.apiOrigin)
            : (() => ({ ok: false, reason: 'UNAVAILABLE', stats: null }))();
          if (result && result.ok && result.stats) {
            statsByKey[ShortUrlUtils.getHistoryItemKey(item)] = result.stats;
            updatedCount += 1;
          } else if (result?.reason === 'PROVIDER_MISMATCH') {
            skippedCount += 1;
          } else {
            failedCount += 1;
          }
          return result;
        },
        (completed, total) => {
          refreshStatsBtn.textContent = `${t('loadingProgress')} (${completed}/${total})...`;
        }
      );

      refreshStatsBtn.textContent = t('savingHistory');
      if (updatedCount > 0) {
        allHistory = await ShortUrlUtils.mergeHistoryStats(statsByKey);
      }
      filterHistory(searchBox ? searchBox.value : '');
      await updateMetaBar();

      if (failedCount === 0 && skippedCount === 0) {
        showToast(t('refreshSuccess').replace('{updated}', updatedCount), 'var(--secondary)');
      } else if (updatedCount === 0) {
        showToast(
          t('refreshAllFailed').replace('{failed}', failedCount).replace('{skipped}', skippedCount),
          'var(--danger)'
        );
      } else {
        showToast(
          t('refreshPartial')
            .replace('{updated}', updatedCount)
            .replace('{failed}', failedCount)
            .replace('{skipped}', skippedCount),
          failedCount > 0 ? 'var(--danger)' : 'var(--secondary)'
        );
      }
    } catch (error) {
      console.error('Failed to refresh:', error);
      showToast(`${t('refreshFailed')}: ${error.message}`, 'var(--danger)');
    } finally {
      isRefreshingStats = false;
      refreshStatsBtn.innerHTML = initialRefreshBtnHtml;
      refreshStatsBtn.disabled = false;
      applyTranslations();
    }
  };

  const showEditForm = (itemKey) => {
    const editForm = editFormsByKey.get(itemKey);
    if (editForm) {
      editForm.classList.add('show');
    }
  };

  const cancelEdit = (itemKey) => {
    const editForm = editFormsByKey.get(itemKey);
    if (editForm) {
      editForm.classList.remove('show');
    }
    if (pendingBackgroundReload && !hasOpenEditForm()) {
      void loadHistory();
    }
  };

  const closeAllEditForms = () => {
    for (const form of editFormsByKey.values()) {
      form.classList.remove('show');
    }
    if (pendingBackgroundReload) {
      void loadHistory();
    }
  };

  const saveEdit = async (itemKey, fields, saveBtn = null) => {
    if (saveBtn?.disabled) return;

    const rawUrl = fields.urlInput.value.trim();
    const newComment = fields.commentInput.value.trim();
    const newSlug = fields.slugInput.value.trim();
    const newExpiration = fields.expSelect.value;

    if (!rawUrl) {
      showToast(t('urlRequired'), 'var(--danger)');
      fields.urlInput?.focus?.();
      return;
    }

    let normalizedUrl;
    try {
      normalizedUrl = ShortUrlUtils.normalizeHttpUrl(rawUrl);
    } catch {
      showToast(t('invalidUrl'), 'var(--danger)');
      fields.urlInput?.focus?.();
      return;
    }

    if (saveBtn) saveBtn.disabled = true;

    try {
      const [latestHistory, apiConfig] = await Promise.all([
        ShortUrlUtils.getHistory(),
        chrome.storage.sync.get(['baseUrl', 'token', 'backupUrl', 'backupToken'])
      ]);

      const targetItem = latestHistory.find(entry => ShortUrlUtils.getHistoryItemKey(entry) === itemKey || entry.id === itemKey || entry.short === itemKey);
      if (!targetItem) {
        await loadHistory();
        return;
      }

      const editedFields = await ShortUrlUtils.editShortUrl({
        item: targetItem,
        newUrl: normalizedUrl,
        newComment,
        newSlug,
        newExpiration,
        settings: apiConfig
      });

      const { history: updatedAll } = await ShortUrlUtils.updateHistoryItem(itemKey, (current) => ({
        ...current,
        ...editedFields
      }));

      allHistory = updatedAll;
      pendingBackgroundReload = false;
      filterHistory(searchBox ? searchBox.value : '');
      await updateMetaBar();

      showToast(t('successSaved'), 'var(--secondary)');
    } catch (error) {
      console.error('Failed to edit URL:', error);
      const message = error.code === 'PROVIDER_MISMATCH'
        ? t('providerMismatchEdit')
        : `${t('errorSave')}: ${ShortUrlUtils.formatHttpErrorMessage(error, activeLanguage)}`;
      showToast(message, 'var(--danger)');
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  };

  const deleteUrl = async (itemKey) => {
    try {
      const [latestHistory, apiConfig] = await Promise.all([
        ShortUrlUtils.getHistory(),
        chrome.storage.sync.get(['baseUrl', 'token', 'backupUrl', 'backupToken'])
      ]);

      const targetItem = latestHistory.find(entry => ShortUrlUtils.getHistoryItemKey(entry) === itemKey || entry.id === itemKey || entry.short === itemKey);
      if (!targetItem) {
        await loadHistory();
        return;
      }

      const deleteOutcome = await ShortUrlUtils.deleteShortUrl({
        item: targetItem,
        settings: apiConfig
      });

      allHistory = await ShortUrlUtils.removeHistoryItem(itemKey);
      filterHistory(searchBox ? searchBox.value : '');
      await updateMetaBar();

      if (!deleteOutcome.deletedRemote && deleteOutcome.reason === 'PROVIDER_MISMATCH') {
        showToast(t('deletedLocalOnly'), 'var(--secondary)');
      } else if (!deleteOutcome.deletedRemote && deleteOutcome.reason === 'REMOTE_NOT_FOUND') {
        showToast(t('deletedRemoteMissing'), 'var(--secondary)');
      } else {
        showToast(t('successDeleted'), 'var(--secondary)');
      }
    } catch (error) {
      console.error('Failed to delete URL:', error);
      showToast(`${t('errorDelete')}: ${ShortUrlUtils.formatHttpErrorMessage(error, activeLanguage)}`, 'var(--danger)');
    }
  };

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', async () => {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      ShortUrlUtils.applyTheme(currentTheme, themeToggleBtn, getThemeLabels());
      await chrome.storage.sync.set({ themePreference: currentTheme });
    });
  }

  if (languageSelect) {
    languageSelect.addEventListener('change', async () => {
      userLanguagePreference = languageSelect.value;
      await chrome.storage.sync.set({ languagePreference: userLanguagePreference });
      activeLanguage = ShortUrlUtils.resolveLanguage(userLanguagePreference);
      applyTranslations();
      filterHistory(searchBox ? searchBox.value : '');
      await updateMetaBar();
    });
  }

  const clearSearch = () => {
    if (!searchBox) return;
    searchBox.value = '';
    filterHistory('');
    searchBox.focus?.();
  };

  if (searchBox) {
    searchBox.addEventListener('input', (e) => {
      filterHistory(e.target.value);
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', clearSearch);
  }
  if (noMatchClearBtn) {
    noMatchClearBtn.addEventListener('click', clearSearch);
  }

  exportBtn.addEventListener('click', exportHistory);
  clearAllBtn.addEventListener('click', clearAllHistory);
  refreshStatsBtn.addEventListener('click', refreshStats);

  backLink.addEventListener('click', (e) => {
    e.preventDefault();
    window.close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      confirmCtrl.disarmAll();
      if (hasOpenEditForm()) {
        closeAllEditForms();
      }
      return;
    }
    if (e.key === 'F5' || (e.ctrlKey && e.key === 'r') || (e.metaKey && e.key === 'r')) {
      e.preventDefault();
      refreshStats();
    }
  });

  if (chrome.storage?.onChanged?.addListener) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'local' && changes.history) {
        if (!hasOpenEditForm()) {
          void loadHistory();
        } else {
          pendingBackgroundReload = true;
          allHistory = Array.isArray(changes.history.newValue) ? changes.history.newValue : [];
          void updateMetaBar();
        }
      } else if (areaName === 'sync') {
        if (changes.themePreference) {
          currentTheme = changes.themePreference.newValue || 'light';
          ShortUrlUtils.applyTheme(currentTheme, themeToggleBtn, getThemeLabels());
        }
        if (changes.languagePreference) {
          userLanguagePreference = changes.languagePreference.newValue || 'auto';
          if (languageSelect) languageSelect.value = userLanguagePreference;
          activeLanguage = ShortUrlUtils.resolveLanguage(userLanguagePreference);
          applyTranslations();
          filterHistory(searchBox ? searchBox.value : '');
          void updateMetaBar();
        }
      }
    });
  }

  let syncPrefs = {};
  try {
    [syncPrefs] = await Promise.all([
      chrome.storage.sync.get(['themePreference', 'languagePreference']),
      ShortUrlUtils.migrateHistoryIfNeeded()
    ]);
  } catch (error) {
    console.error('Failed to read initial preferences:', error);
  }

  currentTheme = syncPrefs.themePreference || 'light';
  userLanguagePreference = syncPrefs.languagePreference || 'auto';
  if (languageSelect) languageSelect.value = userLanguagePreference;
  activeLanguage = ShortUrlUtils.resolveLanguage(userLanguagePreference);
  applyTranslations();

  await loadHistory();

  // Auto-open edit form when ?edit= is present (matches stable item ID first, falls back to short URL)
  const urlParams = new URLSearchParams(window.location.search);
  const editTarget = urlParams.get('edit');
  if (editTarget) {
    const targetItem = filteredHistory.find(item =>
      item.id === editTarget ||
      ShortUrlUtils.getHistoryItemKey(item) === editTarget ||
      item.short === editTarget
    );
    if (targetItem) {
      const targetKey = ShortUrlUtils.getHistoryItemKey(targetItem);
      showEditForm(targetKey);
      const editFormEl = editFormsByKey.get(targetKey);
      if (editFormEl && typeof editFormEl.scrollIntoView === 'function') {
        editFormEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }
});
