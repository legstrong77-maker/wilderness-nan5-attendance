# 荒野南五團 · 集會出席系統

一個自然風的單頁網站，提供：
- 🗓️ **行事曆** — 顯示已排定的月份集會
- 📋 **集會流程** — 各月份活動主題、流程、地點、PDF
- 💡 **注意事項** — 夥伴須知
- ✍️ **出席填寫** — 下拉選擇自然名 + 月份 + 出席/不出席，送出後自動回填到 Google Sheet
- 🔐 **後台管理** — 密碼登入後新增/編輯每月集會內容（自動同步雲端）

## 檔案結構

```
水社柳/
├── index.html         ← 網站本體（單檔即可運作）
├── apps_script.gs     ← 貼到 Google Apps Script 編輯器，做為後端
├── 出席.xlsx           ← 名單來源（網站已內建同樣名單）
└── README.md
```

## 上線步驟

### 1. 部署 Google Apps Script 後端
1. 開啟你的 Google Sheet：<https://docs.google.com/spreadsheets/d/1Tm_Nf7EdBgYQzXq_BDGteE4LqHo6Hs223zpRXvJ82V8/edit>
2. 上方選單 → **擴充功能** → **Apps Script**
3. 把 `apps_script.gs` 整份內容貼到 `Code.gs` 並儲存
4. 右上角 **部署** → **新增部署作業**
   - 類型選 **網頁應用程式**
   - 執行身分：**我**
   - 誰可以存取：**所有人**
5. 取得 `https://script.google.com/macros/s/.../exec` 網址

### 2. 把網址寫進 index.html
打開 `index.html`，找到 `<script>` 區塊頂端：
```js
const APPS_SCRIPT_URL = ""; // 例如: "https://script.google.com/macros/s/AKfyc.../exec"
const ADMIN_PWD = "nanwu2025"; // 後台密碼，建議改成自訂
```
把網址貼進去，順便改後台密碼。

### 3. 部署網站
最簡單的方式（任選其一）：
- **直接打開** `index.html`：本地測試夠用，但其他夥伴看不到
- **GitHub Pages**：把資料夾推上 GitHub，啟用 Pages 即可
- **Cloudflare Pages / Netlify / Vercel**：拖檔上傳即可
- **公司 / 團務既有網站**：直接掛 `index.html`

只要 `index.html` 開得起來，整個系統就能運作。

## 資料怎麼回填到你的 Excel

- 出席表單送出 → Apps Script 找到「工作表1」對應 **姓名（A 欄）× 月份（標題列）** 的儲存格 → 寫入 `✓ 出席` 或 `✗ 不出席`
- 同時在 Sheet 內新增一個分頁「**出席紀錄**」當作流水帳（時間、自然名、月份、狀態、備註）
- 後台新增的月份流程會存到「**活動流程**」分頁

> 註：你的原始 Excel `出席.xlsx` 是離線檔，網站不會直接寫入 .xlsx。
> 如果想保留 Excel 同步，可在 Google Sheet「檔案 → 下載 → Excel」匯出更新即可。

## 名單

網站內 `MEMBERS` 陣列已從 `出席.xlsx` 同步（共 92 位夥伴）。
若有新夥伴加入，直接編輯 `index.html` 的 `MEMBERS` 陣列，並同步在 Google Sheet 第 A 欄新增一列即可。

## 後台密碼

預設：`nanwu2025` — **請務必修改**！修改位置：`index.html` 中 `const ADMIN_PWD = "..."`

## 常見問題

**Q: 送出時出現 CORS 錯誤？**
A: 確認 Apps Script 部署時「誰可以存取」選的是「所有人」，並重新部署一次（每次改程式碼要按「新部署」或更新版本）。

**Q: 名字不在 Sheet 第 A 欄怎麼辦？**
A: Apps Script 會自動把找不到的名字附加到表尾。

**Q: 想看每個月誰填了？**
A: Google Sheet 內「出席紀錄」分頁就是流水帳。

---
Made with 🌿 for 荒野南五團
