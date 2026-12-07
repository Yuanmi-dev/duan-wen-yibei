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

- `index.html`：繁中介面、全螢幕版面、左右按鍵、選單與靜音按鈕。
- `game.js`：關卡、晃動物理、碰撞、存檔、音效、廣告呼叫點與自動檢查介面 `window.__DUANWEN__`。

廣告採 Google Ad Placement API 預留寫法，預設 `CFG.ADS_ENABLED` 為關閉，沒有 publisher id。沒有廣告時遊戲照常進行。關卡進行中不會插廣告。

## 檢查

瀏覽器主控台：

- `__DUANWEN__.beatAll({ driver: "skilled" })`：應 8／8 過關且皆為 3 星
- `__DUANWEN__.beatAll({ driver: "full" })`、`neverBrake`、`tap`：應全部失敗
- `__DUANWEN__.beatLevel(id)`、`__DUANWEN__.traceLevel(id, seconds)`

本機預覽：`python3 -m http.server 8771`，打開 `http://localhost:8771/`。

## 部署

把本資料夾提交到 `main`。GitHub Pages 由此分支根目錄發布。一般 `git push`，不要 force push。
