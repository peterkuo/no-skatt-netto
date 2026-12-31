# LAW-SPEC: Norway 2026 Income Tax & Net Salary (Alminnelig Inntekt 22%, Trygdeavgift 7.6%, Trinnskatt 1–5) (`no-skatt-netto`)

## 1. Metadata & Effective Window
- **App Slug**: `no-skatt-netto`
- **Jurisdiction**: Norway (NO — Skatteetaten / Finansdepartementet)
- **Statute / Scheme**: Skatteloven / Statsbudsjettet 2026 — Personfradrag NOK 114,540, Minstefradrag 46% Max NOK 95,700, 22% Alminnelig Inntekt, 7.6% Trygdeavgift (Floor NOK 99,650), & Trinnskatt 5 Brackets (1.7% / 4.0% / 13.7% / 16.8% / 17.8%)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: NOK (kr); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Regjeringen.no (Ministry of Finance) | Skattesatser 2026 (Personfradrag 114 540, Minstefradrag 46 % maks 95 700, Trygdeavgift lønn 7,6 %, Trinnskatt 226 100 / 318 300 / 725 050 / 980 100 / 1 467 200) | https://www.regjeringen.no/no/tema/okonomi-og-budsjett/skatter-og-avgifter/skattesatser-2026/ |
| S2 | Skatteetaten (Norwegian Tax Administration) | Skattesatser 2026 — Alminnelig inntekt (22 %), Trygdeavgift & Trinnskatt | https://www.skatteetaten.no/satser/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `annualGrossSalaryNok` | number | `>= 0` | `650000` | Annual gross employment salary (*personinntekt lønn*) in NOK. |

### 3.2 Core Statutory Constants (2026, Standard Mainland Norway, S1, S2)
1. **Personfradrag**: **`NOK 114,540`**.
2. **Minstefradrag (Wage)**: `46%` of gross salary, capped at **`NOK 95,700`**.
3. **Skatt på alminnelig inntekt**: **`22%`** on `max(0, gross - minstefradrag - personfradrag)`.
4. **Trygdeavgift (Wage)**: **`7.6%`** of gross salary (when `gross > NOK 99,650`, subject to `25%` phase-in cap on `gross - 99,650`).
5. **Trinnskatt (5 Brackets on Gross Salary)**:
   - `226,100 – 318,300`: **`1.7%`** | `318,300 – 725,050`: **`4.0%`** | `725,050 – 980,100`: **`13.7%`** | `980,100 – 1,467,200`: **`16.8%`** | `> 1,467,200`: **`17.8%`**.

### 3.3 Exact Calculation Algorithm
```text
minstefradrag = min(95700, round2(Y * 0.46))
alminneligTax = round2(max(0, Y - minstefradrag - 114540) * 0.22)
trygdeavgift = (Y <= 99650) ? 0 : round2(min(Y * 0.076, (Y - 99650) * 0.25))
trinnskatt = round2(
    max(0, min(Y, 318300) - 226100) * 0.017
  + max(0, min(Y, 725050) - 318300) * 0.040
  + max(0, min(Y, 980100) - 725050) * 0.137
  + max(0, min(Y, 1467200) - 980100) * 0.168
  + max(0, Y - 1467200) * 0.178
)
totalTaxNok = round2(alminneligTax + trygdeavgift + trinnskatt)
netAnnualNok = round2(Y - totalTaxNok)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Frikort floor NOK 99,650 -> NOK 0 trygdeavgift, NOK 0 alminnelig tax, NOK 0 trinnskatt -> net NOK 99,650)**: `annualGrossSalaryNok=99650, totalTaxNok=0, netAnnualNok=99650` (S1).
2. **Case 2 (Gross NOK 300,000 -> minstefradrag 95,700, almTax 19,747.20, trygd 22,800, trinn1 1,256.30 -> total tax NOK 43,803.50, net NOK 256,196.50)**: `annualGrossSalaryNok=300000, alminneligTax=19747.2, trygdeavgift=22800, trinnskatt=1256.3, totalTaxNok=43803.5, netAnnualNok=256196.5` (S1, S2).
3. **Case 3 (Gross NOK 600,000 -> almTax 85,747.20, trygd 45,600, trinnskatt 1,567.40 + 11,268.00 = 12,835.40 -> total tax NOK 144,182.60, net NOK 455,817.40)**: `annualGrossSalaryNok=600000, totalTaxNok=144182.6, netAnnualNok=455817.4` (S1, S2).
4. **Case 4 (Gross NOK 1,000,000 entering Trinn 4 -> trinnskatt 1,567.40 + 16,270.00 + 34,941.85 + 3,343.20 = 56,122.45; almTax 173,747.20; trygd 76,000 -> total tax NOK 305,869.65)**: `annualGrossSalaryNok=1000000, trinnskatt=56122.45, totalTaxNok=305869.65, netAnnualNok=694130.35` (S1).
5. **Case 5 (Gross NOK 1,600,000 entering Trinn 5 -> trinnskatt 158,250.45, almTax 305,747.20, trygd 121,600 -> total tax NOK 585,597.65)**: `annualGrossSalaryNok=1600000, trinnskatt=158250.45, totalTaxNok=585597.65, netAnnualNok=1014402.35` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Norway 2026 personal income tax (personfradrag 114,540, minstefradrag 95,700, 22% alm, 7.6% trygdeavgift, 5-tier trinnskatt) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B13 NO-SE | `verified-enacted-in-force` | MATCH (LOW): calc.js TAX_YEARS[2026] matches all 2026 parameters and all 5 spot checks (corrected 7.00 NOK arithmetic typo in Case 5 text from 158,243.45 to 158,250.45). | S1, S2 |
