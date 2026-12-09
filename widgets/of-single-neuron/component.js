/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-single-neuron> — one artificial neuron: inputs × weights, + bias → weighted sum z → activation f(z) → output a.
// The learner moves inputs, weights, bias and switches the activation; the flow diagram and the activation plot update live.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-single-neuron';

const DEFAULT_CONFIG = Object.freeze({ x1: 1, x2: 0.5, x3: -1, w1: 0.8, w2: -0.5, w3: 0.3, b: 0.1, activation: 'sigmoid', showCalc: true });
const ACTS = ['step', 'sigmoid', 'tanh', 'relu'];
const F = {
  step: (z) => (z >= 0 ? 1 : 0),
  sigmoid: (z) => 1 / (1 + Math.exp(-z)),
  tanh: (z) => Math.tanh(z),
  relu: (z) => Math.max(0, z),
};

const I18N = {
  en: { title: 'One neuron: weighted sum, then activation', hint: 'Each input is multiplied by its weight, the products are added together with the bias, and the sum z goes through the activation function. Move any slider and follow the numbers along the arrows.',
        x: 'Input x', w: 'Weight w', b: 'Bias b', activation: 'Activation f', step: 'Step (perceptron)', sigmoid: 'Sigmoid', tanh: 'tanh', relu: 'ReLU', showCalc: 'Show the calculation', random: 'Random weights',
        sum: 'sum', out: 'output', inputs: 'inputs', weights: 'weights', calcTitle: 'The calculation, step by step',
        calc: (v) => [
          `Weighted sum. z = w1·x1 + w2·x2 + w3·x3 + b = (${v.w1})·(${v.x1}) + (${v.w2})·(${v.x2}) + (${v.w3})·(${v.x3}) + (${v.b}) = ${v.sum} = ${v.z}.`,
          `Activation. a = ${v.fname}(z) = ${v.fname}(${v.z}) = ${v.a}.`,
          v.note ],
        notes: { step: 'Step fires 1 when z ≥ 0, otherwise 0 — the 1958 perceptron. The weights decide which side of the threshold the inputs land on.',
                 sigmoid: 'Sigmoid squashes any z into (0, 1): z = 0 gives 0.5, large positive z approaches 1, large negative approaches 0. Read a as a probability-like strength.',
                 tanh: 'tanh squashes z into (−1, 1) and is 0 at z = 0 — a centred sigmoid.',
                 relu: 'ReLU passes positive z unchanged and cuts negative z to 0 — the default inside modern deep networks.' } },
  ru: { title: 'Один нейрон: взвешенная сумма, затем активация', hint: 'Каждый вход умножается на свой вес, произведения складываются вместе со смещением, и сумма z проходит через функцию активации. Двигайте любой ползунок и следите за числами вдоль стрелок.',
        x: 'Вход x', w: 'Вес w', b: 'Смещение b', activation: 'Активация f', step: 'Ступенька (перцептрон)', sigmoid: 'Сигмоида', tanh: 'tanh', relu: 'ReLU', showCalc: 'Показать вычисление', random: 'Случайные веса',
        sum: 'сумма', out: 'выход', inputs: 'входы', weights: 'веса', calcTitle: 'Вычисление по шагам',
        calc: (v) => [
          `Взвешенная сумма. z = w1·x1 + w2·x2 + w3·x3 + b = (${v.w1})·(${v.x1}) + (${v.w2})·(${v.x2}) + (${v.w3})·(${v.x3}) + (${v.b}) = ${v.sum} = ${v.z}.`,
          `Активация. a = ${v.fname}(z) = ${v.fname}(${v.z}) = ${v.a}.`,
          v.note ],
        notes: { step: 'Ступенька выдаёт 1 при z ≥ 0, иначе 0 — перцептрон 1958 года. Веса решают, по какую сторону порога окажутся входы.',
                 sigmoid: 'Сигмоида сжимает любое z в (0, 1): z = 0 даёт 0.5, большое положительное z стремится к 1, большое отрицательное — к 0. Читайте a как силу, похожую на вероятность.',
                 tanh: 'tanh сжимает z в (−1, 1) и равен 0 при z = 0 — центрированная сигмоида.',
                 relu: 'ReLU пропускает положительное z без изменений и обнуляет отрицательное — стандарт внутри современных глубоких сетей.' } },
};

const fmt = (n, d = 2) => { const s = Number(n).toFixed(d); return s === `-${(0).toFixed(d)}` ? (0).toFixed(d) : s; };

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .plots { display: grid; grid-template-columns: 3fr 2fr; gap: 10px; }
  @container (max-width: 560px) { .plots { grid-template-columns: 1fr; } .controls { grid-template-columns: 1fr 1fr; } }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  .controls { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px 12px; margin-block-start: 10px; align-items: end; }
  .buttons { display: flex; gap: 10px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 3px; font-size: 0.85rem; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #4cc9f0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #4cc9f0); }
  select { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 5px 8px; }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #4cc9f0); outline-offset: 2px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  .check { display: flex; gap: 6px; align-items: center; }
  .calc { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.85rem; }
  .calc h3 { font-size: 0.85rem; margin: 0 0 4px 0; color: var(--text-muted, #9aa4b2); font-weight: normal; }
  .calc ol { margin: 0; padding-inline-start: 20px; } .calc li { margin: 2px 0; font-variant-numeric: tabular-nums; }
`;

class OfSingleNeuron extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; if (!ACTS.includes(cfg.activation)) cfg.activation = 'sigmoid'; return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _values() { const c = this._cfg, p = [c.w1 * c.x1, c.w2 * c.x2, c.w3 * c.x3], z = p[0] + p[1] + p[2] + c.b; return { p, z, a: F[c.activation](z) }; }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const slider = (k, label, min, max) => `<label><span class="row"><span>${label}</span><output name="${k}">${fmt(c[k])}</output></span><input type="range" name="${k}" min="${min}" max="${max}" step="0.1" value="${c[k]}"></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="plots"><canvas class="net" aria-label="${s.title}" role="img"></canvas><canvas class="act" aria-label="${s.activation}" role="img"></canvas></div>
      <div class="controls">
        ${slider('x1', `${s.x}1`, -2, 2)}${slider('x2', `${s.x}2`, -2, 2)}${slider('x3', `${s.x}3`, -2, 2)}
        <label><span>${s.activation}</span><select name="activation">${ACTS.map((a) => `<option value="${a}" ${c.activation === a ? 'selected' : ''}>${s[a]}</option>`).join('')}</select></label>
        ${slider('w1', `${s.w}1`, -2, 2)}${slider('w2', `${s.w}2`, -2, 2)}${slider('w3', `${s.w}3`, -2, 2)}${slider('b', s.b, -2, 2)}
      </div>
      <div class="buttons"><button type="button" name="random">${s.random}</button><label class="check"><input type="checkbox" name="showCalc" ${c.showCalc ? 'checked' : ''}><span>${s.showCalc}</span></label></div>
      <div class="calc" ${c.showCalc ? '' : 'hidden'}><h3>${s.calcTitle}</h3><ol aria-live="polite"></ol></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="random"]').addEventListener('click', () => { for (const k of ['w1', 'w2', 'w3', 'b']) this._cfg[k] = Math.round((Math.random() * 4 - 2) * 10) / 10; this._render(); this._emit(); });
    this._scheduleDraw();
  }
  _onInput(e) { const { name, value, type, checked } = e.target; this._cfg[name] = type === 'checkbox' ? checked : name === 'activation' ? value : Number(value); const o = this.shadowRoot.querySelector(`output[name="${name}"]`); if (o) o.textContent = fmt(value); if (name === 'showCalc') this.shadowRoot.querySelector('.calc').hidden = !checked; this._scheduleDraw(); this._emit(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _setup(canvas, ratio) { const dpr = window.devicePixelRatio || 1, w = Math.max(200, canvas.clientWidth || 320), h = Math.round(w * ratio); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`; const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h }; }
  _draw() {
    const net = this.shadowRoot.querySelector('canvas.net'); if (!net) return;
    const s = I18N[this._lang], c = this._cfg, v = this._values();
    const css = getComputedStyle(this), col = (n, fb) => css.getPropertyValue(n).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), pos = col('--accent', '#4cc9f0'), neg = col('--accent-3', '#f3722c'), gold = col('--accent-2', '#f9c74f');
    // --- flow diagram ---
    { const { ctx, w, h } = this._setup(net, 0.6); ctx.font = '13px system-ui, sans-serif'; ctx.textBaseline = 'middle';
      const xIn = 0.12 * w, xSum = 0.52 * w, xAct = 0.72 * w, xOut = 0.9 * w, ys = [0.22, 0.5, 0.78].map((f) => f * h), yM = 0.5 * h, r = Math.max(14, Math.min(22, w / 22));
      const xs = [c.x1, c.x2, c.x3], ws = [c.w1, c.w2, c.w3];
      ctx.textAlign = 'center'; ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.fillText(s.inputs, xIn, 0.07 * h); ctx.fillText(s.weights, (xIn + xSum) / 2, 0.07 * h); ctx.fillText(s.sum, xSum, 0.07 * h); ctx.fillText(s.activation, xAct, 0.07 * h); ctx.fillText(s.out, xOut, 0.07 * h);
      xs.forEach((x, i) => { // edge
        ctx.strokeStyle = ws[i] >= 0 ? pos : neg; ctx.lineWidth = 1 + 3 * Math.min(1, Math.abs(ws[i]) / 2); ctx.beginPath(); ctx.moveTo(xIn + r, ys[i]); ctx.lineTo(xSum - r, yM); ctx.stroke();
        const mx = (xIn + r + xSum - r) / 2, my = (ys[i] + yM) / 2 + (i === 1 ? -12 : 0); ctx.fillStyle = ctx.strokeStyle; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`w${i + 1} = ${fmt(ws[i])}`, mx, my - 9);
        ctx.fillStyle = muted; ctx.font = '11px ui-monospace, Consolas, monospace'; ctx.fillText(`w${i + 1}·x${i + 1} = ${fmt(v.p[i])}`, mx, my + 10);
        // input node
        ctx.fillStyle = col('--bg-elev', '#161b22'); ctx.strokeStyle = muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(xIn, ys[i], r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = text; ctx.font = '12px system-ui, sans-serif'; ctx.fillText(`x${i + 1}`, xIn, ys[i] - 7); ctx.fillText(fmt(x), xIn, ys[i] + 7);
      });
      // bias
      ctx.strokeStyle = gold; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(xSum, h - 6); ctx.lineTo(xSum, yM + r); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = gold; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(`b = ${fmt(c.b)}`, xSum + 6, h - 14);
      // sum node
      const node = (x, y, label, val, color) => { ctx.fillStyle = col('--bg-elev', '#161b22'); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * 1.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = text; ctx.textAlign = 'center'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.fillText(label, x, y); ctx.font = '12px ui-monospace, Consolas, monospace'; ctx.fillStyle = gold; ctx.fillText(val, x, y - r * 1.15 - 10); };
      ctx.strokeStyle = muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xSum + r * 1.15, yM); ctx.lineTo(xAct - r * 1.15, yM); ctx.stroke(); ctx.beginPath(); ctx.moveTo(xAct + r * 1.15, yM); ctx.lineTo(xOut - 10, yM); ctx.stroke();
      node(xSum, yM, 'Σ', `z = ${fmt(v.z)}`, text); node(xAct, yM, 'f', s[c.activation].split(' ')[0], text);
      ctx.fillStyle = v.a >= 0.5 ? pos : neg; ctx.font = 'bold 14px ui-monospace, Consolas, monospace'; ctx.textAlign = 'center'; ctx.fillText(`a = ${fmt(v.a)}`, xOut, yM); }
    // --- activation plot ---
    { const act = this.shadowRoot.querySelector('canvas.act'); const { ctx, w, h } = this._setup(act, 0.9); const pad = 22, X = (z) => pad + (z + 4) / 8 * (w - 2 * pad), lo = c.activation === 'tanh' ? -1 : 0, hi = c.activation === 'relu' ? 4 : 1, Y = (a) => h - pad - (a - lo) / (hi - lo) * (h - 2 * pad);
      ctx.strokeStyle = col('--border', '#2a323d'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), pad); ctx.lineTo(X(0), h - pad); ctx.moveTo(pad, Y(0)); ctx.lineTo(w - pad, Y(0)); ctx.stroke();
      ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('z', w - pad + 8, Y(0)); ctx.fillText(`a = ${s[c.activation].split(' ')[0]}(z)`, w / 2, 10); ctx.textAlign = 'right'; ctx.fillText(String(hi), X(0) - 4, pad); ctx.fillText(String(lo), X(0) - 4, h - pad);
      ctx.strokeStyle = gold; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 160; i++) { const z = -4 + 8 * i / 160, a = F[c.activation](z); if (c.activation === 'step' && i === 80) { ctx.lineTo(X(z), Y(0)); ctx.moveTo(X(z), Y(1)); } i ? ctx.lineTo(X(z), Y(Math.min(a, hi))) : ctx.moveTo(X(z), Y(a)); } ctx.stroke();
      const zc = Math.max(-4, Math.min(4, v.z)); ctx.setLineDash([3, 3]); ctx.strokeStyle = muted; ctx.beginPath(); ctx.moveTo(X(zc), Y(0)); ctx.lineTo(X(zc), Y(Math.min(v.a, hi))); ctx.lineTo(X(0), Y(Math.min(v.a, hi))); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = v.a >= 0.5 ? pos : neg; ctx.beginPath(); ctx.arc(X(zc), Y(Math.min(v.a, hi)), 5, 0, Math.PI * 2); ctx.fill(); }
    // --- calculation ---
    const sum = [v.p[0], v.p[1], v.p[2], c.b].map((t, i) => (i === 0 ? fmt(t) : t < 0 ? ` − ${fmt(-t)}` : ` + ${fmt(t)}`)).join(''); // signed terms: "−1.50 − 0.25 − 0.30 + 0.50", never "+ -0.25"
    const vv = { x1: fmt(c.x1), x2: fmt(c.x2), x3: fmt(c.x3), w1: fmt(c.w1), w2: fmt(c.w2), w3: fmt(c.w3), b: fmt(c.b), sum, z: fmt(v.z), a: fmt(v.a, 3), fname: s[c.activation].split(' ')[0], note: s.notes[c.activation] };
    this.shadowRoot.querySelector('.calc ol').innerHTML = s.calc(vv).map((t) => `<li>${t}</li>`).join('');
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfSingleNeuron);
})();
