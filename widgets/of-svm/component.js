/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-svm> — support vector machine: turn a line by hand and see how wide a street fits around it, then let the
// solver find the widest one. Support vectors are ringed; C prices the points inside the street; the RBF kernel bends it.
// Plain script in an IIFE. No imports, no exports.
(() => {
const TAG = 'of-svm';

const DEFAULT_CONFIG = Object.freeze({ data: 'apart', kernel: 'linear', angle: 0, shift: 0, logC: 2, gamma: 0.3, solved: false, onlySv: false });
const DATA = ['apart', 'outlier', 'ring'], KERNELS = ['linear', 'rbf'];

const I18N = {
  en: { title: 'Support vector machine: the widest street between two classes', hint: 'Turn and slide the line by hand and watch the width of the street around it. Then press Best street: the solver finds the widest one, and the points that hold it are ringed.',
        angle: 'Direction of the line', shift: 'Shift', logC: 'Price of a violation C', gamma: 'Kernel width γ', data: 'Data', apart: 'two groups', outlier: 'two groups + one stray point', ring: 'one group around the other',
        kernel: 'Kernel', linear: 'linear', rbf: 'RBF (curved)', best: 'Best street', onlySv: 'Keep only the support vectors',
        width: 'street width', wrong: 'mistakes', inside: 'inside the street', sv: 'support vectors', of: 'of', hand: 'by hand', solvedL: 'best street' },
  ru: { title: 'Метод опорных векторов: самая широкая полоса между двумя классами', hint: 'Поворачивайте и сдвигайте прямую вручную и следите за шириной полосы вокруг неё. Затем нажмите «Лучшая полоса»: алгоритм найдёт самую широкую, а точки, которые её держат, будут обведены.',
        angle: 'Направление прямой', shift: 'Сдвиг', logC: 'Цена нарушения C', gamma: 'Ширина ядра γ', data: 'Данные', apart: 'две группы', outlier: 'две группы + одна чужая точка', ring: 'одна группа вокруг другой',
        kernel: 'Ядро', linear: 'линейное', rbf: 'RBF (изогнутое)', best: 'Лучшая полоса', onlySv: 'Оставить только опорные векторы',
        width: 'ширина полосы', wrong: 'ошибок', inside: 'внутри полосы', sv: 'опорных векторов', of: 'из', hand: 'вручную', solvedL: 'лучшая полоса' },
};

const fmt = (n, d = 2) => Number(n).toFixed(d);
const fmtC = (l) => { const c = 10 ** l; return c >= 10 ? fmt(c, 0) : c >= 1 ? fmt(c, 1) : fmt(c, 2); };
function hex(c) { const m = /^#?([0-9a-f]{6})$/i.exec(c.trim()); const v = m ? parseInt(m[1], 16) : 0x4cc9f0; return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }

// Fixed synthetic points [x1, x2, class]; class +1 is the accent colour, −1 the third accent.
const APART = [[-2.9, 1.2, -1], [-3.4, -0.4, -1], [-2.2, -1.1, -1], [-1.6, 0.3, -1], [-2.4, 0.4, -1], [-3.0, -1.9, -1], [-1.7, -1.6, -1], [-3.9, 0.7, -1], [-2.5, 2.0, -1], [-1.9, -2.6, -1],
  [2.1, 1.6, 1], [1.5, 1.8, 1], [2.9, 0.6, 1], [1.2, 0.1, 1], [3.3, 2.0, 1], [2.4, 2.9, 1], [1.2, 3.1, 1], [3.8, 1.1, 1], [2.6, -0.7, 1], [0.6, 2.6, 1]];
const STRAY = [0.7, 0.9, -1];
const RING = [[0.2, 0.3, -1], [-0.7, 0.5, -1], [0.8, -0.4, -1], [-0.3, -0.8, -1], [0.5, 1.0, -1], [-1.1, -0.2, -1], [1.1, 0.5, -1], [0.1, -1.2, -1],
  [3.0, 0.4, 1], [2.5, 1.9, 1], [1.2, 2.9, 1], [-0.5, 3.2, 1], [-2.1, 2.3, 1], [-3.0, 0.9, 1], [-3.1, -0.8, 1], [-2.2, -2.2, 1], [-0.8, -3.1, 1], [0.9, -2.9, 1], [2.3, -2.1, 1], [3.2, -0.9, 1]];
const points = (name) => (name === 'ring' ? RING : name === 'outlier' ? [...APART, STRAY] : APART);

const kernel = (type, g) => (type === 'rbf' ? (a, b) => Math.exp(-g * ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)) : (a, b) => a[0] * b[0] + a[1] * b[1]);

// Dual soft-margin problem, solved by repeatedly correcting the pair of points that breaks the conditions most (SMO).
function solve(P, C, K) {
  const n = P.length, y = P.map((p) => p[2]), a = new Float64Array(n), g = new Float64Array(n).fill(-1), Q = P.map((p) => P.map((q) => p[2] * q[2] * K(p, q)));
  let hi = 0, lo = 0;
  for (let it = 0; it < 50000; it++) {
    let i = -1, j = -1; hi = -Infinity; lo = Infinity;
    for (let t = 0; t < n; t++) {
      const v = -y[t] * g[t];
      if ((y[t] > 0 ? a[t] < C : a[t] > 0) && v > hi) { hi = v; i = t; }
      if ((y[t] > 0 ? a[t] > 0 : a[t] < C) && v < lo) { lo = v; j = t; }
    }
    if (i < 0 || j < 0 || hi - lo < 1e-6) break;
    const curve = Math.max(1e-12, Q[i][i] + Q[j][j] - 2 * y[i] * y[j] * Q[i][j]);
    let d = (hi - lo) / curve; // move along y_i·a_i up, y_j·a_j down, inside the box [0, C]
    d = Math.min(d, y[i] > 0 ? C - a[i] : a[i], y[j] > 0 ? a[j] : C - a[j]);
    a[i] += y[i] * d; a[j] -= y[j] * d;
    for (let t = 0; t < n; t++) g[t] += (Q[t][i] * y[i] - Q[t][j] * y[j]) * d;
  }
  const b = (hi + lo) / 2, sv = []; for (let t = 0; t < n; t++) if (a[t] > 1e-6 * C) sv.push(t);
  const f = (x) => { let s = b; for (const t of sv) s += a[t] * y[t] * K(P[t], x); return s; };
  let w = null; if (K([1, 0], [1, 0]) === 1 && K([2, 0], [2, 0]) === 4) { w = [0, 0]; for (const t of sv) { w[0] += a[t] * y[t] * P[t][0]; w[1] += a[t] * y[t] * P[t][1]; } }
  return { a, b, sv, f, w };
}

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  .controls { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-block-start: 10px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr 1fr; } }
  .buttons { display: flex; gap: 12px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 4px; font-size: 0.9rem; } .buttons label { grid-template-columns: auto auto; align-items: center; gap: 6px; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input:disabled { opacity: 0.4; }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  button, select { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  .readout { margin-block-start: 8px; font-family: ui-monospace, Consolas, monospace; color: var(--accent-2, #f9c74f); display: flex; gap: 20px; flex-wrap: wrap; }
`;

class OfSvm extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._update(); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._cfg = this._parseConfig(n); this._update(); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = Number.isFinite(v) ? Number(fmt(v, 3)) : v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try {
      const obj = JSON.parse(raw), cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      if (!DATA.includes(cfg.data)) cfg.data = DEFAULT_CONFIG.data; if (!KERNELS.includes(cfg.kernel)) cfg.kernel = DEFAULT_CONFIG.kernel; return cfg;
    } catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  // One state object for both cases: f(x) is 0 on the line and ±1 on the edges of the street.
  _update() {
    const c = this._cfg, P = points(c.data), K = kernel(c.kernel, c.gamma), C = 10 ** c.logC; this._pts = P;
    if (c.solved) {
      let m = solve(P, C, K), ring = m.sv; if (c.onlySv) { const keep = m.sv; m = solve(keep.map((t) => P[t]), C, K); }
      const len = m.w ? Math.hypot(m.w[0], m.w[1]) : 0, flat = m.w && len < 1e-3; // flat: no line helps, every point gets the same answer
      this._f = m.f; this._ring = new Set(flat ? [] : ring); this._width = m.w ? (flat ? 0 : 2 / len) : null;
      if (m.w && !flat) { let deg = Math.atan2(m.w[1], m.w[0]) * 180 / Math.PI; c.angle = Math.round(deg); c.shift = Math.round(-m.b / len * 20) / 20; }
    } else {
      const t = c.angle * Math.PI / 180, dist = (p) => Math.cos(t) * p[0] + Math.sin(t) * p[1] - c.shift, gap = P.map((p) => p[2] * dist(p)), m = Math.min(...gap);
      this._width = m > 0 ? 2 * m : 0; this._f = (p) => dist(p) / (m > 0 ? m : 1); this._ring = new Set(m > 0 ? gap.map((g, i) => (g < m + 0.02 ? i : -1)).filter((i) => i >= 0) : []);
    }
    const vals = P.map((p) => p[2] * this._f(p)); this._wrong = vals.filter((v) => v < 0).length; this._inside = this._width === 0 ? 0 : vals.filter((v) => v < 1 - 1e-3).length;
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const sl = (k, min, max, step, text) => `<label><span class="row"><span>${s[k]}</span><output name="${k}">${text}</output></span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${c[k]}"></label>`;
    const sel = (k, list) => `<label><span>${s[k]}</span><select name="${k}">${list.map((v) => `<option value="${v}" ${c[k] === v ? 'selected' : ''}>${s[v]}</option>`).join('')}</select></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <div class="controls">${sl('angle', -90, 90, 1, '')}${sl('shift', -4, 4, 0.05, '')}${sl('logC', -2, 3, 0.25, '')}${sl('gamma', 0.05, 3, 0.05, '')}</div>
      <div class="buttons"><button type="button" name="best">${s.best}</button>${sel('data', DATA)}${sel('kernel', KERNELS)}<label><input type="checkbox" name="onlySv" ${c.onlySv ? 'checked' : ''}><span>${s.onlySv}</span></label></div>
      <div class="readout" aria-live="polite"><span class="r-mode"></span><span class="r-width"></span><span class="r-wrong"></span><span class="r-inside"></span><span class="r-sv"></span></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="best"]').addEventListener('click', () => { this._cfg.solved = true; this._changed(); });
    this._sync(); this._scheduleDraw();
  }
  _onInput(e) {
    const { name, type } = e.target, c = this._cfg; c[name] = type === 'checkbox' ? e.target.checked : type === 'range' ? Number(e.target.value) : e.target.value;
    if (name === 'angle' || name === 'shift') { c.solved = false; c.kernel = 'linear'; c.onlySv = false; } else if (name !== 'data') c.solved = true; // C, γ, kernel and the filter belong to the solver
    this._changed();
  }
  _changed() { this._update(); this._sync(); this._scheduleDraw(); this._emit(); }
  _sync() {
    const c = this._cfg, q = (k) => this.shadowRoot.querySelector(k), out = (k, t) => { q(`output[name="${k}"]`).textContent = t; };
    for (const k of ['angle', 'shift', 'logC', 'gamma']) if (Number(q(`input[name="${k}"]`).value) !== c[k]) q(`input[name="${k}"]`).value = String(c[k]);
    out('angle', `${c.angle}°`); out('shift', fmt(c.shift)); out('logC', fmtC(c.logC)); out('gamma', fmt(c.gamma));
    q('select[name="data"]').value = c.data; q('select[name="kernel"]').value = c.kernel; q('input[name="onlySv"]').checked = c.onlySv; q('input[name="gamma"]').disabled = c.kernel !== 'rbf';
  }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, dpr = window.devicePixelRatio || 1, f = this._f, P = this._pts;
    const w = Math.max(280, canvas.clientWidth || this.clientWidth || 320), h = Math.round(w * 0.6);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(this), col = (n, fb) => css.getPropertyValue(n).trim() || fb;
    const grid = col('--border', '#2a323d'), axis = col('--text-muted', '#9aa4b2'), cA = col('--accent-3', '#f3722c'), cB = col('--accent', '#5a8af0'), bad = col('--danger', '#f94144'), mark = col('--accent-2', '#f9c74f'), bg = col('--bg', '#0f1216');
    // the same scale on both axes, so that a right angle and the width of the street look right
    const pad = 16, k = (h - 2 * pad) / 8, sx = (x) => w / 2 + x * k, sy = (y) => h / 2 - y * k, X = (px) => (px - w / 2) / k, Y = (py) => (h / 2 - py) / k;
    ctx.clearRect(0, 0, w, h);
    const G = 96, GH = Math.round(G * h / w), off = document.createElement('canvas'); off.width = G; off.height = GH; const octx = off.getContext('2d'), img = octx.createImageData(G, GH), A = hex(cA), B = hex(cB), Z = hex(bg);
    for (let j = 0; j < GH; j++) for (let i = 0; i < G; i++) { const v = f([X((i + 0.5) / G * w), Y((j + 0.5) / GH * h)]), a = this._width === 0 ? 0.28 : 0.1 + 0.26 * Math.min(1, Math.abs(v)) ** 3, q = v > 0 ? B : A, o = (j * G + i) * 4; for (let t = 0; t < 3; t++) img.data[o + t] = Z[t] * (1 - a) + q[t] * a; img.data[o + 3] = 255; }
    octx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, w, h);
    ctx.strokeStyle = grid; ctx.lineWidth = 1; for (let x = -9; x <= 9; x++) { if (sx(x) < 0 || sx(x) > w) continue; ctx.beginPath(); ctx.moveTo(sx(x), 0); ctx.lineTo(sx(x), h); ctx.stroke(); } for (let y = -5; y <= 5; y++) { ctx.beginPath(); ctx.moveTo(0, sy(y)); ctx.lineTo(w, sy(y)); ctx.stroke(); }
    ctx.strokeStyle = axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, sy(0)); ctx.lineTo(w, sy(0)); ctx.moveTo(sx(0), 0); ctx.lineTo(sx(0), h); ctx.stroke();
    this._level(ctx, f, 0, w, h, X, Y); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.setLineDash([]); ctx.stroke();
    if (this._width !== 0) for (const v of [-1, 1]) { this._level(ctx, f, v, w, h, X, Y); ctx.strokeStyle = v > 0 ? cB : cA; ctx.lineWidth = 2; ctx.stroke(); }
    P.forEach((p, i) => {
      const x = sx(p[0]), y = sy(p[1]), ring = this._ring.has(i), r = Math.max(4, w / 170); ctx.globalAlpha = c.onlySv && c.solved && !ring ? 0.18 : 1;
      ctx.fillStyle = p[2] > 0 ? cB : cA; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      if (ring) { ctx.strokeStyle = mark; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.stroke(); }
      if (p[2] * f(p) < 0) { ctx.strokeStyle = bad; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); }
      ctx.globalAlpha = 1;
    });
    const q = (n, t) => { this.shadowRoot.querySelector(n).textContent = t; };
    q('.r-mode', c.solved ? s.solvedL : s.hand); q('.r-width', this._width === null ? '' : `${s.width} = ${fmt(this._width)}`); q('.r-wrong', `${s.wrong}: ${this._wrong}`);
    q('.r-inside', c.solved ? `${s.inside}: ${this._inside}` : ''); q('.r-sv', c.solved ? `${s.sv}: ${this._ring.size} ${s.of} ${P.length}` : '');
  }
  // Path of the curve f = v by marching squares; for a linear f this is a straight line.
  _level(ctx, f, v, w, h, X, Y) {
    const N = 80, M = Math.round(N * h / w), dx = w / N, dy = h / M, val = []; for (let j = 0; j <= M; j++) { val.push([]); for (let i = 0; i <= N; i++) val[j].push(f([X(i * dx), Y(j * dy)]) - v); }
    ctx.beginPath();
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const a = val[j][i], b = val[j][i + 1], c = val[j + 1][i + 1], d = val[j + 1][i], p = [], cut = (m, n) => m / (m - n);
      if (a > 0 !== b > 0) p.push([(i + cut(a, b)) * dx, j * dy]); if (b > 0 !== c > 0) p.push([(i + 1) * dx, (j + cut(b, c)) * dy]);
      if (d > 0 !== c > 0) p.push([(i + cut(d, c)) * dx, (j + 1) * dy]); if (a > 0 !== d > 0) p.push([i * dx, (j + cut(a, d)) * dy]);
      for (let t = 0; t + 1 < p.length; t += 2) { ctx.moveTo(p[t][0], p[t][1]); ctx.lineTo(p[t + 1][0], p[t + 1][1]); }
    }
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfSvm);
if (typeof module !== 'undefined' && module.exports) module.exports = { solve, kernel, points };
})();
