/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-mlp-forward> — build a small network: choose hidden layers and units, see the diagram with live activations for
// one probe input, the parameter count per layer, the decision regions it draws on a toy dataset, and train it.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-mlp-forward';

const DEFAULT_CONFIG = Object.freeze({ layers: 1, units: 3, dataset: 'xor', x1: 0.5, x2: -0.5, showRegions: true, showCalc: true, seed: 1 });
const DATASETS = ['xor', 'circle', 'moons', 'spiral'];
const N = 120;
const sig = (z) => 1 / (1 + Math.exp(-z));
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const gauss = (r) => { const u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const DATA = {}; // dataset points are fixed per name, independent of the weight seed
const data = (name) => { if (DATA[name]) return DATA[name]; const r = rng(42), pts = [];
  for (let i = 0; i < N; i++) { let x, y, t; const i2 = i % 2;
    if (name === 'xor') { const sx = i % 4 < 2 ? 1 : -1, sy = i2 ? 1 : -1; x = sx * 0.8 + 0.3 * gauss(r); y = sy * 0.8 + 0.3 * gauss(r); t = sx * sy > 0 ? 1 : 0; }
    else if (name === 'circle') { const a = r() * 2 * Math.PI, rad = i2 ? 0.25 + 0.3 * r() : 0.95 + 0.35 * r(); x = rad * Math.cos(a); y = rad * Math.sin(a); t = i2; }
    else if (name === 'moons') { const a = r() * Math.PI; x = (i2 ? Math.cos(a) - 0.5 : 0.5 - Math.cos(a)) * 1.1 + 0.08 * gauss(r); y = (i2 ? Math.sin(a) - 0.3 : 0.3 - Math.sin(a)) * 1.1 + 0.08 * gauss(r); t = i2; }
    else { const k = 0.25 + 0.75 * r(), a = k * 2.6 * Math.PI + i2 * Math.PI, rad = k * 1.35; x = rad * Math.cos(a) + 0.05 * gauss(r); y = rad * Math.sin(a) + 0.05 * gauss(r); t = i2; }
    pts.push([x, y, t]); }
  return (DATA[name] = pts); };

const I18N = {
  en: { title: 'Build a network: layers, units, forward pass', hint: 'Stack layers of neurons. Every hidden neuron is the neuron from the previous widget (weighted sum, then tanh); the output neuron uses a sigmoid. Move the probe point x and read the activations flowing through the diagram; press Train and watch the regions bend to fit the data.',
        layers: 'Hidden layers', units: 'Units per layer', dataset: 'Dataset', xor: 'XOR blobs', circle: 'circle', moons: 'two moons', spiral: 'spiral', x: 'Probe x', regions: 'Shade the output', showCalc: 'Show the calculation',
        train: 'Train', stop: 'Stop', reset: 'Reset weights', input: 'input', hidden: 'hidden', output: 'output', params: (l, i, o, n) => `layer ${l}: W ${o}×${i} (${o * i}) + b (${o}) = ${n}`, total: (n) => `parameters in total: ${n}`,
        status: (e, L, acc) => `epoch ${e} · loss ${L} · accuracy ${acc}%`, idle: (acc) => `untrained — random weights · accuracy ${acc}%`, calcTitle: 'Forward pass for the probe point, layer by layer',
        probe: (x1, x2) => `Input. a⁰ = x = [${x1}, ${x2}].`, hid: (l, i, z, a) => `Hidden layer ${l}. z${sup(l)} = W${sup(l)}·a${sup(l - 1)} + b${sup(l)} = [${z}],  a${sup(l)} = tanh(z${sup(l)}) = [${a}].`,
        out: (l, z, p, cls) => `Output. z${sup(l)} = w${sup(l)}·a${sup(l - 1)} + b${sup(l)} = ${z},  p = σ(z${sup(l)}) = ${p} → class ${cls}.`,
        note: 'Each layer re-describes the previous one; the last neuron draws one line in that re-described space, which is a curve in the original plane.' },
  ru: { title: 'Собираем сеть: слои, нейроны, прямой проход', hint: 'Складываем слои нейронов. Каждый скрытый нейрон — нейрон из предыдущего виджета (взвешенная сумма, затем tanh); выходной нейрон использует сигмоиду. Двигайте пробную точку x и читайте активации на схеме; нажмите «Обучить» и смотрите, как области изгибаются под данные.',
        layers: 'Скрытых слоёв', units: 'Нейронов в слое', dataset: 'Данные', xor: 'XOR-кластеры', circle: 'кольцо', moons: 'две луны', spiral: 'спираль', x: 'Пробная точка x', regions: 'Закрасить выход', showCalc: 'Показать вычисление',
        train: 'Обучить', stop: 'Стоп', reset: 'Сбросить веса', input: 'вход', hidden: 'скрытый', output: 'выход', params: (l, i, o, n) => `слой ${l}: W ${o}×${i} (${o * i}) + b (${o}) = ${n}`, total: (n) => `всего параметров: ${n}`,
        status: (e, L, acc) => `эпоха ${e} · потери ${L} · точность ${acc}%`, idle: (acc) => `не обучена — случайные веса · точность ${acc}%`, calcTitle: 'Прямой проход для пробной точки, слой за слоем',
        probe: (x1, x2) => `Вход. a⁰ = x = [${x1}, ${x2}].`, hid: (l, i, z, a) => `Скрытый слой ${l}. z${sup(l)} = W${sup(l)}·a${sup(l - 1)} + b${sup(l)} = [${z}],  a${sup(l)} = tanh(z${sup(l)}) = [${a}].`,
        out: (l, z, p, cls) => `Выход. z${sup(l)} = w${sup(l)}·a${sup(l - 1)} + b${sup(l)} = ${z},  p = σ(z${sup(l)}) = ${p} → класс ${cls}.`,
        note: 'Каждый слой заново описывает предыдущий; последний нейрон проводит одну прямую в этом новом описании — в исходной плоскости это кривая.' },
};
const sup = (n) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[n];
const fmt = (n, d = 2) => { const s = Number(n).toFixed(d); return s === `-${(0).toFixed(d)}` ? (0).toFixed(d) : s; };

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .plots { display: grid; grid-template-columns: 1fr 1.2fr; gap: 10px; }
  @container (max-width: 560px) { .plots { grid-template-columns: 1fr; } .controls { grid-template-columns: 1fr 1fr; } }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  .controls { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr 1fr; gap: 8px 12px; margin-block-start: 10px; align-items: end; }
  .buttons { display: flex; gap: 6px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 3px; font-size: 0.85rem; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  select { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 5px 8px; }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  .check { display: flex; gap: 6px; align-items: center; } .checks { display: flex; gap: 14px; margin-inline-start: auto; }
  .status { margin-block-start: 8px; font-size: 0.9rem; min-block-size: 1.2em; font-variant-numeric: tabular-nums; } .status .gold { color: var(--accent-2, #f9c74f); }
  .params { color: var(--text-muted, #9aa4b2); font-size: 0.8rem; margin-block-start: 4px; font-variant-numeric: tabular-nums; } .params b { color: var(--text, #e6e9ee); font-weight: normal; }
  .calc { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.85rem; }
  .calc h3 { font-size: 0.85rem; margin: 0 0 4px 0; color: var(--text-muted, #9aa4b2); font-weight: normal; }
  .calc ol { margin: 0; padding-inline-start: 20px; } .calc li { margin: 2px 0; font-variant-numeric: tabular-nums; }
  .note { color: var(--text-muted, #9aa4b2); font-size: 0.78rem; margin-block-start: 4px; }
`;

class OfMlpForward extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._timer = null; this._epoch = 0; this._loss = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._init(); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } this._stopTrain(); }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._cfg = this._parseConfig(n); this._init(); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      cfg.layers = Math.min(3, Math.max(1, Math.round(cfg.layers))); cfg.units = Math.min(6, Math.max(1, Math.round(cfg.units))); if (!DATASETS.includes(cfg.dataset)) cfg.dataset = 'xor';
      cfg.x1 = Math.min(1.5, Math.max(-1.5, cfg.x1)); cfg.x2 = Math.min(1.5, Math.max(-1.5, cfg.x2)); return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  get _sizes() { const c = this._cfg; return [2, ...Array(c.layers).fill(c.units), 1]; }
  _init() { // fresh weights from the seed: uniform ±sqrt(3 / fan_in), small enough to start near linear
    const r = rng(this._cfg.seed * 7919 + 13), S = this._sizes; this.W = []; this.b = []; this.vW = []; this.vb = []; this._epoch = 0; this._loss = null; this._stopTrain();
    for (let l = 0; l < S.length - 1; l++) { const lim = Math.sqrt(3 / S[l]); this.W.push(Array.from({ length: S[l + 1] }, () => Array.from({ length: S[l] }, () => (2 * r() - 1) * lim))); this.b.push(Array(S[l + 1]).fill(0));
      this.vW.push(Array.from({ length: S[l + 1] }, () => Array(S[l]).fill(0))); this.vb.push(Array(S[l + 1]).fill(0)); }
  }
  _forward(x1, x2) { const a = [[x1, x2]], z = []; const L = this.W.length;
    for (let l = 0; l < L; l++) { const zl = this.W[l].map((row, j) => row.reduce((s, w, i) => s + w * a[l][i], this.b[l][j])); z.push(zl); a.push(l === L - 1 ? zl.map(sig) : zl.map(Math.tanh)); }
    return { a, z, p: a[L][0] }; }
  _accuracy() { const pts = data(this._cfg.dataset); let ok = 0; for (const [x, y, t] of pts) if ((this._forward(x, y).p >= 0.5 ? 1 : 0) === t) ok++; return Math.round(100 * ok / pts.length); }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const slider = (k, label, min, max, step) => `<label><span class="row"><span>${label}</span><output name="${k}">${fmt(c[k], 1)}</output></span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${c[k]}"></label>`;
    const sel = (k, opts, lab) => `<label><span>${s[k]}</span><select name="${k}">${opts.map((o) => `<option value="${o}" ${String(c[k]) === String(o) ? 'selected' : ''}>${lab ? s[o] : o}</option>`).join('')}</select></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="plots"><canvas class="plane" aria-label="${s.dataset}" role="img"></canvas><canvas class="net" aria-label="${s.title}" role="img"></canvas></div>
      <div class="controls">${sel('layers', [1, 2, 3])}${sel('units', [1, 2, 3, 4, 5, 6])}${sel('dataset', DATASETS, true)}${slider('x1', `${s.x}1`, -1.5, 1.5, 0.1)}${slider('x2', `${s.x}2`, -1.5, 1.5, 0.1)}</div>
      <div class="buttons"><button type="button" name="train">${s.train}</button><button type="button" name="reset">${s.reset}</button>
        <span class="checks"><label class="check"><input type="checkbox" name="showRegions" ${c.showRegions ? 'checked' : ''}><span>${s.regions}</span></label><label class="check"><input type="checkbox" name="showCalc" ${c.showCalc ? 'checked' : ''}><span>${s.showCalc}</span></label></span></div>
      <div class="status" aria-live="polite"></div><div class="params"></div>
      <div class="calc" ${c.showCalc ? '' : 'hidden'}><h3>${s.calcTitle}</h3><ol aria-live="polite"></ol></div><div class="note">${s.note}</div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="train"]').addEventListener('click', () => (this._timer ? this._stopTrain(true) : this._train()));
    this.shadowRoot.querySelector('button[name="reset"]').addEventListener('click', () => { this._cfg.seed += 1; this._init(); this._scheduleDraw(); this._emit(); });
    this._scheduleDraw();
  }
  _onInput(e) { const { name, value, type, checked } = e.target;
    if (type === 'checkbox') { this._cfg[name] = checked; if (name === 'showCalc') this.shadowRoot.querySelector('.calc').hidden = !checked; }
    else if (name === 'dataset') { this._cfg[name] = value; this._stopTrain(true); this._epoch = 0; this._loss = null; }
    else if (name === 'layers' || name === 'units') { this._cfg[name] = Number(value); this._init(); }
    else { this._cfg[name] = Number(value); const o = this.shadowRoot.querySelector(`output[name="${name}"]`); if (o) o.textContent = fmt(value, 1); }
    this._scheduleDraw(); this._emit(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _stopTrain(redraw) { if (this._timer) { clearInterval(this._timer); this._timer = null; } const b = this.shadowRoot && this.shadowRoot.querySelector('button[name="train"]'); if (b) b.textContent = I18N[this._lang].train; if (redraw) this._scheduleDraw(); }
  _train() { // full-batch gradient descent with momentum on cross-entropy; tanh hidden units, sigmoid output
    this._stopTrain(); const pts = data(this._cfg.dataset), L = this.W.length, lr = 0.08, mom = 0.9; this.shadowRoot.querySelector('button[name="train"]').textContent = I18N[this._lang].stop;
    this._timer = setInterval(() => {
      for (let it = 0; it < 15; it++) { const gW = this.W.map((m) => m.map((row) => row.map(() => 0))), gb = this.b.map((v) => v.map(() => 0)); let loss = 0;
        for (const [x, y, t] of pts) { const { a, p } = this._forward(x, y); loss -= t * Math.log(p + 1e-9) + (1 - t) * Math.log(1 - p + 1e-9); let dz = [p - t];
          for (let l = L - 1; l >= 0; l--) { for (let j = 0; j < dz.length; j++) { gb[l][j] += dz[j]; for (let i = 0; i < a[l].length; i++) gW[l][j][i] += dz[j] * a[l][i]; }
            if (l > 0) dz = a[l].map((h, i) => (1 - h * h) * dz.reduce((s, d, j) => s + d * this.W[l][j][i], 0)); } }
        for (let l = 0; l < L; l++) for (let j = 0; j < this.W[l].length; j++) { this.vb[l][j] = mom * this.vb[l][j] - lr * gb[l][j] / pts.length; this.b[l][j] += this.vb[l][j];
          for (let i = 0; i < this.W[l][j].length; i++) { this.vW[l][j][i] = mom * this.vW[l][j][i] - lr * gW[l][j][i] / pts.length; this.W[l][j][i] += this.vW[l][j][i]; } }
        this._loss = loss / pts.length; this._epoch++; }
      this._scheduleDraw(); if (this._epoch >= 3000 || this._loss < 0.03) this._stopTrain(true);
    }, 50);
  }
  _setup(canvas, ratio) { const dpr = window.devicePixelRatio || 1, w = Math.max(200, canvas.clientWidth || 320), h = Math.round(w * ratio); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`; const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h }; }
  _draw() {
    const plane = this.shadowRoot.querySelector('canvas.plane'); if (!plane) return;
    const s = I18N[this._lang], c = this._cfg, S = this._sizes, pts = data(c.dataset), probe = this._forward(c.x1, c.x2);
    const css = getComputedStyle(this), col = (n, fb) => css.getPropertyValue(n).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), pos = col('--accent', '#5a8af0'), neg = col('--accent-3', '#f3722c'), gold = col('--accent-2', '#f9c74f'), elev = col('--bg-elev', '#161b22');
    // --- plane: regions, data, probe ---
    { const { ctx, w, h } = this._setup(plane, 1); const pad = 14, R = 1.6, X = (x) => pad + (x + R) / (2 * R) * (w - 2 * pad), Y = (y) => h - pad - (y + R) / (2 * R) * (h - 2 * pad);
      if (c.showRegions) { const G = 40, cw = (w - 2 * pad) / G, ch = (h - 2 * pad) / G; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const x = -R + 2 * R * (i + 0.5) / G, y = -R + 2 * R * (j + 0.5) / G, p = this._forward(x, y).p; ctx.fillStyle = p >= 0.5 ? pos : neg; ctx.globalAlpha = 0.06 + 0.3 * Math.abs(p - 0.5) * 2; ctx.fillRect(X(x) - cw / 2, Y(y) - ch / 2, cw + 1, ch + 1); } ctx.globalAlpha = 1; }
      ctx.strokeStyle = col('--border', '#2a323d'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), pad); ctx.lineTo(X(0), h - pad); ctx.moveTo(pad, Y(0)); ctx.lineTo(w - pad, Y(0)); ctx.stroke();
      ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('x1', w - pad - 14, Y(0) - 4); ctx.fillText('x2', X(0) + 4, pad + 10);
      for (const [x, y, t] of pts) { ctx.fillStyle = t ? pos : neg; ctx.beginPath(); ctx.arc(X(x), Y(y), 3.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = gold; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(c.x1), Y(c.x2), 8, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = probe.p >= 0.5 ? pos : neg; ctx.beginPath(); ctx.arc(X(c.x1), Y(c.x2), 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = gold; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.fillText('x', X(c.x1) + 11, Y(c.x2) - 8); }
    // --- network diagram with live activations ---
    { const net = this.shadowRoot.querySelector('canvas.net'); const { ctx, w, h } = this._setup(net, 0.8); const L = S.length, r = Math.min(15, (h - 40) / (2 * Math.max(...S) + 2));
      const xs = S.map((_, l) => w * (0.11 + 0.78 * l / (L - 1))), ys = S.map((n) => Array.from({ length: n }, (_, j) => 26 + (h - 44) * (j + 0.5) / n));
      const wmax = Math.max(0.5, ...this.W.flat(2).map(Math.abs));
      for (let l = 0; l < L - 1; l++) for (let j = 0; j < S[l + 1]; j++) for (let i = 0; i < S[l]; i++) { const wt = this.W[l][j][i]; ctx.strokeStyle = wt >= 0 ? pos : neg; ctx.globalAlpha = 0.25 + 0.75 * Math.abs(wt) / wmax; ctx.lineWidth = 0.5 + 2.5 * Math.abs(wt) / wmax; ctx.beginPath(); ctx.moveTo(xs[l], ys[l][i]); ctx.lineTo(xs[l + 1], ys[l + 1][j]); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let l = 0; l < L; l++) for (let j = 0; j < S[l]; j++) { const v = probe.a[l][j], isIn = l === 0, isOut = l === L - 1, strength = isIn ? Math.min(1, Math.abs(v) / 1.5) : isOut ? Math.abs(v - 0.5) * 2 : Math.abs(v);
        ctx.fillStyle = elev; ctx.beginPath(); ctx.arc(xs[l], ys[l][j], r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = (isOut ? v >= 0.5 : v >= 0) ? pos : neg; ctx.globalAlpha = 0.15 + 0.7 * strength; ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = isIn ? muted : isOut ? text : gold; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = text; ctx.font = `${r >= 13 ? 11 : 9}px system-ui, sans-serif`; ctx.fillText(isIn ? fmt(v, 1) : fmt(v, 2), xs[l], ys[l][j]); }
      ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.textBaseline = 'alphabetic';
      for (let l = 0; l < L; l++) ctx.fillText(l === 0 ? s.input : l === L - 1 ? s.output : `${s.hidden} ${l}`, xs[l], 13);
      for (let l = 1; l < L; l++) { const n = S[l] * S[l - 1] + S[l]; ctx.fillStyle = gold; ctx.fillText(`${n}`, xs[l], h - 6); } }
    // --- status, parameter count, calculation ---
    const acc = this._accuracy(), st = this.shadowRoot.querySelector('.status');
    st.innerHTML = this._epoch ? `<span class="gold">${s.status(this._epoch, fmt(this._loss, 3), acc)}</span>` : s.idle(acc);
    let total = 0; const rows = []; for (let l = 1; l < S.length; l++) { const n = S[l] * S[l - 1] + S[l]; total += n; rows.push(s.params(l, S[l - 1], S[l], n)); }
    this.shadowRoot.querySelector('.params').innerHTML = `${rows.join(' · ')} — <b>${s.total(total)}</b>`;
    const vec = (v) => v.map((x) => fmt(x)).join(', '), items = [s.probe(fmt(c.x1, 1), fmt(c.x2, 1))];
    for (let l = 1; l < S.length - 1; l++) items.push(s.hid(l, S[l - 1], vec(probe.z[l - 1]), vec(probe.a[l])));
    items.push(s.out(S.length - 1, fmt(probe.z[S.length - 2][0]), fmt(probe.p, 3), probe.p >= 0.5 ? 1 : 0));
    this.shadowRoot.querySelector('.calc ol').innerHTML = items.map((t) => `<li>${t}</li>`).join('');
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfMlpForward);
})();
