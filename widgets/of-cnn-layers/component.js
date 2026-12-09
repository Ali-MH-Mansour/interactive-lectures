/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-cnn-layers> — a small convolutional network layer by layer: a 12 × 12 drawn image goes through conv 3×3 + ReLU →
// max-pool 2×2 → conv 3×3 (pad 1) + ReLU → max-pool 2×2 → flatten → four class scores. Every feature map is drawn; clicking
// a cell in any map lights up the input patch it depends on (its receptive field). Conv-1 filters are hand-set edge
// detectors, conv-2 filters are fixed seeded random weights, the dense layer is a template matcher built from the four
// clean presets — nothing is trained in the browser; the widget is about the mechanism and the growing receptive field.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-cnn-layers';
const N = 12, CLASSES = ['x', 'o', 'plus', 'minus'], GLYPH = { x: 'X', o: 'O', plus: '+', minus: '−' };
const PRESETS = [...CLASSES, 'blank', 'custom'];
const K1 = [ // hand-set 3 × 3 edge detectors: vertical, horizontal, diagonal /, diagonal \
  [-1, 0, 1, -1, 0, 1, -1, 0, 1], [-1, -1, -1, 0, 0, 0, 1, 1, 1], [0, 1, 1, -1, 0, 1, -1, -1, 0], [1, 1, 0, 1, 0, -1, 0, -1, -1],
];
const K1_NAMES = { en: ['vertical', 'horizontal', 'diagonal /', 'diagonal \\'], ru: ['вертикаль', 'горизонталь', 'диагональ /', 'диагональ \\'] };
const DEFAULT_CONFIG = Object.freeze({ preset: 'x', img: '', f1: 3, f2: 3, seed: 1, pick: 'c2.0.2.2' });

const I18N = {
  en: { title: 'A CNN layer by layer', hint: 'Draw on the 12 × 12 image or pick a shape and follow it through the network: three edge filters, ReLU, max pooling, a second convolution, pooling again, flattening, scores. Click any cell of any map to see the patch of the input it depends on — the receptive field grows with depth.',
        preset: 'Image', x: 'X', o: 'O', plus: 'plus', minus: 'minus', blank: 'blank', custom: 'drawn', f1: 'Filters, conv 1', f2: 'Filters, conv 2', clear: 'Clear', shift: 'Shift →', noise: 'Noise',
        input: 'input 12×12', c1: 'conv 1 + ReLU', p1: 'pool 1', c2: 'conv 2 + ReLU', p2: 'pool 2', flat: 'flat', scores: 'scores', layer: { input: 'input', c1: 'conv 1', p1: 'pool 1', c2: 'conv 2', p2: 'pool 2', flat: 'flatten' },
        shapes: (f1, f2) => `12×12×1 → conv 3×3 (${f1} filters) + ReLU → 10×10×${f1} → pool 2×2 → 5×5×${f1} → conv 3×3, p = 1 (${f2} filters) + ReLU → 5×5×${f2} → pool 2×2 → 2×2×${f2} → flatten ${4 * f2} → 4 scores`,
        params: (f1, f2) => `parameters: conv 1 = ${f1}·(9 + 1) = ${f1 * 10} · conv 2 = ${f2}·(9·${f1} + 1) = ${f2 * (9 * f1 + 1)} · dense = 4·(${4 * f2} + 1) = ${4 * (4 * f2 + 1)} · pooling = 0 · total ${f1 * 10 + f2 * (9 * f1 + 1) + 4 * (4 * f2 + 1)}`,
        pick: (L, m, i, j, v, r0, r1, c0, c1) => `${L} map ${m + 1}, cell (${i + 1}, ${j + 1}) = ${v} — receptive field: input rows ${r0 + 1}–${r1 + 1}, cols ${c0 + 1}–${c1 + 1} (${r1 - r0 + 1}×${c1 - c0 + 1} of 12×12)`,
        pickFlat: (k, v, m, i, j) => `flatten[${k + 1}] = ${v} — this is pool-2 map ${m + 1}, cell (${i + 1}, ${j + 1})`,
        score: (parts, best) => `scores (softmax over cosine similarity to the four clean shapes): ${parts} → ${best}`,
        none: 'click a cell in any map to see its value and receptive field' },
  ru: { title: 'Свёрточная сеть слой за слоем', hint: 'Нарисуйте что-нибудь на изображении 12 × 12 или выберите фигуру и проследите путь через сеть: три фильтра краёв, ReLU, max-пулинг, вторая свёртка, снова пулинг, разворачивание, оценки. Щёлкните любую ячейку любой карты — подсветится участок входа, от которого она зависит: рецептивное поле растёт с глубиной.',
        preset: 'Изображение', x: 'X', o: 'O', plus: 'плюс', minus: 'минус', blank: 'пусто', custom: 'нарисовано', f1: 'Фильтров, conv 1', f2: 'Фильтров, conv 2', clear: 'Очистить', shift: 'Сдвиг →', noise: 'Шум',
        input: 'вход 12×12', c1: 'conv 1 + ReLU', p1: 'pool 1', c2: 'conv 2 + ReLU', p2: 'pool 2', flat: 'вектор', scores: 'оценки', layer: { input: 'вход', c1: 'conv 1', p1: 'pool 1', c2: 'conv 2', p2: 'pool 2', flat: 'развёртка' },
        shapes: (f1, f2) => `12×12×1 → conv 3×3 (${f1} фильтра) + ReLU → 10×10×${f1} → pool 2×2 → 5×5×${f1} → conv 3×3, p = 1 (${f2} фильтра) + ReLU → 5×5×${f2} → pool 2×2 → 2×2×${f2} → развёртка ${4 * f2} → 4 оценки`,
        params: (f1, f2) => `параметров: conv 1 = ${f1}·(9 + 1) = ${f1 * 10} · conv 2 = ${f2}·(9·${f1} + 1) = ${f2 * (9 * f1 + 1)} · полносвязный = 4·(${4 * f2} + 1) = ${4 * (4 * f2 + 1)} · пулинг = 0 · всего ${f1 * 10 + f2 * (9 * f1 + 1) + 4 * (4 * f2 + 1)}`,
        pick: (L, m, i, j, v, r0, r1, c0, c1) => `${L}, карта ${m + 1}, ячейка (${i + 1}, ${j + 1}) = ${v} — рецептивное поле: строки входа ${r0 + 1}–${r1 + 1}, столбцы ${c0 + 1}–${c1 + 1} (${r1 - r0 + 1}×${c1 - c0 + 1} из 12×12)`,
        pickFlat: (k, v, m, i, j) => `развёртка[${k + 1}] = ${v} — это карта ${m + 1} слоя pool 2, ячейка (${i + 1}, ${j + 1})`,
        score: (parts, best) => `оценки (softmax по косинусной близости к четырём чистым фигурам): ${parts} → ${best}`,
        none: 'щёлкните ячейку любой карты, чтобы увидеть её значение и рецептивное поле' },
};
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const fmt = (n) => Number(n).toFixed(2).replace(/\.?0+$/, '') || '0';
function shape(name) { const g = Array.from({ length: N }, () => Array(N).fill(0));
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    if (name === 'x') g[i][j] = (Math.abs(i - j) <= 1 || Math.abs(i + j - (N - 1)) <= 1) && i > 0 && i < N - 1 ? 1 : 0;
    else if (name === 'o') { const d = Math.hypot(i - 5.5, j - 5.5); g[i][j] = d >= 3.2 && d <= 5.2 ? 1 : 0; }
    else if (name === 'plus') g[i][j] = ((i === 5 || i === 6) && j >= 2 && j <= 9) || ((j === 5 || j === 6) && i >= 2 && i <= 9) ? 1 : 0;
    else if (name === 'minus') g[i][j] = (i === 5 || i === 6) && j >= 2 && j <= 9 ? 1 : 0; }
  return g; }
function conv(maps, kernels, pad) { // maps: [C][h][w]; kernels: [F][C*9] ; valid or pad 1; ReLU applied
  const C = maps.length, h = maps[0].length, w = maps[0][0].length, oh = h + 2 * pad - 2, ow = w + 2 * pad - 2, out = [];
  for (const k of kernels) { const m = []; for (let i = 0; i < oh; i++) { const row = []; for (let j = 0; j < ow; j++) { let s = 0;
    for (let c = 0; c < C; c++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const y = i + a - pad, x = j + b - pad; if (y < 0 || x < 0 || y >= h || x >= w) continue; s += k[c * 9 + a * 3 + b] * maps[c][y][x]; }
    row.push(Math.max(0, s)); } m.push(row); } out.push(m); } return out; }
function pool(maps) { return maps.map((m) => { const oh = Math.floor(m.length / 2), ow = Math.floor(m[0].length / 2), o = []; for (let i = 0; i < oh; i++) { const row = []; for (let j = 0; j < ow; j++) row.push(Math.max(m[2 * i][2 * j], m[2 * i][2 * j + 1], m[2 * i + 1][2 * j], m[2 * i + 1][2 * j + 1])); o.push(row); } return o; }); }
function k2set(f1, f2, seed) { const r = rng(seed * 2654435761 + 97), out = []; for (let f = 0; f < f2; f++) { const k = []; for (let q = 0; q < f1 * 9; q++) k.push(Math.round((r() - 0.5) * 2 * 100) / 100); const mean = k.reduce((a, b) => a + b, 0) / k.length; out.push(k.map((v) => Math.round((v - mean) * 100) / 100)); } return out; }
function forward(img, f1, f2, seed) { const c1 = conv([img], K1.slice(0, f1), 0), p1 = pool(c1), c2 = conv(p1, k2set(f1, f2, seed), 1), p2 = pool(c2), flat = p2.flatMap((m) => m.flatMap((r) => r)); return { c1, p1, c2, p2, flat }; }
const cos = (a, b) => { let d = 0, na = 0, nb = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; } return na && nb ? d / Math.sqrt(na * nb) : 0; };
// receptive field of cell (i, j) of a layer, as input [r0, r1, c0, c1]
function rf(layer, i, j) { let r0 = i, r1 = i, c0 = j, c1 = j; const steps = { input: [], c1: ['c1'], p1: ['p1', 'c1'], c2: ['c2', 'p1', 'c1'], p2: ['p2', 'c2', 'p1', 'c1'] }[layer];
  for (const st of steps) { if (st === 'p2' || st === 'p1') { r0 = 2 * r0; r1 = 2 * r1 + 1; c0 = 2 * c0; c1 = 2 * c1 + 1; }
    else if (st === 'c2') { r0 = Math.max(0, r0 - 1); r1 = Math.min(4, r1 + 1); c0 = Math.max(0, c0 - 1); c1 = Math.min(4, c1 + 1); }
    else { r1 = r1 + 2; c1 = c1 + 2; } }
  return [Math.max(0, r0), Math.min(N - 1, r1), Math.max(0, c0), Math.min(N - 1, c1)]; }

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); cursor: crosshair; touch-action: none; }
  .controls { display: grid; grid-template-columns: 1.2fr 1fr 1fr auto; gap: 8px 12px; margin-block-start: 10px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr 1fr; } }
  .buttons { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
  label { display: grid; gap: 3px; font-size: 0.85rem; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  select { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 5px 8px; }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  .read { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.82rem; font-family: ui-monospace, Consolas, monospace; display: grid; gap: 3px; overflow-wrap: anywhere; }
  .read .gold { color: var(--accent-2, #f9c74f); }
  .read .muted { color: var(--text-muted, #9aa4b2); }
  .read .acc { color: var(--accent, #5a8af0); }
`;

class OfCnnLayers extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._onInput = this._onInput.bind(this); this._paint = null; }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._makeImg(); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._cfg = this._parseConfig(n); this._makeImg(); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) { if (k === 'img') { if (this._cfg.preset === 'custom') out.img = this._img.map((r) => r.join('')).join(''); } else if (v !== DEFAULT_CONFIG[k]) out[k] = v; } return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      if (!PRESETS.includes(cfg.preset)) cfg.preset = 'x'; if (cfg.img && /^[01]{144}$/.test(cfg.img)) cfg.preset = 'custom'; else if (cfg.preset === 'custom') cfg.preset = 'blank', cfg.img = '';
      cfg.f1 = Math.min(4, Math.max(2, Math.round(cfg.f1))); cfg.f2 = Math.min(4, Math.max(2, Math.round(cfg.f2))); if (!/^(c1|p1|c2|p2|flat)\.\d+\.\d+\.\d+$|^$/.test(cfg.pick)) cfg.pick = DEFAULT_CONFIG.pick; return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _makeImg() { const c = this._cfg; if (c.preset === 'custom' && c.img) { this._img = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => Number(c.img[i * N + j]))); } else this._img = shape(c.preset === 'blank' || c.preset === 'custom' ? '' : c.preset); }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <div class="controls">
        <label><span>${s.preset}</span><select name="preset">${PRESETS.map((x) => `<option value="${x}" ${c.preset === x ? 'selected' : ''} ${x === 'custom' && c.preset !== 'custom' ? 'disabled' : ''}>${s[x]}</option>`).join('')}</select></label>
        <label><span class="row"><span>${s.f1}</span><output name="f1">${c.f1}</output></span><input type="range" name="f1" min="2" max="4" step="1" value="${c.f1}"></label>
        <label><span class="row"><span>${s.f2}</span><output name="f2">${c.f2}</output></span><input type="range" name="f2" min="2" max="4" step="1" value="${c.f2}"></label>
        <div class="buttons"><button type="button" name="clear">${s.clear}</button><button type="button" name="shift">${s.shift}</button><button type="button" name="noise">${s.noise}</button></div>
      </div>
      <div class="read" aria-live="polite"><span class="muted shapes"></span><span class="muted params"></span><span class="gold pick"></span><span class="acc score"></span></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="clear"]').addEventListener('click', () => { this._img = shape(''); this._custom(); });
    this.shadowRoot.querySelector('button[name="shift"]').addEventListener('click', () => { this._img = this._img.map((r) => [0, ...r.slice(0, N - 1)]); this._custom(); });
    this.shadowRoot.querySelector('button[name="noise"]').addEventListener('click', () => { this._cfg.seed += 1; const r = rng(this._cfg.seed * 31 + 5); for (let q = 0; q < 6; q++) { const i = Math.floor(r() * N), j = Math.floor(r() * N); this._img[i][j] = 1 - this._img[i][j]; } this._custom(); });
    const cv = this.shadowRoot.querySelector('canvas');
    cv.addEventListener('pointerdown', (e) => this._down(e)); cv.addEventListener('pointermove', (e) => this._move(e)); cv.addEventListener('pointerup', () => { this._paint = null; }); cv.addEventListener('pointerleave', () => { this._paint = null; });
    this._scheduleDraw();
  }
  _custom() { this._cfg.preset = 'custom'; const sel = this.shadowRoot.querySelector('select[name="preset"]'); sel.querySelector('option[value="custom"]').disabled = false; sel.value = 'custom'; this._scheduleDraw(); this._emit(); }
  _onInput(e) { const { name, value } = e.target; if (name === 'preset') { this._cfg.preset = value; this._makeImg(); } else { this._cfg[name] = Number(value); this.shadowRoot.querySelector(`output[name="${name}"]`).textContent = value; }
    const [L, m] = this._cfg.pick.split('.'); if ((L === 'c1' || L === 'p1') && Number(m) >= this._cfg.f1) this._cfg.pick = `${L}.0.0.0`; if ((L === 'c2' || L === 'p2') && Number(m) >= this._cfg.f2) this._cfg.pick = `${L}.0.0.0`; if (L === 'flat' && Number(m) >= 4 * this._cfg.f2) this._cfg.pick = 'flat.0.0.0';
    this._scheduleDraw(); this._emit(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _hit(e) { const g = this._geom; if (!g) return null; const rect = e.target.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
    for (const b of g) { const j = Math.floor((x - b.x) / b.cell), i = Math.floor((y - b.y) / b.cell); if (i >= 0 && j >= 0 && i < b.rows && j < b.cols) return { ...b, i, j }; } return null; }
  _down(e) { const h = this._hit(e); if (!h) return; e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId);
    if (h.layer === 'input') { this._paint = 1 - this._img[h.i][h.j]; this._img[h.i][h.j] = this._paint; this._custom(); return; }
    this._cfg.pick = `${h.layer}.${h.idx}.${h.i}.${h.j}`; this._scheduleDraw(); this._emit(); }
  _move(e) { if (this._paint === null) return; const h = this._hit(e); if (!h || h.layer !== 'input' || this._img[h.i][h.j] === this._paint) return; this._img[h.i][h.j] = this._paint; this._scheduleDraw(); }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, dpr = window.devicePixelRatio || 1;
    const w = Math.max(300, canvas.clientWidth || this.clientWidth || 320), h = Math.round(w * 0.56); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), accent = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), border = col('--border', '#2a323d');
    const F = forward(this._img, c.f1, c.f2, c.seed), top = 30, H = h - top - 14, geom = [];
    const colX = { input: [0.015, 0.235], c1: [0.265, 0.415], p1: [0.44, 0.535], c2: [0.56, 0.655], p2: [0.68, 0.74], flat: [0.765, 0.795], scores: [0.82, 0.995] };
    const label = (key, x0, x1) => { ctx.fillStyle = muted; ctx.font = '10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s[key], (x0 + x1) / 2 * w, top - 16); };
    const stack = (layer, maps, x0, x1) => { const Fm = maps.length, rows = maps[0].length, cols = maps[0][0].length, gap = layer === 'c1' ? 16 : 8, cell = Math.min((x1 - x0) * w / cols, (H - (Fm - 1) * gap) / (Fm * rows)), totalH = Fm * rows * cell + (Fm - 1) * gap; let y = top + (H - totalH) / 2; const x = (x0 + x1) / 2 * w - cols * cell / 2;
      maps.forEach((m, idx) => { const mx = Math.max(1e-9, ...m.flat()); for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const v = m[i][j]; ctx.fillStyle = layer === 'input' ? (v ? text : 'rgba(90, 138, 240, 0.08)') : `rgba(90, 138, 240, ${0.06 + 0.8 * v / mx})`; ctx.fillRect(x + j * cell, y + i * cell, cell, cell); ctx.strokeStyle = border; ctx.strokeRect(x + j * cell + 0.5, y + i * cell + 0.5, cell - 1, cell - 1); }
        geom.push({ layer, idx, x, y, cell, rows, cols }); if (layer === 'c1') { ctx.fillStyle = muted; ctx.font = '9px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(K1_NAMES[this._lang][idx], x, y + rows * cell + 6); } y += rows * cell + gap; }); };
    stack('input', [this._img], ...colX.input); label('input', ...colX.input);
    stack('c1', F.c1, ...colX.c1); label('c1', ...colX.c1); stack('p1', F.p1, ...colX.p1); label('p1', ...colX.p1); stack('c2', F.c2, ...colX.c2); label('c2', ...colX.c2); stack('p2', F.p2, ...colX.p2); label('p2', ...colX.p2);
    // flatten column
    { const n = F.flat.length, cell = Math.min((colX.flat[1] - colX.flat[0]) * w, H / n), x = (colX.flat[0] + colX.flat[1]) / 2 * w - cell / 2, y = top + (H - n * cell) / 2, mx = Math.max(1e-9, ...F.flat);
      F.flat.forEach((v, k) => { ctx.fillStyle = `rgba(90, 138, 240, ${0.06 + 0.8 * v / mx})`; ctx.fillRect(x, y + k * cell, cell, cell); ctx.strokeStyle = border; ctx.strokeRect(x + 0.5, y + k * cell + 0.5, cell - 1, cell - 1); }); geom.push({ layer: 'flat', idx: 0, x, y, cell, rows: n, cols: 1 }); label('flat', ...colX.flat); }
    // scores: cosine to the four clean templates, softmax
    const templates = CLASSES.map((k) => forward(shape(k), c.f1, c.f2, c.seed).flat), sims = templates.map((t) => cos(F.flat, t)), ex = sims.map((v) => Math.exp(8 * v)), Z = ex.reduce((a, b) => a + b, 0), prob = ex.map((v) => v / Z), best = prob.indexOf(Math.max(...prob));
    { const x0 = colX.scores[0] * w, x1 = colX.scores[1] * w, bh = Math.min(26, H / 4 - 10), y0 = top + (H - 4 * (bh + 10)) / 2; label('scores', ...colX.scores); ctx.font = '12px system-ui, sans-serif'; ctx.textBaseline = 'middle';
      CLASSES.forEach((k, i) => { const y = y0 + i * (bh + 10); ctx.textAlign = 'left'; ctx.fillStyle = i === best ? gold : text; ctx.fillText(GLYPH[k], x0, y + bh / 2); ctx.fillStyle = 'rgba(90, 138, 240, 0.15)'; ctx.fillRect(x0 + 18, y, x1 - x0 - 48, bh); ctx.fillStyle = i === best ? gold : accent; ctx.fillRect(x0 + 18, y, (x1 - x0 - 48) * prob[i], bh); ctx.fillStyle = text; ctx.textAlign = 'right'; ctx.font = '11px ui-monospace, Consolas, monospace'; ctx.fillText(fmt(prob[i]), x1, y + bh / 2); ctx.font = '12px system-ui, sans-serif'; }); }
    // arrows between columns
    ctx.strokeStyle = muted; ctx.lineWidth = 1.5; const keys = ['input', 'c1', 'p1', 'c2', 'p2', 'flat', 'scores']; for (let q = 0; q < keys.length - 1; q++) { const xa = colX[keys[q]][1] * w + 2, xb = colX[keys[q + 1]][0] * w - 2, y = top + H / 2; ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.lineTo(xb - 5, y - 3); ctx.moveTo(xb, y); ctx.lineTo(xb - 5, y + 3); ctx.stroke(); } ctx.lineWidth = 1;
    this._geom = geom;
    // the pick: gold frame on the cell, its receptive field on the input
    const q = (k) => this.shadowRoot.querySelector(k); q('.shapes').textContent = s.shapes(c.f1, c.f2); q('.params').textContent = s.params(c.f1, c.f2);
    q('.score').textContent = s.score(CLASSES.map((k, i) => `${GLYPH[k]} ${fmt(prob[i])}`).join(' · '), GLYPH[CLASSES[best]]);
    let pickText = s.none;
    if (c.pick) { let [L, m, i, j] = c.pick.split('.'); m = Number(m); i = Number(i); j = Number(j);
      if (L === 'flat') { const k = Math.min(i, F.flat.length - 1), g = geom.find((b) => b.layer === 'flat'); const mm = Math.floor(k / 4), ii = Math.floor((k % 4) / 2), jj = k % 2; L = 'p2'; m = mm; i = ii; j = jj;
        if (g) { ctx.strokeStyle = gold; ctx.lineWidth = 2; ctx.strokeRect(g.x + 1, g.y + k * g.cell + 1, g.cell - 2, g.cell - 2); ctx.lineWidth = 1; } pickText = s.pickFlat(k, fmt(F.flat[k]), mm, ii, jj) + '; '; } else pickText = '';
      const maps = F[L]; if (maps && maps[m] && maps[m][i] && j < maps[m][i].length) { const g = geom.find((b) => b.layer === L && b.idx === m), [r0, r1, c0, c1] = rf(L, i, j), gi = geom.find((b) => b.layer === 'input');
        if (g) { ctx.strokeStyle = gold; ctx.lineWidth = 2.5; ctx.strokeRect(g.x + j * g.cell + 1, g.y + i * g.cell + 1, g.cell - 2, g.cell - 2); ctx.lineWidth = 1; }
        if (gi) { ctx.fillStyle = 'rgba(249, 199, 79, 0.28)'; ctx.fillRect(gi.x + c0 * gi.cell, gi.y + r0 * gi.cell, (c1 - c0 + 1) * gi.cell, (r1 - r0 + 1) * gi.cell); ctx.strokeStyle = gold; ctx.lineWidth = 2.5; ctx.strokeRect(gi.x + c0 * gi.cell + 1, gi.y + r0 * gi.cell + 1, (c1 - c0 + 1) * gi.cell - 2, (r1 - r0 + 1) * gi.cell - 2); ctx.lineWidth = 1; }
        pickText += s.pick(s.layer[L], m, i, j, fmt(maps[m][i][j]), r0, r1, c0, c1); } else pickText = pickText || s.none; }
    q('.pick').textContent = pickText;
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfCnnLayers);
})();
