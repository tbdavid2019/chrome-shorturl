// Options script with TDZ-safe initialization, least-privilege origin permissions, connection test, and i18n support
document.addEventListener('DOMContentLoaded', async () => {
  const translations = {
    en: {
      optionsTitle: 'Short URL Settings',
      settingsTitle: 'Short URL Settings',
      settingsSubtitle: 'Defaults to glsoft.ai; optionally configure a fallback service (e.g. aiurl.tw)',
      primaryApiTitle: 'Primary API',
      primaryBaseUrlLabel: 'Primary Base URL',
      primaryTokenLabel: 'Authorization Token',
      backupApiTitle: 'Fallback API (Optional)',
      backupBaseUrlLabel: 'Fallback Base URL',
      backupTokenLabel: 'Fallback Token',
      saveBtn: 'Save Settings',
      testConnectionBtn: 'Test Connection',
      testingConnection: 'Testing...',
      testSuccess: 'Connection succeeded (Bearer auth accepted).',
      testNeedConfig: 'Enter Primary HTTPS Base URL and Token before testing.',
      testFailedPrefix: 'Connection check failed:',
      customApiSupportTitle: 'Custom API Support',
      customApiSupportDesc: 'Grant host permission before using custom HTTPS APIs outside glsoft.ai and aiurl.tw.',
      enableCustomApisBtn: 'Enable Custom APIs',
      customApisEnabled: 'Custom APIs Enabled',
      customApisNotEnabled: 'Custom API permission not yet granted',
      customApisNotNeeded: 'Using default domains (no extra permission needed)',
      customApisSuccess: 'Custom API permission granted.',
      permissionDenied: 'Permission denied',
      permissionError: 'Error requesting permissions',
      settingsSaved: 'Settings saved.',
      settingsSavedNoToken: 'Saved. Enter an Authorization Token before shortening.',
      settingsSavedPartialBackup: 'Saved. Backup API needs both URL and Token to activate.',
      baseUrlRequired: 'Primary Base URL is required',
      invalidHttpsUrl: 'Primary Base URL must be a valid https:// URL',
      invalidBackupHttpsUrl: 'Backup Base URL must be a valid https:// URL',
      languageAuto: 'Language (Auto)',
      languageLabel: 'Language',
      tokenPlaceholder: 'Paste primary Bearer token',
      backupTokenPlaceholder: 'Paste fallback Bearer token (optional)',
      showToken: 'Show token',
      hideToken: 'Hide token',
      showBackupToken: 'Show backup token',
      hideBackupToken: 'Hide backup token',
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
      apiContractSummary: 'Compatible HTTPS API endpoints',
      apiContractCreate: 'Create short link',
      apiContractStats: 'Read link statistics',
      apiContractEdit: 'Edit link URL, slug, comment, or expiration',
      apiContractDelete: 'Delete link by slug'
    },
    'zh-TW': {
      optionsTitle: '短網址設定',
      settingsTitle: '短網址設定',
      settingsSubtitle: '預設使用 glsoft.ai；可自訂備援服務（如 aiurl.tw）與專屬金鑰',
      primaryApiTitle: '主要 API',
      primaryBaseUrlLabel: '主要端點 (Base URL)',
      primaryTokenLabel: '授權金鑰 (Token)',
      backupApiTitle: '備援 API（選填，主站異常時自動切換）',
      backupBaseUrlLabel: '備援端點 (Fallback URL)',
      backupTokenLabel: '備援授權金鑰 (Token)',
      saveBtn: '儲存設定',
      testConnectionBtn: '測試連線',
      testingConnection: '測試中...',
      testSuccess: '連線成功（Bearer 驗證已通過）。',
      testNeedConfig: '請先填寫主要 HTTPS API 端點與 Token。',
      testFailedPrefix: '連線測試失敗：',
      customApiSupportTitle: '自訂 API 支援',
      customApiSupportDesc: '使用 glsoft.ai、aiurl.tw 以外的自訂 HTTPS 網域時，需先授權該網域的連線權限。',
      enableCustomApisBtn: '啟用自訂 API',
      customApisEnabled: '已啟用自訂 API 權限',
      customApisNotEnabled: '尚未授權自訂 API 網域權限',
      customApisNotNeeded: '目前使用預設服務（glsoft.ai / aiurl.tw），無需額外權限',
      customApisSuccess: '已成功啟用自訂 API 權限。',
      permissionDenied: '授權失敗：使用者已拒絕',
      permissionError: '請求權限時發生錯誤',
      settingsSaved: '設定已儲存。',
      settingsSavedNoToken: '已儲存。請記得填入授權 Token 後才能縮短網址。',
      settingsSavedPartialBackup: '已儲存。備用 API 需同時填寫網址與 Token 才會生效。',
      baseUrlRequired: '主要 API 端點不能為空',
      invalidHttpsUrl: '主要 API 端點必須為有效的 https:// 網址',
      invalidBackupHttpsUrl: '備用 API 端點必須為有效的 https:// 網址',
      languageAuto: '語言（自動）',
      languageLabel: '介面語言',
      tokenPlaceholder: '貼上主要服務的 Bearer Token',
      backupTokenPlaceholder: '貼上備援服務的 Bearer Token（選填）',
      showToken: '顯示 Token',
      hideToken: '隱藏 Token',
      showBackupToken: '顯示備用 Token',
      hideBackupToken: '隱藏備用 Token',
      switchToLight: '切換為淺色主題',
      switchToDark: '切換為深色主題',
      apiContractSummary: '相容的 HTTPS API 端點規格',
      apiContractCreate: '建立短網址',
      apiContractStats: '查詢短網址統計',
      apiContractEdit: '編輯原始網址、短碼、備註或有效期限',
      apiContractDelete: '依短碼刪除短網址'
    }
  };

  const baseUrlInput = document.getElementById('base-url');
  const tokenInput = document.getElementById('token');
  const backupUrlInput = document.getElementById('backup-url');
  const backupTokenInput = document.getElementById('backup-token');
  const saveBtn = document.getElementById('save-btn');
  const testConnectionBtn = document.getElementById('test-connection-btn');
  const status = document.getElementById('status');
  const toggleTokenBtn = document.getElementById('toggle-token');
  const toggleBackupTokenBtn = document.getElementById('toggle-backup-token');
  const requestPermissionsBtn = document.getElementById('request-permissions-btn');
  const permissionsStatus = document.getElementById('permissions-status');
  const languageSelect = document.getElementById('language-select');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');

  let activeLanguage = 'en';
  let userLanguagePreference = 'auto';
  let currentTheme = 'light';
  let statusTimerId = null;

  const t = (key) => translations[activeLanguage]?.[key] || translations.en[key] || key;

  const getThemeLabels = () => ({
    switchToLight: t('switchToLight'),
    switchToDark: t('switchToDark')
  });

  const eyeOpenSvg = ShortUrlUtils.ICONS?.eye || '';
  const eyeClosedSvg = ShortUrlUtils.ICONS?.eyeOff || '';
  const checkIconSvg = ShortUrlUtils.ICONS?.check || '';
  const keyIconSvg = ShortUrlUtils.ICONS?.lock || '';

  const showStatus = (message, isError = false) => {
    if (!status) return;
    if (statusTimerId) {
      clearTimeout(statusTimerId);
    }
    status.textContent = message;
    status.setAttribute('role', isError ? 'alert' : 'status');
    status.style.color = isError ? 'var(--error-text)' : 'var(--text)';
    status.style.opacity = '1';
    statusTimerId = setTimeout(() => {
      status.style.opacity = '0';
      statusTimerId = null;
    }, isError ? 4500 : 3000);
  };

  const syncVisibilityLabel = (input, button, isBackup) => {
    if (!input || !button) return;
    const isHidden = input.type === 'password';
    const label = isBackup
      ? (isHidden ? t('showBackupToken') : t('hideBackupToken'))
      : (isHidden ? t('showToken') : t('hideToken'));
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(!isHidden));
    button.title = label;
  };

  const togglePasswordVisibility = (input, button, isBackup) => {
    if (!input || !button) return;
    if (input.type === 'password') {
      input.type = 'text';
      button.innerHTML = eyeClosedSvg;
    } else {
      input.type = 'password';
      button.innerHTML = eyeOpenSvg;
    }
    syncVisibilityLabel(input, button, isBackup);
  };

  const getTargetCustomOrigins = () => ShortUrlUtils.getCustomApiOriginPatterns([
    baseUrlInput ? baseUrlInput.value : '',
    backupUrlInput ? backupUrlInput.value : ''
  ]);

  const checkPermissions = async () => {
    if (!permissionsStatus || !requestPermissionsBtn) return;
    try {
      const targetOrigins = getTargetCustomOrigins();
      if (targetOrigins.length === 0) {
        permissionsStatus.textContent = t('customApisNotNeeded');
        permissionsStatus.style.color = 'var(--text-muted)';
        requestPermissionsBtn.innerHTML = `${checkIconSvg}${t('enableCustomApisBtn')}`;
        requestPermissionsBtn.disabled = true;
        return;
      }

      const hasPermissions = await chrome.permissions.contains({ origins: targetOrigins });

      if (hasPermissions) {
        permissionsStatus.textContent = t('customApisEnabled');
        permissionsStatus.style.color = 'var(--text)';
        requestPermissionsBtn.innerHTML = `${checkIconSvg}${t('customApisEnabled')}`;
        requestPermissionsBtn.disabled = true;
      } else {
        permissionsStatus.textContent = t('customApisNotEnabled');
        permissionsStatus.style.color = 'var(--error-text)';
        requestPermissionsBtn.innerHTML = `${keyIconSvg}${t('enableCustomApisBtn')}`;
        requestPermissionsBtn.disabled = false;
      }
    } catch (error) {
      console.error('Error checking permissions:', error);
    }
  };

  const applyTranslations = () => {
    ShortUrlUtils.applyDocumentLang?.(activeLanguage);
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });

    const titleEl = document.querySelector('title[data-i18n]');
    if (titleEl) {
      document.title = t(titleEl.dataset.i18n);
    }

    if (tokenInput) tokenInput.placeholder = t('tokenPlaceholder');
    if (backupTokenInput) backupTokenInput.placeholder = t('backupTokenPlaceholder');
    syncVisibilityLabel(tokenInput, toggleTokenBtn, false);
    syncVisibilityLabel(backupTokenInput, toggleBackupTokenBtn, true);
    ShortUrlUtils.applyTheme(currentTheme, themeToggleBtn, getThemeLabels());

    void checkPermissions();
  };

  if (toggleTokenBtn && tokenInput) {
    toggleTokenBtn.addEventListener('click', () => {
      togglePasswordVisibility(tokenInput, toggleTokenBtn, false);
    });
  }

  if (toggleBackupTokenBtn && backupTokenInput) {
    toggleBackupTokenBtn.addEventListener('click', () => {
      togglePasswordVisibility(backupTokenInput, toggleBackupTokenBtn, true);
    });
  }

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
    });
  }

  const bindOriginRefresh = (inputEl) => {
    if (!inputEl) return;
    inputEl.addEventListener('change', () => { void checkPermissions(); });
    inputEl.addEventListener('input', () => { void checkPermissions(); });
  };
  bindOriginRefresh(baseUrlInput);
  bindOriginRefresh(backupUrlInput);

  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      const newBaseUrl = baseUrlInput ? baseUrlInput.value.trim() : '';
      const newToken = tokenInput ? tokenInput.value.trim() : '';
      const newBackupUrl = backupUrlInput ? backupUrlInput.value.trim() : '';
      const newBackupToken = backupTokenInput ? backupTokenInput.value.trim() : '';

      if (!newBaseUrl) {
        showStatus(t('baseUrlRequired'), true);
        baseUrlInput?.focus?.();
        return;
      }
      if (!ShortUrlUtils.isSafeHttpsUrl(newBaseUrl)) {
        showStatus(t('invalidHttpsUrl'), true);
        baseUrlInput?.focus?.();
        return;
      }
      if (newBackupUrl && !ShortUrlUtils.isSafeHttpsUrl(newBackupUrl)) {
        showStatus(t('invalidBackupHttpsUrl'), true);
        backupUrlInput?.focus?.();
        return;
      }

      await chrome.storage.sync.set({
        baseUrl: newBaseUrl,
        token: newToken,
        backupUrl: newBackupUrl,
        backupToken: newBackupToken
      });

      if (!newToken) {
        showStatus(t('settingsSavedNoToken'), false);
      } else if (Boolean(newBackupUrl) !== Boolean(newBackupToken)) {
        showStatus(t('settingsSavedPartialBackup'), false);
      } else {
        showStatus(t('settingsSaved'), false);
      }
      await checkPermissions();
    });
  }

  if (testConnectionBtn) {
    testConnectionBtn.addEventListener('click', async () => {
      const apiUrl = baseUrlInput ? baseUrlInput.value.trim() : '';
      const apiToken = tokenInput ? tokenInput.value.trim() : '';
      if (!ShortUrlUtils.isSafeHttpsUrl(apiUrl) || !apiToken) {
        showStatus(t('testNeedConfig'), true);
        return;
      }

      testConnectionBtn.disabled = true;
      const originalText = testConnectionBtn.innerHTML;
      testConnectionBtn.textContent = t('testingConnection');

      try {
        const probeUrl = `${ShortUrlUtils.deriveApiEndpoint(apiUrl, '/api/stats/counters')}?slug=__health_check__`;
        const { response, text } = await ShortUrlUtils.fetchResponseTextWithTimeout(
          probeUrl,
          {
            method: 'GET',
            headers: {
              authorization: `Bearer ${apiToken}`,
              'content-type': 'application/json'
            }
          },
          6000
        );

        if (response.status === 401 || response.status === 403) {
          showStatus(`${t('testFailedPrefix')} ${ShortUrlUtils.formatHttpErrorMessage({ status: response.status }, activeLanguage)}`, true);
        } else if (response.ok || response.status === 404) {
          showStatus(t('testSuccess'), false);
        } else {
          showStatus(`${t('testFailedPrefix')} HTTP ${response.status} ${String(text || '').slice(0, 60)}`.trim(), true);
        }
      } catch (error) {
        showStatus(`${t('testFailedPrefix')} ${ShortUrlUtils.formatHttpErrorMessage(error, activeLanguage)}`, true);
      } finally {
        testConnectionBtn.innerHTML = originalText;
        testConnectionBtn.disabled = false;
      }
    });
  }

  if (requestPermissionsBtn) {
    requestPermissionsBtn.addEventListener('click', async () => {
      try {
        const targetOrigins = getTargetCustomOrigins();
        if (targetOrigins.length === 0) {
          return;
        }
        const granted = await chrome.permissions.request({ origins: targetOrigins });

        if (granted) {
          if (permissionsStatus) {
            permissionsStatus.textContent = t('customApisSuccess');
            permissionsStatus.style.color = 'var(--text)';
          }
          requestPermissionsBtn.innerHTML = `${checkIconSvg}${t('customApisEnabled')}`;
          requestPermissionsBtn.disabled = true;
        } else if (permissionsStatus) {
          permissionsStatus.textContent = t('permissionDenied');
          permissionsStatus.style.color = 'var(--error-text)';
        }
      } catch (error) {
        console.error('Error requesting permissions:', error);
        if (permissionsStatus) {
          permissionsStatus.textContent = t('permissionError');
          permissionsStatus.style.color = 'var(--error-text)';
        }
      }
    });
  }

  if (chrome.storage?.onChanged?.addListener) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'sync') return;
      if (changes.themePreference) {
        currentTheme = changes.themePreference.newValue || 'light';
        ShortUrlUtils.applyTheme(currentTheme, themeToggleBtn, getThemeLabels());
      }
      if (changes.languagePreference) {
        userLanguagePreference = changes.languagePreference.newValue || 'auto';
        if (languageSelect) languageSelect.value = userLanguagePreference;
        activeLanguage = ShortUrlUtils.resolveLanguage(userLanguagePreference);
        applyTranslations();
      }
    });
  }

  let syncData = {};
  try {
    syncData = await chrome.storage.sync.get([
      'baseUrl',
      'token',
      'backupUrl',
      'backupToken',
      'languagePreference',
      'themePreference'
    ]);
  } catch (error) {
    console.error('Failed to read initial settings:', error);
  }

  if (baseUrlInput) baseUrlInput.value = syncData.baseUrl ?? ShortUrlUtils.DEFAULT_BASE_URL;
  if (tokenInput) tokenInput.value = syncData.token || '';
  if (backupUrlInput) backupUrlInput.value = syncData.backupUrl || '';
  if (backupTokenInput) backupTokenInput.value = syncData.backupToken || '';

  currentTheme = syncData.themePreference || 'light';
  userLanguagePreference = syncData.languagePreference || 'auto';
  if (languageSelect) languageSelect.value = userLanguagePreference;
  activeLanguage = ShortUrlUtils.resolveLanguage(userLanguagePreference);
  applyTranslations();
});
