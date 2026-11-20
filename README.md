# 短網址與還原分頁擴充功能 (Undo Closed Tabs & Short URL)

一個簡單快速的 Chrome 瀏覽器擴充功能，結合「一鍵還原關閉分頁」與「短網址生成管理」，支援自訂 HTTPS API 與完整本機歷史紀錄。

## ✨ 主要功能

- 🔄 **雙面板架構**：以高頻使用的「還原分頁」為主頁，亦可切換至「縮短網址」工作區，並自動記憶上次分頁。
- ⚡️ **一鍵閃電還原**：支援一鍵還原最後關閉分頁（附系統快捷鍵提示 `⌘+Shift+T` / `Ctrl+Shift+T`）、即時搜尋過濾、整組視窗展開預覽與批次還原。
- 🔗 **一鍵縮短網址與右鍵選單**：點擊擴充功能按鈕或於網頁／連結上按右鍵即可縮短，支援備註、自訂 slug 與過期時間，並提供主／備援 API 自動切換。
- 📚 **本機歷史紀錄管理**：於 `chrome.storage.local` 儲存最多 **500 筆** 紀錄（自動從舊版 `sync` 遷移），支援即時跨分頁同步、搜尋、編輯、刪除與 JSON 匯出，並依各短網址所屬來源網域自動路由統計／編輯／刪除請求。
- 📷 **離線 QR Code 產生與下載**：縮短成功後可於彈窗內離線產生並下載 QR Code。
- 🎨 **品牌視覺與離線字型架構**：採用 Saffron 藏紅花黃、Deep Blue 深海藍、暖調米白與暗夜藍雙主題；`JetBrains Mono` 拉丁等寬字型直接打包於本地 `fonts/`，搭配本機／系統原生繁中字體堆疊，0ms 離線秒開且無外部字型請求。

## 🚀 安裝與開發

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
# 執行自動化單元與回歸測試
node --test tests/extension.test.mjs

# 產生 Chrome Web Store 上架用壓縮檔 (dist/chrome-shorturl-v<version>.zip)
bash scripts/package.sh
```

## ⚙️ API 設定說明

預設支援 `https://aiurl.tw`（可另設 `https://glsoft.ai` 或自訂 HTTPS 端點作為備援／主要服務）。於設定頁填寫非預設的 HTTPS 自訂端點時，可僅針對該網域 Origin 申請最小化可選權限。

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

## 🛠️ 專案結構

```text
chrome-shorturl/
├── manifest.json                   # MV3 擴充功能設定
├── background.js                   # Service Worker（右鍵選單、備援縮短與跨頁訊息）
├── utils.js                        # 共用工具（URL 驗證、防重入佇列、CRUD 與鎖定儲存）
├── popup.html / popup.js           # 彈出視窗（還原分頁與快速縮短）
├── options.html / options.js       # 後端 API 與最小權限設定頁
├── history.html / history.js       # 完整歷史紀錄管理頁
├── styles/fonts.css                # 本機 JetBrains Mono 與系統繁中字型定義
├── fonts/jetbrains-mono-latin.woff2
├── libs/qrcode.js                  # 離線 QR Code 產生庫
├── icons/                          # 擴充功能圖示
├── _locales/                       # Manifest 多國語系 (en, zh_TW)
├── scripts/package.sh              # Chrome Web Store 打包腳本
├── tests/extension.test.mjs        # Node 自動化測試套件
├── PRIVACY.md                      # 隱私權政策
└── CHANGELOG.md                    # 版本更新紀錄
```

## 🔒 權限與隱私摘要

- **Manifest V3 權限**：`contextMenus`, `storage`, `activeTab`, `clipboardWrite`, `notifications`, `scripting`, `tabs`, `sessions`（`tabs` 搭配 `sessions` 用於本機顯示已關閉分頁標題與網址）。
- 完整說明請參閱 [PRIVACY.md](./PRIVACY.md)。

## 📄 授權條款

本專案採用 [AGPL-3.0](./LICENSE) 授權。

---

# Undo Closed Tabs & Short URL Extension

A fast Chrome MV3 extension combining closed-tab restoration and URL shortening with local history storage, custom HTTPS APIs, and offline QR code generation.

## ✨ Key Features

- **Dual-Tab Popup**: Focused closed-tab restoration (last closed tab, instant search, window tab previews, batch restore) alongside one-tap URL shortening.
- **Context Menu & Custom Parameters**: Shorten current pages or links with optional comments, custom slugs, expirations, and primary/backup failover.
- **Local History Management**: Stores up to **500** shortened links in `chrome.storage.local` (automatically migrated from legacy `sync` storage), with cross-page live sync, origin-routed stats/edit/delete, JSON export, and offline QR downloads.
- **Zero-Network Typography**: Bundles `JetBrains Mono` locally in `fonts/` and pairs it with local/OS-native CJK sans-serif fonts (`styles/fonts.css`) for instant offline rendering.

## 🧪 Testing & Packaging

```bash
node --test tests/extension.test.mjs
bash scripts/package.sh
```

## 🔐 Privacy & Permissions

- **Permissions**: `contextMenus`, `storage`, `activeTab`, `clipboardWrite`, `notifications`, `scripting`, `tabs`, `sessions` (`optional_host_permissions`: `https://*/*` requested per custom API origin).
- See [PRIVACY.md](./PRIVACY.md) for full details.
