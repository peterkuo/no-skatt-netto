'use strict';

const el = id => document.getElementById(id);
const STORAGE_LANG_KEY = 'no-skatt-netto.language';
const STORAGE_STATE_KEY = 'no-skatt-netto.state.v1';

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let toastTimer = 0;
let undoAction = null;

function showToast(message, undoFn = null, durationMs = 2600) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  undoAction = typeof undoFn === 'function' ? undoFn : null;
  if (undoBtn) undoBtn.hidden = !undoAction;
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    undoAction = null;
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, undoFn ? 4200 : durationMs);
}

if (undoBtn) {
  undoBtn.onclick = () => {
    const fn = undoAction;
    clearTimeout(toastTimer);
    undoAction = null;
    undoBtn.hidden = true;
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
    if (fn) fn();
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(STORAGE_LANG_KEY)); } catch {}
el('version').textContent = RELEASE;

const supportedLangs = typeof APP_LANGS !== 'undefined' && Array.isArray(APP_LANGS) ? APP_LANGS : ['nb', 'en'];
language.add(new Option('', 'auto'));
for (const code of supportedLangs) {
  if (messages[code]) language.add(new Option(messages[code].name, code));
}

const DEFAULT_STATE = {
  year: 2026,
  direction: 'gross',
  period: 'annual',
  amountNok: 650_000,
  extraDeductionNok: 0,
  finnmark: false,
  activeTab: 'inputs'
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ...DEFAULT_STATE };
    const cfg = normalizeConfig(parsed);
    const activeTab = parsed.activeTab === 'breakdown' ? 'breakdown' : 'inputs';
    return { ...cfg, activeTab };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

let state = loadState();
let lastResult = null;

function saveState() {
  try {
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
  } catch {}
}

function activeLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function t(key) {
  const dict = messages[activeLang()] || messages.en;
  return dict[key] ?? messages.en[key] ?? '';
}

function fmtNok(ore, signed = false) {
  const kr = Math.round(ore / 100);
  const absStr = Math.abs(kr).toLocaleString('nb-NO');
  if (signed && kr > 0) return `−${absStr} kr`;
  if (kr < 0) return `−${absStr} kr`;
  return `${absStr} kr`;
}

function fmtNokPlain(nok) {
  return `${Math.round(nok).toLocaleString('nb-NO')} kr`;
}

function fmtPct(val, digits = 1) {
  return `${Number(val).toFixed(digits)}%`;
}

function parseAmountInput(raw) {
  const cleaned = String(raw || '').replace(/[^\d]/g, '');
  if (!cleaned) return 0;
  return clampNok(Number(cleaned), 0);
}

function setActiveTab(tab) {
  state.activeTab = tab === 'breakdown' ? 'breakdown' : 'inputs';
  const isInputs = state.activeTab === 'inputs';
  el('tabInputs').setAttribute('aria-selected', String(isInputs));
  el('tabBreakdown').setAttribute('aria-selected', String(!isInputs));
  el('panelInputs').classList.toggle('is-active', isInputs);
  el('panelBreakdown').classList.toggle('is-active', !isInputs);
  saveState();
}

function render() {
  const res = evaluateSalary(state);
  lastResult = res;
  const spec = TAX_YEARS[res.year];

  // Cross-year expiry banner (R130)
  const banner = el('lawExpiryBanner');
  if (banner) banner.hidden = !isReviewOverdue(LAW_META);

  // Year / Period / Mode buttons
  el('year2026Btn').setAttribute('aria-pressed', String(state.year === 2026));
  el('year2025Btn').setAttribute('aria-pressed', String(state.year === 2025));
  el('periodAnnualBtn').setAttribute('aria-pressed', String(state.period === 'annual'));
  el('periodMonthlyBtn').setAttribute('aria-pressed', String(state.period === 'monthly'));
  el('dirGrossBtn').setAttribute('aria-pressed', String(state.direction === 'gross'));
  el('dirNetBtn').setAttribute('aria-pressed', String(state.direction === 'net'));
  el('finnmarkBtn').setAttribute('aria-pressed', String(state.finnmark));

  el('yearHint').textContent = t(state.year === 2026 ? 'year2026Sub' : 'year2025Sub');
  el('finnmarkHint').textContent = t('finnmarkHint').replace('{amt}', fmtNokPlain(spec.finnmarkFradragNok));

  // Step buttons & Salary label
  const stepNok = state.period === 'monthly' ? 2000 : 25000;
  const stepLabel = state.period === 'monthly' ? '2k' : '25k';
  el('stepDownBtn').textContent = `−${stepLabel}`;
  el('stepUpBtn').textContent = `+${stepLabel}`;
  el('stepDownBtn').setAttribute('aria-label', `−${fmtNokPlain(stepNok)}`);
  el('stepUpBtn').setAttribute('aria-label', `+${fmtNokPlain(stepNok)}`);

  const labelKey = state.direction === 'net'
    ? (state.period === 'monthly' ? 'salaryLabelNetMonthly' : 'salaryLabelNetAnnual')
    : (state.period === 'monthly' ? 'salaryLabelGrossMonthly' : 'salaryLabelGrossAnnual');
  el('salaryLabel').textContent = t(labelKey);

  const equivText = state.period === 'monthly'
    ? t('equivAnnual').replace('{amt}', fmtNokPlain(state.amountNok * 12))
    : t('equivMonthly').replace('{amt}', fmtNokPlain(Math.round(state.amountNok / 12)));
  el('salaryEquiv').textContent = equivText;

  // Presets highlight (normalized to annual NOK)
  const effectivePresetTarget = state.period === 'monthly' ? state.amountNok * 12 : state.amountNok;
  for (const btn of document.querySelectorAll('.preset-btn')) {
    const val = Number(btn.dataset.preset);
    btn.classList.toggle('is-active', Math.abs(effectivePresetTarget - val) <= 6);
  }

  // Hero card
  const isReverse = state.direction === 'net';
  el('heroLabel').textContent = t(isReverse ? 'heroLabelNet' : 'heroLabelGross');
  el('heroMain').textContent = isReverse ? fmtNok(res.grossOre) : fmtNok(res.netOre);
  const subVal = isReverse ? fmtNok(res.monthlyGrossOre) : fmtNok(res.monthlyNetOre);
  el('heroSub').textContent = t(isReverse ? 'heroSubReverse' : 'heroSubForward')
    .replace('{mo}', subVal)
    .replace('{eff}', fmtPct(res.effectiveTaxPct))
    .replace('{net}', fmtNok(res.netOre));

  el('marginalBadge').textContent = t('marginalBadge')
    .replace('{year}', String(res.year))
    .replace('{rate}', fmtPct(res.marginalTaxPct));

  // Stacked bar
  const gross = res.grossOre;
  const pctN = gross > 0 ? (res.netOre / gross) * 100 : 100;
  const pctA = gross > 0 ? (res.alminneligTaxOre / gross) * 100 : 0;
  const pctTr = gross > 0 ? (res.trygdeavgiftOre / gross) * 100 : 0;
  const pctTn = gross > 0 ? Math.max(0, 100 - pctN - pctA - pctTr) : 0;

  el('barNet').style.width = `${pctN.toFixed(2)}%`;
  el('barAlminnelig').style.width = `${pctA.toFixed(2)}%`;
  el('barTrygd').style.width = `${pctTr.toFixed(2)}%`;
  el('barTrinn').style.width = `${pctTn.toFixed(2)}%`;

  el('pctNet').textContent = fmtPct(pctN);
  el('pctAlm').textContent = fmtPct(pctA);
  el('pctTrygd').textContent = fmtPct(pctTr);
  el('pctTrinn').textContent = fmtPct(pctTn);

  // Breakdown ledger
  el('bdGross').textContent = fmtNok(res.grossOre);
  el('lblMinste').textContent = t('rowMinstefradrag').replace('{cap}', fmtNokPlain(spec.minstefradragCapNok));
  el('bdMinste').textContent = fmtNok(res.minstefradragOre, true);

  el('rowExtraDed').hidden = res.extraDeductionOre <= 0;
  el('bdExtraDed').textContent = fmtNok(res.extraDeductionOre, true);

  el('rowFinnmarkDed').hidden = res.finnmarkFradragOre <= 0;
  el('bdFinnmark').textContent = fmtNok(res.finnmarkFradragOre, true);

  el('lblPerson').textContent = t('rowPersonfradrag');
  el('bdPerson').textContent = fmtNok(res.personfradragOre, true);
  el('bdAlmBase').textContent = fmtNok(res.taxableAlminneligOre);

  el('lblAlmTax').textContent = t('rowAlminneligTax').replace('{rate}', fmtPct(res.alminneligRatePct));
  el('bdAlmTax').textContent = fmtNok(res.alminneligTaxOre);

  el('lblTrygd').textContent = res.trygdPhaseInApplied
    ? t('rowTrygdeavgiftPhaseIn')
    : t('rowTrygdeavgift').replace('{rate}', fmtPct(res.trygdeavgiftRatePct));
  el('bdTrygd').textContent = fmtNok(res.trygdeavgiftOre);

  el('bdTrinn').textContent = fmtNok(res.trinnskattOre);
  el('bdTotalTax').textContent = fmtNok(res.totalTaxOre);
  el('bdNetAnnual').textContent = fmtNok(res.netOre);
  el('bdNetMonthly').textContent = fmtNok(res.monthlyNetOre);
  el('bdTrekk105').textContent = fmtNok(res.regularMonthNet105Ore);

  // 5-tier Trinnskatt breakdown
  const trinnContainer = el('trinnRows');
  trinnContainer.textContent = '';
  for (const tier of res.tiers) {
    const row = document.createElement('div');
    row.className = 'trinn-row' + (tier.sliceOre > 0 ? ' is-active' : '');

    const badge = document.createElement('span');
    badge.className = 'trinn-badge';
    badge.textContent = `T${tier.tier}`;

    const rangeWrap = document.createElement('div');
    rangeWrap.className = 'trinn-range-wrap';

    const rangeText = document.createElement('span');
    rangeText.className = 'trinn-range';
    rangeText.dir = 'ltr';
    rangeText.textContent = tier.toNok === Infinity
      ? `${tier.fromNok.toLocaleString('nb-NO')}+ kr`
      : `${tier.fromNok.toLocaleString('nb-NO')} – ${tier.toNok.toLocaleString('nb-NO')} kr`;

    const track = document.createElement('div');
    track.className = 'trinn-track';
    const fill = document.createElement('div');
    fill.className = 'trinn-fill';
    fill.style.width = `${tier.fillPct.toFixed(1)}%`;
    track.append(fill);
    rangeWrap.append(rangeText, track);

    const rate = document.createElement('span');
    rate.className = 'trinn-rate';
    rate.dir = 'ltr';
    rate.textContent = fmtPct(tier.ratePct);

    const tax = document.createElement('span');
    tax.className = 'trinn-tax';
    tax.dir = 'ltr';
    tax.textContent = fmtNok(tier.taxOre);

    row.append(badge, rangeWrap, rate, tax);
    trinnContainer.append(row);
  }
}

function syncInputsFromState() {
  el('salaryInput').value = String(state.amountNok);
  el('extraDeductionInput').value = String(state.extraDeductionNok);
  setActiveTab(state.activeTab);
}

function translate() {
  const code = activeLang();
  const dict = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = dict.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', dict[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(dict, key)) node.textContent = dict[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', dict.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'no-skatt-netto', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(STORAGE_LANG_KEY, choice);
    else localStorage.removeItem(STORAGE_LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const dict = messages[activeLang()] || messages.en;
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(dict.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? dict.shareCopied : dict.shareFailed);
    } catch {
      showToast(dict.shareFailed);
    }
  };
}

// Event bindings
el('tabInputs').onclick = () => setActiveTab('inputs');
el('tabBreakdown').onclick = () => setActiveTab('breakdown');

el('year2026Btn').onclick = () => { state.year = 2026; saveState(); render(); };
el('year2025Btn').onclick = () => { state.year = 2025; saveState(); render(); };

el('periodAnnualBtn').onclick = () => {
  if (state.period === 'annual') return;
  state.period = 'annual';
  state.amountNok = clampNok(state.amountNok * 12, 650_000);
  el('salaryInput').value = String(state.amountNok);
  saveState();
  render();
};

el('periodMonthlyBtn').onclick = () => {
  if (state.period === 'monthly') return;
  state.period = 'monthly';
  state.amountNok = clampNok(Math.round(state.amountNok / 12), 54_000);
  el('salaryInput').value = String(state.amountNok);
  saveState();
  render();
};

el('dirGrossBtn').onclick = () => { state.direction = 'gross'; saveState(); render(); };
el('dirNetBtn').onclick = () => { state.direction = 'net'; saveState(); render(); };

el('salaryInput').oninput = () => {
  state.amountNok = parseAmountInput(el('salaryInput').value);
  saveState();
  render();
};

el('extraDeductionInput').oninput = () => {
  state.extraDeductionNok = parseAmountInput(el('extraDeductionInput').value);
  saveState();
  render();
};

el('stepDownBtn').onclick = () => {
  const step = state.period === 'monthly' ? 2000 : 25000;
  state.amountNok = clampNok(Math.max(0, state.amountNok - step), 0);
  el('salaryInput').value = String(state.amountNok);
  saveState();
  render();
};

el('stepUpBtn').onclick = () => {
  const step = state.period === 'monthly' ? 2000 : 25000;
  state.amountNok = clampNok(state.amountNok + step, 0);
  el('salaryInput').value = String(state.amountNok);
  saveState();
  render();
};

for (const btn of document.querySelectorAll('.preset-btn')) {
  btn.onclick = () => {
    const annual = Number(btn.dataset.preset);
    state.amountNok = state.period === 'monthly' ? Math.round(annual / 12) : annual;
    el('salaryInput').value = String(state.amountNok);
    saveState();
    render();
  };
}

el('finnmarkBtn').onclick = () => {
  state.finnmark = !state.finnmark;
  saveState();
  render();
};

el('sampleBtn').onclick = () => {
  const prev = { ...state };
  state = { ...DEFAULT_STATE, activeTab: state.activeTab };
  syncInputsFromState();
  saveState();
  render();
  showToast(t('sampleLoaded'), () => {
    state = prev;
    syncInputsFromState();
    saveState();
    render();
  });
};

el('resetBtn').onclick = () => {
  const prev = { ...state };
  state = { ...state, amountNok: 0, extraDeductionNok: 0, finnmark: false };
  syncInputsFromState();
  saveState();
  render();
  showToast(t('resetDone'), () => {
    state = prev;
    syncInputsFromState();
    saveState();
    render();
  });
};

el('printBtn').onclick = () => window.print();

el('copySummary').onclick = async () => {
  if (!lastResult) return;
  const r = lastResult;
  const text = t('summaryTemplate')
    .replace('{year}', String(r.year))
    .replace('{gross}', fmtNok(r.grossOre))
    .replace('{almRate}', fmtPct(r.alminneligRatePct))
    .replace('{alm}', fmtNok(r.alminneligTaxOre))
    .replace('{trygdRate}', fmtPct(r.trygdeavgiftRatePct))
    .replace('{trygd}', fmtNok(r.trygdeavgiftOre))
    .replace('{trinn}', fmtNok(r.trinnskattOre))
    .replace('{totalTax}', fmtNok(r.totalTaxOre))
    .replace('{eff}', fmtPct(r.effectiveTaxPct))
    .replace('{net}', fmtNok(r.netOre))
    .replace('{netMo}', fmtNok(r.monthlyNetOre));

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t('copied'));
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t('copied') : t('copyFailed'));
  } catch {
    showToast(t('copyFailed'));
  }
};

syncInputsFromState();
translate();
