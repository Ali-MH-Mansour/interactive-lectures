/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-confusion-matrix> — the confusion matrix and the metrics derived from it.
// Mode "edit": four editable cells TP / FP / FN / TN. Mode "threshold": two toy score histograms
// (positives vs negatives, seeded) and a threshold slider that fills the same matrix.
// Always live: accuracy, precision, recall, specificity, FPR, F1, balanced accuracy (+ MCC), each as
// name = formula = numbers = value; hovering a metric highlights the cells it uses; the positive class can be swapped.
// Plain script wrapped in an IIFE: loads as <script src> from file:// AND as an ES module import.
(() => {
const TAG = 'of-confusion-matrix';

const DEFAULT_CONFIG = Object.freeze({
  mode: 'edit',        // 'edit' | 'threshold'
  tp: 45, fp: 5, fn: 15, tn: 35,
  threshold: 0.5,      // threshold mode: predicted positive when score >= threshold
  balance: 0.5,        // threshold mode: share of positives in the toy data
  seed: 1,             // threshold mode: seed of the toy data
  swap: false,         // true: class B is the positive class
  showMcc: false,
  preset: 'custom',    // 'custom' | 'balanced' | 'rare' | 'spam' | 'medical'
});

const PRESETS = {
  balanced: { tp: 40, fp: 10, fn: 10, tn: 40 },
  rare: { tp: 8, fp: 12, fn: 2, tn: 978 },
  spam: { tp: 180, fp: 6, fn: 30, tn: 784 },
  medical: { tp: 95, fp: 400, fn: 5, tn: 9500 },
};
const N_SIM = 200;
const CELLS = ['tp', 'fp', 'fn', 'tn'];

const I18N = {
  en: {
    title: 'Confusion matrix and the metrics derived from it',
    hint: 'Edit the four cells — or switch to the threshold mode and move the threshold — and watch every metric recompute. Hover a metric to see which cells it uses.',
    mode: 'Mode', modeEdit: 'Edit the matrix', modeThreshold: 'Threshold on scores',
    preset: 'Preset',
    presets: { custom: 'Custom', balanced: 'Balanced', rare: 'Imbalanced (rare positives)', spam: 'Spam filter', medical: 'Medical screening' },
    swap: 'Swap positive class', showMcc: 'Show MCC',
    threshold: 'Threshold', balance: 'Share of positives', seed: 'Seed',
    actual: 'Actual', predicted: 'Predicted', positive: 'positive', negative: 'negative',
    cells: {
      tp: ['TP — true positive', 'predicted positive, actually positive'],
      fp: ['FP — false positive', 'predicted positive, actually negative (Type I error)'],
      fn: ['FN — false negative', 'predicted negative, actually positive (Type II error)'],
      tn: ['TN — true negative', 'predicted negative, actually negative'],
    },
    metrics: {
      accuracy: 'Accuracy', precision: 'Precision (PPV)', recall: 'Recall (sensitivity, TPR)', specificity: 'Specificity (TNR)',
      fpr: 'False-positive rate (FPR)', f1: 'F1 score', bacc: 'Balanced accuracy', mcc: 'MCC',
    },
    undefinedValue: 'undefined (—)',
    summary: (n, p, q, cls) => `N = ${n} · actual positives ${p} · actual negatives ${q} · positive class = ${cls}`,
    classA: 'A', classB: 'B',
    positives: 'positives (class A)', negatives: 'negatives (class B)', score: 'score', count: 'count',
    predNeg: '← predicted negative', predPos: 'predicted positive →',
    colName: 'metric', colFormula: 'formula', colNumbers: 'numbers', colValue: 'value',
  },
  ru: {
    title: 'Матрица ошибок и метрики, которые из неё выводятся',
    hint: 'Правьте четыре ячейки — или перейдите в режим порога и двигайте порог — и смотрите, как пересчитывается каждая метрика. Наведите на метрику, чтобы увидеть, какие ячейки она использует.',
    mode: 'Режим', modeEdit: 'Править матрицу', modeThreshold: 'Порог по оценкам',
    preset: 'Заготовка',
    presets: { custom: 'Своя', balanced: 'Сбалансированная', rare: 'Несбалансированная (редкие положительные)', spam: 'Спам-фильтр', medical: 'Медицинский скрининг' },
    swap: 'Поменять положительный класс', showMcc: 'Показать MCC',
    threshold: 'Порог', balance: 'Доля положительных', seed: 'Зерно',
    actual: 'На самом деле', predicted: 'Предсказано', positive: 'положительный', negative: 'отрицательный',
    cells: {
      tp: ['TP — истинно положительный', 'предсказан положительный, на самом деле положительный'],
      fp: ['FP — ложно положительный', 'предсказан положительный, на самом деле отрицательный (ошибка I рода)'],
      fn: ['FN — ложно отрицательный', 'предсказан отрицательный, на самом деле положительный (ошибка II рода)'],
      tn: ['TN — истинно отрицательный', 'предсказан отрицательный, на самом деле отрицательный'],
    },
    metrics: {
      accuracy: 'Доля верных (accuracy)', precision: 'Точность (precision, PPV)', recall: 'Полнота (recall, чувствительность, TPR)',
      specificity: 'Специфичность (TNR)', fpr: 'Доля ложных срабатываний (FPR)', f1: 'F1-мера', bacc: 'Сбалансированная accuracy', mcc: 'MCC',
    },
    undefinedValue: 'не определено (—)',
    summary: (n, p, q, cls) => `N = ${n} · положительных ${p} · отрицательных ${q} · положительный класс = ${cls}`,
    classA: 'A', classB: 'B',
    positives: 'положительные (класс A)', negatives: 'отрицательные (класс B)', score: 'оценка', count: 'число',
    predNeg: '← предсказан отрицательный', predPos: 'предсказан положительный →',
    colName: 'метрика', colFormula: 'формула', colNumbers: 'числа', colValue: 'значение',
  },
  // ar: reserved — add strings here and the widget renders RTL automatically.
};

// ---- pure compute (also exported for a Node check) --------------------------------------------
function f3(x) { return Number.isFinite(x) ? x.toFixed(3) : NaN; }

function metrics(c) {
  const tp = c.tp, fp = c.fp, fn = c.fn, tn = c.tn, n = tp + fp + fn + tn;
  const div = (a, b) => (b > 0 ? a / b : NaN);
  const r = div(tp, tp + fn), s = div(tn, tn + fp);
  const mccDen = Math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn));
  return [
    { k: 'accuracy', cells: ['tp', 'tn'], formula: '(TP + TN) / N', nums: `(${tp} + ${tn}) / ${n}`, v: div(tp + tn, n) },
    { k: 'precision', cells: ['tp', 'fp'], formula: 'TP / (TP + FP)', nums: `${tp} / (${tp} + ${fp})`, v: div(tp, tp + fp) },
    { k: 'recall', cells: ['tp', 'fn'], formula: 'TP / (TP + FN)', nums: `${tp} / (${tp} + ${fn})`, v: r },
    { k: 'specificity', cells: ['tn', 'fp'], formula: 'TN / (TN + FP)', nums: `${tn} / (${tn} + ${fp})`, v: s },
    { k: 'fpr', cells: ['fp', 'tn'], formula: 'FP / (FP + TN)', nums: `${fp} / (${fp} + ${tn})`, v: div(fp, fp + tn) },
    { k: 'f1', cells: ['tp', 'fp', 'fn'], formula: '2·TP / (2·TP + FP + FN)', nums: `2·${tp} / (2·${tp} + ${fp} + ${fn})`, v: div(2 * tp, 2 * tp + fp + fn) },
    { k: 'bacc', cells: ['tp', 'fn', 'tn', 'fp'], formula: '(TPR + TNR) / 2', nums: `(${f3(r)} + ${f3(s)}) / 2`, v: (r + s) / 2 },
    { k: 'mcc', cells: ['tp', 'fp', 'fn', 'tn'], formula: '(TP·TN − FP·FN) / √((TP+FP)(TP+FN)(TN+FP)(TN+FN))',
      nums: `(${tp}·${tn} − ${fp}·${fn}) / √(${tp + fp}·${tp + fn}·${tn + fp}·${tn + fn})`, v: div(tp * tn - fp * fn, mccDen) },
  ];
}

function mulberry32(a) {
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function simulate(balance, seed) {
  const rnd = mulberry32(Math.round(seed) * 7919 + 17);
  const gauss = () => { const u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const clamp = (x) => Math.min(0.999, Math.max(0.001, x));
  const nPos = Math.round(N_SIM * balance), nNeg = N_SIM - nPos;
  const pos = [], neg = [];
  for (let i = 0; i < nPos; i++) pos.push(clamp(0.68 + 0.17 * gauss()));
  for (let i = 0; i < nNeg; i++) neg.push(clamp(0.32 + 0.17 * gauss()));
  return { pos, neg };
}

function countAt(sim, t) {
  let tp = 0, fn = 0, fp = 0, tn = 0;
  for (const s of sim.pos) { if (s >= t) tp++; else fn++; }
  for (const s of sim.neg) { if (s >= t) fp++; else tn++; }
  return { tp, fp, fn, tn };
}

function swapCounts(c) { return { tp: c.tn, fp: c.fn, fn: c.fp, tn: c.tp }; }

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); margin-block-end: 8px; }
  .toolbar { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: end; margin-block-end: 10px; font-size: 0.9rem; }
  .toolbar label { display: grid; gap: 4px; }
  .toolbar label.chk { grid-auto-flow: column; align-items: center; gap: 6px; }
  select, input[type="number"] { font: inherit; color: var(--text, #e6e9ee); background: var(--bg, #0f1216);
          border: 1px solid var(--border, #2a323d); border-radius: 6px; padding: 4px 6px; }
  input[type="checkbox"] { accent-color: var(--accent, #5a8af0); }
  .controls { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-block-end: 10px; }
  @container (max-width: 480px) { .controls { grid-template-columns: 1fr; } }
  .controls label { display: grid; gap: 4px; font-size: 0.9rem; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input[type="range"]:focus-visible, select:focus-visible, input[type="number"]:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  .matrix { display: grid; grid-template-columns: auto 1fr 1fr; gap: 6px; align-items: stretch; }
  .hdr { font-size: 0.8rem; color: var(--text-muted, #9aa4b2); display: flex; flex-wrap: wrap; gap: 0 4px; align-items: center; justify-content: center; text-align: center; padding: 4px; }
  .hdr.row-hdr { writing-mode: vertical-rl; transform: rotate(180deg); }
  .hdr strong { color: var(--text, #e6e9ee); }
  .cell { border-radius: 8px; padding: 8px; border: 2px solid transparent; display: grid; gap: 4px; }
  .cell.tp, .cell.tn { background: rgba(76, 201, 140, 0.18); border-color: rgba(76, 201, 140, 0.45); }
  .cell.fp, .cell.fn { background: rgba(239, 83, 80, 0.16); border-color: rgba(239, 83, 80, 0.45); }
  .cell.hl { outline: 3px solid var(--accent-2, #f9c74f); outline-offset: 1px; }
  .cell .name { font-weight: 600; font-size: 0.85rem; }
  .cell .meaning { font-size: 0.75rem; color: var(--text-muted, #9aa4b2); }
  .cell input[type="number"] { inline-size: 100%; box-sizing: border-box; font-size: 1.25rem; font-variant-numeric: tabular-nums; text-align: center; }
  .cell input[readonly] { color: var(--accent, #5a8af0); }
  .summary { margin-block: 8px; font-family: ui-monospace, Consolas, monospace; font-size: 0.85rem; color: var(--accent-2, #f9c74f); }
  table.metrics { inline-size: 100%; border-collapse: collapse; font-size: 0.85rem; font-variant-numeric: tabular-nums; }
  table.metrics th { text-align: start; color: var(--text-muted, #9aa4b2); font-weight: 500; padding: 4px 6px; border-block-end: 1px solid var(--border, #2a323d); }
  table.metrics td { padding: 4px 6px; border-block-end: 1px solid var(--border, #2a323d); }
  table.metrics tr[data-metric] { cursor: default; }
  table.metrics tr[data-metric]:hover td, table.metrics tr.on td { background: rgba(249, 199, 79, 0.12); }
  table.metrics .formula, table.metrics .nums { font-family: ui-monospace, Consolas, monospace; color: var(--text-muted, #9aa4b2); }
  table.metrics .val { font-family: ui-monospace, Consolas, monospace; color: var(--accent, #5a8af0); font-weight: 600; white-space: nowrap; }
  @container (max-width: 560px) { table.metrics .nums { display: none; } }
`;

class OfConfusionMatrix extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._cfg = { ...DEFAULT_CONFIG };
    this._raf = null;
    this._ro = null;
    this._sim = null;
    this._onInput = this._onInput.bind(this);
    this._onHover = this._onHover.bind(this);
  }

  // ---- lifecycle -------------------------------------------------------
  connectedCallback() {
    this._cfg = this._parseConfig(this.getAttribute('config'));
    this._render();
    this._ro = new ResizeObserver(() => this._scheduleDraw());
    this._ro.observe(this);
  }

  disconnectedCallback() {
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.shadowRoot.firstChild) return;
    if (name === 'config') this._cfg = this._parseConfig(newVal);
    this._render();
  }

  // ---- public API --------------------------------------------------------
  getConfig() {
    const out = {};
    for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v;
    return out;
  }

  // ---- internals -------------------------------------------------------
  get _lang() {
    const l = (this.getAttribute('lang') || 'en').toLowerCase();
    return I18N[l] ? l : 'en';
  }

  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try {
      const obj = JSON.parse(raw);
      const cfg = { ...DEFAULT_CONFIG };
      for (const k of Object.keys(DEFAULT_CONFIG)) {
        if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      }
      if (cfg.mode !== 'threshold') cfg.mode = 'edit';
      if (!(cfg.preset in PRESETS)) cfg.preset = 'custom';
      else Object.assign(cfg, PRESETS[cfg.preset]);
      for (const k of CELLS) cfg[k] = Math.max(0, Math.round(cfg[k]));
      cfg.threshold = Math.min(1, Math.max(0, cfg.threshold));
      cfg.balance = Math.min(0.95, Math.max(0.05, cfg.balance));
      return cfg;
    } catch (e) {
      console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message);
      return { ...DEFAULT_CONFIG };
    }
  }

  // raw counts with class A as the positive class
  _rawCounts() {
    const c = this._cfg;
    if (c.mode === 'threshold') {
      if (!this._sim || this._sim.balance !== c.balance || this._sim.seed !== c.seed) {
        this._sim = { balance: c.balance, seed: c.seed, ...simulate(c.balance, c.seed) };
      }
      return countAt(this._sim, c.threshold);
    }
    return { tp: c.tp, fp: c.fp, fn: c.fn, tn: c.tn };
  }

  _counts() { const raw = this._rawCounts(); return this._cfg.swap ? swapCounts(raw) : raw; }

  _render() {
    const s = I18N[this._lang];
    const c = this._cfg;
    const opt = (v, label, cur) => `<option value="${v}"${v === cur ? ' selected' : ''}>${label}</option>`;
    const th = c.mode === 'threshold';
    const cell = (k) => `
      <div class="cell ${k}" data-cell="${k}">
        <div class="name">${s.cells[k][0]}</div>
        <input type="number" name="${k}" min="0" step="1" value="${c[k]}"${th ? ' readonly' : ''} aria-label="${s.cells[k][0]}">
        <div class="meaning">${s.cells[k][1]}</div>
      </div>`;
    const slider = (k, min, max, step, val) => `
      <label>
        <span class="row"><span>${s[k]}</span><output name="${k}">${val}</output></span>
        <input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${val}">
      </label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2>
      <p class="hint">${s.hint}</p>
      <div class="toolbar">
        <label><span>${s.mode}</span>
          <select name="mode">${opt('edit', s.modeEdit, c.mode)}${opt('threshold', s.modeThreshold, c.mode)}</select></label>
        <label><span>${s.preset}</span>
          <select name="preset"${th ? ' disabled' : ''}>${Object.keys(s.presets).map((k) => opt(k, s.presets[k], c.preset)).join('')}</select></label>
        <label class="chk"><input type="checkbox" name="swap"${c.swap ? ' checked' : ''}><span>${s.swap}</span></label>
        <label class="chk"><input type="checkbox" name="showMcc"${c.showMcc ? ' checked' : ''}><span>${s.showMcc}</span></label>
      </div>
      ${th ? `<canvas aria-label="${s.modeThreshold}" role="img"></canvas>
      <div class="controls">
        ${slider('threshold', 0, 1, 0.01, c.threshold)}
        ${slider('balance', 0.05, 0.95, 0.05, c.balance)}
        ${slider('seed', 1, 20, 1, c.seed)}
      </div>` : ''}
      <div class="matrix">
        <div class="hdr"></div>
        <div class="hdr" data-hdr="predPos"></div>
        <div class="hdr" data-hdr="predNeg"></div>
        <div class="hdr row-hdr" data-hdr="actPos"></div>
        ${cell('tp')}${cell('fn')}
        <div class="hdr row-hdr" data-hdr="actNeg"></div>
        ${cell('fp')}${cell('tn')}
      </div>
      <div class="summary" aria-live="polite"></div>
      <table class="metrics">
        <thead><tr><th>${s.colName}</th><th>${s.colFormula}</th><th class="nums">${s.colNumbers}</th><th>${s.colValue}</th></tr></thead>
        <tbody></tbody>
      </table>
    `;
    this.shadowRoot.removeEventListener('input', this._onInput);
    this.shadowRoot.addEventListener('input', this._onInput);
    const tbl = this.shadowRoot.querySelector('table.metrics');
    tbl.addEventListener('mouseover', this._onHover);
    tbl.addEventListener('mouseout', this._onHover);
    tbl.addEventListener('focusin', this._onHover);
    tbl.addEventListener('focusout', this._onHover);
    this._update();
  }

  _update() {
    const s = I18N[this._lang];
    const c = this._cfg;
    const sr = this.shadowRoot;
    const eff = this._counts();
    const posCls = c.swap ? s.classB : s.classA, negCls = c.swap ? s.classA : s.classB;
    const active = sr.activeElement;
    for (const k of CELLS) {
      const inp = sr.querySelector(`input[name="${k}"]`);
      if (inp && inp !== active) inp.value = eff[k];
    }
    const hdr = (key, html) => { const el = sr.querySelector(`[data-hdr="${key}"]`); if (el) el.innerHTML = html; };
    hdr('predPos', `<span>${s.predicted}</span><strong>${s.positive} (${posCls})</strong>`);
    hdr('predNeg', `<span>${s.predicted}</span><strong>${s.negative} (${negCls})</strong>`);
    hdr('actPos', `<span>${s.actual}:</span><strong>${s.positive} (${posCls})</strong>`);
    hdr('actNeg', `<span>${s.actual}:</span><strong>${s.negative} (${negCls})</strong>`);
    const n = eff.tp + eff.fp + eff.fn + eff.tn;
    sr.querySelector('.summary').textContent = s.summary(n, eff.tp + eff.fn, eff.fp + eff.tn, posCls);
    const rows = metrics(eff).filter((m) => m.k !== 'mcc' || c.showMcc);
    sr.querySelector('table.metrics tbody').innerHTML = rows.map((m) => `
      <tr data-metric="${m.k}" data-cells="${m.cells.join(',')}" tabindex="0">
        <td>${s.metrics[m.k]}</td><td class="formula">${m.formula}</td><td class="nums">${m.nums}</td>
        <td class="val">${Number.isFinite(m.v) ? m.v.toFixed(3) : s.undefinedValue}</td>
      </tr>`).join('');
    for (const k of ['threshold', 'balance', 'seed']) {
      const o = sr.querySelector(`output[name="${k}"]`);
      if (o) o.textContent = k === 'seed' ? String(c[k]) : Number(c[k]).toFixed(2);
    }
    this._scheduleDraw();
  }

  _onInput(e) {
    const t = e.target, name = t.name;
    if (!name) return;
    const c = this._cfg;
    if (name === 'mode') {
      if (c.mode === 'threshold' && t.value === 'edit') { Object.assign(c, this._rawCounts()); c.preset = 'custom'; }
      c.mode = t.value === 'threshold' ? 'threshold' : 'edit';
      this._render();
    } else if (name === 'preset') {
      c.preset = t.value in PRESETS ? t.value : 'custom';
      if (c.preset !== 'custom') Object.assign(c, PRESETS[c.preset]);
      this._update();
    } else if (name === 'swap' || name === 'showMcc') {
      c[name] = !!t.checked;
      this._update();
    } else if (name === 'threshold' || name === 'balance' || name === 'seed') {
      c[name] = Number(t.value);
      this._update();
    } else if (CELLS.includes(name)) {
      if (c.mode === 'threshold') return;
      const v = Math.max(0, Math.round(Number(t.value) || 0));
      // the cell shows the effective (possibly swapped) matrix; store it back in raw orientation
      const rawKey = c.swap ? ({ tp: 'tn', fp: 'fn', fn: 'fp', tn: 'tp' })[name] : name;
      c[rawKey] = v;
      c.preset = 'custom';
      const sel = this.shadowRoot.querySelector('select[name="preset"]');
      if (sel) sel.value = 'custom';
      this._update();
    } else return;
    this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true }));
  }

  _onHover(e) {
    const tr = e.target.closest ? e.target.closest('tr[data-metric]') : null;
    if (!tr) return;
    const on = e.type === 'mouseover' || e.type === 'focusin';
    const keys = tr.dataset.cells.split(',');
    this.shadowRoot.querySelectorAll('.cell').forEach((el) => el.classList.toggle('hl', on && keys.includes(el.dataset.cell)));
    tr.classList.toggle('on', on);
  }

  _scheduleDraw() {
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); });
  }

  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas');
    if (!canvas) return;
    const s = I18N[this._lang];
    const c = this._cfg;
    this._rawCounts();
    const sim = this._sim;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(280, canvas.clientWidth || this.clientWidth || 320);
    const h = Math.round(Math.min(220, w * 0.4));
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(this);
    const col = (name, fb) => css.getPropertyValue(name).trim() || fb;
    const grid = col('--border', '#2a323d'), axis = col('--text-muted', '#9aa4b2'), text = col('--text', '#e6e9ee');
    const colPos = col('--accent', '#5a8af0'), colNeg = col('--accent-2', '#f9c74f');

    const pad = { l: 36, r: 12, t: 22, b: 24 };
    const BINS = 20;
    const hp = new Array(BINS).fill(0), hn = new Array(BINS).fill(0);
    for (const x of sim.pos) hp[Math.min(BINS - 1, Math.floor(x * BINS))]++;
    for (const x of sim.neg) hn[Math.min(BINS - 1, Math.floor(x * BINS))]++;
    const ymax = Math.max(1, ...hp, ...hn);
    const sx = (x) => pad.l + x * (w - pad.l - pad.r);
    const sy = (y) => h - pad.b - y / ymax * (h - pad.t - pad.b);
    const bw = (w - pad.l - pad.r) / BINS;

    ctx.clearRect(0, 0, w, h);
    // predicted-positive region
    ctx.fillStyle = 'rgba(76, 201, 140, 0.08)';
    ctx.fillRect(sx(c.threshold), pad.t, sx(1) - sx(c.threshold), h - pad.t - pad.b);
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) { const y = sy(ymax * i / 4); ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke(); }
    for (let i = 0; i < BINS; i++) {
      const x0 = sx(i / BINS);
      ctx.fillStyle = colNeg; ctx.globalAlpha = 0.75;
      ctx.fillRect(x0 + 1, sy(hn[i]), bw / 2 - 1, sy(0) - sy(hn[i]));
      ctx.fillStyle = colPos;
      ctx.fillRect(x0 + bw / 2, sy(hp[i]), bw / 2 - 1, sy(0) - sy(hp[i]));
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = axis; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(pad.l, sy(0)); ctx.lineTo(w - pad.r, sy(0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, sy(0)); ctx.stroke();
    ctx.fillStyle = axis; ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (const v of [0, 0.25, 0.5, 0.75, 1]) ctx.fillText(v.toFixed(2), sx(v), sy(0) + 4);
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(String(ymax), pad.l - 4, sy(ymax));
    ctx.fillText('0', pad.l - 4, sy(0));
    // threshold line + region labels
    ctx.strokeStyle = text; ctx.lineWidth = 2; ctx.setLineDash([5, 3]);
    ctx.beginPath(); ctx.moveTo(sx(c.threshold), pad.t - 4); ctx.lineTo(sx(c.threshold), sy(0)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = text; ctx.textBaseline = 'bottom';
    ctx.textAlign = 'right'; ctx.fillText(s.predNeg, sx(c.threshold) - 5, pad.t - 2);
    ctx.textAlign = 'left'; ctx.fillText(s.predPos, sx(c.threshold) + 5, pad.t - 2);
    // legend
    ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    const lx = pad.l + 6, ly = pad.t + 4;
    ctx.fillStyle = colNeg; ctx.fillRect(lx, ly, 10, 10); ctx.fillStyle = axis; ctx.fillText(s.negatives, lx + 14, ly - 1);
    ctx.fillStyle = colPos; ctx.fillRect(lx, ly + 14, 10, 10); ctx.fillStyle = axis; ctx.fillText(s.positives, lx + 14, ly + 13);
  }
}

if (!customElements.get(TAG)) customElements.define(TAG, OfConfusionMatrix);
if (typeof module !== 'undefined' && module.exports) module.exports = { metrics, simulate, countAt, swapCounts, PRESETS, DEFAULT_CONFIG };
})();
