/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-xor-problem> — AND, OR and XOR with one neuron, then with a hidden layer: why a single line separates AND and
// OR but not XOR, and how two hidden neurons (two lines) plus an output neuron solve it — by preset or by training.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-xor-problem';

const DEFAULT_CONFIG = Object.freeze({ gate: 'and', hidden: 0, w1: 1, w2: 1, b: -1.5,
  h11: 8, h12: 8, hb1: -4, h21: -8, h22: -8, hb2: 12, v1: 8, v2: 8, c: -12, showRegions: true });
const GATES = { and: [0, 0, 0, 1], or: [0, 1, 1, 1], xor: [0, 1, 1, 0] };
const PTS = [[0, 0], [0, 1], [1, 0], [1, 1]];
const HK = ['h11', 'h12', 'hb1', 'h21', 'h22', 'hb2', 'v1', 'v2', 'c'];
const sig = (z) => 1 / (1 + Math.exp(-z));

const I18N = {
  en: { title: 'AND, OR, XOR: one neuron, then a hidden layer', hint: 'A single neuron draws one straight line and answers 1 on one side. Find weights for AND and OR, then try XOR — no line works. Add a hidden layer: two neurons draw two lines, and the output neuron combines them.',
        gate: 'Gate', and: 'AND', or: 'OR', xor: 'XOR', w: 'w', b: 'b', hidden: 'Hidden neurons', none: 'none (one neuron)', two: '2 (hidden layer)', regions: 'Shade the output', solveAnd: 'Solve AND', solveOr: 'Solve OR', tryXor: 'Try XOR', addHidden: 'Add hidden layer', train: 'Train', reset: 'Reset',
        target: 'target', z: 'z', out: 'output', ok: 'correct', nope: 'wrong', score: (k) => `${k} / 4 correct`, noLine: 'No single line can put (0,1) and (1,0) on one side and (0,0), (1,1) on the other.', solved: 'solved', training: (e, l) => `epoch ${e}, loss ${l}`,
        in: 'inputs', hid: 'hidden', o: 'output', stepNote: 'one neuron: step(z), fires 1 when z ≥ 0', sigNote: 'hidden layer: sigmoid units, output ≥ 0.5 counts as 1' },
  ru: { title: 'AND, OR, XOR: один нейрон, затем скрытый слой', hint: 'Один нейрон проводит одну прямую и отвечает 1 по одну её сторону. Подберите веса для AND и OR, затем попробуйте XOR — ни одна прямая не подходит. Добавьте скрытый слой: два нейрона проводят две прямые, а выходной нейрон их объединяет.',
        gate: 'Функция', and: 'AND', or: 'OR', xor: 'XOR', w: 'w', b: 'b', hidden: 'Скрытые нейроны', none: 'нет (один нейрон)', two: '2 (скрытый слой)', regions: 'Закрасить выход', solveAnd: 'Решить AND', solveOr: 'Решить OR', tryXor: 'Попробовать XOR', addHidden: 'Добавить скрытый слой', train: 'Обучить', reset: 'Сброс',
        target: 'цель', z: 'z', out: 'выход', ok: 'верно', nope: 'ошибка', score: (k) => `${k} / 4 верно`, noLine: 'Ни одна прямая не отделит (0,1) и (1,0) от (0,0) и (1,1).', solved: 'решено', training: (e, l) => `эпоха ${e}, потери ${l}`,
        in: 'входы', hid: 'скрытый', o: 'выход', stepNote: 'один нейрон: step(z), выдаёт 1 при z ≥ 0', sigNote: 'скрытый слой: сигмоидные нейроны, выход ≥ 0.5 считается за 1' },
};
const fmt = (n, d = 1) => { const s = Number(n).toFixed(d); return /^-0\.?0*$/.test(s) ? s.slice(1) : s; };

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .plots { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  @container (max-width: 560px) { .plots { grid-template-columns: 1fr; } .controls { grid-template-columns: 1fr 1fr; } }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  .controls { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr 1fr; gap: 8px 12px; margin-block-start: 10px; align-items: end; }
  .buttons { display: flex; gap: 6px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 3px; font-size: 0.85rem; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #4cc9f0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #4cc9f0); }
  select { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 5px 8px; }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #4cc9f0); outline-offset: 2px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  .check { display: flex; gap: 6px; align-items: center; margin-inline-start: auto; }
  table { margin-block-start: 8px; border-collapse: collapse; font-family: ui-monospace, Consolas, monospace; font-size: 0.85rem; inline-size: 100%; }
  th, td { padding: 3px 6px; border-block-end: 1px solid var(--border, #2a323d); text-align: start; } th { color: var(--text-muted, #9aa4b2); font-weight: normal; }
  .ok { color: var(--accent, #4cc9f0); } .bad { color: var(--accent-3, #f3722c); }
  .status { margin-block-start: 6px; font-size: 0.9rem; min-block-size: 1.2em; } .status .gold { color: var(--accent-2, #f9c74f); }
  .note { color: var(--text-muted, #9aa4b2); font-size: 0.78rem; margin-block-start: 4px; }
`;

class OfXorProblem extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._timer = null; this._epoch = 0; this._loss = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } this._stopTrain(); }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; if (!GATES[cfg.gate]) cfg.gate = 'and'; cfg.hidden = cfg.hidden === 2 ? 2 : 0; return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  // forward pass: returns { z, y, h } ; single neuron = step, hidden network = sigmoid
  _f(x1, x2, c = this._cfg) {
    if (!c.hidden) { const z = c.w1 * x1 + c.w2 * x2 + c.b; return { z, y: z >= 0 ? 1 : 0, p: z >= 0 ? 1 : 0 }; }
    const h1 = sig(c.h11 * x1 + c.h12 * x2 + c.hb1), h2 = sig(c.h21 * x1 + c.h22 * x2 + c.hb2), z = c.v1 * h1 + c.v2 * h2 + c.c, p = sig(z);
    return { z, y: p >= 0.5 ? 1 : 0, p, h: [h1, h2] };
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const slider = (k, label, min, max, step) => `<label><span class="row"><span>${label}</span><output name="${k}">${fmt(c[k])}</output></span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${c[k]}"></label>`;
    const hid = c.hidden === 2;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="plots"><canvas class="plane" aria-label="${s.title}" role="img"></canvas><canvas class="net" aria-label="${s.hidden}" role="img"></canvas></div>
      <div class="controls">
        <label><span>${s.gate}</span><select name="gate">${Object.keys(GATES).map((g) => `<option value="${g}" ${c.gate === g ? 'selected' : ''}>${s[g]}</option>`).join('')}</select></label>
        <label><span>${s.hidden}</span><select name="hidden"><option value="0" ${!hid ? 'selected' : ''}>${s.none}</option><option value="2" ${hid ? 'selected' : ''}>${s.two}</option></select></label>
        ${hid ? '' : slider('w1', `${s.w}1`, -3, 3, 0.5) + slider('w2', `${s.w}2`, -3, 3, 0.5) + slider('b', s.b, -3, 3, 0.5)}
      </div>
      <div class="buttons"><button type="button" name="solveAnd">${s.solveAnd}</button><button type="button" name="solveOr">${s.solveOr}</button><button type="button" name="tryXor">${s.tryXor}</button><button type="button" name="addHidden">${s.addHidden}</button><button type="button" name="train">${s.train}</button><button type="button" name="reset">${s.reset}</button>
        <label class="check"><input type="checkbox" name="showRegions" ${c.showRegions ? 'checked' : ''}><span>${s.regions}</span></label></div>
      <table aria-live="polite"><thead><tr><th>x1</th><th>x2</th><th>${s.target}</th>${hid ? '<th>h1</th><th>h2</th>' : ''}<th>${s.z}</th><th>${s.out}</th><th></th></tr></thead><tbody></tbody></table>
      <div class="status" aria-live="polite"></div><div class="note">${hid ? s.sigNote : s.stepNote}</div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    const q = (n) => this.shadowRoot.querySelector(`button[name="${n}"]`);
    const set = (patch) => { this._stopTrain(); Object.assign(this._cfg, patch); this._render(); this._emit(); };
    q('solveAnd').addEventListener('click', () => set({ gate: 'and', hidden: 0, w1: 1, w2: 1, b: -1.5 }));
    q('solveOr').addEventListener('click', () => set({ gate: 'or', hidden: 0, w1: 1, w2: 1, b: -0.5 }));
    q('tryXor').addEventListener('click', () => set({ gate: 'xor', hidden: 0 }));
    q('addHidden').addEventListener('click', () => { const p = { gate: 'xor', hidden: 2 }; for (const k of HK) p[k] = DEFAULT_CONFIG[k]; set(p); });
    q('train').addEventListener('click', () => this._train());
    q('reset').addEventListener('click', () => set({ ...DEFAULT_CONFIG }));
    this._scheduleDraw();
  }
  _onInput(e) { const { name, value, type, checked } = e.target; this._stopTrain(); if (type === 'checkbox') this._cfg[name] = checked; else if (name === 'gate') this._cfg[name] = value; else this._cfg[name] = Number(value);
    const o = this.shadowRoot.querySelector(`output[name="${name}"]`); if (o) o.textContent = fmt(value); if (name === 'hidden') { this._render(); } else this._scheduleDraw(); this._emit(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _stopTrain() { if (this._timer) { clearInterval(this._timer); this._timer = null; } }
  _train() { // plain gradient descent on the 2-2-1 sigmoid network, cross-entropy loss, from small random weights
    this._stopTrain(); const c = this._cfg; if (c.hidden !== 2) { c.hidden = 2; } for (const k of HK) c[k] = Math.round((Math.random() * 2 - 1) * 10) / 10; this._epoch = 0; this._render();
    const T = GATES[c.gate], lr = 1.5;
    this._timer = setInterval(() => {
      for (let it = 0; it < 40; it++) { const g = {}; for (const k of HK) g[k] = 0; let L = 0;
        PTS.forEach(([x1, x2], i) => { const r = this._f(x1, x2), [h1, h2] = r.h, p = r.p, t = T[i]; L += -(t * Math.log(p + 1e-9) + (1 - t) * Math.log(1 - p + 1e-9));
          const dz = p - t; g.v1 += dz * h1; g.v2 += dz * h2; g.c += dz; const d1 = dz * c.v1 * h1 * (1 - h1), d2 = dz * c.v2 * h2 * (1 - h2);
          g.h11 += d1 * x1; g.h12 += d1 * x2; g.hb1 += d1; g.h21 += d2 * x1; g.h22 += d2 * x2; g.hb2 += d2; });
        for (const k of HK) c[k] = c[k] - lr * g[k] / 4; this._loss = L / 4; this._epoch++; }
      for (const k of HK) c[k] = Math.round(c[k] * 100) / 100;
      this._scheduleDraw(); if (this._epoch >= 4000 || this._loss < 0.02) { this._stopTrain(); this._emit(); }
    }, 50);
  }
  _setup(canvas, ratio) { const dpr = window.devicePixelRatio || 1, w = Math.max(200, canvas.clientWidth || 320), h = Math.round(w * ratio); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`; const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h }; }
  _draw() {
    const plane = this.shadowRoot.querySelector('canvas.plane'); if (!plane) return;
    const s = I18N[this._lang], c = this._cfg, T = GATES[c.gate], hid = c.hidden === 2;
    const css = getComputedStyle(this), col = (n, fb) => css.getPropertyValue(n).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), pos = col('--accent', '#4cc9f0'), neg = col('--accent-3', '#f3722c'), gold = col('--accent-2', '#f9c74f');
    // --- plane ---
    { const { ctx, w, h } = this._setup(plane, 0.85); const pad = 26, X = (x) => pad + (x + 0.5) / 2 * (w - 2 * pad), Y = (y) => h - pad - (y + 0.5) / 2 * (h - 2 * pad);
      if (c.showRegions) { const N = 48; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = -0.5 + 2 * (i + 0.5) / N, y = -0.5 + 2 * (j + 0.5) / N, r = this._f(x, y); ctx.fillStyle = r.y ? pos : neg; ctx.globalAlpha = hid ? 0.08 + 0.22 * Math.abs(r.p - 0.5) * 2 : 0.22; ctx.fillRect(X(x - 1 / N), Y(y + 1 / N), (w - 2 * pad) / N + 1, (h - 2 * pad) / N + 1); } ctx.globalAlpha = 1; }
      ctx.strokeStyle = col('--border', '#2a323d'); ctx.lineWidth = 1; for (const v of [0, 1]) { ctx.beginPath(); ctx.moveTo(X(v), pad); ctx.lineTo(X(v), h - pad); ctx.moveTo(pad, Y(v)); ctx.lineTo(w - pad, Y(v)); ctx.stroke(); }
      ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('x1', w - pad + 10, Y(-0.5) + 2); ctx.fillText('x2', X(-0.5), pad - 10); ctx.fillText('0', X(0), h - pad + 12); ctx.fillText('1', X(1), h - pad + 12); ctx.textAlign = 'right'; ctx.fillText('0', pad - 4, Y(0)); ctx.fillText('1', pad - 4, Y(1));
      const line = (a, b, k, color, dash) => { if (Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9) return; ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.setLineDash(dash); ctx.beginPath(); // a x + b y + k = 0 over the box
        const pts = []; for (const x of [-0.5, 1.5]) if (Math.abs(b) > 1e-9) { const y = -(a * x + k) / b; if (y >= -0.5 && y <= 1.5) pts.push([x, y]); } for (const y of [-0.5, 1.5]) if (Math.abs(a) > 1e-9) { const x = -(b * y + k) / a; if (x > -0.5 && x < 1.5) pts.push([x, y]); }
        if (pts.length >= 2) { ctx.moveTo(X(pts[0][0]), Y(pts[0][1])); ctx.lineTo(X(pts[1][0]), Y(pts[1][1])); ctx.stroke(); } ctx.setLineDash([]); };
      if (hid) { line(c.h11, c.h12, c.hb1, gold, []); line(c.h21, c.h22, c.hb2, gold, [6, 4]); } else line(c.w1, c.w2, c.b, text, []);
      PTS.forEach(([x1, x2], i) => { const r = this._f(x1, x2), good = r.y === T[i]; ctx.fillStyle = T[i] ? pos : neg; ctx.beginPath(); ctx.arc(X(x1), Y(x2), 9, 0, Math.PI * 2); ctx.fill(); if (!good) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(x1), Y(x2), 13, 0, Math.PI * 2); ctx.stroke(); }
        ctx.fillStyle = '#0f1216'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(T[i]), X(x1), Y(x2)); ctx.textBaseline = 'alphabetic'; }); }
    // --- network diagram ---
    { const net = this.shadowRoot.querySelector('canvas.net'); const { ctx, w, h } = this._setup(net, 0.85); ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const r = 16;
      const xi = 0.15 * w, xh = 0.5 * w, xo = 0.85 * w, yi = [0.32 * h, 0.68 * h], yh = [0.3 * h, 0.7 * h], yo = 0.5 * h;
      const edge = (x0, y0, x1, y1, wgt) => { ctx.strokeStyle = wgt >= 0 ? pos : neg; ctx.lineWidth = 1 + 3 * Math.min(1, Math.abs(wgt) / (hid ? 8 : 3)); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.fillStyle = ctx.strokeStyle; ctx.fillText(fmt(wgt), (x0 + x1) / 2, (y0 + y1) / 2 - 9); };
      const node = (x, y, label, color = muted) => { ctx.fillStyle = col('--bg-elev', '#161b22'); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = text; ctx.fillText(label, x, y); };
      ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.fillText(s.in, xi, 0.1 * h); if (hid) ctx.fillText(s.hid, xh, 0.1 * h); ctx.fillText(s.o, xo, 0.1 * h); ctx.font = '12px system-ui, sans-serif';
      if (hid) { edge(xi, yi[0], xh, yh[0], c.h11); edge(xi, yi[1], xh, yh[0], c.h12); edge(xi, yi[0], xh, yh[1], c.h21); edge(xi, yi[1], xh, yh[1], c.h22); edge(xh, yh[0], xo, yo, c.v1); edge(xh, yh[1], xo, yo, c.v2);
        node(xh, yh[0], 'h1', gold); node(xh, yh[1], 'h2', gold); ctx.fillStyle = gold; ctx.fillText(`b = ${fmt(c.hb1)}`, xh, yh[0] - r - 10); ctx.fillText(`b = ${fmt(c.hb2)}`, xh, yh[1] + r + 10); ctx.fillText(`b = ${fmt(c.c)}`, xo, yo + r + 12); }
      else { edge(xi, yi[0], xo, yo, c.w1); edge(xi, yi[1], xo, yo, c.w2); ctx.fillStyle = gold; ctx.fillText(`b = ${fmt(c.b)}`, xo, yo + r + 12); }
      node(xi, yi[0], 'x1'); node(xi, yi[1], 'x2'); node(xo, yo, 'y', text); }
    // --- table + status ---
    let ok = 0; const rows = PTS.map(([x1, x2], i) => { const r = this._f(x1, x2), good = r.y === T[i]; if (good) ok++;
      return `<tr><td>${x1}</td><td>${x2}</td><td>${T[i]}</td>${hid ? `<td>${fmt(r.h[0], 2)}</td><td>${fmt(r.h[1], 2)}</td>` : ''}<td>${fmt(r.z, 2)}</td><td>${r.y}</td><td class="${good ? 'ok' : 'bad'}">${good ? '✓ ' + s.ok : '✗ ' + s.nope}</td></tr>`; }).join('');
    this.shadowRoot.querySelector('tbody').innerHTML = rows;
    const st = this.shadowRoot.querySelector('.status'); let msg = `<span class="${ok === 4 ? 'ok' : 'bad'}">${s.score(ok)}</span>`;
    if (this._timer || (hid && this._loss !== null && this._epoch)) msg += ` · <span class="gold">${s.training(this._epoch, fmt(this._loss, 3))}</span>`;
    if (!hid && c.gate === 'xor') msg += ` — ${s.noLine}`; st.innerHTML = msg;
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfXorProblem);
})();
