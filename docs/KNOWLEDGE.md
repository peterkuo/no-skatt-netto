# no-skatt-netto 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `no-skatt-netto` 專案專屬知識（隨專案 Git 保存，壓縮維持 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為在挪威（`NO`）工作或評估薪資報價的使用者，提供零上傳、離線可用的 Skatteetaten 2025–2026 實領薪資與 5 級 Trinnskatt 精算工具，一眼看懂毛薪到淨薪的稅階分佈與雙向反推。

### 🏛️ 不可動憲法原則
- 屬 `(A)` 類硬法規地區限定工具（`data-region="NO"`），所有金額採整數 øre（`1 NOK = 100 øre`）精算並保證 `netOre + totalTaxOre === grossOre` 零尾差守恆。
- 必須明確區分 2025 與 2026 稅制差異（Trygdeavgift 7.7% vs 7.6%、Trinn 4–5 16.7%/17.7% vs 16.8%/17.8%、Minstefradrag 與 Personfradrag 上限），並在結果區與「？」提供免責三要素與 `LAW_META` 逾期警示條（保持試算開放）。

### 🗣️ 真人關鍵原話摘錄
- 2026-12-27：「真人比評審團更貴。減少真人的介入」——出廠前須在 AI 內部完成硬防線與獨立評審團 2.1（≥ 90 分且零 P0/P1）閉環。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- **2026-12-27｜雙年度並存設計｜** 2025 與 2026 的 Trygdeavgift（7.7% → 7.6%）、Trinn 4–5 稅率與免稅額皆有調動，因此預設採 2026 並保留 2025 一鍵切換，讓使用者比對跨年度差異或核對 2025 報稅單。
- **2026-12-27｜10.5 個月扣繳參考 vs 除以 12｜** 挪威雇主多採 10.5 個月扣繳（6 月領免稅 feriepenger、12 月半稅），故明細同時列出「年平均月領（÷12）」與「一般月實領預估（10.5 個月制）」，減少外籍員工對帳落差。
- **2026-12-27｜Beta 期雙語架構｜** 依 `R127` 開放 `[nb, en]` 雙語（不支援首選語系回退 `en`），同時保留 18 語外殼鍵與 `APP_LANGS = ['nb', 'en']`，使 `stability-lint` 以 `i18n-app-langs-scoped` 乾淨過關，未來轉正只需補譯 16 語應用鍵。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- **2026-12-27｜單 DOM 跨斷點重排｜** 使用 CSS Grid 命名位置讓 `#heroCard` 在手機永遠置頂即時顯示淨薪、在桌機置於右欄上方，避免重複建立結果 DOM 或手機改數字時須切分頁才能看結果。
- **2026-12-27｜Target Net → Gross 二分反推｜** 在整數 øre 單調稅函數上做二分搜尋，確保任何目標實領皆可在 O(log N) 内收斂到最精確毛薪且零負債尾差。

### 踩坑與解法
- **2027-01-01｜`calculator-kit@1.1.0` 換代與 `Target Net → Gross` 反推缺口｜** `descriptor.json` 原生 `solve.monotoneLinear` 僅支援線性函數，無法直接表達挪威分段累進 Trinnskatt + 99,650 門檻；解法為將 forward 規則 100% 移入 `descriptor.json`（雙 `ruleSets` 2025/2026 + 整數 øre `moneyDigits: 2`），並在薄殼 `calc.js` 呼叫同一 `engine.evaluate` 做整數 øre 二分搜尋（零重複公式）。
- **2027-01-01｜挪威 Trinnskatt 階寬乘稅率皆為精確整數 øre｜** 2025 與 2026 的 T1–T4 階距乘上各階稅率皆無小數 øre 餘數，因此 `roundAt: 'perTier'` 與 `'total'` 在合法輸入下 100% 等價；1,440 組對拍 `diffCount = 0`。
- **2027-01-01｜R202 列印防護 `[hidden]` 不可包在 `@media screen` 內｜** `stability-lint --strict` 要求全域保留 `[hidden] { display: none !important; }`，避免列印時 `#lawExpiryBanner` 或隱藏明細列外洩。
- **2027-01-01｜手機 Popover Toast 搭配 `Undo` 按鈕防裁切｜** `#toast` 須設 `width: max-content; max-width: calc(100vw - 24px); border-radius: 14px;` 並對 `#undoBtn` 設 `flex: 0 0 auto; white-space: nowrap;`，否則 390px 手機長句換行會擠切右側按鈕。
- **2026-12-27｜`offline.html` 外連白名單與法規官網連結｜** `tools/verify.mjs` 僅允許 `#moreApps` 與 `#feedback` 兩類外部 `<a href>`；若在頁面直接放官方機構超連結會被 `badRefs` 攔截，改以純文字顯示 `skatteetaten.no/satser` 並將完整網址置於 `calc.js` 的 `LAW_META.officialUrl` 供腳本盤點。
- **2026-12-27｜`new.mjs` 與既有寫入鎖衝突｜** 若外層已透過 `lock.mjs acquire` 取鎖，呼叫 `new.mjs` 前須設定 `WEBAPP_LOCK_TOKEN`，否則 `siblingWriter` 會誤等同一鎖而逾時。

### 🚫 故意不做／已否決方案
- 不在主頁放置複雜房產財產稅（Formuesskatt）或股利調整（Skjermingsfradrag），避免稀釋 80/20 薪資試算焦點（改由可摺疊「額外扣除額」欄位支應）。
- 不因 `calculator-kit` 換代而自動順延 `reviewDue`（維持 `2026-12-31`，待 2027 挪威官方稅率確認後獨立升版）。

## 📥 第四層：近期討論收件區（待壓縮）

（已於 2027-01-01 完成 A 軌換代知識併入前三層；待共通規範窗口補登 `solve.monotoneDag` 母版缺口提案）
