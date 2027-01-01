'use strict';

// Single-engine adapter backed strictly by calculator-kit (calc-kit.js + calc-descriptor.js).
// Zero duplicated statutory formulas or tax brackets: forward math executes exclusively in
// CalculatorKit.createCalculatorEngine(DESC), while reverse Target Net -> Gross runs integer-øre
// binary search over that exact same engine instance.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.noSkattNettoCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('no-skatt-netto: calc-kit.js and calc-descriptor.js must load before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: '2025-01-01',
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl
  });

  const MAX_GROSS_NOK = 100_000_000;
  const MAX_GROSS_ORE = MAX_GROSS_NOK * 100;
  const EVAL_DATE_BY_YEAR = Object.freeze({
    2025: '2025-06-01',
    2026: '2026-06-01'
  });

  function deriveYearSpec(year, params) {
    const tiers = params.trinnskattTiers;
    const trinn = [];
    for (let i = 1; i < tiers.length; i++) {
      trinn.push(Object.freeze({
        tier: i,
        fromNok: Number(tiers[i - 1].upTo),
        toNok: tiers[i].upTo === null ? Infinity : Number(tiers[i].upTo),
        bps: Number(tiers[i].rateNum)
      }));
    }
    return Object.freeze({
      year,
      alminneligBps: Number(params.alminneligBps),
      tiltakAlminneligBps: Number(params.tiltakAlminneligBps),
      trygdeavgiftBps: Number(params.trygdeavgiftBps),
      trygdLowerNok: Number(BigInt(params.trygdLowerOre) / 100n),
      trygdPhaseInPct: Number(params.trygdPhaseInPct),
      minstefradragPct: Number(params.minstefradragPct),
      minstefradragCapNok: Number(BigInt(params.minstefradragCapOre) / 100n),
      personfradragNok: Number(BigInt(params.personfradragOre) / 100n),
      finnmarkFradragNok: Number(BigInt(params.finnmarkFradragOre) / 100n),
      trinnskatt: Object.freeze(trinn)
    });
  }

  const TAX_YEARS = Object.freeze({
    2025: deriveYearSpec(2025, DESC.params.no2025),
    2026: deriveYearSpec(2026, DESC.params.no2026)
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

  function parseNokInput(raw, { allowEmpty = false, maxNok = MAX_GROSS_NOK } = {}) {
    if (raw === undefined || raw === null) {
      return allowEmpty ? { status: 'ok', ore: 0n, nok: 0 } : { status: 'missing', ore: null, reason: 'empty' };
    }
    const str = String(raw).trim();
    if (!str) {
      return allowEmpty ? { status: 'ok', ore: 0n, nok: 0 } : { status: 'missing', ore: null, reason: 'empty' };
    }
    const maxOre = BigInt(maxNok) * 100n;
    const parsed = CK.parseStrictInputNumber(str, {
      digits: 2,
      decimal: '.',
      group: ',',
      allowGrouping: true,
      allowSpaceGrouping: true,
      signed: false,
      min: 0n,
      max: maxOre
    });
    if (parsed.status !== 'ok') {
      return { status: parsed.status, ore: null, reason: parsed.reason || 'invalid' };
    }
    const oreBig = parsed.value;
    const nokNum = Number(oreBig) / 100;
    return { status: 'ok', ore: oreBig, nok: nokNum };
  }

  function formatOreAsInputDecimal(oreBig) {
    const neg = oreBig < 0n;
    const abs = neg ? -oreBig : oreBig;
    const whole = abs / 100n;
    const frac = abs % 100n;
    if (frac === 0n) return `${neg ? '-' : ''}${whole}`;
    return `${neg ? '-' : ''}${whole}.${String(frac).padStart(2, '0')}`;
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

  function calcFromAnnualGrossOre(annualGrossOre, cfgInput = {}) {
    const cfg = normalizeConfig(cfgInput);
    const year = cfg.year;
    const evalDate = EVAL_DATE_BY_YEAR[year] || EVAL_DATE_BY_YEAR[2026];
    const spec = TAX_YEARS[year];
    const clampedGrossOre = Math.min(MAX_GROSS_ORE, Math.max(0, Math.round(Number(annualGrossOre))));
    const clampedExtraOre = Math.min(MAX_GROSS_ORE, Math.max(0, Math.round(cfg.extraDeductionNok * 100)));

    const res = engine.evaluate(
      {
        annualGrossSalaryNok: formatOreAsInputDecimal(BigInt(clampedGrossOre)),
        extraDeductionNok: formatOreAsInputDecimal(BigInt(clampedExtraOre)),
        finnmark: Boolean(cfg.finnmark)
      },
      { evaluationDate: evalDate }
    );

    if (!res || !res.actionsAllowed) {
      return {
        ok: false,
        reason: res?.reason || 'invalid-calculation',
        errorField: res?.errorField || 'annualGrossSalaryNok'
      };
    }

    const o = res.snapshot.outputs;
    const rawSlices = o.trinnskattBreakdown.slice(1);
    let activeTier = 0;
    const tiers = spec.trinnskatt.map((b, idx) => {
      const sliceOre = Number(rawSlices[idx].taxable);
      const taxOre = Number(rawSlices[idx].charge);
      const toOre = b.toNok === Infinity ? Infinity : b.toNok * 100;
      const fromOre = b.fromNok * 100;
      const spanOre = toOre === Infinity ? Math.max(sliceOre, 500_000 * 100) : Math.max(1, toOre - fromOre);
      const fillPct = toOre === Infinity
        ? (sliceOre > 0 ? 100 : 0)
        : Math.min(100, Math.max(0, (sliceOre / spanOre) * 100));
      if (sliceOre > 0) activeTier = b.tier;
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

    const grossOre = Number(o.grossOre);
    const totalTaxOre = Number(o.totalTaxOre);
    const netOre = Number(o.netOre);

    return {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      year: spec.year,
      grossOre,
      netOre,
      totalTaxOre,
      alminneligTaxOre: Number(o.alminneligTaxOre),
      trygdeavgiftOre: Number(o.trygdeavgiftOre),
      trinnskattOre: Number(o.trinnskattOre),
      minstefradragOre: Number(o.minstefradragOre),
      personfradragOre: Number(o.personfradragOre),
      finnmarkFradragOre: Number(o.finnmarkFradragOre),
      extraDeductionOre: Number(o.extraDeductionOre),
      alminneligBaseOre: Number(o.alminneligBaseOre),
      taxableAlminneligOre: Number(o.taxableAlminneligOre),
      alminneligRatePct: Number(o.alminneligRateBps) / 10,
      trygdeavgiftRatePct: Number(o.trygdeavgiftRateBps) / 10,
      trygdLowerNok: Number(o.trygdLowerOre) / 100,
      trygdPhaseInApplied: Boolean(o.trygdPhaseInApplied),
      activeTier,
      tiers,
      effectiveTaxPct: grossOre > 0 ? (totalTaxOre / grossOre) * 100 : 0,
      marginalTaxPct: Number(o.marginalTaxBps) / 100,
      monthlyGrossOre: Number(o.monthlyGrossOre),
      monthlyNetOre: Number(o.monthlyNetOre),
      monthlyTaxOre: Number(o.monthlyTaxOre),
      regularMonthTax105Ore: Number(o.regularMonthTax105Ore),
      regularMonthNet105Ore: Number(o.regularMonthNet105Ore)
    };
  }

  function solveGrossFromTargetNetOre(targetAnnualNetOre, cfgInput = {}) {
    const cfg = normalizeConfig(cfgInput);
    const rawTarget = Number(targetAnnualNetOre);
    if (!Number.isFinite(rawTarget) || rawTarget < 0) {
      return { ok: false, reason: 'negative-target-net', errorField: 'annualGrossSalaryNok' };
    }
    const targetOre = Math.round(rawTarget);
    if (targetOre > MAX_GROSS_ORE) {
      return { ok: false, reason: 'above-max-gross', errorField: 'annualGrossSalaryNok' };
    }
    if (targetOre === 0) {
      return { ...calcFromAnnualGrossOre(0, cfg), targetNetOre: 0, roundTripDiffOre: 0 };
    }

    const maxRes = calcFromAnnualGrossOre(MAX_GROSS_ORE, cfg);
    if (!maxRes.ok || maxRes.netOre < targetOre) {
      return { ok: false, reason: 'above-max-gross', errorField: 'annualGrossSalaryNok' };
    }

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
    const finalRes = calcFromAnnualGrossOre(bestOre, cfg);
    return {
      ...finalRes,
      targetNetOre: targetOre,
      roundTripDiffOre: finalRes.netOre - targetOre
    };
  }

  function evaluateSalary(input = {}) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: 'annualGrossSalaryNok' };
    }
    if (input.amountNok !== undefined && (typeof input.amountNok === 'number' ? (!Number.isFinite(input.amountNok) || input.amountNok < 0 || input.amountNok > MAX_GROSS_NOK) : false)) {
      return { ok: false, reason: input.amountNok < 0 ? 'negative-not-allowed' : 'out-of-range', errorField: 'annualGrossSalaryNok' };
    }
    if (input.extraDeductionNok !== undefined && (typeof input.extraDeductionNok === 'number' ? (!Number.isFinite(input.extraDeductionNok) || input.extraDeductionNok < 0 || input.extraDeductionNok > MAX_GROSS_NOK) : false)) {
      return { ok: false, reason: input.extraDeductionNok < 0 ? 'negative-not-allowed' : 'out-of-range', errorField: 'extraDeductionNok' };
    }
    const cfg = normalizeConfig(input);
    const multiplier = cfg.period === 'monthly' ? 12 : 1;
    const inputAnnualOre = cfg.amountNok * multiplier * 100;
    if (inputAnnualOre > MAX_GROSS_ORE) {
      return { ok: false, reason: 'out-of-range', errorField: 'annualGrossSalaryNok' };
    }
    const result = cfg.direction === 'net'
      ? solveGrossFromTargetNetOre(inputAnnualOre, cfg)
      : calcFromAnnualGrossOre(inputAnnualOre, cfg);
    return { config: cfg, ...result };
  }

  return Object.freeze({
    LAW_META,
    TAX_YEARS,
    MAX_GROSS_NOK,
    MAX_GROSS_ORE,
    parseUtcDateMs,
    isReviewOverdue,
    clampNok,
    parseNokInput,
    normalizeConfig,
    calcFromAnnualGrossOre,
    solveGrossFromTargetNetOre,
    evaluateSalary
  });
});

// Expose legacy top-level globals in classic browser scripts so existing app.js bindings stay seamless.
if (typeof module === 'undefined' && typeof globalThis !== 'undefined' && globalThis.noSkattNettoCalc) {
  var LAW_META = globalThis.noSkattNettoCalc.LAW_META;
  var TAX_YEARS = globalThis.noSkattNettoCalc.TAX_YEARS;
  var MAX_GROSS_NOK = globalThis.noSkattNettoCalc.MAX_GROSS_NOK;
  var parseUtcDateMs = globalThis.noSkattNettoCalc.parseUtcDateMs;
  var isReviewOverdue = globalThis.noSkattNettoCalc.isReviewOverdue;
  var clampNok = globalThis.noSkattNettoCalc.clampNok;
  var parseNokInput = globalThis.noSkattNettoCalc.parseNokInput;
  var normalizeConfig = globalThis.noSkattNettoCalc.normalizeConfig;
  var calcFromAnnualGrossOre = globalThis.noSkattNettoCalc.calcFromAnnualGrossOre;
  var solveGrossFromTargetNetOre = globalThis.noSkattNettoCalc.solveGrossFromTargetNetOre;
  var evaluateSalary = globalThis.noSkattNettoCalc.evaluateSalary;
}
