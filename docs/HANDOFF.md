# no-skatt-netto 接手紀錄

## 專案定位與發布狀態

- **分類與地區**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="NO"`（Norway，挪威 Skatteetaten 薪資實領試算）。
- **目前版本**：**`v001 · Beta`**（本機已完整建置並通過全部硬防線與評審團 2.1 驗收）。
- **GH 發布狀態**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 `R162` + `R181` 單線解耦原則，本機開發對話已完成 clean local commit，未執行 `gh repo create` 或 `git push`）。

## 驗收與評審團 2.1 紀錄（2026-12-27）

- **獨立評審團 2.1 最終分數**：**95 / 100**（首輪 92/100 經 3 項 P2 修繕複驗升至 95/100；**P0 = 0、P1 = 0、P2 = 0**；R105 / R110 / R099 / R053 / R127 / R130 / R132 / R170 / R203 全數 Pass）。
- **單元與架構測試**（`node --test tools/verify.mjs`）：**20 / 20 PASS**（含 `LAW_META`、`Date.UTC()` `reviewDue` 跨年度檢查、2025/2026 Skatteetaten 公式精算與零尾差守恆、雙向反推、`[nb, en]` 語系與回退、`offline.html` 外連精確白名單、SW 隔離與孤兒控件檢核）。
- **靜態掃描**（`stability-lint.mjs . --strict`）：**0 error / 0 warning**（1 info: `i18n-app-langs-scoped [nb, en]`）。
- **混沌煙霧測試**（`stability-smoke.mjs`）：**8 / 8 gates PASS**（clean-load、corrupt-storage、viewports-overflow、mobile-vertical-overlap、fixed-sticky-occlusion、unreplaced-placeholders、offline-mode、rapid-clicks）。
- **雙端實機量測（隔離 Context + `Browser.setDownloadBehavior: deny`）**：
  - 桌機 `1280×800`：`scrollHeight=881`、`shRatio=1.101`（≤ 1.25）、`headerHeight=44px`、`scrollWidth=1265`（零水平溢位），五級 Trinnskatt 全露於 800px 視口。
  - 手機 `390×844`：Tab 1 `scrollHeight=844`、`shRatio=1.000`（≤ 1.6）、`headerHeight=44px`（≤ 56px）、`scrollWidth=390`，底部動作列完整落於首屏；Tab 2 `shRatio=1.166`、`scrollWidth=390`。

## 公開目錄 18 語系名稱與一句話自然簡介草稿（R040）

已於 `tools/directory-names.json` 填齊全 18 語系簡短名稱並註明挪威適用地區；以下為對應 18 語系一句話自然簡介草稿供公開清單上架使用：

- `en`: Calculate Norwegian net salary, 5-tier Trinnskatt, Trygdeavgift, Minstefradrag, and 22% Alminnelig inntekt offline (Norway 2025–2026).
- `zh-TW`: 離線試算挪威（NO）2025–2026 薪資實領、五級 Trinnskatt、Trygdeavgift、Minstefradrag 與 22% 一般所得稅。
- `zh-CN`: 离线试算挪威（NO）2025–2026 税后实领薪资、五级 Trinnskatt、Trygdeavgift、Minstefradrag 与 22% 一般所得税。
- `ja`: ノルウェー（NO）2025–2026年の手取り給与、5段階Trinnskatt、社会保険料、基礎控除をオフラインで試算します。
- `ko`: 노르웨이(NO) 2025–2026년 실수령액, 5단계 Trinnskatt, 사회보장기여금, 기본공제를 오프라인으로 계산합니다.
- `es`: Calcula sin conexión el salario neto en Noruega (2025–2026), Trinnskatt de 5 tramos, Trygdeavgift y deducciones oficiales.
- `pt`: Calcule offline o salário líquido na Noruega (2025–2026), Trinnskatt de 5 faixas, Trygdeavgift e deduções oficiais.
- `fr`: Calculez hors ligne le salaire net en Norvège (2025–2026), les 5 tranches de Trinnskatt, la Trygdeavgift et les abattements.
- `de`: Berechnet offline das norwegische Nettogehalt (2025–2026) mit 5-stufiger Trinnskatt, Trygdeavgift und Freibeträgen.
- `it`: Calcola offline lo stipendio netto in Norvegia (2025–2026) con Trinnskatt a 5 scaglioni, Trygdeavgift e detrazioni ufficiali.
- `ru`: Офлайн-расчёт чистой зарплаты в Норвегии (2025–2026): 5 ступеней Trinnskatt, Trygdeavgift и стандартные вычеты.
- `tr`: Norveç (NO) 2025–2026 net maaş, 5 kademeli Trinnskatt, Trygdeavgift ve vergi indirimlerini çevrimdışı hesaplayın.
- `ar`: احسب صافي الراتب في النرويج (2025–2026) دون اتصال مع شرائح Trinnskatt الخمس وTrygdeavgift والخصومات الرسمية.
- `hi`: नॉर्वे (NO) 2025–2026 के लिए शुद्ध वेतन, 5-स्तरीय Trinnskatt, Trygdeavgift और कटौतियों की ऑफ़लाइन गणना करें।
- `bn`: নরওয়ে (NO) ২০২৫–২০২৬-এর নিট বেতন, ৫-স্তরের Trinnskatt, Trygdeavgift ও সরকারি কর ছাড় অফলাইনে হিসাব করুন।
- `id`: Hitung gaji bersih Norwegia (2025–2026), Trinnskatt 5 tingkat, Trygdeavgift, dan potongan resmi secara luring.
- `vi`: Tính lương thực nhận tại Na Uy (2025–2026), Trinnskatt 5 bậc, Trygdeavgift và các khoản khấu trừ ngoại tuyến.
- `th`: คำนวณเงินเดือนสุทธิของนอร์เวย์ (2025–2026) ภาษี Trinnskatt 5 ขั้น Trygdeavgift และค่าลดหย่อนแบบออฟไลน์

## 預覽與歷史版本

- 預覽版號：`v001`（`version.js` 為 `'v001'`，`history/index.json` 首發為空陣列 `[]`）。
- 轉正式版前待辦：依 `languages.md` 摘除 `Beta` 標籤時補齊全 18 語系 UI（目前 `[nb, en]` 雙語與 18 語外殼皆已就緒）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T16:15:49.078Z
- **GitHub 儲存庫**：https://github.com/peterkuo/no-skatt-netto（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/no-skatt-netto/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs no-skatt-netto --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002 A 軌同位取代（calculator-kit@1.1.0，2027-01-01）

- **換代結論**：以 `calculator-kit@1.1.0`（`calc-kit.js` + `calc-descriptor.js` + `tools/calculator-kit/descriptor.json` + `tools/oracles/index.json` + `tools/batch-profile.json` + `tools/batch-probes.mjs`）完成同位取代，`calc.js` 轉為零重複公式單引擎薄殼（`TAX_YEARS` / `LAW_META` 均自 descriptor 衍生，forward 運算 100% 走 `CalculatorKit.createCalculatorEngine(DESC)`，reverse Target Net → Gross 呼叫同一引擎做整數 øre 二分搜尋）。
- **Parity Matrix 摘要**：16 項既有功能與賣點零閹割（2025/2026 雙年度 `ruleSets`、22%/18.5% Finnmark & Tiltakssonen、Minstefradrag 46% 上限、額外扣除額、Trygdeavgift 99,650 門檻 + 25% 過渡、5 級 Trinnskatt、10.5 個月扣繳參考、Sample/Reset+Undo、Copy/Print A4、`nb`/`en` 雙語與 18 語殼、R130 逾期黃條、既有 `no-skatt-netto.state.v1` 與 `no-skatt-netto.language` 無損續用與回退）；並正式收斂兩項歷史缺陷：
  - `NO-SKATT-NETTO-P1-001`（`corrected`）：雙欄位（`salaryInput`、`extraDeductionInput`）接入 `parseStrictInputNumber`，嚴格拒絕負號（`-`/`−`/`－`）、空值（必填）、非數字與超上限，保留輸入原文並誠實撤回結果（`'—'`）且停用複製/列印，輸入合法值（如 `40000`）即時恢復。
  - `NO-SKATT-NETTO-P2-001`（`corrected`）：保留 `exactAnnual` 於狀態與 `localStorage`，`650,000 → 月薪 54,167 → reload → 年薪 650,000` 往返不漂移。
- **法規覆核日（R274 / 不順延原則）**：`descriptor.json` 與 `calc.js` 保守維持 `reviewDue: '2026-12-31'`（不因換代順延至 `LAW-SPEC.md` 註記之 `2027-01-01`）；今日（2027-01-01）如實顯示 `#lawExpiryBanner` 低調黃條並保持試算開放，待 2027 挪威官方稅率確認後再獨立更新法規參數。
- **三方對拍與全套驗收（全綠）**：
  - 獨立 Oracle：`10 / 10 PASS`（涵蓋 `LAW-SPEC.md` 全 5 案、0 邊界、phase-in、Finnmark、2025 雙案）。
  - 影子三方對拍（舊 `calc.js` × 新引擎 × Oracle）：**1,440 組（240 邊界 + 1,200 固定種子隨機）`diffCount = 0`**，守恆不變量全數通過。
  - `node --test tools/verify.mjs`：**21 / 21 PASS**。
  - `node tools/verify-calc-app.mjs no-skatt-netto --require-law-spec --smoke`：**ok: true**（R230 `6/6`、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）。
  - 雙端隔離 Chrome E2E 與截圖自評（評審團 2.1）：**95 / 100**（P0 = 0、P1 = 0、P2 = 0）；桌機 `1280×800` `shRatio=1.196`、`headerHeight=44px`、`scrollWidth=1265`；手機 `390×844` Tab 1 `shRatio=1.395`、Tab 2 `shRatio=1.322`、`headerHeight=44px`、`scrollWidth=390`、`tinyControls: []`；`offline.html` `file://` 零錯誤；修正手機 Toast `Undo` 按鈕裁切與輸入框 `44px` 高度，並將 `[hidden]` 移至全域以符合 R202 列印防護。
- **母版缺口回報（供 `webapp-kit` 共通規範立案）**：`calculator-kit@1.1.0` 尚無通用分段稅階 DAG 單調二分反推算子（僅有 `solve.monotoneLinear`），故 `Target Net → Gross` 由本案 `calc.js` 薄殼呼叫同一 `engine.evaluate` 執行；另因 `no-skatt-netto` 尚未註冊於 `audit.mjs`（`App not enrolled`），無法直接以 `audit.mjs submit` 綁定本案 slug 投遞，特於交接文件與最終回覆列出建議共通規範窗口補登。
- **GitHub 發布紀錄（v002）**：將於本輪乾淨提交並透過 `node tools/publish.mjs`（自動將 `v001` 歸檔至 `history/v001.html` 並推送 `v002`）及 `publish-app.mjs no-skatt-netto --sync --queue` 同步公開目錄佇列。
