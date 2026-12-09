/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-feature-hierarchy> — depth as a hierarchy of features. An 18 × 18 drawn image goes through four fixed layers:
// edges (four 3×3 oriented stroke detectors + ReLU) → max-pool → corners & lines (each unit = weighted presence of edge features
// in its 3×3 window, ReLU) → max-pool → parts (the same over corner/line maps) → objects (the same over the whole
// parts map). A Depth slider stops the network after 1–4 layers and the readout says what it can and cannot tell
// apart at that depth; picking a unit draws the tree of lower features it is built from and the input patch that
// drives it most. Every weight is hand-set — nothing is trained in the browser; a real network learns this hierarchy.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-feature-hierarchy';
const N = 18, LAYERS = ['l1', 'l2', 'l3', 'l4'], OBJECTS = ['house', 'arrow', 'tent', 'box'];
const PRESETS = [...OBJECTS, 'blank', 'custom'];
const K1 = [ // hand-set 3 × 3 oriented stroke (edge) detectors: vertical, horizontal, diagonal /, diagonal \ — centre line +2, sides −1
  [-1, 2, -1, -1, 2, -1, -1, 2, -1], [-1, -1, -1, 2, 2, 2, -1, -1, -1], [-1, -1, 2, -1, 2, -1, 2, -1, -1], [2, -1, -1, -1, 2, -1, -1, -1, 2],
];
// Units of layers 2–4: [weights over the four units of the layer below, bias]. A unit fires where its ingredients are
// present together in its window (presence = max of the lower map over the window); negative weights veto.
const W2 = [[1, 1, -0.6, -0.6, -1], [-0.25, -0.25, 1, 1, -1], [-0.3, 1, -0.4, -0.4, -0.1], [1, -0.3, -0.4, -0.4, -0.1]]; // junction, peak, bar, post
const W3 = [[-0.2, 1, -0.1, -0.1, -0.1], [1, -0.3, 0.5, 0.5, -1], [-0.5, -0.2, 1, -0.3, -0.2], [-0.5, -0.2, -0.3, 1, -0.2]]; // roof, frame, long bar, long post
const W4 = [[1, 1, 0, 0, -0.8], [1, -1, -0.3, 1, -0.5], [1, -1, 0.5, -1, -0.5], [-1, 1, 0.2, 0.2, -0.4]]; // house, arrow, tent, box
const UNITS = { en: { l1: ['vertical', 'horizontal', 'diagonal /', 'diagonal \\'], l2: ['junction', 'peak', 'bar', 'post'], l3: ['roof', 'frame', 'long bar', 'long post'], l4: ['house', 'arrow', 'tent', 'box'] },
                ru: { l1: ['вертикаль', 'горизонталь', 'диагональ /', 'диагональ \\'], l2: ['стык', 'вершина', 'перекладина', 'стойка'], l3: ['крыша', 'рамка', 'длинная перекладина', 'длинная стойка'], l4: ['дом', 'стрелка', 'шалаш', 'коробка'] } };
const DEFAULT_CONFIG = Object.freeze({ preset: 'house', img: '', depth: 4, pick: 'l3.0' });

const I18N = {
  en: { title: 'Depth: the hierarchy of features', hint: 'Draw on the 18 × 18 image or pick a shape. Layer 1 finds edges (oriented strokes); layer 2 finds where edges meet (junctions, peaks) or run alone (bars, posts); layer 3 assembles parts (roof, frame); layer 4 names objects. Move Depth to cut the network short and read what it can still tell apart. Click a unit to see the tree of features it is built from and the patch of the input that drives it most.',
        preset: 'Image', house: 'house', arrow: 'arrow', tent: 'tent', box: 'box', blank: 'blank', custom: 'drawn', depth: 'Depth (layers)', clear: 'Clear', shift: 'Shift →',
        cols: { input: 'input 18×18', l1: 'layer 1 · edges', l2: 'layer 2 · junctions, lines', l3: 'layer 3 · parts', l4: 'layer 4 · objects' },
        level: { l1: 'edges', l2: 'junctions and lines', l3: 'parts', l4: 'objects' },
        rfs: { l1: '3 × 3', l2: '8 × 8', l3: '18 × 18 (whole image)', l4: '18 × 18 (whole image)' },
        sizes: 'sizes: 18×18 → edges 16×16×4 → pool 8×8×4 → junctions/lines 8×8×4 → pool 4×4×4 → parts 4×4×4 → objects 4 · receptive field 3×3 → 8×8 → 18×18',
        at: (d, lvl, rf) => `depth ${d}: the deepest features are ${lvl}, each seeing ${rf} of the input`,
        sees: (d, list) => d < 4 ? `at this depth the image is only a list of ${I18N.en.level[LAYERS[d - 1]]} — strongest: ${list}. Shapes that share the same ${I18N.en.level[LAYERS[d - 1]]} look identical here.` : `objects (ReLU of weighted parts): ${list}.`,
        pick: (L, name, v, i, j, r0, r1, c0, c1, tree) => `${I18N.en.cols[L]} · «${name}» = ${v} at cell (${i + 1}, ${j + 1}); strongest input patch rows ${r0 + 1}–${r1 + 1}, cols ${c0 + 1}–${c1 + 1}. Built from: ${tree}.`,
        pickObj: (name, v, tree) => `object «${name}» = ${v}. Built from: ${tree}.`,
        hidden: (L) => `this unit is beyond the current depth — move Depth to ${LAYERS.indexOf(L) + 1} or more`,
        none: 'click a unit of any layer to see its value, its strongest input patch and the features it is built from',
        veto: 'vetoed by' },
  ru: { title: 'Глубина: иерархия признаков', hint: 'Нарисуйте что-нибудь на изображении 18 × 18 или выберите фигуру. Слой 1 находит края (штрихи четырёх направлений); слой 2 — места, где края встречаются (стыки, вершины) или идут одни (перекладины, стойки); слой 3 собирает части (крыша, рамка); слой 4 называет объекты. Сдвиньте «Глубина», чтобы оборвать сеть раньше, и прочитайте, что она ещё различает. Щёлкните нейрон — увидите дерево признаков, из которых он собран, и участок входа, который сильнее всего его возбуждает.',
        preset: 'Изображение', house: 'дом', arrow: 'стрелка', tent: 'шалаш', box: 'коробка', blank: 'пусто', custom: 'нарисовано', depth: 'Глубина (слоёв)', clear: 'Очистить', shift: 'Сдвиг →',
        cols: { input: 'вход 18×18', l1: 'слой 1 · края', l2: 'слой 2 · стыки, линии', l3: 'слой 3 · части', l4: 'слой 4 · объекты' },
        level: { l1: 'края', l2: 'стыки и линии', l3: 'части', l4: 'объекты' },
        rfs: { l1: '3 × 3', l2: '8 × 8', l3: '18 × 18 (всё изображение)', l4: '18 × 18 (всё изображение)' },
        sizes: 'размеры: 18×18 → края 16×16×4 → пулинг 8×8×4 → стыки/линии 8×8×4 → пулинг 4×4×4 → части 4×4×4 → объекты 4 · рецептивное поле 3×3 → 8×8 → 18×18',
        at: (d, lvl, rf) => `глубина ${d}: самые глубокие признаки — ${lvl}, каждый видит ${rf} входа`,
        sees: (d, list) => d < 4 ? `на этой глубине изображение — лишь список признаков «${I18N.ru.level[LAYERS[d - 1]]}»; сильнейшие: ${list}. Фигуры с одинаковым набором таких признаков здесь неразличимы.` : `объекты (ReLU взвешенных частей): ${list}.`,
        pick: (L, name, v, i, j, r0, r1, c0, c1, tree) => `${I18N.ru.cols[L]} · «${name}» = ${v} в ячейке (${i + 1}, ${j + 1}); сильнейший участок входа: строки ${r0 + 1}–${r1 + 1}, столбцы ${c0 + 1}–${c1 + 1}. Собран из: ${tree}.`,
        pickObj: (name, v, tree) => `объект «${name}» = ${v}. Собран из: ${tree}.`,
        hidden: (L) => `этот нейрон глубже текущей глубины — поставьте «Глубина» на ${LAYERS.indexOf(L) + 1} или больше`,
        none: 'щёлкните нейрон любого слоя, чтобы увидеть его значение, сильнейший участок входа и признаки, из которых он собран',
        veto: 'гасится' },
};
const fmt = (n) => Number(n).toFixed(2).replace(/\.?0+$/, '') || '0';
const grid = () => Array.from({ length: N }, () => Array(N).fill(0));
function shape(name) { const g = grid(); const put = (i, j) => { if (i >= 0 && j >= 0 && i < N && j < N) g[i][j] = 1; };
  const hline = (r, c0, c1) => { for (let c = c0; c <= c1; c++) put(r, c); }, vline = (c, r0, r1) => { for (let r = r0; r <= r1; r++) put(r, c); };
  const roof = (top) => { for (let k = 0; k <= 6; k++) { put(top + k, 8 - k); put(top + k, 9 + k); } }; // a chevron with its apex at row `top`, cols 8–9, spanning cols 2–15
  if (name === 'house') { roof(2); hline(9, 2, 15); hline(16, 2, 15); vline(2, 9, 16); vline(15, 9, 16); }
  else if (name === 'arrow') { roof(2); vline(8, 3, 16); }
  else if (name === 'tent') { roof(4); hline(11, 2, 15); }
  else if (name === 'box') { hline(3, 3, 14); hline(14, 3, 14); vline(3, 3, 14); vline(14, 3, 14); }
  return g; }
function edges(img) { const out = []; for (const k of K1) { const m = []; for (let i = 0; i < N - 2; i++) { const row = []; for (let j = 0; j < N - 2; j++) { let s = 0;
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += k[a * 3 + b] * img[i + a][j + b]; row.push(Math.max(0, (s / 6 - 0.3) / 0.7)); } m.push(row); } out.push(m); } return out; }
function pool(maps) { return maps.map((m) => { const o = []; for (let i = 0; i < m.length / 2; i++) { const row = []; for (let j = 0; j < m[0].length / 2; j++) row.push(Math.max(m[2 * i][2 * j], m[2 * i][2 * j + 1], m[2 * i + 1][2 * j], m[2 * i + 1][2 * j + 1])); o.push(row); } return o; }); }
function presence(m, i, j) { let v = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const y = i + a, x = j + b; if (y >= 0 && x >= 0 && y < m.length && x < m[0].length) v = Math.max(v, m[y][x]); } return v; }
function combine(maps, W) { const h = maps[0].length, w = maps[0][0].length; return W.map((wt) => { const m = []; for (let i = 0; i < h; i++) { const row = []; for (let j = 0; j < w; j++) { let s = wt[4];
  for (let c = 0; c < 4; c++) s += wt[c] * presence(maps[c], i, j); row.push(Math.max(0, s)); } m.push(row); } return m; }); }
const gmax = (m) => Math.max(0, ...m.flat());
function forward(img) { const l1 = edges(img), p1 = pool(l1), l2 = combine(p1, W2), p2 = pool(l2), l3 = combine(p2, W3), g = l3.map(gmax);
  const l4 = W4.map((wt) => Math.max(0, wt[4] + wt[0] * g[0] + wt[1] * g[1] + wt[2] * g[2] + wt[3] * g[3])); return { l1, p1, l2, p2, l3, l4 }; }
function argmax(m) { let b = [0, 0], bv = -1; for (let i = 0; i < m.length; i++) for (let j = 0; j < m[0].length; j++) if (m[i][j] > bv) { bv = m[i][j]; b = [i, j]; } return b; }
// receptive field of cell (i, j) of a layer on the input, as [r0, r1, c0, c1]
function rf(L, i, j) { let r0 = i, r1 = i, c0 = j, c1 = j;
  if (L === 'l3') { r0 -= 1; r1 += 1; c0 -= 1; c1 += 1; r0 = 2 * r0; r1 = 2 * r1 + 1; c0 = 2 * c0; c1 = 2 * c1 + 1; }
  if (L === 'l3' || L === 'l2') { r0 -= 1; r1 += 1; c0 -= 1; c1 += 1; r0 = 2 * r0; r1 = 2 * r1 + 1; c0 = 2 * c0; c1 = 2 * c1 + 1; }
  r1 += 2; c1 += 2; return [Math.max(0, r0), Math.min(N - 1, r1), Math.max(0, c0), Math.min(N - 1, c1)]; }
const WEIGHTS = { l2: W2, l3: W3, l4: W4 };
if (typeof module !== 'undefined' && module.exports) module.exports = { shape, forward, rf, WEIGHTS, UNITS, N };

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); cursor: crosshair; touch-action: none; }
  .controls { display: grid; grid-template-columns: 1.2fr 1.4fr auto; gap: 8px 12px; margin-block-start: 10px; align-items: end; }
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

class OfFeatureHierarchy extends HTMLElement {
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
      if (!PRESETS.includes(cfg.preset)) cfg.preset = 'house'; if (cfg.img && new RegExp(`^[01]{${N * N}}$`).test(cfg.img)) cfg.preset = 'custom'; else if (cfg.preset === 'custom') { cfg.preset = 'blank'; cfg.img = ''; }
      cfg.depth = Math.min(4, Math.max(1, Math.round(cfg.depth))); if (!/^l[1-4]\.[0-3]$|^$/.test(cfg.pick)) cfg.pick = DEFAULT_CONFIG.pick; return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _makeImg() { const c = this._cfg; if (c.preset === 'custom' && c.img) this._img = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => Number(c.img[i * N + j]))); else this._img = shape(c.preset === 'blank' || c.preset === 'custom' ? '' : c.preset); }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <div class="controls">
        <label><span>${s.preset}</span><select name="preset">${PRESETS.map((x) => `<option value="${x}" ${c.preset === x ? 'selected' : ''} ${x === 'custom' && c.preset !== 'custom' ? 'disabled' : ''}>${s[x]}</option>`).join('')}</select></label>
        <label><span class="row"><span>${s.depth}</span><output name="depth">${c.depth}</output></span><input type="range" name="depth" min="1" max="4" step="1" value="${c.depth}"></label>
        <div class="buttons"><button type="button" name="clear">${s.clear}</button><button type="button" name="shift">${s.shift}</button></div>
      </div>
      <div class="read" aria-live="polite"><span class="muted sizes"></span><span class="acc at"></span><span class="muted sees"></span><span class="gold pick"></span></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="clear"]').addEventListener('click', () => { this._img = shape(''); this._custom(); });
    this.shadowRoot.querySelector('button[name="shift"]').addEventListener('click', () => { this._img = this._img.map((r) => [0, ...r.slice(0, N - 1)]); this._custom(); });
    const cv = this.shadowRoot.querySelector('canvas');
    cv.addEventListener('pointerdown', (e) => this._down(e)); cv.addEventListener('pointermove', (e) => this._move(e)); cv.addEventListener('pointerup', () => { this._paint = null; }); cv.addEventListener('pointerleave', () => { this._paint = null; });
    this._scheduleDraw();
  }
  _custom() { this._cfg.preset = 'custom'; const sel = this.shadowRoot.querySelector('select[name="preset"]'); sel.querySelector('option[value="custom"]').disabled = false; sel.value = 'custom'; this._scheduleDraw(); this._emit(); }
  _onInput(e) { const { name, value } = e.target; if (name === 'preset') { this._cfg.preset = value; this._makeImg(); } else { this._cfg[name] = Number(value); this.shadowRoot.querySelector(`output[name="${name}"]`).textContent = value; } this._scheduleDraw(); this._emit(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _hit(e) { const g = this._geom; if (!g) return null; const rect = e.target.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
    for (const b of g) { const j = Math.floor((x - b.x) / b.cell), i = Math.floor((y - b.y) / b.cell); if (i >= 0 && j >= 0 && i < b.rows && j < b.cols) return { ...b, i, j }; } return null; }
  _down(e) { const h = this._hit(e); if (!h) return; e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId);
    if (h.layer === 'input') { this._paint = 1 - this._img[h.i][h.j]; this._img[h.i][h.j] = this._paint; this._custom(); return; }
    this._cfg.pick = `${h.layer}.${h.idx}`; this._scheduleDraw(); this._emit(); }
  _move(e) { if (this._paint === null) return; const h = this._hit(e); if (!h || h.layer !== 'input' || this._img[h.i][h.j] === this._paint) return; this._img[h.i][h.j] = this._paint; this._scheduleDraw(); }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, dpr = window.devicePixelRatio || 1, names = UNITS[this._lang];
    const w = Math.max(300, canvas.clientWidth || this.clientWidth || 320), h = Math.round(w * 0.6); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), accent = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), border = col('--border', '#2a323d');
    const F = forward(this._img), top = 30, H = h - top - 14, geom = [], anchors = {};
    const colX = { input: [0.01, 0.22], l1: [0.26, 0.42], l2: [0.47, 0.6], l3: [0.65, 0.76], l4: [0.8, 0.99] };
    const label = (key, x0, x1, dim) => { ctx.fillStyle = dim ? border : muted; ctx.font = '10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s.cols[key], (x0 + x1) / 2 * w, top - 16); };
    const stack = (layer, maps, x0, x1, dim) => { const Fm = maps.length, rows = maps[0].length, cols = maps[0][0].length, gap = 15, cell = Math.min((x1 - x0) * w / cols, (H - (Fm - 1) * gap) / (Fm * rows)), totalH = Fm * rows * cell + (Fm - 1) * gap; let y = top + (H - totalH) / 2; const x = (x0 + x1) / 2 * w - cols * cell / 2;
      maps.forEach((m, idx) => { const mx = Math.max(1e-9, ...m.flat()); for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const v = m[i][j]; ctx.fillStyle = layer === 'input' ? (v ? text : 'rgba(90, 138, 240, 0.08)') : dim ? `rgba(154, 164, 178, ${0.04 + 0.25 * v / mx})` : `rgba(90, 138, 240, ${0.06 + 0.8 * v / mx})`; ctx.fillRect(x + j * cell, y + i * cell, cell, cell); ctx.strokeStyle = border; ctx.strokeRect(x + j * cell + 0.5, y + i * cell + 0.5, cell - 1, cell - 1); }
        geom.push({ layer, idx, x, y, cell, rows, cols }); if (layer !== 'input') { ctx.fillStyle = dim ? border : muted; ctx.font = '9px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(names[layer][idx], x, y + rows * cell + 2); anchors[`${layer}.${idx}`] = { l: [x, y + rows * cell / 2], r: [x + cols * cell, y + rows * cell / 2], x, y, wdt: cols * cell, hgt: rows * cell }; } y += rows * cell + gap; }); };
    stack('input', [this._img], ...colX.input, false); label('input', ...colX.input, false);
    stack('l1', F.l1, ...colX.l1, c.depth < 1); label('l1', ...colX.l1, c.depth < 1);
    stack('l2', F.l2, ...colX.l2, c.depth < 2); label('l2', ...colX.l2, c.depth < 2);
    stack('l3', F.l3, ...colX.l3, c.depth < 3); label('l3', ...colX.l3, c.depth < 3);
    // objects: four bars
    { const dim = c.depth < 4, x0 = colX.l4[0] * w, x1 = colX.l4[1] * w, bh = Math.min(22, H / 4 - 12), y0 = top + (H - 4 * (bh + 12)) / 2, mx = Math.max(1e-9, ...F.l4), best = F.l4.indexOf(Math.max(...F.l4)); label('l4', ...colX.l4, dim); ctx.font = '11px system-ui, sans-serif'; ctx.textBaseline = 'middle';
      OBJECTS.forEach((k, i) => { const y = y0 + i * (bh + 12); ctx.textAlign = 'left'; ctx.fillStyle = dim ? border : i === best && F.l4[i] > 0 ? gold : text; ctx.fillText(names.l4[i], x0, y - 8); ctx.fillStyle = 'rgba(90, 138, 240, 0.12)'; ctx.fillRect(x0, y, x1 - x0 - 34, bh); ctx.fillStyle = dim ? border : i === best && F.l4[i] > 0 ? gold : accent; ctx.fillRect(x0, y, (x1 - x0 - 34) * F.l4[i] / mx, bh); ctx.fillStyle = dim ? border : text; ctx.textAlign = 'right'; ctx.font = '11px ui-monospace, Consolas, monospace'; ctx.fillText(fmt(F.l4[i]), x1, y + bh / 2); ctx.font = '11px system-ui, sans-serif';
        geom.push({ layer: 'l4', idx: i, x: x0, y, cell: bh, rows: 1, cols: 1 }); geom[geom.length - 1].cell = x1 - x0; anchors[`l4.${i}`] = { l: [x0, y + bh / 2], r: [x1, y + bh / 2], x: x0, y, wdt: x1 - x0, hgt: bh }; }); }
    // arrows between the columns the depth allows; a bar where it stops
    ctx.lineWidth = 1.5; const keys = ['input', 'l1', 'l2', 'l3', 'l4']; for (let q = 0; q < keys.length - 1; q++) { const xa = colX[keys[q]][1] * w + 2, xb = colX[keys[q + 1]][0] * w - 2, y = top + H / 2; ctx.strokeStyle = q < c.depth ? muted : border; ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.lineTo(xb - 5, y - 3); ctx.moveTo(xb, y); ctx.lineTo(xb - 5, y + 3); ctx.stroke();
      if (q === c.depth) { ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xa - 6, top - 4); ctx.lineTo(xa - 6, top + H + 4); ctx.stroke(); ctx.lineWidth = 1.5; } } ctx.lineWidth = 1;
    this._geom = geom;
    // readout + the pick: gold frame on the unit, its ingredient tree down to the edges, its strongest patch on the input
    const q = (k) => this.shadowRoot.querySelector(k); q('.sizes').textContent = s.sizes; const dl = LAYERS[c.depth - 1]; q('.at').textContent = s.at(c.depth, s.level[dl], s.rfs[dl]);
    const vals = c.depth < 4 ? F[dl].map(gmax) : F.l4, order = vals.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
    q('.sees').textContent = s.sees(c.depth, order.map(([v, i]) => `${names[dl][i]} ${fmt(v)}`).join(' · '));
    let pickText = s.none;
    if (c.pick) { const [L, ms] = c.pick.split('.'), m = Number(ms), li = LAYERS.indexOf(L);
      if (li + 1 > c.depth) pickText = s.hidden(L);
      else { const a = anchors[`${L}.${m}`]; if (a) { ctx.strokeStyle = gold; ctx.lineWidth = 2.5; ctx.strokeRect(a.x - 1, a.y - 1, a.wdt + 2, a.hgt + 2); ctx.lineWidth = 1; }
        // tree: positive weights drawn as lines to the lower layer, recursively
        const tree = [], veto = [], walk = (Lk, mk, depth) => { if (Lk === 'l1') return; const Wt = WEIGHTS[Lk][mk], low = LAYERS[LAYERS.indexOf(Lk) - 1];
          Wt.slice(0, 4).forEach((wv, k) => { const from = anchors[`${low}.${k}`], to = anchors[`${Lk}.${mk}`]; if (!from || !to) return; if (wv > 0) { ctx.strokeStyle = gold; ctx.lineWidth = 0.6 + 2.2 * wv; ctx.globalAlpha = depth === 0 ? 0.95 : 0.45; ctx.beginPath(); ctx.moveTo(from.r[0], from.r[1]); ctx.bezierCurveTo((from.r[0] + to.l[0]) / 2, from.r[1], (from.r[0] + to.l[0]) / 2, to.l[1], to.l[0], to.l[1]); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 1; if (depth === 0) tree.push(`${names[low][k]} (+${fmt(wv)})`); walk(low, k, depth + 1); } else if (wv < 0 && depth === 0) veto.push(`${names[low][k]} (${fmt(wv)})`); }); };
        walk(L, m, 0); const treeText = (tree.length ? tree.join(', ') : '—') + (veto.length ? `; ${s.veto} ${veto.join(', ')}` : '');
        if (L === 'l4') pickText = s.pickObj(names.l4[m], fmt(F.l4[m]), treeText);
        else { const map = F[L][m], [i, j] = argmax(map), [r0, r1, c0, c1] = rf(L, i, j), gi = geom.find((b) => b.layer === 'input'), g = geom.find((b) => b.layer === L && b.idx === m);
          if (g) { ctx.strokeStyle = gold; ctx.lineWidth = 2; ctx.strokeRect(g.x + j * g.cell + 1, g.y + i * g.cell + 1, g.cell - 2, g.cell - 2); ctx.lineWidth = 1; }
          if (gi && map[i][j] > 0) { ctx.fillStyle = 'rgba(249, 199, 79, 0.25)'; ctx.fillRect(gi.x + c0 * gi.cell, gi.y + r0 * gi.cell, (c1 - c0 + 1) * gi.cell, (r1 - r0 + 1) * gi.cell); ctx.strokeStyle = gold; ctx.lineWidth = 2.5; ctx.strokeRect(gi.x + c0 * gi.cell + 1, gi.y + r0 * gi.cell + 1, (c1 - c0 + 1) * gi.cell - 2, (r1 - r0 + 1) * gi.cell - 2); ctx.lineWidth = 1; }
          pickText = s.pick(L, names[L][m], fmt(map[i][j]), i, j, r0, r1, c0, c1, treeText); } } }
    q('.pick').textContent = pickText;
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfFeatureHierarchy);
})();
