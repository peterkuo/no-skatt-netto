'use strict';

// Norway Skatteetaten Salary Tax Engine (2025 & 2026)
// Covers: 22% (18.5% Tiltakssonen) Alminnelig inntekt, 5-tier Trinnskatt,
// Trygdeavgift (7.7% in 2025 / 7.6% in 2026, 99,650 NOK threshold + 25% phase-in),
// Minstefradrag (46%, capped), Personfradrag (Klasse 1), and optional Finnmarksfradrag.
// All monetary math uses integer øre (1 NOK = 100 øre) for zero rounding drift.

const LAW_META = Object.freeze({
  region: 'NO',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2026-12-31',
  authority: 'Skatteetaten',
  officialUrl: 'https://www.skatteetaten.no/satser/'
});

const MAX_GROSS_NOK = 100_000_000;
const MAX_GROSS_ORE = MAX_GROSS_NOK * 100;

const TAX_YEARS = Object.freeze({
  2025: Object.freeze({
    year: 2025,
    alminneligBps: 220,         // 22.0%
    tiltakAlminneligBps: 185,   // 18.5% (Finnmark & Nord-Troms)
    trygdeavgiftBps: 77,        // 7.7%
    trygdLowerNok: 99_650,
    trygdPhaseInPct: 25,
    minstefradragPct: 46,
    minstefradragCapNok: 92_000,
    personfradragNok: 108_550,
    finnmarkFradragNok: 30_000,
    trinnskatt: Object.freeze([
      Object.freeze({ tier: 1, fromNok: 217_400, toNok: 306_050, bps: 17 }),
      Object.freeze({ tier: 2, fromNok: 306_050, toNok: 697_150, bps: 40 }),
      Object.freeze({ tier: 3, fromNok: 697_150, toNok: 942_400, bps: 137 }),
      Object.freeze({ tier: 4, fromNok: 942_400, toNok: 1_410_750, bps: 167 }),
      Object.freeze({ tier: 5, fromNok: 1_410_750, toNok: Infinity, bps: 177 })
    ])
  }),
  2026: Object.freeze({
    year: 2026,
    alminneligBps: 220,         // 22.0%
    tiltakAlminneligBps: 185,   // 18.5% (Finnmark & Nord-Troms)
    trygdeavgiftBps: 76,        // 7.6%
    trygdLowerNok: 99_650,
    trygdPhaseInPct: 25,
    minstefradragPct: 46,
    minstefradragCapNok: 95_700,
    personfradragNok: 114_540,
    finnmarkFradragNok: 45_000,
    trinnskatt: Object.freeze([
      Object.freeze({ tier: 1, fromNok: 226_100, toNok: 318_300, bps: 17 }),
      Object.freeze({ tier: 2, fromNok: 318_300, toNok: 725_050, bps: 40 }),
      Object.freeze({ tier: 3, fromNok: 725_050, toNok: 980_100, bps: 137 }),
      Object.freeze({ tier: 4, fromNok: 980_100, toNok: 1_467_200, bps: 168 }),
      Object.freeze({ tier: 5, fromNok: 1_467_200, toNok: Infinity, bps: 178 })
    ])
  })
});

function parseUtcDateMs(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59, 999);
}

function isReviewOverdue(meta = LAW_META, nowInput = new Date()) {
  const dueMs = parseUtcDateMs(meta && meta.reviewDue);
  if (!Number.isFinite(dueMs)) return false;
  let nowMs;
  if (nowInput instanceof Date) {
    nowMs = Date.UTC(nowInput.getUTCFullYear(), nowInput.getUTCMonth(), nowInput.getUTCDate(), 12, 0, 0, 0);
  } else if (typeof nowInput === 'string') {
    nowMs = parseUtcDateMs(nowInput);
  } else {
    nowMs = Number(nowInput);
  }
  if (!Number.isFinite(nowMs)) return false;
  return nowMs > dueMs;
}

function clampNok(val, fallback = 650_000) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_GROSS_NOK, Math.max(0, Math.round(n)));
}

function normalizeConfig(input = {}) {
  const year = Number(input.year) === 2025 ? 2025 : 2026;
  const direction = input.direction === 'net' ? 'net' : 'gross';
  const period = input.period === 'monthly' ? 'monthly' : 'annual';
  const amountNok = clampNok(input.amountNok, period === 'monthly' ? 54_000 : 650_000);
  const extraDeductionNok = clampNok(input.extraDeductionNok, 0);
  const finnmark = Boolean(input.finnmark);
  return { year, direction, period, amountNok, extraDeductionNok, finnmark };
}

function calcFromAnnualGrossOre(annualGrossOre, cfg) {
  const spec = TAX_YEARS[cfg.year] || TAX_YEARS[2026];
  const grossOre = Math.min(MAX_GROSS_ORE, Math.max(0, Math.round(annualGrossOre)));
  const extraDeductionOre = Math.min(MAX_GROSS_ORE, Math.max(0, Math.round(cfg.extraDeductionNok * 100)));

  // 1. Minstefradrag (46% of gross, capped)
  const minsteCapOre = spec.minstefradragCapNok * 100;
  const minsteRawOre = Math.round((grossOre * spec.minstefradragPct) / 100);
  const minstefradragOre = Math.min(grossOre, minsteCapOre, minsteRawOre);

  // 2. Finnmark & Nord-Troms deduction + Personfradrag (Klasse 1)
  const finnmarkFradragOre = cfg.finnmark ? spec.finnmarkFradragNok * 100 : 0;
  const personfradragOre = spec.personfradragNok * 100;

  // 3. Alminnelig inntekt & 22% (or 18.5%) income tax
  const alminneligBaseOre = Math.max(0, grossOre - minstefradragOre - extraDeductionOre - finnmarkFradragOre);
  const taxableAlminneligOre = Math.max(0, alminneligBaseOre - personfradragOre);
  const alminneligBps = cfg.finnmark ? spec.tiltakAlminneligBps : spec.alminneligBps;
  const alminneligTaxOre = Math.round((taxableAlminneligOre * alminneligBps) / 1000);

  // 4. Trygdeavgift (7.7% / 7.6% with 99,650 NOK lower limit & 25% phase-in)
  const trygdLowerOre = spec.trygdLowerNok * 100;
  let trygdeavgiftOre = 0;
  let trygdPhaseInApplied = false;
  if (grossOre > trygdLowerOre) {
    const fullTrygdOre = Math.round((grossOre * spec.trygdeavgiftBps) / 1000);
    const phaseInOre = Math.round(((grossOre - trygdLowerOre) * spec.trygdPhaseInPct) / 100);
    if (phaseInOre < fullTrygdOre) {
      trygdeavgiftOre = phaseInOre;
      trygdPhaseInApplied = true;
    } else {
      trygdeavgiftOre = fullTrygdOre;
    }
  }

  // 5. Trinnskatt (5 progressive brackets on gross personal income)
  let trinnskattOre = 0;
  let activeTier = 0;
  const tiers = spec.trinnskatt.map(b => {
    const fromOre = b.fromNok * 100;
    const toOre = b.toNok === Infinity ? Infinity : b.toNok * 100;
    const sliceOre = Math.max(0, Math.min(grossOre, toOre) - fromOre);
    const taxOre = Math.round((sliceOre * b.bps) / 1000);
    const spanOre = toOre === Infinity ? Math.max(sliceOre, 500_000 * 100) : Math.max(1, toOre - fromOre);
    const fillPct = toOre === Infinity
      ? (sliceOre > 0 ? 100 : 0)
      : Math.min(100, Math.max(0, (sliceOre / spanOre) * 100));
    if (sliceOre > 0) activeTier = b.tier;
    trinnskattOre += taxOre;
    return {
      tier: b.tier,
      fromNok: b.fromNok,
      toNok: b.toNok,
      ratePct: b.bps / 10,
      sliceOre,
      taxOre,
      fillPct
    };
  });

  // 6. Totals (exact integer øre conservation: netOre + totalTaxOre === grossOre)
  const rawTotalTaxOre = alminneligTaxOre + trygdeavgiftOre + trinnskattOre;
  const totalTaxOre = Math.min(grossOre, rawTotalTaxOre);
  const netOre = grossOre - totalTaxOre;

  // Marginal rate at current gross (if gross > 0)
  let marginalPct = 0;
  if (grossOre > trygdLowerOre) {
    marginalPct += trygdPhaseInApplied ? spec.trygdPhaseInPct : spec.trygdeavgiftBps / 10;
  }
  if (taxableAlminneligOre > 0) {
    marginalPct += (alminneligBps / 10) * (minstefradragOre >= minsteCapOre ? 1 : 1 - spec.minstefradragPct / 100);
  }
  if (activeTier > 0) {
    marginalPct += spec.trinnskatt[activeTier - 1].bps / 10;
  }

  return {
    year: spec.year,
    grossOre,
    netOre,
    totalTaxOre,
    alminneligTaxOre,
    trygdeavgiftOre,
    trinnskattOre,
    minstefradragOre,
    personfradragOre,
    finnmarkFradragOre,
    extraDeductionOre,
    alminneligBaseOre,
    taxableAlminneligOre,
    alminneligRatePct: alminneligBps / 10,
    trygdeavgiftRatePct: spec.trygdeavgiftBps / 10,
    trygdLowerNok: spec.trygdLowerNok,
    trygdPhaseInApplied,
    activeTier,
    tiers,
    effectiveTaxPct: grossOre > 0 ? (totalTaxOre / grossOre) * 100 : 0,
    marginalTaxPct: grossOre > 0 ? marginalPct : 0,
    monthlyGrossOre: Math.round(grossOre / 12),
    monthlyNetOre: Math.round(netOre / 12),
    monthlyTaxOre: Math.round(totalTaxOre / 12),
    regularMonthTax105Ore: Math.round((totalTaxOre * 10) / 105),
    regularMonthNet105Ore: Math.round(grossOre / 12) - Math.round((totalTaxOre * 10) / 105)
  };
}

function solveGrossFromTargetNetOre(targetAnnualNetOre, cfg) {
  const targetOre = Math.min(MAX_GROSS_ORE, Math.max(0, Math.round(targetAnnualNetOre)));
  if (targetOre === 0) return calcFromAnnualGrossOre(0, cfg);

  let lo = targetOre;
  let hi = Math.min(MAX_GROSS_ORE, targetOre * 2 + 20_000_000);
  while (hi < MAX_GROSS_ORE && calcFromAnnualGrossOre(hi, cfg).netOre < targetOre) {
    hi = Math.min(MAX_GROSS_ORE, hi * 2);
  }

  let bestOre = hi;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const res = calcFromAnnualGrossOre(mid, cfg);
    if (res.netOre >= targetOre) {
      bestOre = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return calcFromAnnualGrossOre(bestOre, cfg);
}

function evaluateSalary(input = {}) {
  const cfg = normalizeConfig(input);
  const multiplier = cfg.period === 'monthly' ? 12 : 1;
  const inputAnnualOre = cfg.amountNok * multiplier * 100;
  const result = cfg.direction === 'net'
    ? solveGrossFromTargetNetOre(inputAnnualOre, cfg)
    : calcFromAnnualGrossOre(inputAnnualOre, cfg);
  return { config: cfg, ...result };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    TAX_YEARS,
    MAX_GROSS_NOK,
    parseUtcDateMs,
    isReviewOverdue,
    clampNok,
    normalizeConfig,
    calcFromAnnualGrossOre,
    solveGrossFromTargetNetOre,
    evaluateSalary
  };
}
