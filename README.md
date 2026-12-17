# 端穩一杯

端著一杯飲料走過餐廳走道的小遊戲：單手按住畫面下方的「左」或「右」，杯子會隨著走、轉彎與碰撞晃動，晃過緣口就會灑出來。灑了或逾時會失敗。不必使用手機陀螺儀，畫面上的按鍵就夠。

- 公開示範：https://yuanmi-dev.github.io/duan-wen-yibei/
- 儲存庫：https://github.com/Yuanmi-dev/duan-wen-yibei
- 這是 GitHub Pages 示範站。公開頁面署名為玩咖 WANT CAR，聯絡信箱 hanfourhuang@gmail.com。

不是 白雞跳跳（蓄力跳躍平台），也不是 穩當路試。

## 怎麼玩

不按鍵時會慢慢往前走；按住一邊會加快並橫移。撞到桌椅、牆或迎面行人會讓杯子猛晃，踩到水漬也會更不穩。走到綠色櫃台且杯子回穩，稍停即過關。依時間給 1～3 顆星。失敗可立刻再試，沒有關卡中廣告。進度存在瀏覽器 `localStorage`（鍵名 `duanWenYibei.v1`）。

目前 8 條路線：直線送餐、轉角咖啡、人潮桌椅、濕滑地板、急轉走廊、迎面走來、尖峰時段、晚宴終段。

`screenshots/promo.png` 與其他截圖皆為 Playwright 實機畫面，不是繪製重繪。

## 架構

- `index.html`：繁中介面、全螢幕版面、左右按鍵、選單與靜音按鈕；以 importmap 載入本機 `vendor/` 的 Three.js。
- `game.js`：關卡、晃動物理、碰撞、存檔、音效、廣告呼叫點與自動檢查介面 `window.__DUANWEN__`。玩法邏輯不變；3D 場景就緒時隱藏原本的 2D 畫布，並透過 `window.__DUANWEN_VIEW__` 把每一幀的遊戲狀態交給 3D 畫面。
- `render3d.js`：Three.js 3D 場景（溫暖日光、柔和陰影、霧面粉彩材質、木地板、奶油色圓角牆）。從後上方跟拍托盤上的杯子；杯子與托盤依傾斜與晃動值旋轉，杯中液面是獨立的 mesh，會依晃動量左右傾斜、依剩餘量升降，灑出時有小水滴。畫面上方另有晃動量表。首頁背景是緩緩轉動的 3D 小場景（杯子、托盤、小客人、桌子、盆栽）。3D 載入失敗時自動沿用原本的 2D 畫面。
- `assets/models/`：3D 模型由 Sculta 建置（`npx -y sculta-3d eval --strict --scene`），`.sculta` 原始檔與 `.glb` 放在同一資料夾：
  - `cup.sculta`：圓潤馬克杯（含臉）＋獨立液面 `liquid`／`liquid_top`
  - `tray.sculta`：木頭托盤＋兩隻小手套
  - `cafe-props.sculta`：圓桌、圓椅、綠色櫃台、盆栽、水漬
  - `townsfolk.sculta`：兩位圓滾滾的迎面客人（小熊、戴貝雷帽的小孩）
- `vendor/`：Three.js r170 的 `three.module.min.js`、`addons/loaders/GLTFLoader.js`、`addons/utils/BufferGeometryUtils.js` 與 LICENSE，全部相對路徑，可直接放在 GitHub Pages 子路徑。

廣告採 Google Ad Placement API 預留寫法，預設 `CFG.ADS_ENABLED` 為關閉，沒有 publisher id。沒有廣告時遊戲照常進行。關卡進行中不會插廣告。

## 檢查

瀏覽器主控台：

- `__DUANWEN__.beatAll({ driver: "skilled" })`：應 8／8 過關且皆為 3 星
- `__DUANWEN__.beatAll({ driver: "full" })`、`neverBrake`、`tap`：應全部失敗
- `__DUANWEN__.beatLevel(id)`、`__DUANWEN__.traceLevel(id, seconds)`

本機預覽：`python3 -m http.server 8771`，打開 `http://localhost:8771/`。

## 部署

把本資料夾提交到 `main`。GitHub Pages 由此分支根目錄發布。一般 `git push`，不要 force push。

## 無限模式與每日挑戰

破完第 8 關後解鎖「無限模式」與「每日挑戰」；未解鎖時兩張卡片是灰色，並寫明解鎖條件。第 8 關過關後，結算畫面的主要按鈕是「挑戰無限模式」。

- 無限模式：走道一直往前延伸，每段結尾有一個櫃台，停穩送出一杯就接著往下一個櫃台走。第 k 段的難度 d = min(1, k/10)：桌子變寬 1.3→2.2、出現水窪、走動的人、轉角隔牆，櫃台變窄 2.4→2.1。成績是端到的杯數，最佳紀錄存在本機。
- 每日挑戰：規則同無限模式，但走道由台北日期（Asia/Taipei）產生，同一天所有人的走道都一樣。記錄今天最佳與連續玩的天數（存在本機）。
- 灑出來後按「馬上再端」立刻重來。
- 舊存檔（`duanWenYibei.v1`）照常讀取，原本已破完 8 關的玩家直接解鎖兩個模式。
- 測試：`__DUANWEN__.startEndless()`、`startDaily()`、`beatRun(kind, {driver, seed, date, cap})`、`dailyHash(date)`、`setToday(d)`。
