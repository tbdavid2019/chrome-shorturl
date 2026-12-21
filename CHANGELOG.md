# Changelog

All notable changes to this project will be documented in this file.

---

## [2.5.1] - 2026-12-21

> 發佈日期：2026-12-21

### Fixed & Restored (圖示還原、網站原始 Favicon、舊版升級遷移與介面拋光)
- **還原原始綠色 `URL` 擴展 Logo**: 將 `icons/icon16.png`、`icons/icon48.png`、`icons/icon128.png` 與 `icons/icon.svg` 完整還原為原本的綠色 `URL` + 循環箭頭設計，修正 v2.5.0 誤換的圖示問題。
- **讀取原始網站 Favicon（零第三方代理）**:
  - 於 `manifest.json` 新增官方 MV3 `"favicon"` 權限，並在 `utils.js` 新增 `buildChromeFaviconUrl`、`getFaviconCandidates` 與 `createFaviconElement` 共用輔助函式。
  - 已關閉分頁清單（含視窗展開子分頁）現在會優先使用安全的 `favIconUrl`，缺失時透過 Chrome 本機 `_favicon/` 快取與同源 HTTPS `/favicon.ico`（強制 `referrerPolicy="no-referrer"`）讀取各網站真實 Favicon，最後才退回 `icons/icon16.png`（仍嚴格阻擋 `data:image/svg+xml` 與明文 `http://` 圖示）。
  - 彈窗「最近網址」與 `history.html` 歷史紀錄頁面亦為各筆原始網址顯示該網站真實 Favicon。
- **修正舊版升級後仍卡在 `aiurl.tw` 主設定的問題**:
  - `background.js` 新增單次升級遷移 `migrateOrSeedApiDefaults`（受 `migratedPrimaryToGlsoftV25` 保護，不覆蓋自訂 API 或後續手動修改）：舊版（v2.4.0 及更早）升級時，會自動將原本的 `aiurl.tw` 端點與舊 Token 移至備用（Fallback）欄位，並將主要端點切換為 `https://glsoft.ai/api/link/create`（移除誤帶給 `glsoft.ai` 的舊 `aiurl.tw` Token，若打包時有注入 `GLSOFT_PUBLIC_TOKEN` 則自動套用）。
- **Impeccable UI / 文案 / A11y 拋光**:
  - **設定頁 (`options.html` / `options.js`)**: 移除按鈕列多餘的外層白底卡片、統一頂欄語言與主題切換鈕排列順序、加入原綠色 `URL` 品牌識別並明確區分「主要 API (`glsoft.ai`)」與「備援 API (`aiurl.tw`, 主站異常自動切換)」文案與輸入提示。
  - **歷史頁 (`history.html` / `history.js`)**: 合併重複的標題說明列、修復靜態載入時顯示英文 `0 URLs` 的語系不一致、改為「同步統計 / 匯出 JSON / 清除本機 / 確定刪除？」等更直覺的動作文案，並加入原綠色 `URL` 品牌識別。
  - **彈窗 (`popup.js`)**: 將底部語言選擇預設改為明確的 `🌐 自動語言`（避免單獨顯示「自動」造成困惑）、強化「進階選項（備註、短碼、效期）」與二次確認鈕動詞文案。
  - 於 `styles/theme.css` 補齊 `@media (prefers-reduced-motion: reduce)`（停用純位移 `transform` 跳動並保留清晰的色彩與焦點狀態回饋）與 `.site-favicon` 固定防偏移樣式。
  - 同步更新 `PRIVACY.md` 揭露 `"favicon"` 權限與 `migratedPrimaryToGlsoftV25` 遷移標記，並擴充 `tests/extension.test.mjs` 自動測試。

---

## [2.5.0] - 2026-12-20

> 發佈日期：2026-12-20

### Security & Privacy (安全性與隱私對齊)
- **切換主預設端點為 `glsoft.ai`**: 將預設 API 端點（`DEFAULT_BASE_URL`）改為 `https://glsoft.ai/api/link/create`，保留 `https://aiurl.tw/api/link/create` 為備援佔位與預設主機權限；移除原先硬編碼給 `aiurl.tw` 的 `DEFAULT_PUBLIC_TOKEN`，避免跨服務誤送憑證。
- **執行期強制 HTTPS API 與回應驗證**: `utils.js` 與 `history.js` 改以 `isSafeHttpsUrl` 檢查所有 API 端點，阻擋以明文 `http://` 傳送 Bearer Token；嚴格驗證回傳的 `data.link.slug`（拒絕 `/`、`\`、`?`、`#`、`@`、`..` 與控制字元）及 `editShortUrl` 回傳的 `shortLink` Origin 一致性。
- **Favicon 與標題隱私補強**: 已關閉分頁 favicon 限制僅允許 `https://` 或有大小上限的點陣 `data:` URI（拒絕 `http://` 與 SVG），並強制加上 `referrerPolicy="no-referrer"`；右鍵「縮短連結網址」不再自動上傳宿主頁面 `tab.title` 作為 API `comment`；同步更新 `PRIVACY.md` 如實揭露所有儲存鍵與請求行為。
- **網址正規化強化**: `normalizeHttpUrl` 拒絕控制字元、開頭 `//`、`javascript:1` / `data:123` 等保留協定誤判與超長網址，並加上儲存配額裁切保護。

### Fixed & Improved (正確性、併發與容錯)
- **修正 `getUrlStats` 假零覆寫快取**: 失敗或 `PROVIDER_MISMATCH` 時改回傳 `null` / 失敗詳情（不再回傳 `{0,0,0}`），`mergeHistoryStats` 跳過失敗項目並保留快取數據；`history.js` 誠實顯示「已更新／失敗／略過」筆數。
- **容錯與逾時補強**: `fetchResponseTextWithTimeout` 將逾時保護延伸至 body 讀取結束並支援外部 `AbortSignal`；`shortenUrlWithFallback` 僅於網路錯誤、逾時、429 或 5xx 時切換備援（不再於 400/401/409 盲目外流）；`deleteShortUrl` 遇 HTTP 404 視為遠端已移除並允許刪除本機紀錄；`parseOptionalJsonText` 不再靜默吞掉無效 200 JSON 回應。
- **資料一致性與背景代理**: `migrateHistoryUnlocked` 於補齊遺失 `id` 後立即回寫；修正 `prependHistoryItem` 展開順序避免覆蓋預設 `id`/`apiOrigin`；`?edit=` 深連結優先以穩定 `id` 配對；編輯表單開啟期間若背景更新紀錄，取消編輯時自動重繪；`background.js` 加入 `sender.id` 檢查、縮網址請求去重、`languagePreference` 語系同步與真實的 `restoreSessions` 結果回報；所有初始化與背景 `storage.sync.get` 補齊 `try/catch`。
- **操作防連點與錯誤訊息本地化**: `createConfirmController` 防止確認期間連點重入；History 編輯 Save 按鈕於請求期間禁用；HTTP 400/401/403/404/409/429/5xx 轉譯為可執行的中英文錯誤說明。

### Design, A11y & Responsive (視覺、無障礙與架構整理)
- **抽出共用 `styles/theme.css` 與統一品牌圖示**: 消除 3 頁重複色票與漂移；重繪 `icons/icon.svg` 並重新輸出 16/48/128 PNG，統一暖黃 `#ffb010` + 深海藍 `#17324d` 雙功能識別；`manifest.json` 的 `default_title` 改為 `__MSG_extName__`。
- **WCAG 對比度與響應式修正**: 暗色模式危險按鈕改用 `#a9471d`（對比度 `5.82:1`，原 `4.03:1`）並提升表單邊框對比度；修復 `options.html` 密碼框缺少 `padding-right` 導致眼睛圖示蓋字；將 `history.html` 的 fixed 導航鈕改為正常 flex 頂欄消除窄螢幕重疊；補齊三頁 `@media` 響應式佈局與明確 `transition` 屬性（移除 `transition: all`）。
- **無障礙與 UX 細節**: 補齊 `<html lang>` 與動態切換、`aria-label`/`aria-pressed`、完整 `tablist`/`tabpanel` 與方向鍵切換、`:focus-visible` 外框、錯誤 `role="alert"`、靜態主題切換預設圖示、獨立「搜尋無結果」空狀態與清除搜尋鈕、區分「清除本機」與遠端刪除語意、`Escape` 關閉編輯表單、子分頁點擊單獨開啟分頁、History 頁新增語系切換與實際到期時間／已過期標示、Options 新增「測試連線」與相容端點說明，並移除 emoji 混用。
- **清理死資產與強化測試打包**: 移除未引用的 `libs/qrcode.mjs`、`icons/image.png`、`icons/image2.png` 與 `icons/icon.png`；新增 `.env.example`（支援 `GLSOFT_PUBLIC_TOKEN` 主預設與 `AIURL_PUBLIC_TOKEN` 備援）並強化 `.gitignore`（忽略 `.env`、`.env.*` 與 `/package/`）；`scripts/package.sh` 改為在暫存目錄安全注入 `.env` 兩組公開 token（不修改原始碼 `background.js`），通過 `node --test` 後輸出至 `package/chrome-shorturl-v<version>.zip`；縮短 `_locales/en/messages.json` 的 `extDesc` 至 119 字元以符合 Chrome Web Store 132 字元上限並加入自動測試斷言；同步補強 `README.md` 與 `tests/extension.test.mjs`。

---

## [2.4.0] - 2026-11-20

> 發佈日期：2026-11-20

### Performance (效能優化)
- **本地離線字體架構 (Zero-Network Local Font Architecture)**: 將英數 `JetBrains Mono` 變數字體直接打包進 `fonts/jetbrains-mono-latin.woff2`（約 31 KB），並於 `styles/fonts.css` 搭配 `local('Noto Sans TC')` 與系統原生繁中字體堆疊，徹底移除外部 Google Fonts（`fonts.googleapis.com` / `fonts.gstatic.com`）連線，達到 0ms 離線秒開。
- **彈窗平行初始化與延遲載入 (Parallel Startup & Lazy Loading)**: 平行合併 `chrome.storage.sync`、`chrome.storage.local` 與 `chrome.sessions.getRecentlyClosed` 讀取並移除啟動時多餘寫入；僅於切換至「縮短網址」分頁時才載入歷史紀錄，先立即渲染清單再於背景以並發上限（4）漸進補上統計數字；為 Favicon 加上 `loading="lazy"` 與 `decoding="async"`。

### Security & Privacy (安全性與隱私強化)
- **權限收斂與最小化授權 (Permission Hardening)**: 移除不必要的 `web_accessible_resources`（`<all_urls>` 暴露 `libs/qrcode.js`）；修正設定頁預設網域誤觸 `https://*/*` 萬用權限請求，改為僅針對使用者填寫的自訂 `https://` API Origin 請求單一網域權限。保留 `tabs` 權限以確保 `chrome.sessions.getRecentlyClosed()` 能正常顯示已關閉分頁標題、網址與圖示。
- **零第三方 Favicon 外洩與 SVG 防護**: 移除 `google.com/s2/favicons` 外部代理請求，僅使用 Chrome 本地回傳的 `favIconUrl` 或套件內建圖示，並阻擋 `data:image/svg+xml`。
- **XSS 防護強化**: 以安全 DOM API（`document.createElement`、`textContent`、`.value`）與 `http(s):` 協定驗證取代 Popup 與 History 頁面中不受信任的 `innerHTML` 拼接。
- **全新安裝限定示範憑證**: 預設公開示範 Token 僅在 `onInstalled` 且 `reason === 'install'` 時寫入，擴充功能更新時不再覆蓋使用者已清空或自訂的 API Token。

### Fixed & Improved (穩定性與功能改進)
- **本機儲存遷移與並發防覆寫 (`chrome.storage.local` 500 筆)**: 將短網址歷史紀錄由 `chrome.storage.sync`（單鍵 8 KB 上限）遷移至 `chrome.storage.local`（上限 500 筆），升級時自動單次遷移舊資料並容錯重試；透過 `navigator.locks` 與原子更新函式（`prependHistoryItem`、`updateHistoryItem`、`removeHistoryItem`、`mergeHistoryStats`）避免並發寫入互相覆寫，並加入跨分頁 `chrome.storage.onChanged` 即時同步。
- **多後端 Origin 路由與逾時保護**: 每筆紀錄保存 `apiOrigin`，於 `utils.js` 統一依來源網域路由 Stats / Edit / Delete 請求與憑證（未知來源採 fail-closed 僅刪本機不誤送主 API）；全面加上 8 秒 `AbortController` 請求逾時、主備援自動切換與 `204 No Content` 回應相容。
- **設定頁閃退修復與嚴格驗證**: 修復 `options.js` 啟動時的 TDZ `ReferenceError`，強制 API 端點須為有效 `https://` 網址，修正暗色模式錯誤訊息對比度與語系切換細節。
- **MV3 背景代理與 UI/UX 打磨**: 將彈窗縮短網址與「搜尋篩選後全部還原」委派至 `background.js` 避免視窗關閉中斷；以內嵌狀態列與雙擊確認取代 `alert()`/`confirm()`；加入縮短與 `F5` 重新整理統計重入鎖防止按鈕文案毀損；歷史頁改用穩定 `itemKey` 避免搜尋篩選時編輯／刪除錯位；刪除 QR 對應短網址或背景同步變更時自動隱藏過時 QR；補齊暗色模式標籤樣式、右下角堆疊 Toast 與 `prefers-reduced-motion` 支援。
- **測試與上架打包工作流**: 新增 `tests/extension.test.mjs` 自動化測試與 `scripts/package.sh` Chrome Web Store 打包腳本，修復 `README.md` 衝突標記並清理 6 份過時 v1.x 文件。

### Chrome Web Store 更新說明
```text
v2.4.0（2026-11-20）更新內容：
- 彈窗開啟效能優化：將 JetBrains Mono 字型本地打包並搭配系統繁中字體，全面移除外部 Google Fonts 與第三方 Favicon 請求，達成離線 0ms 秒開。
- 歷史紀錄儲存升級：遷移至本機儲存支援最多 500 筆紀錄，並支援多自訂後端來源路由、跨分頁即時同步與並發寫入保護。
- 安全性與穩定性修復：修復設定頁啟動異常與最小化自訂網域權限申請、強化 XSS 與請求逾時防護，並優化暗色模式對比度與批次還原體驗。
```

---

## [2.3.0] - 2026-10-24

> 發佈日期：2026-10-24

### Added (新增 / 核心功能升級)
- **頂部雙分頁導航架構 (Segmented Tab Navigation)**:
  - 將「還原分頁 (Restore Tabs)」與「縮短網址 (Short URL)」重構為頂部流暢切換的雙面板架構，預設首頁聚焦於高頻使用的還原分頁，並自動記憶使用者上次停留的頁籤。
  - 還原分頁獲得完整垂直視窗空間（支援捲動與多筆檢視），徹底解決過往空間狹窄擠壓的問題。
- **關閉分頁即時搜尋與過濾 (Instant Tab Search & Filter)**:
  - 於還原面板新增即時搜尋框，輸入關鍵字即可即刻過濾關閉分頁的標題與網址，秒速尋回重要頁面。
- **英雄級快捷還原大按鈕 (Hero Restore Button)**:
  - 醒目 Saffron 金黃高對比按鈕，支援一鍵還原最後關閉的分頁，並自動偵測系統環境標註快速鍵提示（Mac `⌘+Shift+T` / Windows `Ctrl+Shift+T`），在彈窗內按 Enter 亦可快速觸發。
- **批次還原與重新整理 (Restore All & Refresh)**:
  - 支援「全部還原」一鍵復原清單中所有關閉分頁，以及「重新整理」即時重繪 Chrome sessions。
- **整組視窗關閉折疊預覽 (Window Session Collapse & Preview)**:
  - 智慧識別整組視窗關閉紀錄（例如視窗含 6 個分頁），支援展開預覽內部各分頁標題，亦可一鍵整組視窗復原。

### Changed (變更 / 設計系統重構)
- **品牌視覺全面對標 david888.com & 2md.aiurl.tw (Design System Alignment)**:
  - 引入核心五色品牌調色盤：Saffron 藏紅花黃 (`#ffb010`, Pantone 14-1064 TPG)、Deep Blue 深海藍 (`#17324d`)、Clay 陶土紅 (`#a9471d`)、Warm Cream 暖米白 (`#fff9e8`)、Ink 墨黑 (`#2b251a`) 與 Canvas 溫潤畫布底色 (`#fff0cc`)。
  - 重構淺色模式與深色模式（Dark Mode 對標 david888.com 暗夜藍系 `--bg-base: #0c1927`、`--bg-surface: #13273c`、`--bg-surface-elevated: #1b3450`）。
  - 統一 Popup、Options 與 History 三大核心頁面的主題變數、卡片層級與邊框質感，徹底移除舊有雜亂拼湊的冷綠/淡紫/冷灰配色。

- **WCAG 2.1 AA / AAA 無障礙色彩合規 (Accessibility Compliance)**:
  - 修正黃色背景按鈕使用白字導致嚴重不可讀的嚴重瑕疵：在 Saffron 主色背景 (`#ffb010`) 上全面採用 Ink 墨黑色 (`#2b251a`) 文字與圖示，對比度達到 **8.33:1**，超額通過 **WCAG AAA** 最高對比標準（≥ 7:1）。
  - 次要與功能按鈕採用 Deep Blue (`#17324d`) 搭配白字，對比度達 **12.65:1**（WCAG AAA）。
  - 危險/清除按鈕採用 Clay 陶土紅 (`#a9471d`) 搭配白字，對比度達 **5.96:1**（WCAG AA）。
  - 次要輔助文字在淺色模式採用深暖褐灰 (`#594e36`)，對比度 **6.2:1**（WCAG AA）；在深色模式採用淡冷灰 (`#cbd5e1`)，對比度 **9.1:1**（WCAG AAA）。
  - 優化表單輸入框焦點態光環 (`focus-ring: rgba(255, 176, 16, 0.45)`)，大幅提升鍵盤導航可見度。

- **嚴格規範字體階梯，根除字體忽大忽小 (Typography Standardization)**:
  - 引入 `Noto Sans TC` 與等寬字型 `JetBrains Mono` 跨平台字型族群，提升中文與短網址/代碼的可讀性。
  - 徹底清除所有零散、碎小的字級（刪除 10px、11px、11.5px、12.5px、13.5px 等破碎小數點尺寸）。
  - 確立統一的 5 級階梯標準：
    - 主標題 (Page Header): `22px` (Bold)
    - 次標題 (Card / Modal Header): `15px` ~ `16px` (Semi-bold / Bold)
    - 內文與主要控制項 (Body / Inputs / Buttons): `14px` (Regular / Medium / Semi-bold)
    - 次要文字與列表副標 (Secondary / Form Labels): `13px` (Medium)
    - 輔助說明與時間戳記 (Captions / Badges / Timestamps): `12px` (最小合法字級，保護視力且符合易讀性下限)
  - 短網址顯示區、複製結果與代碼輸入框強制採用等寬字型 (`JetBrains Mono`)，確保短鏈長度與符號清晰整齊不跳動。

---

## [2.2.0] - 2026-07-21

> 發佈日期：2026-07-21

### Fixed (修復)
- **Options Page Launch Crash (修復設定頁面閃退)**: Resolved a critical runtime `TypeError: Cannot set properties of null` where [options.js](file:///Users/david/git/tbdavid2019/chrome-shorturl/options.js) attempted to load settings into a commented-out primary token input. Restored the field in [options.html](file:///Users/david/git/tbdavid2019/chrome-shorturl/options.html) with a secure, modernized design.
- **Context Menu Backup Fallback (修復右鍵選單備援機制)**: Fixed the nested `try/catch` flow in [background.js](file:///Users/david/git/tbdavid2019/chrome-shorturl/background.js) so that the backup API shortening is correctly triggered upon primary API failure.
- **Popup Backup Fallback (修復彈出頁面備援機制)**: Implemented backup API fallback for popup-driven shortening in [popup.js](file:///Users/david/git/tbdavid2019/chrome-shorturl/popup.js).

### Added (新增)
- **Vector SVG Icon Upgrades (向量圖示升級)**: Replaced all legacy emoji icons (`⏮️`, `📄`, `🔳`, `⚙️`, `🎯`, `📚`, `🗑️`, `📋`, `💾`, etc.) across the Popup, Options, and History pages with clean, modern inline SVG vector icons.
- **Themed Section Color Coding (功能區塊微配色)**: Applied custom themed background tints to each Double-Bezel functional container card (green for current tab shortening, blue for custom shortening, purple for recent history, and soft neutral gray for tab restore and settings).
- **Closed Tabs Pagination (還原分頁支援加載更多)**: Upgraded the session restoration list in [popup.js](file:///Users/david/git/tbdavid2019/chrome-shorturl/popup.js) to retrieve up to 25 items from Chrome history, displaying 5 initially with a "Show More (+)" button to paginate.
- **Manifest Multi-Language Localization (Manifest 獨立多國語言)**: Separated English and Traditional Chinese extension metadata names and descriptions into structured `_locales/` directory messages, dynamically resolving names and descriptions based on the browser's language setting.
- **Extension Rename (變更套件名稱)**: Renamed the extension in `manifest.json` to `Undo Closed Tabs & Short URL (還原分頁與短網址) 333` to emphasize the restore functionality as the priority feature with the user's signature marker.
- **Closed Tabs Ergonomic Reordering (調整還原分頁至首位)**: Repositioned the "Recently Closed Tabs" section shell to the very top of the popup layout based on user frequency preference.
- **Double-Bezel Nested Card Layout (雙邊框嵌套硬體感佈局)**: Adopted premium "Doppelrand" hardware nested containers (`section-shell` + `section-core`) for popup sections, providing tangible depth and strong visual division of functional blocks.
- **Unified Corner Radius Lock (一致性圓角鎖定)**: Locked corner sizes strictly to 12px for shells, 8px for cards/inputs, and 6px for buttons to eliminate visual inconsistencies.
- **Premium Geist Font Stack (頂級 Geist 字型家族)**: Upgraded typography across the Popup, Options, and History pages to the high-end `Geist` + `Plus Jakarta Sans` sans-serif font stack.
- **Anti-Slop Layout Refactoring (去套路化排版重構)**: Removed nested card borders and backgrounds from the popup page, creating a flat layout using thin hairline dividers to reduce visual clutter and align with modern design standards.
- **Dark/Light Theme Toggle (暗黑/明亮主題切換)**: Introduced synchronized dark/light mode switches across the Popup, Options, and History pages, persisting choices in storage.
- **Auto-Protocol Prepending (網址協定自動補全)**: Automatically prepends `https://` to inputs without a protocol (e.g. `google.com` becomes `https://google.com`), preventing API submission errors.
- **Enter Key Shortening Listener (按 Enter 鍵快速縮網址)**: Enabled pressing `Enter` inside the custom URL input box in the popup to trigger shortening.
- **QR Code Download Button (QR Code 下載功能)**: Added a "Download QR Code" button in [popup.html](file:///Users/david/git/tbdavid2019/chrome-shorturl/popup.html) to let users save the generated QR code canvas directly as a PNG file.
- **Tab Favicons in Restore List (還原分頁支援 Favicon)**: Displayed favicons next to items in the recently closed tabs list in the popup, with fallback mechanisms for missing favicons and directories.
- **URL Shortening Loading States (縮短網址讀取狀態)**: Buttons now transition to a disabled loading state (`⏳ Shortening...` / `⏳ 縮短中...`) during API calls to prevent duplicate requests.
- **Settings Multi-language Support (設定頁面多國語言)**: Implemented dynamic switching between English and Traditional Chinese in the options page.
- **History Multi-language Support (歷史紀錄多國語言)**: Added localization translation support for all elements, dynamic list entries, and dialogues in the history page.
- **Authorization Token Visibility Toggle (驗證密碼切換開關)**: Added interactive visibility toggles (👁️/🙈) for both primary and backup tokens on the options page.
- **Custom Scrollbar Styling (自訂美化捲軸)**: Added customized webkit-scrollbar styles to the popup window.

### Changed (變更)
- **Settings UI Redesign (設定頁面視覺重構)**: Redesigned the options page to feature a modern, responsive, card-based interface with Inter typography, micro-shadows, and focus highlights.
- **History UI Redesign (歷史頁面視覺重構)**: Redesigned the history page to use clean cards, interactive status badges, and cleaner alignment.
- **Storage Display Precision (儲存空間精確顯示)**: Changed storage sync display in the history page from Megabytes (MB) to Kilobytes (KB) to align with Chrome's 100KB sync storage quota.
