// Options script with TDZ-safe initialization, least-privilege origin permissions, and i18n support
document.addEventListener('DOMContentLoaded', async () => {
  const translations = {
    en: {
      optionsTitle: 'Short URL Settings',
      settingsTitle: 'Short URL Settings',
      settingsSubtitle: 'Configure your shortening APIs and service tokens',
      primaryApiTitle: 'Primary API Settings',
      primaryBaseUrlLabel: 'Base URL:',
      primaryTokenLabel: 'Authorization Token:',
      backupApiTitle: 'Backup API Settings (Optional)',
      backupBaseUrlLabel: 'Backup Base URL:',
      backupTokenLabel: 'Backup Authorization Token:',
      saveBtn: 'Save Settings',
      customApiSupportTitle: 'Custom API Support',
      customApiSupportDesc: 'To use custom APIs outside of default domains, you need to grant host permissions.',
      enableCustomApisBtn: 'Enable Custom APIs',
      customApisEnabled: 'Custom APIs Enabled',
      customApisNotEnabled: '⚠️ Custom APIs not enabled',
      customApisNotNeeded: 'Using default domains (no extra permission needed)',
      customApisSuccess: 'Custom APIs enabled successfully!',
      permissionDenied: '❌ Permission denied',
      permissionError: '❌ Error requesting permissions',
      settingsSaved: 'Settings saved!',
      baseUrlRequired: 'Primary Base URL is required',
      invalidHttpsUrl: 'Please enter a valid https:// URL',
      languageAuto: 'Language (Auto)',
      tokenPlaceholder: 'Enter primary authorization token',
      backupTokenPlaceholder: 'Enter backup authorization token'
    },
    'zh-TW': {
      optionsTitle: '短網址設定',
      settingsTitle: '短網址設定',
      settingsSubtitle: '設定您的短網址 API 串接與驗證金鑰',
      primaryApiTitle: '主要 API 設定',
      primaryBaseUrlLabel: 'API 端點 (Base URL)：',
      primaryTokenLabel: '授權 Token：',
      backupApiTitle: '備用 API 設定（選填）',
      backupBaseUrlLabel: '備用 API 端點：',
      backupTokenLabel: '備用授權 Token：',
      saveBtn: '儲存設定',
      customApiSupportTitle: '自訂 API 支援',
      customApiSupportDesc: '如欲在 aiurl.tw 與 glsoft.ai 之外使用自訂 API，需先啟用主機連線權限。',
      enableCustomApisBtn: '啟用自訂 API',
      customApisEnabled: '已啟用自訂 API 權限',
      customApisNotEnabled: '⚠️ 自訂 API 權限尚未啟用',
      customApisNotNeeded: '目前使用預設服務，無需額外權限',
      customApisSuccess: '成功啟用自訂 API 權限！',
      permissionDenied: '❌ 授權失敗：用戶拒絕',
      permissionError: '❌ 請求權限出錯',
      settingsSaved: '設定已儲存！',
      baseUrlRequired: '主要 API 端點不能為空',
      invalidHttpsUrl: '請輸入有效的 https:// 網址',
      languageAuto: '語言（自動）',
      tokenPlaceholder: '輸入主要 API 驗證 Token',
      backupTokenPlaceholder: '輸入備用 API 驗證 Token'
    }
  };

  const baseUrlInput = document.getElementById('base-url');
  const tokenInput = document.getElementById('token');
  const backupUrlInput = document.getElementById('backup-url');
  const backupTokenInput = document.getElementById('backup-token');
  const saveBtn = document.getElementById('save-btn');
  const status = document.getElementById('status');
  const toggleTokenBtn = document.getElementById('toggle-token');
  const toggleBackupTokenBtn = document.getElementById('toggle-backup-token');
  const requestPermissionsBtn = document.getElementById('request-permissions-btn');
  const permissionsStatus = document.getElementById('permissions-status');
  const languageSelect = document.getElementById('language-select');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');

  let activeLanguage = 'en';
  let userLanguagePreference = 'auto';
  let statusTimerId = null;

  const t = (key) => translations[activeLanguage]?.[key] || translations.en[key] || key;

  const eyeOpenSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
  const eyeClosedSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';
  const checkIconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const keyIconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>';

  const showStatus = (message, isError = false) => {
    if (!status) return;
    if (statusTimerId) {
      clearTimeout(statusTimerId);
    }
    status.textContent = message;
    status.style.color = isError ? 'var(--error-text)' : 'var(--text)';
    status.style.opacity = '1';
    statusTimerId = setTimeout(() => {
      status.style.opacity = '0';
      statusTimerId = null;
    }, 2500);
  };

  const togglePasswordVisibility = (input, button) => {
    if (!input || !button) return;
    if (input.type === 'password') {
      input.type = 'text';
      button.innerHTML = eyeClosedSvg;
    } else {
      input.type = 'password';
      button.innerHTML = eyeOpenSvg;
    }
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
        permissionsStatus.style.color = 'var(--text-muted)';
        requestPermissionsBtn.innerHTML = `${keyIconSvg}${t('enableCustomApisBtn')}`;
        requestPermissionsBtn.disabled = false;
      }
    } catch (error) {
      console.error('Error checking permissions:', error);
    }
  };

  const applyTranslations = () => {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });

    const titleEl = document.querySelector('title[data-i18n]');
    if (titleEl) {
      document.title = t(titleEl.dataset.i18n);
    }

    if (tokenInput) tokenInput.placeholder = t('tokenPlaceholder');
    if (backupTokenInput) backupTokenInput.placeholder = t('backupTokenPlaceholder');

    void checkPermissions();
  };

  if (toggleTokenBtn && tokenInput) {
    toggleTokenBtn.addEventListener('click', () => {
      togglePasswordVisibility(tokenInput, toggleTokenBtn);
    });
  }

  if (toggleBackupTokenBtn && backupTokenInput) {
    toggleBackupTokenBtn.addEventListener('click', () => {
      togglePasswordVisibility(backupTokenInput, toggleBackupTokenBtn);
    });
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', async () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      ShortUrlUtils.applyTheme(newTheme, themeToggleBtn);
      await chrome.storage.sync.set({ themePreference: newTheme });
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

  if (baseUrlInput) {
    baseUrlInput.addEventListener('change', () => {
      void checkPermissions();
    });
  }

  if (backupUrlInput) {
    backupUrlInput.addEventListener('change', () => {
      void checkPermissions();
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      const newBaseUrl = baseUrlInput ? baseUrlInput.value.trim() : '';
      const newToken = tokenInput ? tokenInput.value.trim() : '';
      const newBackupUrl = backupUrlInput ? backupUrlInput.value.trim() : '';
      const newBackupToken = backupTokenInput ? backupTokenInput.value.trim() : '';

      if (!newBaseUrl) {
        showStatus(t('baseUrlRequired'), true);
        return;
      }
      if (!ShortUrlUtils.isSafeHttpsUrl(newBaseUrl)) {
        showStatus(t('invalidHttpsUrl'), true);
        return;
      }
      if (newBackupUrl && !ShortUrlUtils.isSafeHttpsUrl(newBackupUrl)) {
        showStatus(t('invalidHttpsUrl'), true);
        return;
      }

      await chrome.storage.sync.set({
        baseUrl: newBaseUrl,
        token: newToken,
        backupUrl: newBackupUrl,
        backupToken: newBackupToken
      });

      showStatus(t('settingsSaved'));
      await checkPermissions();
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

  const { baseUrl, token, backupUrl, backupToken, languagePreference, themePreference } =
    await chrome.storage.sync.get([
      'baseUrl',
      'token',
      'backupUrl',
      'backupToken',
      'languagePreference',
      'themePreference'
    ]);

  if (baseUrlInput) baseUrlInput.value = baseUrl ?? ShortUrlUtils.DEFAULT_BASE_URL;
  if (tokenInput) tokenInput.value = token || '';
  if (backupUrlInput) backupUrlInput.value = backupUrl || '';
  if (backupTokenInput) backupTokenInput.value = backupToken || '';

  ShortUrlUtils.applyTheme(themePreference || 'light', themeToggleBtn);

  userLanguagePreference = languagePreference || 'auto';
  if (languageSelect) languageSelect.value = userLanguagePreference;
  activeLanguage = ShortUrlUtils.resolveLanguage(userLanguagePreference);
  applyTranslations();
});
