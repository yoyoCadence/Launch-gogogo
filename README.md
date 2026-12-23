# Launch-GoGoGo

![Launch-GoGoGo：每一筆午餐，都有帳，也有戲](showcase/01-hero.png)

**Launch-GoGoGo 是給辦公室午晚餐代訂者的手機帳本。** 它把同事儲值、餐點訂單、收款、目前餘額與常用店家收進同一個流程，再讓每筆訂單依角色、店家與付款狀態演成一幕「今日訂餐小劇場」。

[立即開啟線上版](https://yoyocadence.github.io/Launch-gogogo/)

## 為什麼需要 Launch-GoGoGo

幫同事訂餐不只是記下「誰吃什麼」：代訂者還要知道誰有儲值、這餐怎麼付款、尚欠多少、哪家店最近吃過，以及事後如何找到交易紀錄。當這些資訊散落在聊天訊息、試算表與腦中，午休很容易變成一場人工對帳。

Launch-GoGoGo 將這些日常整理成一條可追溯的帳務流程：

![儲值、點餐與餘額留在同一條帳](showcase/02-one-ledger.png)

- **儲值與收款**：記錄同事預付金額或後續收款。
- **餐點與付款狀態**：訂單可標示儲值金扣款、當天現金付款或尚未付款。
- **目前餘額與歷史紀錄**：交易會反映在同事餘額，並保留日期與明細供後續查看。
- **午餐與晚餐店家**：分開管理店家、評分、備註與使用紀錄，並依星等或使用情況排序。

> Launch-GoGoGo 是團隊內部的訂餐紀錄工具，不是銀行、支付處理或自動對帳服務；帳務結果仍取決於使用者輸入的交易。

## 一筆訂單，也是一幕午休小劇場

帳本負責把數字說清楚，小劇場則讓每天的訂餐狀態更容易被看見。系統會根據同事角色、店家類型、付款狀態與所選風格，組合出對應的今日場景；它是產品內建的狀態呈現，不是 AI 生成影片。

![訂單資料如何成為今日訂餐小劇場](showcase/03-order-theater.png)

配色主題與小劇場風格彼此獨立。現在可選擇 **14 種介面配色主題**與 **21 種小劇場風格**：帳務結構保持一致，團隊仍能換成喜歡的介面與舞台氣氛。

![14 種配色主題與 21 種小劇場風格](showcase/04-style-system.png)

## 不登入，也能保有自己的午餐帳

Launch-GoGoGo 是純靜態、手機優先的 PWA，不需要建立帳號或連接後端。資料保存在目前瀏覽器的 IndexedDB，Service Worker 支援離線開啟；需要搬移或留存資料時，可從設定頁手動匯出與匯入 JSON 備份。

![本機 IndexedDB、離線開啟與 JSON 備份](showcase/05-local-first.png)

本機模式代表資料不會自動跨裝置同步，也可能受到瀏覽器資料清除或裝置狀態影響。重要帳務請定期匯出 JSON 備份。

## 從開帳到開飯，一個手機流程完成

![Ledger、午餐店家與設定頁組成完整的訂餐流程](showcase/06-closing.png)

1. 在 **Ledger** 建立同事，依需要分組並記錄儲值。
2. 在 **Lunch Stores** 或 **Dinner Stores** 維護常用店家與使用紀錄。
3. 新增餐點訂單，選擇付款方式；需要時也能直接建立新店家。
4. 回到 Ledger 查看餘額、收款、歷史交易與今日訂餐小劇場。
5. 在 **Settings** 切換介面與小劇場風格，或匯出 JSON 備份。

### 適合誰

- 小型辦公室、工作室或固定幫團隊代訂午晚餐的人。
- 希望把同事儲值、欠款與餐點紀錄放在同一處的人。
- 不想先維護帳號、後端或雲端服務，仍需要可安裝手機工具的團隊。

### 目前的產品邊界

- 不提供即時多人協作或雲端同步。
- 不會自動取得餐廳即時評價或推薦最佳餐廳。
- 本機資料需由使用者自行透過 JSON 備份保管。


## 檔案結構

```text
.
├── index.html
├── styles.css
├── app.js
├── app-core.js
├── manifest.json
├── service-worker.js
├── package.json
├── playwright.config.js
├── vitest.config.js
├── eslint.config.js
├── assets/
│   └── theater/
├── showcase/
├── tests/
├── icon.svg
├── icon-192.png
├── icon-512.png
└── README.md
```

## 本機啟動

建議用專案測試同一套靜態伺服器，並關閉快取，改 CSS / JS / PWA 時比較不會看到舊檔：

```powershell
npm exec http-server -- -p 4173 -c-1
```

啟動後開啟：

```text
http://127.0.0.1:4173
```

Playwright e2e 也使用 `http://127.0.0.1:4173`，設定在 `playwright.config.js`。

如果只是臨時快速開靜態檔，也可以用 Python：

```powershell
py -m http.server 8080
```

macOS / Linux：

```bash
python -m http.server 8080
```

Python 伺服器網址是：

```text
http://127.0.0.1:8080
```

若要用手機實機測試，可以搭配 ngrok：

```powershell
npm exec http-server -- -p 4173 -c-1
ngrok http 4173
```

手機開啟 ngrok 提供的 HTTPS 網址即可。測 PWA / Service Worker 時建議使用 HTTPS；如果手機仍看到舊版，請清除該網站資料或換新的 ngrok URL。

## 自動化測試

本專案維持 Vanilla JS 與純靜態 PWA 架構。測試工具選擇：

- Vitest：跑核心公式與 jsdom 元件測試，啟動快、適合目前沒有打包流程的 Vanilla JS 專案。
- jsdom：測試小型 DOM 互動，不需要真的開瀏覽器。
- Playwright：測試關鍵使用者流程，覆蓋 IndexedDB、dialog、真實瀏覽器與手機 viewport。
- ESLint：建立一致的靜態檢查基準，避免低階語法與未定義全域漏進 main。

第一次使用請先安裝依賴：

```bash
npm install
```

常用命令：

```bash
npm run lint
npm run build
npm run test
npm run test:e2e
npm run test:all
```

測試分層：

- `tests/unit/`：核心商業規則，例如餘額重算、餐別統計、店家排序、金額格式與餐別預設。
- `tests/component/`：重要 UI 小互動，例如頁籤切換、訂單新增店家欄位必填狀態、主題按鈕狀態。
- `tests/e2e/`：關鍵使用者流程，目前覆蓋新增同事、儲值、建立午餐訂單、餘額扣款、店家統計。

目前尚未覆蓋的風險：

- Service Worker 更新流程只做語法檢查，尚未做瀏覽器情境測試。
- IndexedDB migration 尚未有測試；目前 `DB_VERSION` 仍是 1，未做 schema 變更。
- 刪除、編輯、晚餐流程、安裝提示與離線模式尚未進入第一版自動化覆蓋。

## GitHub Pages 部署

本專案是純靜態 PWA，可直接部署到 GitHub Pages，不需要後端、登入系統或雲端同步。資料會繼續保存在使用者瀏覽器的 IndexedDB。

部署方式：

1. 將程式推送到 GitHub repository 的 `main` branch。
2. 到 GitHub repository 頁面打開 `Settings`。
3. 進入 `Pages`。
4. 在 `Build and deployment` 的 `Source` 選擇 `Deploy from a branch`。
5. Branch 選 `main`，資料夾選 `/ (root)`。
6. 儲存後等待 GitHub Pages 完成部署。

若 repository 名稱是 `Launch-gogogo`，部署網址通常會是：

```text
https://<你的 GitHub 帳號>.github.io/Launch-gogogo/
```

GitHub Pages 會把專案放在 repository 子路徑下，因此本專案所有本機資源都使用 `./` 相對路徑：

- `index.html` 使用 `./manifest.json`、`./styles.css`、`./app.js`。
- `manifest.json` 使用 `./index.html` 作為 `start_url`，並使用 `./` 作為 `scope`。
- `app.js` 使用 `navigator.serviceWorker.register("./service-worker.js")` 註冊 Service Worker。
- `service-worker.js` 快取清單使用 `./`、`./index.html` 等相對路徑。

## PWA 更新方式

App 會偵測新版 Service Worker。當新版已下載完成時，畫面會出現「有新版本可用」提示；按「更新」後會切換新版並重新載入 App。

資料仍保存在瀏覽器 IndexedDB，不會因為按更新而清除。

## Theater Assets

小劇場素材放在 `assets/theater/`。後續接手產出素材時，請先看 [`task.md`](./task.md) 的 `Theater Animation Asset Spec`，那裡定義了完整動畫素材規格、命名、資料夾位置與第一階段原型範圍。

目前靜態素材規則：

```text
assets/theater/{style}/
  stages/
    stage-{restaurantType}.png
  characters/
    {character}-{gender}.png
```

允許值：

- `style`: `anime`, `cyberpunk`, `gothic-lolita`, `pixel`, `arcade`, `retro-16bit`, `storybook`, `chibi`, `painted-fantasy`, `muted-jp-life`, `arcade-fighter-90s`, `mecha-spy-race`, `geass-mecha-race`, `doraemon-cartoon-cafe`, `shinchan-yakiniku-road`, `hunter-nen-restaurant`, `hero-academy-canteen`, `gundam-mobile-suit-canteen`, `mirmo-magical-fairy-cafe`
- `restaurantType`: `bento`, `drink`, `noodle`, `fastFood`, `cafe`
- `character`: `runner`, `foodie`, `thinker`
- `gender`: `female`, `male`

下一階段動畫素材預計使用：

```text
assets/theater/{style}/
  animated/
    {character}-{gender}/
      idle-sheet.png
      walk-right-sheet.png
      paying-sheet.png
      sit-eat-sheet.png
      done-sheet.png
      pipeline-meta.json
  props/
    food/
      {restaurantType}-food-0.png
      {restaurantType}-food-1.png
      {restaurantType}-food-2.png
  npcs/
    server-idle-sheet.png
  fx/
    payment-dollar-sheet.png
```

動畫素材優先從 `anime` 風格做原型。確認 runtime 支援走路、付款、入座、吃飯、食物狀態與服務生 idle 後，再擴展到其他風格。產出角色、服務生、食物或特效 sprite sheet 時，建議使用 `generate2dsprite` skill，保持 solid `#FF00FF` raw background、透明 PNG sheet 輸出與穩定 frame anchor。

### Theater Animation Generation Workflow

The runtime now supports a complete animated theater contract for every style. Existing non-anime themes may contain generated fallback sheets derived from their static cutouts; production-quality theme upgrades should replace those files in place.

Use this workflow when continuing with the next theater theme:

1. Pick one style folder, for example `assets/theater/cyberpunk/`.
2. For each `{character}-{gender}` pair, generate five separate 2x2 sheets:
   - `idle-sheet.png`
   - `walk-right-sheet.png`
   - `paying-sheet.png`
   - `sit-eat-sheet.png`
   - `done-sheet.png`
3. Use solid `#FF00FF` backgrounds in raw generations.
4. Process each raw 2x2 sheet with:

```powershell
py scripts\process-theater-generated-atlas.py sheet2x2 `
  --input assets\theater\<style>\raw\generated-animated\<character-gender>\<sheet>-raw.png `
  --output assets\theater\<style>\animated\<character-gender>\<sheet>.png `
  --meta assets\theater\<style>\animated\<character-gender>\pipeline-meta-<sheet>.json `
  --style <style> `
  --subject <character-gender>-<action>
```

5. Generate food props as one 1x3 progression sheet per restaurant type, then process with:

```powershell
py scripts\process-theater-generated-atlas.py foodrow `
  --input assets\theater\<style>\raw\generated-props\<restaurantType>-food-row-raw.png `
  --output-dir assets\theater\<style>\props\food `
  --restaurant-type <restaurantType> `
  --style <style> `
  --subject <restaurantType>-food
```

6. Generate `npcs/server-idle-sheet.png` and `fx/payment-dollar-sheet.png` as 2x2 sheets and process them with `sheet2x2`.
7. Keep raw generation files under `assets/theater/<style>/raw/`, but do not commit raw experiment folders unless explicitly needed for review.
8. QC every generated sheet before committing:
   - four frames are complete and not clipped
   - background is transparent after processing
   - character identity stays stable across actions
   - feet anchors are stable for standing/walking sheets
   - seated/table anchors are stable for eating/done sheets
   - no readable text or real logos appear

Current production-quality generated pack:

- `anime`: complete production generated character/action, food, server, and FX pack.

Styles still needing production replacement after fallback generation:

- `cyberpunk`
- `gothic-lolita`
- `pixel`
- `arcade`
- `retro-16bit`
- `storybook`
- `chibi`
- `painted-fantasy`
- `muted-jp-life`
- `arcade-fighter-90s`

## Design System

Launch-GoGoGo 的 UI 採用 mobile-first、iOS dark productivity 風格。後續新增畫面或元件時，請沿用這套設計語彙，不要為單一功能新增一次性的視覺規則。

### 視覺方向

- 深色背景：預設使用接近純黑的背景，讓內容與互動元件凸顯。
- 列表優先：資料型內容使用 row + divider，不預設做厚重卡片。
- 膠囊互動：主要按鈕、次要按鈕、底部導航與小型操作都偏向 pill shape。
- 低裝飾：避免過度漸層、外框與陰影；只在 floating nav、toast、modal 這類浮層使用深度。
- 清楚層級：頁面標題大且重，section title 次之，列表主文字清楚，輔助文字使用灰階。

### Token Layer

主要設計 token 定義在 `styles.css` 的 `:root`：

- Color：`--ds-color-background`、`--ds-color-surface`、`--ds-color-surface-raised`、`--ds-color-border`、`--ds-color-text`、`--ds-color-text-secondary`、`--ds-color-primary`
- Spacing：`--ds-space-1` 到 `--ds-space-8`，以 4px / 8px 節奏延伸
- Typography：`--ds-font-caption`、`--ds-font-body`、`--ds-font-list-title`、`--ds-font-section`、`--ds-font-page`
- Radius：`--ds-radius-control`、`--ds-radius-card`、`--ds-radius-sheet`
- Shadow：`--ds-shadow-none`、`--ds-shadow-float`

### Component Rules

- Button：使用既有 `.primary-button`、`.secondary-button`、`.ghost-button`、`.danger-button`，不要新增功能專屬按鈕樣式。
- List row：新增資料列表時優先沿用 `.item` / `.store-card` 的 row + divider pattern。
- Form：欄位使用 `.field`，必填標籤使用 `.required-label`，輔助說明使用 `.field-hint`。
- Modal：新增編輯或設定流程時沿用現有 `<dialog>` bottom sheet 樣式。
- Navigation：主要頁面入口維持 `.bottom-tabs` floating pill navigation。
- Empty state：沒有資料時使用 `.empty`，文字簡短，避免加入大量說明。

### Layout Rules

- 手機優先，桌面只是提供更舒適的最大寬度，不改變主要資訊架構。
- 主要內容使用 section grouping；不要把 page section 包成過多巢狀卡片。
- 新 UI 優先使用既有 token 與 class；真的需要新增 class 時，先確認它可以被其他元件重用。

## 手機加入主畫面

1. 讓手機與電腦在同一個網路，或部署到 HTTPS 靜態網站。
2. 用手機瀏覽器開啟 App 網址。
3. Android Chrome：開啟選單，選「安裝應用程式」或「加入主畫面」。
4. iPhone Safari：按分享按鈕，選「加入主畫面」。

## 資料模型

### Coworker

```js
{
  id: string,
  name: string,
  group: string,
  avatarDataUrl: string,
  balance: integer,
  createdAt: ISODateString,
  updatedAt: ISODateString
}
```

`balance` 使用整數金額，不使用浮點數。每次新增、修改、刪除交易後會由交易紀錄重新計算。
`group` 與 `avatarDataUrl` 是選填欄位；舊資料沒有這兩個欄位時仍可正常顯示。

### Store

```js
{
  id: string,
  name: string,
  notes: string,
  rating: 1 | 2 | 3 | 4 | 5,
  review: string,
  searchUrl: string,
  customUrl: string,
  availableForLunch: boolean,
  availableForDinner: boolean,
  lunchUsedCount: integer,
  dinnerUsedCount: integer,
  lunchLastUsedDate: string,
  dinnerLastUsedDate: string,
  createdAt: ISODateString,
  updatedAt: ISODateString
}
```

午餐與晚餐使用同一個 Store 資料表，但用 `availableForLunch` / `availableForDinner` 分開顯示與統計。使用者可以把同一家店同時加入午餐與晚餐。

### Transaction

```js
{
  id: string,
  date: "YYYY-MM-DD",
  type: "topup" | "payment" | "mealOrder" | "adjustment",
  mealType: "lunch" | "dinner" | null,
  coworkerId: string,
  storeId: string | null,
  mealName: string,
  amount: integer,
  paymentMethod: "prepaidBalance" | "cashToday" | "unpaid" | null,
  note: string,
  createdAt: ISODateString,
  updatedAt: ISODateString
}
```

目前 UI 支援 `topup`、`payment`、`mealOrder` 與 `adjustment`。餘額調整可從記帳頁的「餘額調整」或同事卡片的「調整」新增：金額填整數、可以是負數（不能是 0），並且要寫原因，之後可在當日紀錄裡編輯或刪除。

## 已完成功能

- PWA 基礎架構：manifest、Service Worker、離線快取。
- 四個主要分頁：Ledger、Lunch Stores、Dinner Stores、Settings。
- 設定頁：可切換並保存 App 主題，主題色系參考 Orbit 的主題設計。
- 14 種介面配色主題與 21 種可獨立選擇的小劇場風格。
- 訂單小劇場會依同事角色、店家類型、付款狀態與所選風格呈現場景。
- IndexedDB 本機資料保存。
- 同事新增、編輯、刪除與餘額顯示。
- 儲值金新增、編輯、刪除。
- 餐點訂單新增、編輯、刪除。
- 付款方式：儲值金扣款、當天現金付款、尚未付款。
- 儲值金與未付款會更新同事餘額，餘額可為負數。
- 指定日期每日摘要。
- 同事歷史交易紀錄。
- 同事可設定群組並上傳頭像，列表會依群組分段顯示。
- 午餐 / 晚餐店家分開管理。
- 店家新增、編輯、刪除、評分、評語、類型 / 備註、連結。
- 無自訂連結時自動產生 Google 搜尋連結。
- 店家可從午餐加入晚餐，或從晚餐加入午餐。
- 訂餐使用店家後自動更新對應餐別的吃過次數與最後吃的日期。
- 新店家可在新增訂單時直接建立，並歸入對應餐別。
- 預設餐別：14:00 前為午餐，14:00 後為晚餐，表單可手動修改。
- 新增餐點訂單時會標示必填欄位，並依系統時間預選餐別：14:00 前午餐，14:00 後晚餐。
- 新增餐點訂單時可先不填餐點名稱，系統會記為「未指定餐點」，之後可再編輯補上。
- 設定頁可匯出 / 匯入 JSON 備份；匯入前會驗證格式並要求確認，匯入後重新計算餘額與店家統計。

## 下一階段 Roadmap

詳細待辦與驗收標準請看 [`task.md`](./task.md)。

1. ~~加入 `adjustment` 手動調整紀錄 UI~~（已完成）。
2. 加入附近喜好店家推薦，依使用者設定過的 Google Maps / 店家連結與目前地理位置，推薦當下附近可吃的店。
   - 店家資料擴充：在 Store 保留 Google Maps 連結、Place ID 或座標欄位，並維持手動輸入連結可用。
   - 偏好設定：讓使用者把店家標記為喜好店家，並可設定午餐 / 晚餐適用、喜好程度、備註。
   - 位置權限：在使用者主動按下「附近推薦」時才要求瀏覽器地理位置權限，並提供拒絕權限時的手動排序備案。
   - 附近篩選：用目前位置計算喜好店家距離，優先顯示營業餐別符合、距離近、評分高、最近較少吃的店家。
   - Google Maps 整合：第一階段先解析 / 保存使用者貼上的 Google Maps 連結；第二階段再評估 Google Places API 補齊座標、店名與營業資訊。
   - 推薦 UI：新增「目前建議」區塊，顯示推薦原因，例如距離、評分、最後吃的日期、午餐 / 晚餐可用狀態。
   - 測試保護：補距離計算、排序權重、權限拒絕 fallback、推薦流程 E2E。
3. 加入店家菜單或常點餐點清單，讓訂餐輸入更快。
4. 加入搜尋與篩選，例如只看欠款同事、只看某店家紀錄。
5. ~~加入每週 / 每月結算報表~~（已完成：記帳頁「週／月報表」）。
6. 加入 iOS 啟動畫面設定與更多尺寸的 PWA 圖示。
7. 未來若需要多人共同使用，再加入雲端同步與權限設計。
