🌐 [English](README.en.md) | 繁體中文

# Fail2Ban 即時儀表板

![f2b-dashboard — fail2ban 攻擊情報儀表板](assets/banner-zh-dark.png)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![GitHub stars](https://img.shields.io/github/stars/a-lang/f2b-dashboard.svg)](https://github.com/a-lang/f2b-dashboard)

輕量級、零後端的 [Fail2Ban](https://github.com/fail2ban/fail2ban) 攻擊情報儀表板。以 Bash 腳本、Cron 排程及靜態 HTML/JavaScript 前端建構。將本機 `fail2ban.log` 日誌解析為聚合 JSON 資料，並以互動式圖表即時視覺化呈現。

## 🏗️ 概覽

儀表板從原始 Fail2Ban 日誌直接產出攻擊來源、時間模式與各服務的封禁狀態。架構刻意保持簡單，只有四個元件：

- **Bash 腳本**負責解析與聚合日誌資料
- **Cron**排程定期更新資料集
- **靜態 HTML/JS**在任意現代瀏覽器中渲染儀表板
- **ECharts**驅動所有視覺化圖表（從 CDN 載入）

這套組合不依賴特定發行版，部署時只需 Bash 4+ 與少數常用工具。

## ✨ 功能特色

### 儀表板區塊

> 術語說明：**Jail** 是 Fail2Ban 中一組受監控的服務規則，例如 `sshd` 與 `nginx` 各為一個 Jail。

1. **統計卡片** — 一目了然的關鍵指標：總攻擊次數、活躍封禁數、不重複 IP 數、活躍 Jail 數
2. **攻擊時間軸** — 平滑面積圖呈現攻擊頻率隨時間變化，支援依 Jail 別分類
3. **攻擊趨勢** — 堆疊長條圖搭配 7 日移動平均線
4. **世界地圖** — 依攻擊量為各國上色的世界地圖，並以漣漪動畫圓點標示 Top 20 攻擊 IP 的位置
5. **攻擊 IP 排行** — 排名表格，含地理位置、Jail 歸屬及封禁狀態
6. **Jail 統計** — 圓餅圖呈現各 Jail 攻擊佔比
7. **攻擊熱力圖** — 小時 × 星期矩陣，揭示攻擊時間模式
8. **近期日誌** — 最近 100 筆日誌，支援基本文字篩選
9. **各 Jail 報告** — 每個 Jail 的詳細分析，可摺疊展開

### 其他能力

- **雙語介面** — 英文與繁體中文，涵蓋所有標籤、提示及訊息
- **深色/淺色主題** — 一鍵切換，狀態持久保存於 `localStorage`
- **可設定自動刷新** — 提供 1 分鐘、5 分鐘、10 分鐘或關閉等選項
- **時間範圍選擇器** — 篩選攻擊時間線與攻擊趨勢：最近 24 小時、最近 7 天、或全部時間；其他區塊（含各 Jail 報告）不受影響，一律顯示全部時間
- **行動裝置響應式設計** — 手機單欄佈局，平板與桌面多欄格線佈局

### 畫面截圖

![統計卡片](assets/screenshot-1.png)

![攻擊時間軸與趨勢](assets/screenshot-2.png)

![世界地圖](assets/screenshot-3.png)

![攻擊熱力圖](assets/screenshot-4.png)

![各 Jail 報告](assets/screenshot-5.png)

## 📋 系統需求

- Bash 4+（腳本使用 `mapfile`，Bash 4.0 起支援）
- `curl`
- `awk`（gawk 或 mawk）
- `jq`
- 網頁伺服器以提供靜態檔案（nginx、apache2、Caddy 或 `python3 -m http.server`）

提供套件安裝指令的發行版：Debian/Ubuntu、CentOS/RHEL、Alpine、Arch。其他具備 Bash 4+ 的 Linux 發行版亦可執行。

## 🚀 安裝

```bash
sudo git clone https://github.com/a-lang/f2b-dashboard.git /opt/f2b-dashboard
cd /opt/f2b-dashboard
chmod +x bin/f2b-parse.sh bin/f2b-geoip.sh
```

### 初始設定

```bash
# 安裝 cron 排程（每 5 分鐘）
(crontab -l 2>/dev/null; echo "*/5 * * * * /opt/f2b-dashboard/bin/f2b-parse.sh /var/log/fail2ban.log /opt/f2b-dashboard/dashboard/data && /opt/f2b-dashboard/bin/f2b-geoip.sh /opt/f2b-dashboard/dashboard/data/dashboard.json /opt/f2b-dashboard/dashboard/data/geo-cache.json") | crontab -
```

兩支腳本以 `&&` 串接：`f2b-geoip.sh` 只在解析成功後執行，兩者不會重疊。

安裝完成後，依「檢視儀表板」一節提供靜態檔案服務即可。

### 🔄 更新

```bash
cd /opt/f2b-dashboard
sudo git pull
```

若需調整 cron 排程，以 `crontab -e` 手動修改即可；請勿重新執行安裝命令，以免產生重複的排程項目。更新後在瀏覽器中以 `Ctrl+F5`（或 `Shift+Reload`）強制重新整理以清除快取，即可看到新功能。

## 📖 使用方式

### 解析日誌

```bash
bin/f2b-parse.sh [OPTIONS] [LOG_PATH] [OUTPUT_DIR]
```

| 參數 | 說明 | 預設值 |
|------|------|--------|
| `LOG_PATH` | fail2ban.log 路徑 | `/var/log/fail2ban.log` |
| `OUTPUT_DIR` | dashboard.json 輸出目錄 | `dashboard/data` |

| 選項 | 說明 |
|------|------|
| `-h`, `--help` | 顯示求助訊息 |

```bash
bin/f2b-parse.sh                           # 使用預設值
bin/f2b-parse.sh /var/log/fail2ban.log     # 自訂日誌路徑
bin/f2b-parse.sh /var/log/fail2ban.log ./data  # 自訂路徑與輸出目錄
```

讀取 Fail2Ban 日誌檔（含輪替日誌`.1`、`.2`等）並輸出`dashboard.json`。處理所有事件類型：Found、Ban、Unban、Restore Ban（Fail2Ban 重新啟動後恢復的封禁）、Ignore、already banned 及 DNS Lookup 事件。跳過`.gz`壓縮日誌。

### GeoIP 查詢

```bash
bin/f2b-geoip.sh [OPTIONS] [DASHBOARD_JSON] [GEO_CACHE_JSON]
```

| 參數 | 說明 | 預設值 |
|------|------|--------|
| `DASHBOARD_JSON` | dashboard.json 路徑 | `dashboard/data/dashboard.json` |
| `GEO_CACHE_JSON` | geo-cache.json 路徑 | `dashboard/data/geo-cache.json` |

| 選項 | 說明 |
|------|------|
| `--dry-run` | 僅預覽，不實際發送 API 請求 |
| `-h`, `--help` | 顯示求助訊息 |

```bash
bin/f2b-geoip.sh                           # 使用預設值
bin/f2b-geoip.sh --dry-run                 # 預覽模式，不發送 API
bin/f2b-geoip.sh /path/to/dashboard.json   # 自訂路徑
```

透過 [IP-API](http://ip-api.com) 查詢不重複公網 IP 的地理定位資料並寫入 `dashboard.json`。維護本機`geo-cache.json`以避免重複 API 請求。遵守免費方案每分鐘 45 次請求的限制（[IP-API 官方文件](https://ip-api.com/docs/api:json)）。私有 IP 與 IPv6 地址會跳過並適當標記。

### Cron 排程設定

完整排程命令見「初始設定」一節。若要調整執行間隔，以 `crontab -e` 修改其中的 `*/5` 部分即可。

### 檢視儀表板

提供`/opt/f2b-dashboard/dashboard/`目錄的靜態檔案服務並在瀏覽器中開啟。

#### Python（快速測試用，僅限本機或內部網路）

```bash
python3 -m http.server 8080 --directory /opt/f2b-dashboard/dashboard
# http://localhost:8080
```

> 注意：Python 內建伺服器不適合正式環境、不支援安全標頭，且無 TLS。

## ⚙️ 設定

各項設定的實際位置如下：

| 設定 | 位置 | 說明 |
|---|---|---|
| 資料路徑 | `dashboard/js/config.js` 的 `dataPath` | `dashboard/`內資料目錄的相對路徑（唯一由前端讀取的設定） |
| 自動刷新間隔 | 儀表板介面的下拉選單 | 1 分鐘、5 分鐘、10 分鐘或關閉 |
| 日誌路徑與輸出目錄 | cron 排程的命令列參數 | 見「使用方式」各腳本說明 |
| GeoIP API 端點與間隔 | `bin/f2b-geoip.sh` 開頭的 `GEO_API_URL` 與 `GEO_API_DELAY` | API 基礎 URL 與每次請求的等待秒數（對應免費方案限額） |

## 📁 檔案結構

```
.
├── bin/
│   ├── f2b-parse.sh      # 日誌解析器與聚合腳本
│   └── f2b-geoip.sh      # GeoIP 查詢（含快取）
├── dashboard/
│   ├── index.html        # 單頁儀表板
│   ├── css/
│   │   ├── theme.css     # 深色/淺色 CSS 變數
│   │   └── style.css     # 佈局與元件樣式
│   ├── js/
│   │   ├── app.js        # 應用程式控制器
│   │   ├── charts.js     # ECharts 渲染邏輯
│   │   ├── i18n.js       # 國際化翻譯模組
│   │   ├── utils.js      # 工具函式
│   │   └── config.js     # 使用者設定
│   ├── i18n/
│   │   ├── en.json       # 英文翻譯
│   │   └── zh.json       # 繁體中文翻譯
│   └── data/
│       ├── dashboard.json    # 生成的聚合資料
│       └── geo-cache.json    # GeoIP 快取
├── website/
│   ├── index.html        # 專案介紹頁
│   ├── css/
│   │   └── landing.css   # 首頁樣式
│   ├── js/
│   │   ├── i18n.js       # 首頁 i18n 模組
│   │   ├── hero-log-stream.js  # Hero 背景動畫
│   │   └── landing.js    # 首頁主腳本
│   └── i18n/
│       ├── en.json       # 英文翻譯
│       └── zh.json       # 繁體中文翻譯
├── README.md           # 說明文件（繁體中文）
└── README.en.md        # 說明文件（英文）
```

## 🔗 架構

```
fail2ban.log（含 .1、.2 等輪替檔）
        │
        ▼
  f2b-parse.sh ───► dashboard.json ◄──── f2b-geoip.sh ───► IP-API (HTTP)
                        │                    │
                        │                    └──► geo-cache.json
                        ▼
                  瀏覽器定時輪詢
```

1. **f2b-parse.sh** 讀取`fail2ban.log`及輪替檔案，聚合事件後以原子性寫入（先寫暫存檔再改名）寫入`dashboard.json`。
2. **f2b-geoip.sh** 從`dashboard.json`讀取不重複 IP，向 IP-API 查詢未快取的公網 IP，再將地理定位資料注入回`dashboard.json`。
3. **Cron** 以設定間隔執行兩支腳本，以`flock`防止重疊執行。
4. **瀏覽器** 依`dashboard/js/config.js`設定的間隔輪詢`dashboard.json`。
5. **ECharts** 直接從 JSON 資料渲染所有圖表，無需額外轉換。

## 🔧 疑難排解

<details>
<summary>缺少 jq、curl 或 awk</summary>
<br>

請確認已安裝`curl`、`awk`及`jq`。各發行版安裝指令：

- Debian/Ubuntu: `sudo apt install curl gawk jq`
- CentOS/RHEL: `sudo yum install curl gawk jq`
- Alpine: `sudo apk add curl gawk jq`
- Arch: `sudo pacman -S curl gawk jq`

</details>

<details>
<summary>日誌檔權限不足</summary>
<br>

Cron 排程以安裝使用者的身份執行。請確認該使用者對`/var/log/fail2ban.log`及輪替檔案有讀取權限。你可能需要將使用者加入`adm`或`log`群組。

</details>

<details>
<summary>提供儀表板時的 CORS 問題</summary>
<br>

若瀏覽器主控台出現 CORS 錯誤，請確認網頁伺服器已設定允許同源的`GET`請求。多數靜態檔案伺服器預設即處理此問題。若直接以`file://`協定開啟`index.html`，現代瀏覽器可能阻擋`fetch`請求。請始終透過 HTTP 提供`dashboard/`目錄。

</details>

<details>
<summary>IP-API 速率限制</summary>
<br>

若看到「未知」地理位置，請稍候數分鐘，等待 cron 排程完成剩餘的 API 查詢；已快取的 IP 不會重複查詢（限額說明見「GeoIP 查詢」一節）。

</details>

<details>
<summary>儀表板空白（無日誌資料）</summary>
<br>

若儀表板載入但顯示「--」或「載入資料中...」，請檢查：

- Fail2Ban 確實正在記錄至 cron 排程命令列中指定的日誌路徑
- Cron 排程正在運行（`crontab -l`）
- `dashboard/data/dashboard.json`存在且為有效 JSON（`jq . dashboard/data/dashboard.json`）
- 至少手動執行過一次解析：
  ```bash
  bin/f2b-parse.sh /var/log/fail2ban.log dashboard/data
  bin/f2b-geoip.sh dashboard/data/dashboard.json dashboard/data/geo-cache.json
  ```

</details>

## 🗑️ 解除安裝

```bash
# 移除 cron 排程
crontab -l 2>/dev/null | grep -v "f2b-parse.sh" | grep -v "f2b-geoip.sh" | crontab -

# 清理鎖定檔
rm -f /tmp/f2b-parse.lock

# 選擇性刪除資料檔
rm -f /opt/f2b-dashboard/dashboard/data/dashboard.json
rm -f /opt/f2b-dashboard/dashboard/data/geo-cache.json
```

## ⚖️ 授權條款

MIT

## 🤝 Contributing

歡迎社群貢獻！如有建議或問題，請至 [GitHub Issues](https://github.com/a-lang/f2b-dashboard/issues) 提出。

## 🙏 Acknowledgments

本專案感謝以下開源專案：

- [Fail2Ban](https://github.com/fail2ban/fail2ban) — 日誌解析與封禁引擎
- [ECharts](https://echarts.apache.org/) — 互動式圖表視覺化
- [IP-API](http://ip-api.com) — GeoIP 地理定位服務

---

**⭐ 若本專案對你有幫助，歡迎在 GitHub 給一顆 Star。**
