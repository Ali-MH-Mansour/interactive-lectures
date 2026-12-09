/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-backprop-step> — backpropagation step by step on a 2-2-1 network: forward pass, loss, the output
// error signal δ, the gradients of the output weights, the hidden error signals (chain rule through the
// output weights), the gradients of the hidden weights, then the update θ ← θ − η·∂L/∂θ and the loss after.
// Every stage shows its numbers on the diagram and spells out the arithmetic in the calculation panel.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-backprop-step';

const DEFAULT_CONFIG = Object.freeze({ x1: 0.8, x2: -0.4, target: 1, lr: 1.5, act: 'sigmoid', seed: 3 });
const STAGES = 7, MAXEPOCHS = 400;

const sig = (z) => 1 / (1 + Math.exp(-z));
const ACTS = {
  sigmoid: { f: sig, d: (a) => a * (1 - a), name: 'σ', dname: 'a(1 − a)' },
  tanh: { f: Math.tanh, d: (a) => 1 - a * a, name: 'tanh', dname: '1 − a²' },
};
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function initParams(seed) { const r = rng(seed * 7919 + 17), u = () => Math.round((r() * 2 - 1) * 100) / 100; return { w11: u(), w12: u(), b1: u(), w21: u(), w22: u(), b2: u(), v1: u(), v2: u(), c: u() }; }
const PARAM_KEYS = ['w11', 'w12', 'b1', 'w21', 'w22', 'b2', 'v1', 'v2', 'c'];

// Pure maths — also exported for a Node check.
function forward(p, x1, x2, act) {
  const A = ACTS[act];
  const z1 = p.w11 * x1 + p.w12 * x2 + p.b1, h1 = A.f(z1);
  const z2 = p.w21 * x1 + p.w22 * x2 + p.b2, h2 = A.f(z2);
  const zo = p.v1 * h1 + p.v2 * h2 + p.c, y = sig(zo);
  return { z1, h1, z2, h2, zo, y };
}
function backward(p, x1, x2, t, act, fw) {
  const A = ACTS[act], { h1, h2, y } = fw;
  const L = 0.5 * (y - t) ** 2;
  const dOut = (y - t) * y * (1 - y);
  const gv1 = dOut * h1, gv2 = dOut * h2, gc = dOut;
  const d1 = dOut * p.v1 * A.d(h1), d2 = dOut * p.v2 * A.d(h2);
  const g = { w11: d1 * x1, w12: d1 * x2, b1: d1, w21: d2 * x1, w22: d2 * x2, b2: d2, v1: gv1, v2: gv2, c: gc };
  return { L, dOut, d1, d2, g };
}
function update(p, g, lr) { const q = {}; for (const k of PARAM_KEYS) q[k] = p[k] - lr * g[k]; return q; }

const I18N = {
  en: {
    title: 'Backpropagation, one stage at a time',
    hint: 'A tiny network: two inputs, two hidden neurons, one output. Press Next to walk one training step: forward pass → loss → error signal at the output → gradients of the output weights → error signals of the hidden neurons → gradients of the hidden weights → update. Red numbers are gradients; they appear from the output backwards.',
    x1: 'Input x₁', x2: 'Input x₂', target: 'Target t', lr: 'Learning rate η', act: 'Hidden activation',
    next: 'Next stage', full: 'Whole step', reset: 'Reset weights', epoch: 'step', lossAxis: 'loss per step',
    stage: 'Stage', of: 'of',
    stages: ['Forward pass: every neuron computes z = Σ w·input + b, then a = f(z)', 'Loss: how far the output ŷ is from the target t', 'Error signal at the output: δ_out = (ŷ − t)·ŷ(1 − ŷ)', 'Gradients of the output weights: ∂L/∂v_j = δ_out·h_j,  ∂L/∂c = δ_out', 'Error signals of the hidden neurons (chain rule): δ_j = δ_out·v_j·f′(z_j)', 'Gradients of the hidden weights: ∂L/∂w_ji = δ_j·x_i,  ∂L/∂b_j = δ_j', 'Update every parameter: θ ← θ − η·∂L/∂θ, then the loss after'],
    nextApplies: 'Next applies the update and starts the next step',
    lossBefore: 'loss before', lossAfter: 'loss after', input: 'input', hidden: 'hidden', output: 'output',
  },
  ru: {
    title: 'Обратное распространение ошибки — по одной стадии',
    hint: 'Крошечная сеть: два входа, два скрытых нейрона, один выход. Нажимайте «Следующая стадия», чтобы пройти один шаг обучения: прямой проход → потери → сигнал ошибки на выходе → градиенты выходных весов → сигналы ошибки скрытых нейронов → градиенты скрытых весов → обновление. Красные числа — градиенты; они появляются от выхода назад.',
    x1: 'Вход x₁', x2: 'Вход x₂', target: 'Цель t', lr: 'Скорость обучения η', act: 'Активация скрытого слоя',
    next: 'Следующая стадия', full: 'Весь шаг', reset: 'Сбросить веса', epoch: 'шаг', lossAxis: 'потери по шагам',
    stage: 'Стадия', of: 'из',
    stages: ['Прямой проход: каждый нейрон считает z = Σ w·вход + b, затем a = f(z)', 'Потери: насколько выход ŷ далёк от цели t', 'Сигнал ошибки на выходе: δ_out = (ŷ − t)·ŷ(1 − ŷ)', 'Градиенты выходных весов: ∂L/∂v_j = δ_out·h_j,  ∂L/∂c = δ_out', 'Сигналы ошибки скрытых нейронов (цепное правило): δ_j = δ_out·v_j·f′(z_j)', 'Градиенты скрытых весов: ∂L/∂w_ji = δ_j·x_i,  ∂L/∂b_j = δ_j', 'Обновление всех параметров: θ ← θ − η·∂L/∂θ, затем потери после'],
    nextApplies: '«Следующая стадия» применит обновление и начнёт новый шаг',
    lossBefore: 'потери до', lossAfter: 'потери после', input: 'вход', hidden: 'скрытый', output: 'выход',
  },
};

const fmt = (n, d = 3) => (Number.isFinite(n) ? Number(n).toFixed(d) : '—');
const sgn = (n, d = 3) => (n < 0 ? `(${fmt(n, d)})` : fmt(n, d));

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .plots { display: grid; grid-template-columns: 3fr 1fr; gap: 10px; }
  @container (max-width: 560px) { .plots { grid-template-columns: 1fr; } .controls { grid-template-columns: 1fr 1fr; } }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  .stage { margin-block-start: 8px; font-size: 0.9rem; color: var(--accent-2, #f9c74f); }
  .stage b { color: var(--text, #e6e9ee); font-weight: 600; }
  .calc { margin-block-start: 6px; font-family: ui-monospace, Consolas, monospace; font-size: 0.82rem; white-space: pre-wrap; line-height: 1.45; color: var(--text, #e6e9ee); min-block-size: 4.4em; }
  .calc .g { color: var(--danger, #f94144); } .calc .u { color: var(--accent-2, #f9c74f); } .calc .m { color: var(--text-muted, #9aa4b2); }
  .buttons { display: flex; gap: 6px; flex-wrap: wrap; margin-block-start: 8px; }
  .controls { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-block-start: 10px; align-items: end; }
  label { display: grid; gap: 4px; font-size: 0.88rem; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  select, button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 10px; }
  button { cursor: pointer; } button[name="next"] { border-color: var(--accent, #5a8af0); }
`;

class OfBackpropStep extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._resetWeights(); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._cfg = this._parseConfig(n); this._resetWeights(); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; if (!ACTS[cfg.act]) cfg.act = DEFAULT_CONFIG.act; return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _resetWeights() { this._p = initParams(this._cfg.seed); this._epoch = 0; this._hist = []; this._stage = 0; this._compute(); }
  _compute() {
    const c = this._cfg; this._fw = forward(this._p, c.x1, c.x2, c.act); this._bw = backward(this._p, c.x1, c.x2, c.target, c.act, this._fw);
    this._pNew = update(this._p, this._bw.g, c.lr); this._fwNew = forward(this._pNew, c.x1, c.x2, c.act); this._LNew = 0.5 * (this._fwNew.y - c.target) ** 2;
    if (this._hist.length === 0) this._hist.push(this._bw.L);
  }
  _applyUpdate() { if (this._epoch >= MAXEPOCHS) return; this._p = this._pNew; this._epoch++; this._compute(); this._hist.push(this._bw.L); }
  _next() { if (this._stage < STAGES - 1) this._stage++; else { this._applyUpdate(); this._stage = 0; } this._scheduleDraw(); }
  _full() { this._applyUpdate(); this._stage = STAGES - 1; this._scheduleDraw(); }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const acts = Object.keys(ACTS).map((k) => `<option value="${k}" ${k === c.act ? 'selected' : ''}>${k}</option>`).join('');
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="plots"><canvas class="net" aria-label="${s.title}" role="img"></canvas><canvas class="loss" aria-label="${s.lossAxis}" role="img"></canvas></div>
      <div class="stage" aria-live="polite"></div>
      <div class="calc" aria-live="polite"></div>
      <div class="buttons"><button type="button" name="next">${s.next}</button><button type="button" name="full">${s.full}</button><button type="button" name="reset">${s.reset}</button></div>
      <div class="controls">
        <label><span class="row"><span>${s.x1}</span><output name="x1">${fmt(c.x1, 2)}</output></span><input type="range" name="x1" min="-1" max="1" step="0.1" value="${c.x1}"></label>
        <label><span class="row"><span>${s.x2}</span><output name="x2">${fmt(c.x2, 2)}</output></span><input type="range" name="x2" min="-1" max="1" step="0.1" value="${c.x2}"></label>
        <label><span class="row"><span>${s.target}</span><output name="target">${fmt(c.target, 2)}</output></span><input type="range" name="target" min="0" max="1" step="0.05" value="${c.target}"></label>
        <label><span class="row"><span>${s.lr}</span><output name="lr">${fmt(c.lr, 2)}</output></span><input type="range" name="lr" min="0.1" max="5" step="0.1" value="${c.lr}"></label>
        <label><span class="row"><span>${s.act}</span><output name="act"></output></span><select name="act">${acts}</select></label>
      </div>`;
    const sr = this.shadowRoot, q = (sel) => sr.querySelector(sel);
    for (const k of ['x1', 'x2', 'target', 'lr']) q(`input[name="${k}"]`).addEventListener('input', (e) => { this._cfg[k] = Number(e.target.value); q(`output[name="${k}"]`).textContent = fmt(this._cfg[k], 2); this._compute(); if (k !== 'lr') this._stage = 0; this._scheduleDraw(); this._emit(); });
    q('select[name="act"]').addEventListener('input', (e) => { this._cfg.act = e.target.value; this._compute(); this._stage = 0; this._scheduleDraw(); this._emit(); });
    q('button[name="next"]').addEventListener('click', () => this._next());
    q('button[name="full"]').addEventListener('click', () => this._full());
    q('button[name="reset"]').addEventListener('click', () => { this._resetWeights(); this._scheduleDraw(); });
    this._scheduleDraw();
  }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _setup(canvas, ratio) {
    const dpr = window.devicePixelRatio || 1, w = Math.max(160, canvas.clientWidth || 300), h = Math.round(w * ratio);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h };
  }
  _draw() {
    const sr = this.shadowRoot, netC = sr.querySelector('canvas.net'), lossC = sr.querySelector('canvas.loss'); if (!netC || !lossC) return;
    const s = I18N[this._lang], c = this._cfg, p = this._p, fw = this._fw, bw = this._bw, g = bw.g, st = this._stage, A = ACTS[c.act];
    const css = getComputedStyle(this), col = (n, fb) => css.getPropertyValue(n).trim() || fb;
    const muted = col('--text-muted', '#9aa4b2'), accent = col('--accent', '#5a8af0'), warm = col('--accent-2', '#f9c74f'), red = col('--danger', '#f94144'), border = col('--border', '#2a323d'), text = col('--text', '#e6e9ee'), lossc = col('--accent-3', '#f3722c');
    // ---- network diagram
    { const { ctx, w, h } = this._setup(netC, 0.58), R = Math.max(14, Math.min(20, w / 28));
      const X = [0.11 * w, 0.5 * w, 0.89 * w], Yin = [0.3 * h, 0.7 * h], Yh = [0.3 * h, 0.7 * h], Yo = 0.5 * h;
      const nodes = { x1: [X[0], Yin[0]], x2: [X[0], Yin[1]], h1: [X[1], Yh[0]], h2: [X[1], Yh[1]], y: [X[2], Yo] };
      const edges = [ ['x1', 'h1', 'w11'], ['x2', 'h1', 'w12'], ['x1', 'h2', 'w21'], ['x2', 'h2', 'w22'], ['h1', 'y', 'v1'], ['h2', 'y', 'v2'] ];
      const showOutGrad = st >= 3, showHidGrad = st >= 5, hiOut = st === 3 || st === 4, hiHid = st === 5;
      ctx.font = `${Math.max(10, R * 0.62)}px ui-monospace, Consolas, monospace`; ctx.textBaseline = 'middle';
      for (const [a, b, k] of edges) {
        const [ax, ay] = nodes[a], [bx, by] = nodes[b], isOut = k[0] === 'v';
        const hot = (isOut && hiOut) || (!isOut && hiHid);
        ctx.strokeStyle = hot ? red : border; ctx.lineWidth = hot ? 2.5 : 1.5; ctx.beginPath(); ctx.moveTo(ax + R, ay); ctx.lineTo(bx - R, by); ctx.stroke();
        // weight label at 38 % along, gradient label (red) at 66 %
        const lx = ax + 0.38 * (bx - ax), ly = ay + 0.38 * (by - ay) - 8;
        ctx.fillStyle = st === 6 ? warm : text; ctx.textAlign = 'center';
        ctx.fillText(st === 6 ? `${k} = ${fmt(this._pNew[k], 2)}` : `${k} = ${fmt(p[k], 2)}`, lx, ly);
        if ((isOut && showOutGrad) || (!isOut && showHidGrad)) { ctx.fillStyle = red; ctx.fillText(`∂L/∂${k} = ${fmt(g[k], 3)}`, ax + 0.64 * (bx - ax), ay + 0.64 * (by - ay) + 10); }
      }
      const node = (key, label, value, hot, below) => {
        const [x, y] = nodes[key]; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fillStyle = col('--bg-elev', '#161b22'); ctx.fill(); ctx.lineWidth = hot ? 3 : 1.5; ctx.strokeStyle = hot ? red : accent; ctx.stroke();
        ctx.fillStyle = text; ctx.textAlign = 'center'; ctx.fillText(label, x, y);
        ctx.fillStyle = muted; ctx.font = `${Math.max(9, R * 0.56)}px ui-monospace, Consolas, monospace`; value.forEach((line, i) => ctx.fillText(line, x, y + R + 10 + i * 12));
        if (below) { ctx.fillStyle = red; ctx.fillText(below, x, y - R - 9); }
        ctx.font = `${Math.max(10, R * 0.62)}px ui-monospace, Consolas, monospace`;
      };
      node('x1', 'x₁', [fmt(c.x1, 2)], false);
      node('x2', 'x₂', [fmt(c.x2, 2)], false);
      node('h1', 'h₁', [`z = ${fmt(fw.z1, 2)}`, `a = ${fmt(fw.h1, 3)}`], st === 4, st >= 4 ? `δ₁ = ${fmt(bw.d1, 3)}` : '');
      node('h2', 'h₂', [`z = ${fmt(fw.z2, 2)}`, `a = ${fmt(fw.h2, 3)}`], st === 4, st >= 4 ? `δ₂ = ${fmt(bw.d2, 3)}` : '');
      node('y', 'ŷ', [`z = ${fmt(fw.zo, 2)}`, `ŷ = ${fmt(fw.y, 3)}`, `t = ${fmt(c.target, 2)}`], st === 2, st >= 2 ? `δ_out = ${fmt(bw.dOut, 3)}` : '');
      // bias labels under the hidden/output columns
      ctx.fillStyle = st === 6 ? warm : muted; ctx.textAlign = 'center';
      const pb = st === 6 ? this._pNew : p;
      ctx.fillText(`b₁ = ${fmt(pb.b1, 2)}`, X[1], Yh[0] - R - 24); ctx.fillText(`b₂ = ${fmt(pb.b2, 2)}`, X[1], Yh[1] + R + 46); ctx.fillText(`c = ${fmt(pb.c, 2)}`, X[2], Yo - R - 24);
      if (showHidGrad) { ctx.fillStyle = red; ctx.fillText(`∂L/∂b₁ = ${fmt(g.b1, 3)}`, X[1], Yh[0] - R - 38); ctx.fillText(`∂L/∂b₂ = ${fmt(g.b2, 3)}`, X[1], Yh[1] + R + 60); }
      if (showOutGrad) { ctx.fillStyle = red; ctx.fillText(`∂L/∂c = ${fmt(g.c, 3)}`, X[2], Yo - R - 38); }
      ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(`${s.epoch} ${this._epoch}   L = ${fmt(bw.L, 4)}   f = ${A.name}`, 8, h - 10);
      // backward arrow across the top when a backward stage is shown
      if (st >= 2 && st <= 5) { ctx.strokeStyle = red; ctx.lineWidth = 1.5; const y0 = 12, x0 = st <= 3 ? X[2] : X[1], x1 = st <= 3 ? X[1] : X[0]; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1 + 7, y0 - 4); ctx.moveTo(x1, y0); ctx.lineTo(x1 + 7, y0 + 4); ctx.stroke(); }
    }
    // ---- loss chart
    { const { ctx, w, h } = this._setup(lossC, 1.3), pad = 18, hist = this._hist.map((v) => Math.min(v, 1)), n = Math.max(10, hist.length), maxL = Math.max(0.05, ...hist);
      const sx = (i) => pad + i / (n - 1) * (w - 2 * pad), sy = (v) => h - pad - v / maxL * (h - 2 * pad);
      ctx.strokeStyle = muted; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, h - pad); ctx.lineTo(w - pad, h - pad); ctx.stroke();
      ctx.fillStyle = muted; ctx.font = '10px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(s.lossAxis, pad + 2, pad - 6); ctx.fillText(fmt(maxL, 2), pad + 2, pad + 8);
      ctx.strokeStyle = lossc; ctx.lineWidth = 2; ctx.beginPath(); hist.forEach((v, i) => (i ? ctx.lineTo(sx(i), sy(v)) : ctx.moveTo(sx(i), sy(v)))); ctx.stroke();
      ctx.fillStyle = lossc; ctx.beginPath(); ctx.arc(sx(hist.length - 1), sy(hist.at(-1)), 3, 0, Math.PI * 2); ctx.fill();
      if (st === 6) { ctx.fillStyle = warm; ctx.beginPath(); ctx.arc(sx(Math.min(hist.length, n - 1)), sy(Math.min(this._LNew, 1)), 3, 0, Math.PI * 2); ctx.fill(); }
    }
    // ---- stage title + calculation panel
    sr.querySelector('.stage').innerHTML = `<b>${s.stage} ${st + 1} ${s.of} ${STAGES}.</b> ${s.stages[st]}${st === STAGES - 1 ? ` — <span class="m">${s.nextApplies}</span>` : ''}`;
    sr.querySelector('.calc').innerHTML = this._calcLines(st).join('\n');
    sr.querySelector('output[name="act"]').textContent = '';
  }
  _calcLines(st) {
    const c = this._cfg, p = this._p, fw = this._fw, bw = this._bw, g = bw.g, A = ACTS[c.act], q = this._pNew, s = I18N[this._lang];
    const G = (t) => `<span class="g">${t}</span>`, U = (t) => `<span class="u">${t}</span>`, M = (t) => `<span class="m">${t}</span>`;
    switch (st) {
      case 0: return [
        `z₁ = w11·x₁ + w12·x₂ + b₁ = ${sgn(p.w11, 2)}·${sgn(c.x1, 2)} + ${sgn(p.w12, 2)}·${sgn(c.x2, 2)} + ${sgn(p.b1, 2)} = ${fmt(fw.z1)}    h₁ = ${A.name}(z₁) = ${fmt(fw.h1)}`,
        `z₂ = w21·x₁ + w22·x₂ + b₂ = ${sgn(p.w21, 2)}·${sgn(c.x1, 2)} + ${sgn(p.w22, 2)}·${sgn(c.x2, 2)} + ${sgn(p.b2, 2)} = ${fmt(fw.z2)}    h₂ = ${A.name}(z₂) = ${fmt(fw.h2)}`,
        `z_out = v1·h₁ + v2·h₂ + c = ${sgn(p.v1, 2)}·${fmt(fw.h1)} + ${sgn(p.v2, 2)}·${fmt(fw.h2)} + ${sgn(p.c, 2)} = ${fmt(fw.zo)}    ŷ = σ(z_out) = ${fmt(fw.y)}` ];
      case 1: return [
        `L = ½ (ŷ − t)² = ½ (${fmt(fw.y)} − ${fmt(c.target, 2)})² = ½ · ${fmt((fw.y - c.target) ** 2, 4)} = ${fmt(bw.L, 4)}`,
        M('The whole backward pass answers one question: how does L change when each weight changes a little?') ];
      case 2: return [
        `∂L/∂ŷ = ŷ − t = ${fmt(fw.y)} − ${fmt(c.target, 2)} = ${fmt(fw.y - c.target)}`,
        `∂ŷ/∂z_out = σ′(z_out) = ŷ(1 − ŷ) = ${fmt(fw.y)}·${fmt(1 - fw.y)} = ${fmt(fw.y * (1 - fw.y))}`,
        G(`δ_out = ∂L/∂z_out = (ŷ − t)·ŷ(1 − ŷ) = ${sgn(fw.y - c.target)}·${fmt(fw.y * (1 - fw.y))} = ${fmt(bw.dOut)}`) ];
      case 3: return [
        G(`∂L/∂v1 = δ_out·h₁ = ${sgn(bw.dOut)}·${fmt(fw.h1)} = ${fmt(g.v1)}`),
        G(`∂L/∂v2 = δ_out·h₂ = ${sgn(bw.dOut)}·${fmt(fw.h2)} = ${fmt(g.v2)}`),
        G(`∂L/∂c  = δ_out·1 = ${fmt(g.c)}`),
        M('A weight’s gradient = the error signal of the neuron it feeds × the activation it carries.') ];
      case 4: return [
        `f′(z₁) = ${A.dname} = ${fmt(A.d(fw.h1))}     f′(z₂) = ${fmt(A.d(fw.h2))}`,
        G(`δ₁ = δ_out·v1·f′(z₁) = ${sgn(bw.dOut)}·${sgn(p.v1, 2)}·${fmt(A.d(fw.h1))} = ${fmt(bw.d1)}`),
        G(`δ₂ = δ_out·v2·f′(z₂) = ${sgn(bw.dOut)}·${sgn(p.v2, 2)}·${fmt(A.d(fw.h2))} = ${fmt(bw.d2)}`),
        M('The output’s error travels back through the same weights v, scaled by each neuron’s own slope.') ];
      case 5: return [
        G(`∂L/∂w11 = δ₁·x₁ = ${sgn(bw.d1)}·${sgn(c.x1, 2)} = ${fmt(g.w11)}     ∂L/∂w12 = δ₁·x₂ = ${sgn(bw.d1)}·${sgn(c.x2, 2)} = ${fmt(g.w12)}     ∂L/∂b₁ = δ₁ = ${fmt(g.b1)}`),
        G(`∂L/∂w21 = δ₂·x₁ = ${sgn(bw.d2)}·${sgn(c.x1, 2)} = ${fmt(g.w21)}     ∂L/∂w22 = δ₂·x₂ = ${sgn(bw.d2)}·${sgn(c.x2, 2)} = ${fmt(g.w22)}     ∂L/∂b₂ = δ₂ = ${fmt(g.b2)}`),
        M('Same rule as stage 4: error signal of the neuron fed × the input on the edge.') ];
      default: return [
        U(`v1 ← ${fmt(p.v1, 2)} − ${fmt(c.lr, 1)}·${sgn(g.v1)} = ${fmt(q.v1, 3)}    v2 ← ${fmt(p.v2, 2)} − ${fmt(c.lr, 1)}·${sgn(g.v2)} = ${fmt(q.v2, 3)}    c ← ${fmt(p.c, 2)} − ${fmt(c.lr, 1)}·${sgn(g.c)} = ${fmt(q.c, 3)}`),
        U(`w11 ← ${fmt(q.w11, 3)}  w12 ← ${fmt(q.w12, 3)}  b₁ ← ${fmt(q.b1, 3)}    w21 ← ${fmt(q.w21, 3)}  w22 ← ${fmt(q.w22, 3)}  b₂ ← ${fmt(q.b2, 3)}`),
        `${s.lossBefore} = ${fmt(bw.L, 4)}   →   ${s.lossAfter} = ${fmt(this._LNew, 4)}   (ŷ: ${fmt(fw.y)} → ${fmt(this._fwNew.y)}, t = ${fmt(c.target, 2)})` ];
    }
  }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { forward, backward, update, initParams, ACTS, PARAM_KEYS };
if (typeof customElements !== 'undefined' && !customElements.get(TAG)) customElements.define(TAG, OfBackpropStep);
})();
