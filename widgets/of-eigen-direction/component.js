/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-eigen-direction> — eigenvectors and eigenvalues of a 2×2 matrix by hand. The learner turns a unit vector v
// and sees v and A·v together with the angle between them. When they lie on one line, v is an eigenvector and the
// stretch factor is the eigenvalue λ (A·v = λ·v). A light grid shows what A does to the plane; the matrix is editable
// and has presets (stretch, symmetric, shear, flip, rotation, covariance, zoom, flatten, the master's slide).
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-eigen-direction';

const PRESETS = {
  symmetric: [2, 1, 1, 2],
  stretch: [2, 0, 0, 0.5],
  shear: [1, 1, 0, 1],
  flip: [1, 0, 0, -1],
  rotate: [Math.cos(Math.PI / 6), -0.5, 0.5, Math.cos(Math.PI / 6)],
  zoom: [2, 0, 0, 2],
  flatten: [1, 1, 1, 1],
  slide: [3, 1, 0, 2],
  cov: [5.2, 2.6, 2.6, 2.0],
};
const DEFAULT_CONFIG = Object.freeze({ preset: 'symmetric', m: PRESETS.symmetric, angle: 20, showCalc: true });

const I18N = {
  en: {
    title: 'Eigenvectors: the directions a matrix does not turn',
    hint: 'Turn the blue vector v: drag it on the picture or move the slider. The orange arrow is A·v. Find the directions where A·v lies on the same line as v. There A·v = λ·v, and λ is the eigenvalue.',
    preset: 'Matrix', presets: { symmetric: 'symmetric [[2, 1], [1, 2]]', stretch: 'stretch [[2, 0], [0, 0.5]]', shear: 'shear [[1, 1], [0, 1]]', flip: 'flip [[1, 0], [0, −1]]', rotate: 'rotation by 30°', zoom: 'zoom ×2', flatten: 'flatten [[1, 1], [1, 1]]', slide: 'lecture slide [[3, 1], [0, 2]]', cov: 'covariance of the five points', custom: 'your own matrix' },
    edit: 'Edit A', angle: 'Direction of v', show: 'Show all eigen-directions', reset: 'Start again', showCalc: 'Show the calculation',
    between: 'angle between v and A·v', len: '|A·v|', found: 'eigen-directions found', of: 'of',
    far: 'not on one line yet: keep turning', near: 'almost on one line', hit: 'on one line: v is an eigenvector, λ = {l}', flipHit: 'A·v points backwards but stays on the line: λ = {l}',
    zero: 'A·v = 0: this direction is flattened to a point, λ = 0', every: 'every direction keeps its line: every vector is an eigenvector, λ = {l}',
    none: 'this matrix turns every direction: there is no real eigenvector', all: 'all eigen-directions found',
    calcTitle: 'The calculation', s1: 'Matrix', s2: 'Characteristic equation', s3: 'Discriminant', s4: 'Eigenvalues', s5: 'Eigenvectors', s6: 'Check',
    two: 'two different real roots', double: 'one double root', complex: 'complex pair, no real direction', anyDir: 'any vector', hidden: 'find them by hand first, or press the button', noReal: 'no real vector: A turns every direction',
    lam: 'λ', grid: 'grid after A',
  },
  ru: {
    title: 'Собственные векторы: направления, которые матрица не поворачивает',
    hint: 'Поворачивайте синий вектор v: тяните его на рисунке или двигайте ползунок. Оранжевая стрелка — это A·v. Найдите направления, где A·v лежит на одной прямой с v. Там A·v = λ·v, а λ — собственное значение.',
    preset: 'Матрица', presets: { symmetric: 'симметричная [[2, 1], [1, 2]]', stretch: 'растяжение [[2, 0], [0, 0.5]]', shear: 'сдвиг [[1, 1], [0, 1]]', flip: 'отражение [[1, 0], [0, −1]]', rotate: 'поворот на 30°', zoom: 'масштаб ×2', flatten: 'сплющивание [[1, 1], [1, 1]]', slide: 'слайд лекции [[3, 1], [0, 2]]', cov: 'ковариация пяти точек', custom: 'своя матрица' },
    edit: 'Измените A', angle: 'Направление v', show: 'Показать все собственные направления', reset: 'Начать заново', showCalc: 'Показать вычисление',
    between: 'угол между v и A·v', len: '|A·v|', found: 'найдено собственных направлений', of: 'из',
    far: 'пока не на одной прямой: поворачивайте дальше', near: 'почти на одной прямой', hit: 'на одной прямой: v — собственный вектор, λ = {l}', flipHit: 'A·v смотрит назад, но остаётся на прямой: λ = {l}',
    zero: 'A·v = 0: это направление сплющено в точку, λ = 0', every: 'каждое направление остаётся на своей прямой: любой вектор собственный, λ = {l}',
    none: 'эта матрица поворачивает каждое направление: вещественного собственного вектора нет', all: 'все собственные направления найдены',
    calcTitle: 'Вычисление', s1: 'Матрица', s2: 'Характеристическое уравнение', s3: 'Дискриминант', s4: 'Собственные значения', s5: 'Собственные векторы', s6: 'Проверка',
    two: 'два разных вещественных корня', double: 'один двойной корень', complex: 'комплексная пара, вещественного направления нет', anyDir: 'любой вектор', hidden: 'сначала найдите вручную или нажмите кнопку', noReal: 'вещественного вектора нет: A поворачивает каждое направление',
    lam: 'λ', grid: 'сетка после A',
  },
};

const fmt = (n, d = 2) => { const s = Number(n).toFixed(d); return s === `-${(0).toFixed(d)}` ? (0).toFixed(d) : s.replace('-', '−'); };
const par = (n, d = 2) => (n < 0 ? `(${fmt(n, d)})` : fmt(n, d));
const EPS = 1e-9;

// Pure maths: eigen-analysis of [[a, b], [c, d]].
function eigen(m) {
  const [a, b, c, d] = m, tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det, scale = Math.max(1, tr * tr, Math.abs(4 * det));
  const out = { a, b, c, d, tr, det, disc, kind: 'two', vals: [], dirs: [] };
  const nullDir = (l) => { // a unit vector with (A − λI)v = 0
    let x = b, y = l - a; if (Math.hypot(x, y) < 1e-7) { x = d - l; y = -c; }
    if (Math.hypot(x, y) < 1e-7) return null; const n = Math.hypot(x, y); x /= n; y /= n; if (x < -1e-12 || (Math.abs(x) < 1e-12 && y < 0)) { x = -x; y = -y; } return [x, y];
  };
  if (disc < -1e-9 * scale) { out.kind = 'complex'; out.re = tr / 2; out.im = Math.sqrt(-disc) / 2; return out; }
  if (Math.abs(disc) <= 1e-9 * scale) {
    const l = tr / 2; out.vals = [l, l];
    if (Math.abs(a - l) < 1e-9 && Math.abs(d - l) < 1e-9 && Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9) { out.kind = 'every'; return out; }
    out.kind = 'double'; const v = nullDir(l); out.dirs = v ? [{ l, v }] : []; return out;
  }
  const r = Math.sqrt(disc), l1 = (tr + r) / 2, l2 = (tr - r) / 2; out.vals = [l1, l2];
  out.dirs = [l1, l2].map((l) => ({ l, v: nullDir(l) })).filter((e) => e.v);
  return out;
}
const angOf = (v) => ((Math.atan2(v[1], v[0]) * 180 / Math.PI) % 180 + 180) % 180; // a line, so modulo 180
const lineDiff = (p, q) => { let x = Math.abs(p - q) % 180; return Math.min(x, 180 - x); };
const dirv = (deg) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
const mul = (m, v) => [m[0] * v[0] + m[1] * v[1], m[2] * v[0] + m[3] * v[1]];
const SNAP = 1.5; // degrees: closer than this, v is placed exactly on the eigen-direction

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; } h3 { font-size: 0.9rem; margin: 10px 0 4px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .plots { display: grid; grid-template-columns: 1.5fr 1fr; gap: 12px; align-items: start; }
  @container (max-width: 560px) { .plots, .controls { grid-template-columns: 1fr !important; } }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  canvas.main { cursor: grab; touch-action: none; } canvas.main.drag { cursor: grabbing; }
  .side { display: grid; gap: 10px; align-content: start; }
  .mat { display: grid; grid-template-columns: auto 1fr 1fr auto; gap: 4px 6px; align-items: center; direction: ltr; }
  .mat .br { font-size: 2.6rem; line-height: 1; color: var(--text-muted, #9aa4b2); grid-row: span 2; font-weight: 200; }
  .mat input { inline-size: 100%; min-inline-size: 0; box-sizing: border-box; font: inherit; font-variant-numeric: tabular-nums; text-align: center; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 6px; padding: 5px 4px; }
  .controls { display: grid; gap: 10px; }
  .buttons { display: flex; gap: 6px 12px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 4px; font-size: 0.9rem; } label.check { grid-template-columns: auto 1fr; align-items: center; }
  .row { display: flex; justify-content: space-between; gap: 8px; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); direction: ltr; unicode-bidi: isolate; }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); direction: ltr; }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  select, button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; max-inline-size: 100%; }
  button { cursor: pointer; }
  .readout { font-family: ui-monospace, Consolas, monospace; color: var(--accent-2, #f9c74f); display: grid; gap: 4px; font-size: 0.9rem; }
  .readout .state { color: var(--text-muted, #9aa4b2); font-family: system-ui, sans-serif; } .readout .state.ok { color: var(--ok, #43aa8b); font-weight: 700; }
  .readout .found { color: var(--text, #e6e9ee); font-family: system-ui, sans-serif; }
  .calc ol { margin: 0; padding-inline-start: 20px; display: grid; gap: 4px; font-size: 0.85rem; }
  .calc code { font-family: ui-monospace, Consolas, monospace; direction: ltr; unicode-bidi: isolate; } .calc b { font-weight: 600; }
`;

class OfEigenDirection extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG, m: [...DEFAULT_CONFIG.m] }; this._raf = null; this._ro = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._start(); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._cfg = this._parseConfig(n); this._start(); } this._render(); }
  getConfig() {
    const out = {}, c = this._cfg;
    if (c.preset !== DEFAULT_CONFIG.preset) out.preset = c.preset;
    if (c.preset === 'custom') out.m = [...c.m];
    if (c.angle !== DEFAULT_CONFIG.angle) out.angle = c.angle;
    if (c.showCalc !== DEFAULT_CONFIG.showCalc) out.showCalc = c.showCalc;
    return out;
  }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    const cfg = { ...DEFAULT_CONFIG, m: [...DEFAULT_CONFIG.m] };
    if (!raw) return cfg;
    try {
      const obj = JSON.parse(raw);
      if (typeof obj.preset === 'string' && (PRESETS[obj.preset] || obj.preset === 'custom')) cfg.preset = obj.preset;
      cfg.m = PRESETS[cfg.preset] ? [...PRESETS[cfg.preset]] : cfg.m;
      if (Array.isArray(obj.m) && obj.m.length === 4 && obj.m.every(Number.isFinite)) { cfg.m = obj.m.map(Number); if (!obj.preset) cfg.preset = 'custom'; }
      if (Number.isFinite(obj.angle)) cfg.angle = ((obj.angle % 360) + 360) % 360;
      if (typeof obj.showCalc === 'boolean') cfg.showCalc = obj.showCalc;
      return cfg;
    } catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return cfg; }
  }
  _start() { this._e = eigen(this._cfg.m); this._found = new Set(); this._revealed = false; this._visit(); }
  _visit() { // which eigen-direction (if any) is v on now
    const e = this._e, a = this._cfg.angle; this._on = null;
    if (e.kind === 'every') { this._on = { l: e.vals[0] }; this._found.add(0); return; }
    e.dirs.forEach((d, i) => { if (lineDiff(a, angOf(d.v)) < 0.01) { this._on = { ...d, i }; this._found.add(i); } });
  }
  _setAngle(a) {
    let next = ((a % 360) + 360) % 360;
    for (const d of this._e.dirs) { const t = angOf(d.v); for (const s of [t, t + 180]) if (Math.abs(((next - s + 540) % 360) - 180) < SNAP) next = s % 360; }
    this._cfg.angle = next; this._visit(); this._sync(); this._scheduleDraw();
  }
  _sync() {
    const r = this.shadowRoot, i = r.querySelector('input[name="angle"]'); if (!i) return;
    i.value = Math.round(this._cfg.angle) % 360; r.querySelector('output[name="angle"]').textContent = `${fmt(this._cfg.angle, 1)}°`;
    ['a', 'b', 'c', 'd'].forEach((k, j) => { const el = r.querySelector(`input[name="m${k}"]`); if (el && r.activeElement !== el) el.value = String(+this._cfg.m[j].toFixed(3)); });
    const sel = r.querySelector('select[name="preset"]'); if (sel) sel.value = this._cfg.preset;
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const keys = [...Object.keys(PRESETS), 'custom'];
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="plots">
        <canvas class="main" aria-label="${s.title}" role="img"></canvas>
        <div class="side">
          <label><span>${s.preset}</span><select name="preset">${keys.map((k) => `<option value="${k}" ${c.preset === k ? 'selected' : ''}>${s.presets[k]}</option>`).join('')}</select></label>
          <div><span style="font-size:0.9rem">${s.edit}</span>
            <div class="mat"><span class="br">[</span><input name="ma" type="number" step="0.1" aria-label="a"><input name="mb" type="number" step="0.1" aria-label="b"><span class="br">]</span><input name="mc" type="number" step="0.1" aria-label="c"><input name="md" type="number" step="0.1" aria-label="d"></div>
          </div>
          <label><span class="row"><span>${s.angle}</span><output name="angle"></output></span><input type="range" name="angle" min="0" max="359" step="1" value="${Math.round(c.angle)}"></label>
          <div class="readout" aria-live="polite"><span class="r-ang"></span><span class="r-len"></span><span class="found"></span><span class="state"></span></div>
        </div>
      </div>
      <div class="buttons"><button type="button" name="show">${s.show}</button><button type="button" name="reset">${s.reset}</button><label class="check"><input type="checkbox" name="showCalc" ${c.showCalc ? 'checked' : ''}><span>${s.showCalc}</span></label></div>
      <div class="calc" ${c.showCalc ? '' : 'hidden'}><h3>${s.calcTitle}</h3><ol></ol></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="show"]').addEventListener('click', () => { this._revealed = true; this._scheduleDraw(); this._emit(); });
    this.shadowRoot.querySelector('button[name="reset"]').addEventListener('click', () => { this._cfg.angle = DEFAULT_CONFIG.angle; this._start(); this._sync(); this._scheduleDraw(); this._emit(); });
    const canvas = this.shadowRoot.querySelector('canvas.main');
    const turn = (e) => { const r = canvas.getBoundingClientRect(), g = this._geo; if (!g) return; const dx = e.clientX - r.left - g.cx, dy = g.cy - (e.clientY - r.top); if (Math.hypot(dx, dy) > 6) this._setAngle(Math.atan2(dy, dx) * 180 / Math.PI); };
    canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); turn(e); this._emit(); });
    canvas.addEventListener('pointermove', (e) => { if (canvas.classList.contains('drag')) { turn(e); this._emit(); } });
    for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => canvas.classList.remove('drag'));
    this._sync(); this._scheduleDraw();
  }
  _onInput(e) {
    const { name, value, checked } = e.target;
    if (name === 'showCalc') { this._cfg.showCalc = checked; this.shadowRoot.querySelector('.calc').hidden = !checked; }
    else if (name === 'preset') { this._cfg.preset = value; if (PRESETS[value]) this._cfg.m = [...PRESETS[value]]; this._start(); this._sync(); }
    else if (/^m[abcd]$/.test(name)) { const v = Number(value); if (!Number.isFinite(v) || value === '') return; this._cfg.m['abcd'.indexOf(name[1])] = v; this._cfg.preset = 'custom'; this._start(); const sel = this.shadowRoot.querySelector('select[name="preset"]'); if (sel) sel.value = 'custom'; }
    else if (name === 'angle') this._setAngle(Number(value));
    this._scheduleDraw(); this._emit();
  }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _setup(canvas, ratio) { const dpr = window.devicePixelRatio || 1, w = Math.max(180, canvas.clientWidth || 320), h = Math.round(w * ratio); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`; const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h }; }
  _draw() {
    const main = this.shadowRoot.querySelector('canvas.main'); if (!main) return;
    const s = I18N[this._lang], e = this._e, m = this._cfg.m, a = this._cfg.angle, v = dirv(a), Av = mul(m, v);
    const css = getComputedStyle(this), col = (n, fb) => css.getPropertyValue(n).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), grid = col('--border', '#2a323d'), acc = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), hot = col('--accent-3', '#f3722c'), ok = col('--ok', '#43aa8b');
    let smax = 0; for (let t = 0; t < 180; t += 2) smax = Math.max(smax, Math.hypot(...mul(m, dirv(t))));
    const { ctx, w, h } = this._setup(main, 0.86), cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 14, u = R / Math.max(1.35, smax * 1.08);
    const X = (x) => cx + x * u, Y = (y) => cy - y * u; this._geo = { cx, cy };
    const step = u >= 34 ? 1 : u >= 16 ? 2 : 5, N = Math.ceil(Math.max(w, h) / u / step) + 1;
    ctx.lineWidth = 1; ctx.strokeStyle = grid;
    for (let i = -N; i <= N; i++) { const k = i * step; ctx.beginPath(); ctx.moveTo(X(k), 0); ctx.lineTo(X(k), h); ctx.moveTo(0, Y(k)); ctx.lineTo(w, Y(k)); ctx.stroke(); }
    // the grid after A, light
    ctx.save(); ctx.globalAlpha = 0.33; ctx.strokeStyle = acc; ctx.lineWidth = 1;
    const L = N * step * 2;
    for (let i = -N; i <= N; i++) { const k = i * step;
      for (const [p, q] of [[[k, -L], [k, L]], [[-L, k], [L, k]]]) { const P = mul(m, p), Q = mul(m, q); if (Math.hypot(P[0] - Q[0], P[1] - Q[1]) < 1e-9) continue; ctx.beginPath(); ctx.moveTo(X(P[0]), Y(P[1])); ctx.lineTo(X(Q[0]), Y(Q[1])); ctx.stroke(); } }
    ctx.restore();
    ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(s.grid, 8, 6);
    // the unit circle and its image
    ctx.strokeStyle = muted; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, u, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); for (let t = 0; t <= 360; t += 3) { const P = mul(m, dirv(t)); if (t === 0) ctx.moveTo(X(P[0]), Y(P[1])); else ctx.lineTo(X(P[0]), Y(P[1])); } ctx.strokeStyle = hot; ctx.globalAlpha = 0.45; ctx.stroke(); ctx.globalAlpha = 1; ctx.setLineDash([]);
    // eigen-directions: found ones, or all after the button
    const showDir = (d, i) => this._revealed || this._found.has(i);
    ctx.font = 'bold 12px system-ui, sans-serif';
    e.dirs.forEach((d, i) => { if (!showDir(d, i)) return; const [x, y] = d.v, far = 40; ctx.strokeStyle = ok; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(X(-far * x), Y(-far * y)); ctx.lineTo(X(far * x), Y(far * y)); ctx.stroke(); ctx.setLineDash([]);
      const lx = X(x * (R / u) * 0.86), ly = Y(y * (R / u) * 0.86); ctx.fillStyle = ok; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`λ = ${fmt(d.l)}`, lx + (-y) * 16, ly - x * 16); });
    // v and A·v
    const arrow = (x, y, color, width) => { const x0 = X(0), y0 = Y(0), x1 = X(x), y1 = Y(y), len = Math.hypot(x1 - x0, y1 - y0); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); if (len < 4) return; const ang = Math.atan2(y1 - y0, x1 - x0), hl = Math.min(12, len * 0.4); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - hl * Math.cos(ang - 0.4), y1 - hl * Math.sin(ang - 0.4)); ctx.lineTo(x1 - hl * Math.cos(ang + 0.4), y1 - hl * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill(); };
    const onLine = !!this._on;
    arrow(Av[0], Av[1], onLine ? ok : hot, 3);
    arrow(v[0], v[1], acc, 3);
    ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = acc; ctx.fillText('v', X(v[0] * 1.0) + (-v[1]) * 14, Y(v[1] * 1.0) - v[0] * 14);
    const al = Math.hypot(...Av); if (al > 1e-6) { ctx.fillStyle = onLine ? ok : hot; ctx.fillText('A·v', X(Av[0]) + (Av[1] / al) * 18, Y(Av[1]) + (Av[0] / al) * 18); }
    ctx.fillStyle = text; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
    // readout
    const q = (k) => this.shadowRoot.querySelector(k);
    const between = al < 1e-9 ? null : Math.acos(Math.max(-1, Math.min(1, (v[0] * Av[0] + v[1] * Av[1]) / al))) * 180 / Math.PI;
    q('.r-ang').textContent = `${s.between} = ${between === null ? '—' : fmt(between, 1) + '°'}`;
    q('.r-len').textContent = `${s.len} = ${fmt(al)}`;
    const total = e.kind === 'every' ? 1 : e.dirs.length;
    q('.found').textContent = e.kind === 'complex' ? '' : `${s.found}: ${this._found.size} ${s.of} ${total}`;
    let st = s.far, good = false;
    if (e.kind === 'every') { st = s.every.replace('{l}', fmt(e.vals[0])); good = true; }
    else if (onLine) { const l = this._on.l; st = Math.abs(l) < 1e-9 ? s.zero : (l < 0 ? s.flipHit : s.hit).replace('{l}', fmt(l)); good = true; if (this._found.size === total && total > 1) st += ` · ${s.all}`; }
    else if (e.kind === 'complex' && this._revealed) st = s.none;
    else if (between !== null && (between < 3 || between > 177)) st = s.near;
    q('.state').textContent = st; q('.state').classList.toggle('ok', good);
    // the calculation
    const [A, B, C, D] = m, showAns = this._revealed || (total > 0 && this._found.size === total) || e.kind === 'every';
    const rows = [
      [s.s1, `A = [[${fmt(A)}, ${fmt(B)}], [${fmt(C)}, ${fmt(D)}]]`],
      [s.s2, `det(A − λI) = (${fmt(A)} − λ)(${fmt(D)} − λ) − ${par(B)}·${par(C)} = 0  →  λ² − ${par(e.tr)}·λ + ${par(e.det)} = 0`],
      [s.s3, `D = (a + d)² − 4(ad − bc) = ${par(e.tr)}² − 4·${par(e.det)} = ${fmt(e.disc)}  →  ${e.kind === 'complex' ? s.complex : e.kind === 'two' ? s.two : s.double}`],
    ];
    if (!showAns) rows.push([s.s4, s.hidden]);
    else if (e.kind === 'complex') { rows.push([s.s4, `λ = ${fmt(e.re)} ± ${fmt(e.im)}·i,  |λ| = ${fmt(Math.hypot(e.re, e.im))}`]); rows.push([s.s5, s.noReal]); }
    else if (e.kind === 'every') { rows.push([s.s4, `λ₁ = λ₂ = ${fmt(e.vals[0])}`]); rows.push([s.s5, `${s.anyDir}: A·v = ${fmt(e.vals[0])}·v`]); }
    else {
      rows.push([s.s4, e.kind === 'double' ? `λ₁ = λ₂ = ${fmt(e.vals[0])}` : `λ₁ = (${fmt(e.tr)} + √${fmt(e.disc)}) / 2 = ${fmt(e.vals[0])},  λ₂ = (${fmt(e.tr)} − √${fmt(e.disc)}) / 2 = ${fmt(e.vals[1])}`]);
      rows.push([s.s5, e.dirs.map((d, i) => `λ${'₁₂'[i]} = ${fmt(d.l)}: v${'₁₂'[i]} = (${fmt(d.v[0])}, ${fmt(d.v[1])}), ${fmt(angOf(d.v), 1)}°`).join(';  ')]);
      const d0 = e.dirs[0]; if (d0) { const P = mul(m, d0.v); rows.push([s.s6, `A·v₁ = (${fmt(P[0])}, ${fmt(P[1])}) = ${fmt(d0.l)}·(${fmt(d0.v[0])}, ${fmt(d0.v[1])})`]); }
    }
    q('.calc ol').innerHTML = rows.map(([k, t]) => `<li><b>${k}.</b> <code>${t}</code></li>`).join('');
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfEigenDirection);
// exposed for tests only
if (typeof window !== 'undefined') { window.__ofEigen = window.__ofEigen || {}; window.__ofEigen.direction = { eigen, PRESETS }; }
})();
