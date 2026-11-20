// History page script with local storage, live sync, origin-routed CRUD, bounded concurrency, and i18n support
document.addEventListener('DOMContentLoaded', async () => {
  const translations = {
    en: {
      historyTitle: 'URL History - Short URL Extension',
      backLink: 'Back to Extension',
      historyTitleHeader: 'URL History',
      historySubtitle: 'Complete history of all your shortened URLs',
      historyHint: '💡 Press F5 or click "Refresh All" to reload new URLs and statistics',
      refreshBtn: 'Refresh All',
      exportBtn: 'Export',
      clearAllBtn: 'Clear All',
      searchPlaceholder: 'Search URLs or titles...',
      emptyTitle: 'No URLs shortened yet',
      emptyDesc: 'Start shortening URLs to see them appear here!',

      originalLabel: 'Original',
      shortLabel: 'Short',
      copyBtn: 'Copy',
      copiedBtn: 'Copied!',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      confirmAgain: 'Confirm?',
      confirmDeleteShort: 'Sure?',

      statsVisits: 'visits',
      statsVisitors: 'visitors',
      statsReferers: 'referers',

      commentPrefix: 'Comment',
      slugPrefix: 'Custom slug',
      expiresPrefix: 'Expires',
      untitledPage: 'Untitled Page',

      editFormTitle: 'Edit URL Settings',
      editUrlLabel: 'Original URL:',
      editCommentLabel: 'Comment / Note:',
      editSlugLabel: 'Custom Slug:',
      editExpirationLabel: 'Expiration duration:',
      editSaveBtn: 'Save Settings',
      editCancelBtn: 'Cancel',

      successSaved: 'URL updated successfully',
      successDeleted: 'URL deleted successfully',
      deletedLocalOnly: 'Removed from local history (no matching API config)',
      successCleared: 'History cleared successfully',
      errorSave: 'Failed to edit URL',
      errorDelete: 'Failed to delete URL',
      errorClear: 'Failed to clear history',
      errorLoadHistory: 'Failed to load history',
      providerMismatchEdit: 'Cannot edit: no matching API credentials for this domain',
      configureApiAlert: 'Please configure API settings first',
      urlRequired: 'URL is required',
      invalidUrl: 'Please enter a valid http(s) URL',
      noHistoryExport: 'No history to export',
      noHistoryClear: 'No history to clear',
      loadingStats: 'Loading...',
      loadingHistory: 'Loading history...',
      loadingProgress: 'Loading stats',
      savingHistory: 'Saving...',
      refreshSuccess: 'URLs refreshed successfully',
      refreshFailed: 'Failed to refresh',
      refreshNoApi: 'History reloaded (API not configured for stats)',
      noUrlsFound: 'No URLs found',

      expirationNone: 'No expiration',
      expiration1h: '1 hour',
      expiration24h: '24 hours',
      expiration7d: '7 days',
      expiration30d: '30 days',
      expiration1y: '1 year',
      urlsCountSuffix: ' URLs'
    },
    'zh-TW': {
      historyTitle: '歷史網址紀錄 - 短網址擴充套件',
      backLink: '返回擴充功能',
      historyTitleHeader: '歷史產生紀錄',
      historySubtitle: '您過去產生的所有短網址完整紀錄與點擊統計',
      historyHint: '💡 可以按下 F5 鍵或點擊「重新整理」來同步最新的短網址與統計數據',
      refreshBtn: '重新整理',
      exportBtn: '匯出資料',
      clearAllBtn: '清除全部',
      searchPlaceholder: '搜尋網址、標題或備註...',
      emptyTitle: '尚未產生任何短網址',
      emptyDesc: '開始縮短網址後，產生的紀錄將會顯示在此處！',

      originalLabel: '原始網址',
      shortLabel: '短網址',
      copyBtn: '複製',
      copiedBtn: '已複製！',
      editBtn: '編輯',
      deleteBtn: '刪除',
      confirmAgain: '再點確認',
      confirmDeleteShort: '確認?',

      statsVisits: '次點擊',
      statsVisitors: '訪客',
      statsReferers: '來源',

      commentPrefix: '備註',
      slugPrefix: '自訂代碼',
      expiresPrefix: '過期時間',
      untitledPage: '未命名頁面',

      editFormTitle: '編輯短網址內容',
      editUrlLabel: '原始網址：',
      editCommentLabel: '備註說明：',
      editSlugLabel: '自訂代碼 (Slug)：',
      editExpirationLabel: '有效期限：',
      editSaveBtn: '儲存變更',
      editCancelBtn: '取消',

      successSaved: '短網址內容已成功更新',
      successDeleted: '短網址已成功刪除',
      deletedLocalOnly: '已從本機紀錄移除（未設定對應網域 API）',
      successCleared: '歷史網址紀錄已成功清除',
      errorSave: '更新短網址失敗',
      errorDelete: '刪除短網址失敗',
      errorClear: '清除歷史紀錄失敗',
      errorLoadHistory: '無法讀取歷史紀錄',
      providerMismatchEdit: '無法編輯：找不到此短網址網域對應的 API 設定',
      configureApiAlert: '請先在設定頁面中設定 API 與 Token',
      urlRequired: '原始網址欄位不能為空',
      invalidUrl: '請輸入有效的 http(s) 網址',
      noHistoryExport: '目前沒有歷史紀錄可以匯出',
      noHistoryClear: '目前沒有歷史紀錄可清除',
      loadingStats: '載入中...',
      loadingHistory: '讀取歷史紀錄中...',
      loadingProgress: '載入統計數據中',
      savingHistory: '儲存變更中...',
      refreshSuccess: '個網址統計數據已成功重新整理',
      refreshFailed: '統計數據重新整理失敗',
      refreshNoApi: '歷史紀錄已載入（尚未設定 API Token，無法獲取統計數據）',
      noUrlsFound: '沒有找到任何網址',

      expirationNone: '不設定到期',
      expiration1h: '1 小時',
      expiration24h: '24 小時',
      expiration7d: '7 天',
      expiration30d: '30 天',
      expiration1y: '1 年',
      urlsCountSuffix: ' 個網址'
    }
  };

  const historyContainer = document.getElementById('history-container');
  const emptyState = document.getElementById('empty-state');
  const totalCount = document.getElementById('total-count');
  const storageInfo = document.getElementById('storage-info');
  const searchBox = document.getElementById('search-box');
  const exportBtn = document.getElementById('export-btn');
  const clearAllBtn = document.getElementById('clear-all-btn');
  const refreshStatsBtn = document.getElementById('refresh-stats-btn');
  const backLink = document.getElementById('back-link');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');

  // Capture initial button HTML once on load so rapid F5/clicks never overwrite it with loading text
  const initialRefreshBtnHtml = refreshStatsBtn ? refreshStatsBtn.innerHTML : '';

  let allHistory = [];
  let filteredHistory = [];
  let activeLanguage = 'en';
  let isRefreshingStats = false;
  let toastContainer = null;
  const editFormsByKey = new Map();
  const confirmCtrl = ShortUrlUtils.createConfirmController();

  const t = (key) => translations[activeLanguage]?.[key] || translations.en[key] || key;

  const applyTranslations = () => {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      el.textContent = t(key);
    });

    const titleEl = document.querySelector('title[data-i18n]');
    if (titleEl) {
      document.title = t(titleEl.dataset.i18n);
    }

    if (searchBox) {
      searchBox.placeholder = t('searchPlaceholder');
    }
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
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString(activeLanguage === 'zh-TW' ? 'zh-TW' : 'en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getStorageInfo = async () => {
    try {
      const usedBytes = await chrome.storage.local.getBytesInUse('history');
      const maxBytes = chrome.storage.local.QUOTA_BYTES || (10 * 1024 * 1024);
      const usedKB = (usedBytes / 1024).toFixed(2);
      const maxMB = (maxBytes / (1024 * 1024)).toFixed(1);
      return `${usedKB}KB / ${maxMB}MB used`;
    } catch {
      return 'Storage info unavailable';
    }
  };

  const copyToClipboard = async (text, button) => {
    try {
      await navigator.clipboard.writeText(text);
      const originalText = button.textContent;
      button.textContent = t('copiedBtn');
      button.classList.add('copied');
      setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove('copied');
      }, 1500);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const statsIconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:4px; color: currentColor;"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>';

  const buildEditForm = (item, itemKey, domSuffix) => {
    const editForm = document.createElement('div');
    editForm.className = 'edit-form';
    editForm.id = `edit-form-${domSuffix}`;

    const heading = document.createElement('h3');
    heading.style.cssText = 'margin: 0 0 14px 0; font-size: 14px; font-weight: 700; color: var(--text);';
    heading.textContent = t('editFormTitle');
    editForm.appendChild(heading);

    const makeFieldLabel = (text, forId) => {
      const lbl = document.createElement('label');
      lbl.setAttribute('for', forId);
      lbl.style.cssText = 'display:block; font-size:12px; font-weight:600; margin-bottom:4px; color:var(--text);';
      lbl.textContent = text;
      return lbl;
    };

    const makeTextInput = (id, value) => {
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'edit-input';
      input.id = id;
      input.value = value;
      return input;
    };

    const urlInput = makeTextInput(`edit-url-${domSuffix}`, item.original || '');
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
    editButtons.style.marginTop = '14px';

    const saveBtn = document.createElement('button');
    saveBtn.className = 'edit-btn save';
    saveBtn.id = `save-edit-btn-${domSuffix}`;
    saveBtn.style.cssText = 'display: inline-flex; align-items: center; justify-content: center; gap: 4px;';
    saveBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle;"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>';
    saveBtn.appendChild(document.createTextNode(` ${t('editSaveBtn')}`));
    saveBtn.onclick = () => saveEdit(itemKey, { urlInput, commentInput, slugInput, expSelect });

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'edit-btn cancel';
    cancelBtn.id = `cancel-edit-btn-${domSuffix}`;
    cancelBtn.style.cssText = 'display: inline-flex; align-items: center; justify-content: center; gap: 4px;';
    cancelBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
    cancelBtn.appendChild(document.createTextNode(` ${t('editCancelBtn')}`));
    cancelBtn.onclick = () => cancelEdit(itemKey);

    editButtons.appendChild(saveBtn);
    editButtons.appendChild(cancelBtn);
    editForm.appendChild(editButtons);

    editFormsByKey.set(itemKey, editForm);
    return editForm;
  };

  const renderHistory = (history) => {
    confirmCtrl.disarmAll();
    editFormsByKey.clear();
    historyContainer.textContent = '';

    if (history.length === 0) {
      emptyState.classList.remove('hidden');
      historyContainer.classList.add('hidden');
      return;
    }

    emptyState.classList.add('hidden');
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
      tagsContainer.style.display = 'flex';
      tagsContainer.style.flexWrap = 'wrap';
      tagsContainer.style.gap = '8px';
      tagsContainer.style.marginBottom = '12px';

      if (item.comment && item.comment.trim()) {
        const commentDiv = document.createElement('div');
        commentDiv.className = 'tag-info';
        commentDiv.textContent = `💬 ${t('commentPrefix')}: ${item.comment}`;
        tagsContainer.appendChild(commentDiv);
      }

      if (item.slug && item.slug.trim()) {
        const slugDiv = document.createElement('div');
        slugDiv.className = 'tag-info tag-slug';
        slugDiv.textContent = `🎯 ${t('slugPrefix')}: ${item.slug}`;
        tagsContainer.appendChild(slugDiv);
      }

      if (item.expiration && item.expiration.trim()) {
        const expirationDiv = document.createElement('div');
        expirationDiv.className = 'tag-info tag-expiration';

        let expireLabel = item.expiration;
        if (item.expiration === '1h') expireLabel = t('expiration1h');
        else if (item.expiration === '24h') expireLabel = t('expiration24h');
        else if (item.expiration === '7d') expireLabel = t('expiration7d');
        else if (item.expiration === '30d') expireLabel = t('expiration30d');
        else if (item.expiration === '1y') expireLabel = t('expiration1y');

        expirationDiv.textContent = `⏰ ${t('expiresPrefix')}: ${expireLabel}`;
        tagsContainer.appendChild(expirationDiv);
      }

      if (tagsContainer.children.length > 0) {
        historyItem.appendChild(tagsContainer);
      }

      if (item.stats) {
        const statsDiv = document.createElement('div');
        statsDiv.className = 'history-stats';
        statsDiv.innerHTML = statsIconSvg;
        statsDiv.appendChild(document.createTextNode(`${item.stats.visits} ${t('statsVisits')} • ${item.stats.visitors} ${t('statsVisitors')} • ${item.stats.referers} ${t('statsReferers')}`));
        historyItem.appendChild(statsDiv);
      }

      const originalRow = document.createElement('div');
      originalRow.className = 'item-urls';

      const originalLabel = document.createElement('div');
      originalLabel.className = 'url-label';
      originalLabel.textContent = t('originalLabel');

      const originalLink = document.createElement('a');
      originalLink.className = 'url-link';
      originalLink.href = ShortUrlUtils.isSafeHttpUrl(item.original) ? item.original : '#';
      originalLink.textContent = item.original || '';
      originalLink.target = '_blank';
      originalLink.rel = 'noopener noreferrer';

      const originalCopyBtn = document.createElement('button');
      originalCopyBtn.className = 'copy-btn-small';
      originalCopyBtn.textContent = t('copyBtn');
      originalCopyBtn.onclick = () => copyToClipboard(item.original, originalCopyBtn);

      originalRow.appendChild(originalLabel);
      originalRow.appendChild(originalLink);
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
      shortCopyBtn.className = 'copy-btn-small';
      shortCopyBtn.textContent = t('copyBtn');
      shortCopyBtn.onclick = () => copyToClipboard(item.short, shortCopyBtn);

      shortRow.appendChild(shortLabel);
      shortRow.appendChild(shortLink);
      shortRow.appendChild(shortCopyBtn);

      const actionButtons = document.createElement('div');
      actionButtons.className = 'action-buttons';

      const editBtn = document.createElement('button');
      editBtn.className = 'action-btn edit';
      editBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:4px;"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>';
      editBtn.appendChild(document.createTextNode(t('editBtn')));
      editBtn.onclick = () => showEditForm(itemKey);

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'action-btn delete';
      deleteBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:4px;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';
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
    if (!searchTerm.trim()) {
      filteredHistory = [...allHistory];
    } else {
      const term = searchTerm.toLowerCase();
      filteredHistory = allHistory.filter(item =>
        (item.title && item.title.toLowerCase().includes(term)) ||
        (item.comment && item.comment.toLowerCase().includes(term)) ||
        (item.original && item.original.toLowerCase().includes(term)) ||
        (item.short && item.short.toLowerCase().includes(term))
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
    URL.revokeObjectURL(url);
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

  // Refresh statistics with re-entrancy guard, origin routing, bounded concurrency (5), and atomic patch merge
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
      const hasPrimary = Boolean(apiConfig.baseUrl && apiConfig.token && ShortUrlUtils.isSafeHttpUrl(apiConfig.baseUrl));
      const hasBackup = Boolean(apiConfig.backupUrl && apiConfig.backupToken && ShortUrlUtils.isSafeHttpUrl(apiConfig.backupUrl));

      if (!hasPrimary && !hasBackup) {
        filterHistory(searchBox ? searchBox.value : '');
        await updateMetaBar();
        showToast(t('refreshNoApi'), 'var(--secondary)');
        return;
      }

      refreshStatsBtn.textContent = `${t('loadingProgress')} (0/${snapshot.length})...`;

      const statsByKey = {};
      await ShortUrlUtils.mapWithConcurrency(
        snapshot,
        5,
        async (item) => {
          const stats = await ShortUrlUtils.getUrlStats(item.short, apiConfig, item.apiOrigin);
          statsByKey[ShortUrlUtils.getHistoryItemKey(item)] = stats;
          return stats;
        },
        (completed, total) => {
          refreshStatsBtn.textContent = `${t('loadingProgress')} (${completed}/${total})...`;
        }
      );

      refreshStatsBtn.textContent = t('savingHistory');
      allHistory = await ShortUrlUtils.mergeHistoryStats(statsByKey);
      filterHistory(searchBox ? searchBox.value : '');
      await updateMetaBar();

      showToast(`✅ ${allHistory.length} ${t('refreshSuccess')}`, 'var(--secondary)');
    } catch (error) {
      console.error('Failed to refresh:', error);
      showToast(`❌ ${t('refreshFailed')}: ${error.message}`, 'var(--danger)');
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
  };

  const saveEdit = async (itemKey, fields) => {
    const rawUrl = fields.urlInput.value.trim();
    const newComment = fields.commentInput.value.trim();
    const newSlug = fields.slugInput.value.trim();
    const newExpiration = fields.expSelect.value;

    if (!rawUrl) {
      showToast(t('urlRequired'), 'var(--danger)');
      return;
    }

    let normalizedUrl;
    try {
      normalizedUrl = ShortUrlUtils.normalizeHttpUrl(rawUrl);
    } catch {
      showToast(t('invalidUrl'), 'var(--danger)');
      return;
    }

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
      filterHistory(searchBox ? searchBox.value : '');
      await updateMetaBar();

      showToast(t('successSaved'), 'var(--secondary)');
    } catch (error) {
      console.error('Failed to edit URL:', error);
      const message = error.code === 'PROVIDER_MISMATCH'
        ? t('providerMismatchEdit')
        : `${t('errorSave')}: ${error.message}`;
      showToast(message, 'var(--danger)');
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
      } else {
        showToast(t('successDeleted'), 'var(--secondary)');
      }
    } catch (error) {
      console.error('Failed to delete URL:', error);
      showToast(`${t('errorDelete')}: ${error.message}`, 'var(--danger)');
    }
  };

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', async () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      ShortUrlUtils.applyTheme(newTheme, themeToggleBtn);
      await chrome.storage.sync.set({ themePreference: newTheme });
    });
  }

  if (searchBox) {
    searchBox.addEventListener('input', (e) => {
      filterHistory(e.target.value);
    });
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
          allHistory = Array.isArray(changes.history.newValue) ? changes.history.newValue : [];
          void updateMetaBar();
        }
      } else if (areaName === 'sync') {
        if (changes.themePreference) {
          ShortUrlUtils.applyTheme(changes.themePreference.newValue || 'light', themeToggleBtn);
        }
        if (changes.languagePreference) {
          activeLanguage = ShortUrlUtils.resolveLanguage(changes.languagePreference.newValue || 'auto');
          applyTranslations();
          filterHistory(searchBox ? searchBox.value : '');
        }
      }
    });
  }

  const [syncPrefs] = await Promise.all([
    chrome.storage.sync.get(['themePreference', 'languagePreference']),
    ShortUrlUtils.migrateHistoryIfNeeded()
  ]);

  ShortUrlUtils.applyTheme(syncPrefs.themePreference || 'light', themeToggleBtn);
  const userLanguagePreference = syncPrefs.languagePreference || 'auto';
  activeLanguage = ShortUrlUtils.resolveLanguage(userLanguagePreference);
  applyTranslations();

  await loadHistory();

  // Auto-open edit form immediately after history renders when ?edit= is present
  const urlParams = new URLSearchParams(window.location.search);
  const editUrl = urlParams.get('edit');
  if (editUrl) {
    const targetItem = filteredHistory.find(item => item.short === editUrl);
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
