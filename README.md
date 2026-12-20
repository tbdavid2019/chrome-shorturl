# 還原分頁與短網址工具 (Undo Closed Tabs & Short URL)

一個簡單快速的 Chrome 瀏覽器擴充功能，結合「一鍵還原關閉分頁」與「短網址生成管理」，預設使用 **`https://glsoft.ai`**，並支援 `https://aiurl.tw` 或任意自訂 HTTPS API 與完整本機歷史紀錄。

## 主要功能

- **雙面板架構**：以「還原分頁」與「縮短網址」雙面板合一，並自動記憶上次開啟的分頁。
- **閃電還原分頁**：一鍵還原最後關閉分頁（支援 `Enter` 快捷觸發）、即時搜尋過濾與清除、整組視窗展開預覽與單一分頁開啟、以及批次還原（回報實際成功／失敗筆數）。
- **一鍵縮短網址與右鍵選單**：點擊擴充功能按鈕或於網頁／連結上按右鍵即可縮短，支援備註、自訂 slug 與過期時間，並提供主／備援 HTTPS API 容錯切換（僅於網路錯誤、逾時、429 或 5xx 時 failover；400/401/409 不盲目外流至備援）。
- **本機歷史紀錄管理**：於 `chrome.storage.local` 儲存最多 **500 筆** 紀錄（自動從舊版 `sync` 單次遷移），支援跨分頁即時同步、來源網域標記、搜尋與獨立空搜尋狀態、到期時間與已過期標示、編輯、刪除（遠端 404 自動允許移除本機紀錄）與 JSON 匯出。
- **離線 QR Code 產生與下載**：縮短成功後可於彈窗內離線產生並下載 QR Code（檔名含 slug）。
- **共用設計系統與離線字型**：共用 `styles/theme.css`（Saffron 藏紅花黃、Deep Blue 深海藍、暖調米白與暗夜藍雙主題，符合 WCAG AA 對比度），搭配本地打包的 `JetBrains Mono` 與系統繁中字體堆疊，無外部字型請求。

## 安裝與開發

### 從專案載入開發版本
1. 下載或克隆此專案：
   ```bash
   git clone https://github.com/tbdavid2019/chrome-shorturl.git
   cd chrome-shorturl
   ```
2. 前往 `chrome://extensions/`，啟用右上角「開發者模式」。
3. 點擊「載入未封裝項目」，選擇此專案目錄。

### 執行測試與打包上架檔
```bash
# 複製範例並填入受限的公開示範 Token（glsoft.ai 主預設 + aiurl.tw 備援；.env 已被 .gitignore 忽略）
cp .env.example .env

# 執行自動化單元與回歸測試
node --test tests/extension.test.mjs

# 執行測試、在暫存目錄注入 .env tokens，並輸出至 package/chrome-shorturl-v<version>.zip
bash scripts/package.sh
```
> 安全提醒：任何注入 Chrome 擴充套件 `.zip` 的 Token 均可被解包檢視，`.env` 中的 `GLSOFT_PUBLIC_TOKEN` 與 `AIURL_PUBLIC_TOKEN` **僅限填寫受限的公開示範 Token**，嚴禁填入個人或管理權限金鑰。

## API 設定說明

預設主要端點為 **`https://glsoft.ai/api/link/create`**（備援範例 `https://aiurl.tw/api/link/create`）。於設定頁填寫非預設的 HTTPS 自訂端點時，可僅針對該網域 Origin 申請最小化可選權限，並提供「測試連線」按鈕驗證 Bearer token。

執行期與設定頁均強制要求 API 端點使用 HTTPS。相容 API 端點契約：

```http
POST /api/link/create
authorization: Bearer YOUR_TOKEN
content-type: application/json

{
  "url": "https://example.com",
  "slug": "custom123",
  "comment": "note",
  "expiration": "7d"
}
```

- `GET /api/stats/counters?slug=<slug>`：查詢點擊統計
- `PUT /api/link/edit`：編輯原始網址、短碼（含 `oldSlug`）、備註或有效期限
- `POST /api/link/delete`：依 `{ "slug": "..." }` 刪除短網址

## 專案結構

```text
chrome-shorturl/
├── manifest.json                   # MV3 擴充功能設定
├── background.js                   # Service Worker（右鍵選單、請求去重、跨頁訊息與通知）
├── utils.js                        # 共用工具（HTTPS/Slug 驗證、防重入佇列、CRUD 與鎖定儲存）
├── popup.html / popup.js           # 彈出視窗（還原分頁與快速縮短）
├── options.html / options.js       # 後端 API、測試連線與最小權限設定頁
├── history.html / history.js       # 完整歷史紀錄管理頁
├── styles/fonts.css                # 本機 JetBrains Mono 與系統繁中字型定義
├── styles/theme.css                # 共用雙主題色票與無障礙基礎樣式
├── fonts/jetbrains-mono-latin.woff2
├── libs/qrcode.js                  # 離線 QR Code 產生庫
├── icons/                          # 統一品牌色系擴充功能圖示 (svg + 16/48/128 png)
├── _locales/                       # Manifest 多國語系 (en, zh_TW)
├── scripts/package.sh              # Chrome Web Store 白名單打包腳本（內建測試閘門）
├── tests/extension.test.mjs        # Node 自動化測試套件
├── PRIVACY.md                      # 隱私權政策
└── CHANGELOG.md                    # 版本更新紀錄
```

## 權限與隱私摘要

- **Manifest V3 權限**：`contextMenus`, `storage`, `activeTab`, `clipboardWrite`, `notifications`, `scripting`, `tabs`, `sessions`（`tabs` 搭配 `sessions` 用於本機顯示已關閉分頁標題與網址）。
- **已關閉分頁 Favicon**：拒絕 `http://` 與 SVG data URI，僅允許 `https://` 或點陣 `data:` URI，並強制加上 `referrerPolicy="no-referrer"`。
- 完整說明請參閱 [PRIVACY.md](./PRIVACY.md)。

## 授權條款

本專案採用 [AGPL-3.0](./LICENSE) 授權。

---

# Undo Closed Tabs & Short URL Extension

A Chrome MV3 extension combining closed-tab restoration and URL shortening, defaulting to **`https://glsoft.ai`** (with **`https://aiurl.tw`** as backup placeholder or any custom HTTPS API), local history management, and offline QR code generation.

## Key Features

- **Dual-Tab Popup**: Closed-tab restoration (last closed tab with `Enter`, instant search + clear button, expandable window previews with per-tab open, truthful batch restore) alongside one-tap URL shortening.
- **Context Menu & Failover**: Shorten active pages or links with optional comments, custom slugs, and expirations. Fails over to the backup API only on network/timeout/429/5xx errors (never blindly retrying 400/401/409). Right-clicking a link does not leak the host page title.
- **Local History Management**: Stores up to **500** links in `chrome.storage.local` (single-time migration from legacy `sync`), with origin-routed stats/edit/delete, honest stats error handling (failed lookups never overwrite cached stats with zeros), expiry timestamps, JSON export, and 404-safe local removal.
- **Shared Theme & Zero-Network Typography**: Shared `styles/theme.css` with WCAG AA contrast and locally bundled `JetBrains Mono` variable font (`styles/fonts.css`).

## Install Unpacked

1. Clone this repository: `git clone https://github.com/tbdavid2019/chrome-shorturl.git`
2. Open `chrome://extensions/` and enable **Developer mode**.
3. Click **Load unpacked** and select this directory.

## API Contract (HTTPS Required)

- `POST /api/link/create` — Create a short link (`Authorization: Bearer YOUR_TOKEN`)
- `GET /api/stats/counters?slug=<slug>` — Fetch link click statistics
- `PUT /api/link/edit` — Edit target URL, slug (`oldSlug`), comment, or expiration
- `POST /api/link/delete` — Delete link by `{ "slug": "..." }`

## Testing & Packaging

```bash
cp .env.example .env   # Optional: set restricted public demo GLSOFT_PUBLIC_TOKEN / AIURL_PUBLIC_TOKEN (gitignored)
node --test tests/extension.test.mjs
bash scripts/package.sh  # Outputs package/chrome-shorturl-v<version>.zip
```

## Privacy, Permissions & License

- **Permissions**: `contextMenus`, `storage`, `activeTab`, `clipboardWrite`, `notifications`, `scripting`, `tabs`, `sessions` (`optional_host_permissions`: `https://*/*` requested per custom API origin).
- See [PRIVACY.md](./PRIVACY.md) for privacy details and [LICENSE](./LICENSE) for **AGPL-3.0**.
