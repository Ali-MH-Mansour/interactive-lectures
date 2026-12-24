/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-eigen-image> — what happens to eigenvalues when we rotate, zoom, stretch, shear or flip a picture. Two different
// questions side by side: (1) the eigenvalues of the OPERATION, the 2×2 matrix M applied to the picture, and (2) the
// eigenvalues of the PICTURE, the covariance C of its points, before and after: C' = M·C·Mᵀ. The picture is a drawn
// flag shape or the five course points A–E; its two principal axes are drawn before and after.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-eigen-image';

const DEFAULT_CONFIG = Object.freeze({ shape: 'flag', op: 'rotate', rotate: 30, zoom: 2, stretch: 2, shear: 0.5, showCalc: true });
const OPS = ['rotate', 'zoom', 'stretch', 'shear', 'flip'];
const RANGE = { rotate: [0, 360, 1], zoom: [0.5, 3, 0.1], stretch: [0.25, 3, 0.05], shear: [-1.5, 1.5, 0.1] };

// The flag: strokes drawn as lines; the points for the covariance are taken every 0.5 along them.
const FLAG = [[[0, 0], [0, 4]], [[0, 4], [2.5, 4]], [[0, 2], [1.5, 2]]];
function flagPoints() {
  const pts = [], key = new Set();
  for (const [[x0, y0], [x1, y1]] of FLAG) {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.5);
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, k = `${x.toFixed(3)},${y.toFixed(3)}`; if (!key.has(k)) { key.add(k); pts.push(['', x, y]); } }
  }
  return pts;
}
const SHAPES = { flag: flagPoints(), five: [['A', 0, 0], ['B', 1, 2], ['C', 3, 1], ['D', 5, 4], ['E', 6, 3]] };

const I18N = {
  en: {
    title: 'Eigenvalues of a picture: what rotation, zoom and shear change',
    hint: 'Choose an operation and move the slider. On the left: the picture before (faint) and after, with its two main axes. On the right: the operation itself. These are two different questions: the eigenvalues of the operation M and the eigenvalues of the picture C.',
    shape: 'Picture', shapes: { flag: 'a flag (drawn shape)', five: 'five points A–E' },
    op: 'Operation', ops: { rotate: 'rotate', zoom: 'zoom', stretch: 'stretch along x', shear: 'shear', flip: 'flip (y → −y)' },
    amount: { rotate: 'Angle θ', zoom: 'Factor k', stretch: 'Factor k', shear: 'Shear k' },
    reset: 'Start again', showCalc: 'Show the calculation',
    picTitle: 'The picture: covariance C', opTitle: 'The operation: matrix M',
    before: 'before', after: 'after', legend: 'λ₁, λ₂ · angle of the main axis · share kept on it',
    vals: 'eigenvalues', same: 'unchanged', changed: 'changed', times: '×', moved: 'moved', vecs: 'eigenvectors (axes)',
    noReal: 'no real direction: M turns every vector', every: 'every direction keeps its line', dirs: 'directions it does not turn',
    ruleRot: 'rotation by θ: λ = cos θ ± i·sin θ, |λ| = 1; real only at 0° and 180°',
    l_turned: 'The picture’s eigenvectors moved and its eigenvalues stayed the same.', l_scaled: 'The picture’s eigenvalues changed and its eigenvectors stayed where they were.',
    l_both: 'Both changed: the eigenvalues and the eigenvectors of the picture.', l_none: 'Nothing changed for the picture: same eigenvalues, same axes.',
    calcTitle: 'The calculation', s1: 'Centre the points', s2: 'Covariance of the picture', s3: 'The operation', s4: 'Covariance after', s5: 'Eigenvalues of C', s6: 'Eigenvalues of C′', s7: 'Eigenvalues of M',
    pts: 'points', mean: 'mean', planeM: 'the plane after M',
  },
  ru: {
    title: 'Собственные значения картинки: что меняют поворот, масштаб и сдвиг',
    hint: 'Выберите операцию и двигайте ползунок. Слева — картинка до (бледная) и после, с двумя главными осями. Справа — сама операция. Это два разных вопроса: собственные значения операции M и собственные значения картинки C.',
    shape: 'Картинка', shapes: { flag: 'флажок (нарисованная фигура)', five: 'пять точек A–E' },
    op: 'Операция', ops: { rotate: 'поворот', zoom: 'масштаб', stretch: 'растяжение по x', shear: 'сдвиг', flip: 'отражение (y → −y)' },
    amount: { rotate: 'Угол θ', zoom: 'Множитель k', stretch: 'Множитель k', shear: 'Сдвиг k' },
    reset: 'Начать заново', showCalc: 'Показать вычисление',
    picTitle: 'Картинка: ковариация C', opTitle: 'Операция: матрица M',
    before: 'до', after: 'после', legend: 'λ₁, λ₂ · угол главной оси · доля, сохранённая на ней',
    vals: 'собственные значения', same: 'не изменились', changed: 'изменились', times: '×', moved: 'сдвинулись', vecs: 'собственные векторы (оси)',
    noReal: 'вещественного направления нет: M поворачивает каждый вектор', every: 'каждое направление остаётся на своей прямой', dirs: 'направления, которые M не поворачивает',
    ruleRot: 'поворот на θ: λ = cos θ ± i·sin θ, |λ| = 1; вещественные только при 0° и 180°',
    l_turned: 'Собственные векторы картинки сдвинулись, а собственные значения остались прежними.', l_scaled: 'Собственные значения картинки изменились, а собственные векторы остались на месте.',
    l_both: 'Изменилось и то и другое: собственные значения и собственные векторы картинки.', l_none: 'Для картинки ничего не изменилось: те же собственные значения, те же оси.',
    calcTitle: 'Вычисление', s1: 'Центрирование', s2: 'Ковариация картинки', s3: 'Операция', s4: 'Ковариация после', s5: 'Собственные значения C', s6: 'Собственные значения C′', s7: 'Собственные значения M',
    pts: 'точек', mean: 'среднее', planeM: 'плоскость после M',
  },
};

const fmt = (n, d = 2) => { const s = Number(n).toFixed(d); return s === `-${(0).toFixed(d)}` ? (0).toFixed(d) : s.replace('-', '−'); };
const par = (n, d = 2) => (n < 0 ? `(${fmt(n, d)})` : fmt(n, d));
const mat = (m) => `[[${fmt(m[0])}, ${fmt(m[1])}], [${fmt(m[2])}, ${fmt(m[3])}]]`;

// Pure maths.
function opMatrix(cfg) {
  const k = cfg[cfg.op];
  switch (cfg.op) {
    case 'rotate': { const t = k * Math.PI / 180; return [Math.cos(t), -Math.sin(t), Math.sin(t), Math.cos(t)]; }
    case 'zoom': return [k, 0, 0, k];
    case 'stretch': return [k, 0, 0, 1];
    case 'shear': return [1, k, 0, 1];
    default: return [1, 0, 0, -1];
  }
}
function eigen(m) { // eigenvalues and real eigen-directions of any 2×2 matrix
  const [a, b, c, d] = m, tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det, scale = Math.max(1, tr * tr, Math.abs(4 * det));
  const out = { tr, det, disc, kind: 'two', vals: [], dirs: [] };
  const nullDir = (l) => { let x = b, y = l - a; if (Math.hypot(x, y) < 1e-7) { x = d - l; y = -c; } if (Math.hypot(x, y) < 1e-7) return null; const n = Math.hypot(x, y); x /= n; y /= n; if (x < -1e-12 || (Math.abs(x) < 1e-12 && y < 0)) { x = -x; y = -y; } return [x, y]; };
  if (disc < -1e-9 * scale) { out.kind = 'complex'; out.re = tr / 2; out.im = Math.sqrt(-disc) / 2; return out; }
  if (Math.abs(disc) <= 1e-9 * scale) {
    const l = tr / 2; out.vals = [l, l];
    if (Math.abs(a - l) < 1e-9 && Math.abs(d - l) < 1e-9 && Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9) { out.kind = 'every'; return out; }
    out.kind = 'double'; const v = nullDir(l); out.dirs = v ? [{ l, v }] : []; return out;
  }
  const r = Math.sqrt(disc); out.vals = [(tr + r) / 2, (tr - r) / 2];
  out.dirs = out.vals.map((l) => ({ l, v: nullDir(l) })).filter((x) => x.v);
  return out;
}
function cov(pts) {
  const n = pts.length, mx = pts.reduce((s, p) => s + p[1], 0) / n, my = pts.reduce((s, p) => s + p[2], 0) / n;
  const c = pts.map((p) => [p[0], p[1] - mx, p[2] - my]);
  const cxx = c.reduce((s, p) => s + p[1] * p[1], 0) / n, cyy = c.reduce((s, p) => s + p[2] * p[2], 0) / n, cxy = c.reduce((s, p) => s + p[1] * p[2], 0) / n;
  return { n, mx, my, c, C: [cxx, cxy, cxy, cyy] };
}
const mulM = (p, q) => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];
const tp = (m) => [m[0], m[2], m[1], m[3]];
function pcaOf(C) { // symmetric 2×2: λ₁ ≥ λ₂ and the angle of the main axis in [0, 180)
  const [cxx, cxy, , cyy] = C, tr = cxx + cyy, root = Math.sqrt((cxx - cyy) ** 2 + 4 * cxy * cxy), l1 = (tr + root) / 2, l2 = (tr - root) / 2;
  const axis = Math.abs(cxy) < 1e-12 ? (cxx >= cyy ? 0 : 90) : ((Math.atan2(l1 - cxx, cxy) * 180 / Math.PI) % 180 + 180) % 180;
  return { l1, l2, axis, kept: l1 / tr, tr, det: cxx * cyy - cxy * cxy };
}
const apply = (m, x, y) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
const lineDiff = (p, q) => { let x = Math.abs(p - q) % 180; return Math.min(x, 180 - x); };
const dirv = (deg) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];

function analyse(cfg) {
  const pic = cov(SHAPES[cfg.shape]), M = opMatrix(cfg), C2 = mulM(mulM(M, pic.C), tp(M));
  const p0 = pcaOf(pic.C), p1 = pcaOf(C2), em = eigen(M);
  const valsSame = Math.abs(p1.l1 - p0.l1) < 1e-6 * Math.max(1, p0.l1) && Math.abs(p1.l2 - p0.l2) < 1e-6 * Math.max(1, p0.l1);
  const vecsSame = lineDiff(p0.axis, p1.axis) < 0.05;
  return { pic, M, C2, p0, p1, em, valsSame, vecsSame };
}

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; } h3 { font-size: 0.9rem; margin: 10px 0 4px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .plots, .cols { display: grid; grid-template-columns: 1.35fr 1fr; gap: 12px; align-items: start; }
  @container (max-width: 560px) { .plots, .cols, .controls { grid-template-columns: 1fr !important; } }
  .panel h3 { margin-block-start: 0; }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  .controls { display: grid; grid-template-columns: 1fr 1fr 1.4fr; gap: 10px; margin-block-start: 10px; align-items: end; }
  .buttons { display: flex; gap: 6px 12px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 4px; font-size: 0.9rem; } label.check { grid-template-columns: auto 1fr; align-items: center; }
  label.off { opacity: 0.45; }
  .row { display: flex; justify-content: space-between; gap: 8px; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); direction: ltr; unicode-bidi: isolate; }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); direction: ltr; }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  select, button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; max-inline-size: 100%; }
  button { cursor: pointer; }
  .cols { margin-block-start: 10px; }
  .box { border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 8px 10px; display: grid; gap: 4px; font-size: 0.88rem; }
  .box h4 { margin: 0 0 2px 0; font-size: 0.9rem; }
  .mono { font-family: ui-monospace, Consolas, monospace; color: var(--accent-2, #f9c74f); direction: ltr; unicode-bidi: isolate; }
  .tag { color: var(--text-muted, #9aa4b2); } .ok { color: var(--ok, #43aa8b); font-weight: 600; } .chg { color: var(--accent-3, #f3722c); font-weight: 600; }
  .lesson { margin-block-start: 10px; padding: 8px 10px; border-radius: 8px; background: var(--bg-elev, #161b22); font-weight: 600; }
  .calc ol { margin: 0; padding-inline-start: 20px; display: grid; gap: 4px; font-size: 0.85rem; }
  .calc code { font-family: ui-monospace, Consolas, monospace; direction: ltr; unicode-bidi: isolate; } .calc b { font-weight: 600; }
`;

class OfEigenImage extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    const cfg = { ...DEFAULT_CONFIG }; if (!raw) return cfg;
    try {
      const obj = JSON.parse(raw);
      for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      if (!SHAPES[cfg.shape]) cfg.shape = DEFAULT_CONFIG.shape; if (!OPS.includes(cfg.op)) cfg.op = DEFAULT_CONFIG.op;
      for (const k of Object.keys(RANGE)) { const [lo, hi] = RANGE[k]; if (!Number.isFinite(cfg[k])) cfg[k] = DEFAULT_CONFIG[k]; cfg[k] = Math.min(hi, Math.max(lo, cfg[k])); }
      return cfg;
    } catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return cfg; }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="plots">
        <div class="panel"><h3>1 · ${s.picTitle}</h3><canvas class="main" aria-label="${s.picTitle}" role="img"></canvas></div>
        <div class="panel"><h3>2 · ${s.opTitle}</h3><canvas class="op" aria-label="${s.opTitle}" role="img"></canvas></div>
      </div>
      <div class="controls">
        <label><span>${s.shape}</span><select name="shape">${Object.keys(SHAPES).map((k) => `<option value="${k}" ${c.shape === k ? 'selected' : ''}>${s.shapes[k]}</option>`).join('')}</select></label>
        <label><span>${s.op}</span><select name="op">${OPS.map((k) => `<option value="${k}" ${c.op === k ? 'selected' : ''}>${s.ops[k]}</option>`).join('')}</select></label>
        <label class="amount"><span class="row"><span class="a-name"></span><output name="amount"></output></span><input type="range" name="amount"></label>
      </div>
      <div class="cols">
        <div class="box b-pic"></div>
        <div class="box b-op"></div>
      </div>
      <div class="lesson" aria-live="polite"></div>
      <div class="buttons"><button type="button" name="reset">${s.reset}</button><label class="check"><input type="checkbox" name="showCalc" ${c.showCalc ? 'checked' : ''}><span>${s.showCalc}</span></label></div>
      <div class="calc" ${c.showCalc ? '' : 'hidden'}><h3>${s.calcTitle}</h3><ol></ol></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="reset"]').addEventListener('click', () => { this._cfg = { ...DEFAULT_CONFIG, shape: this._cfg.shape }; this._render(); this._emit(); });
    this._sync(); this._scheduleDraw();
  }
  _sync() {
    const r = this.shadowRoot, c = this._cfg, s = I18N[this._lang], inp = r.querySelector('input[name="amount"]'), lab = r.querySelector('label.amount');
    if (c.op === 'flip') { lab.classList.add('off'); inp.disabled = true; r.querySelector('.a-name').textContent = '—'; r.querySelector('output[name="amount"]').textContent = ''; return; }
    const [lo, hi, st] = RANGE[c.op]; lab.classList.remove('off'); inp.disabled = false; inp.min = lo; inp.max = hi; inp.step = st; inp.value = c[c.op];
    r.querySelector('.a-name').textContent = s.amount[c.op];
    r.querySelector('output[name="amount"]').textContent = c.op === 'rotate' ? `${fmt(c.rotate, 0)}°` : fmt(c[c.op]);
  }
  _onInput(e) {
    const { name, value, checked } = e.target, c = this._cfg;
    if (name === 'showCalc') { c.showCalc = checked; this.shadowRoot.querySelector('.calc').hidden = !checked; }
    else if (name === 'shape') c.shape = value;
    else if (name === 'op') { c.op = value; this._sync(); }
    else if (name === 'amount' && c.op !== 'flip') { c[c.op] = Number(value); this._sync(); }
    this._scheduleDraw(); this._emit();
  }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _setup(canvas, ratio) { const dpr = window.devicePixelRatio || 1, w = Math.max(180, canvas.clientWidth || 320), h = Math.round(w * ratio); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`; const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h }; }
  _draw() {
    const main = this.shadowRoot.querySelector('canvas.main'); if (!main) return;
    const s = I18N[this._lang], cfg = this._cfg, R = analyse(cfg), { pic, M, C2, p0, p1, em } = R;
    this._last = R;
    const css = getComputedStyle(this), col = (n, fb) => css.getPropertyValue(n).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), grid = col('--border', '#2a323d'), acc = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), hot = col('--accent-3', '#f3722c'), ok = col('--ok', '#43aa8b');
    const after = pic.c.map(([n, x, y]) => [n, ...apply(M, x, y)]);
    { // 1. the picture: before (faint) and after, with the two main axes of each
      const { ctx, w, h } = this._setup(main, 0.82), cx = w / 2, cy = h / 2;
      const ext = (p) => [Math.sqrt(Math.max(p.l1, 0)) * 2, Math.sqrt(Math.max(p.l2, 0)) * 2];
      let rmax = 0; for (const [, x, y] of [...pic.c, ...after]) rmax = Math.max(rmax, Math.abs(x), Math.abs(y));
      for (const p of [p0, p1]) rmax = Math.max(rmax, ext(p)[0]);
      const u = Math.min(w, h) / 2 / (rmax * 1.12 + 0.3), X = (x) => cx + x * u, Y = (y) => cy - y * u;
      const step = u >= 30 ? 1 : u >= 14 ? 2 : 5, N = Math.ceil(Math.max(w, h) / u / step) + 1;
      ctx.strokeStyle = grid; ctx.lineWidth = 1;
      for (let i = -N; i <= N; i++) { const k = i * step; ctx.beginPath(); ctx.moveTo(X(k), 0); ctx.lineTo(X(k), h); ctx.moveTo(0, Y(k)); ctx.lineTo(w, Y(k)); ctx.stroke(); }
      const drawShape = (pts, color, alpha, dashed) => {
        ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = dashed ? 2 : 4; ctx.lineCap = 'round'; if (dashed) ctx.setLineDash([5, 5]);
        if (cfg.shape === 'flag') {
          const T = (x, y) => (pts === after ? apply(M, x - pic.mx, y - pic.my) : [x - pic.mx, y - pic.my]);
          for (const [[x0, y0], [x1, y1]] of FLAG) { const P = T(x0, y0), Q = T(x1, y1); ctx.beginPath(); ctx.moveTo(X(P[0]), Y(P[1])); ctx.lineTo(X(Q[0]), Y(Q[1])); ctx.stroke(); }
          const tip = T(2.5, 4); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(X(tip[0]), Y(tip[1]), dashed ? 3 : 5, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.setLineDash([]); ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          for (const [n, x, y] of pts) { ctx.beginPath(); ctx.arc(X(x), Y(y), dashed ? 4 : 6.5, 0, Math.PI * 2); if (dashed) ctx.stroke(); else ctx.fill(); if (!dashed) { ctx.fillStyle = text; ctx.fillText(n, X(x) + 11, Y(y) - 11); ctx.fillStyle = color; } }
        }
        ctx.restore();
      };
      const drawAxes = (p, c1, c2, dashed, label) => {
        const [e1, e2] = ext(p), [vx, vy] = dirv(p.axis);
        ctx.save(); ctx.lineWidth = dashed ? 1.5 : 2.5; if (dashed) ctx.setLineDash([6, 5]);
        for (const [len, color, nx, ny, l] of [[e1, c1, vx, vy, p.l1], [e2, c2, -vy, vx, p.l2]]) {
          ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(X(-len * nx), Y(-len * ny)); ctx.lineTo(X(len * nx), Y(len * ny)); ctx.stroke();
          if (label) { ctx.fillStyle = color; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const lx = X(len * nx) + (nx >= 0 ? 1 : -1) * 0 + nx * 18, ly = Y(len * ny) - ny * 14; ctx.fillText(`λ = ${fmt(l)}`, Math.min(w - 34, Math.max(34, lx)), Math.min(h - 10, Math.max(10, ly))); }
        }
        ctx.restore();
      };
      drawShape(pic.c, muted, 0.55, true);
      drawAxes(p0, muted, muted, true, false);
      drawShape(after, acc, 1, false);
      drawAxes(p1, gold, hot, false, true);
      ctx.fillStyle = text; ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    { // 2. the operation: the plane after M and the directions M does not turn
      const { ctx, w, h } = this._setup(this.shadowRoot.querySelector('canvas.op'), 1.0), cx = w / 2, cy = h / 2, u = Math.min(w, h) / 2 / 3.4, X = (x) => cx + x * u, Y = (y) => cy - y * u;
      ctx.strokeStyle = grid; ctx.lineWidth = 1;
      for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(X(i), 0); ctx.lineTo(X(i), h); ctx.moveTo(0, Y(i)); ctx.lineTo(w, Y(i)); ctx.stroke(); }
      ctx.save(); ctx.globalAlpha = 0.4; ctx.strokeStyle = acc;
      for (let i = -6; i <= 6; i++) for (const [p, q] of [[[i, -12], [i, 12]], [[-12, i], [12, i]]]) { const P = apply(M, ...p), Q = apply(M, ...q); ctx.beginPath(); ctx.moveTo(X(P[0]), Y(P[1])); ctx.lineTo(X(Q[0]), Y(Q[1])); ctx.stroke(); }
      ctx.restore();
      // the unit square and its image
      const sq = [[0, 0], [1, 0], [1, 1], [0, 1]];
      ctx.save(); ctx.fillStyle = acc; ctx.globalAlpha = 0.22; ctx.beginPath(); sq.forEach(([x, y], i) => { const P = apply(M, x, y); if (i) ctx.lineTo(X(P[0]), Y(P[1])); else ctx.moveTo(X(P[0]), Y(P[1])); }); ctx.closePath(); ctx.fill(); ctx.restore();
      const e1 = apply(M, 1, 0), e2 = apply(M, 0, 1);
      for (const [P, c] of [[e1, gold], [e2, hot]]) { ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(X(P[0]), Y(P[1])); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X(P[0]), Y(P[1]), 3.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const d of em.dirs) { const [x, y] = d.v; ctx.strokeStyle = ok; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(X(-9 * x), Y(-9 * y)); ctx.lineTo(X(9 * x), Y(9 * y)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = ok; ctx.fillText(`λ = ${fmt(d.l)}`, Math.min(w - 30, Math.max(30, X(2.6 * x) - y * 14)), Math.min(h - 10, Math.max(10, Y(2.6 * y) - x * 14))); }
      ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(s.planeM, 6, 6, w - 12);
      if (em.kind === 'complex' || em.kind === 'every') { ctx.fillStyle = em.kind === 'every' ? ok : hot; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(em.kind === 'every' ? s.every : s.noReal.split(':')[0], w / 2, h - 6, w - 12); }
    }
    // the two boxes
    const q = (k) => this.shadowRoot.querySelector(k), pct = (x) => `${(100 * x).toFixed(1)}%`;
    const ratio = (a, b) => (Math.abs(b) < 1e-12 ? '—' : fmt(a / b));
    q('.b-pic').innerHTML = `<h4>1 · ${s.picTitle}</h4>
      <div><span class="tag">${s.before}:</span> <span class="mono">λ = ${fmt(p0.l1)}, ${fmt(p0.l2)} · ${fmt(p0.axis, 1)}° · ${pct(p0.kept)}</span></div>
      <div><span class="tag">${s.after}:</span> <span class="mono">λ = ${fmt(p1.l1)}, ${fmt(p1.l2)} · ${fmt(p1.axis, 1)}° · ${pct(p1.kept)}</span></div>
      <div><span class="tag">${s.vals}:</span> ${R.valsSame ? `<span class="ok">${s.same}</span>` : `<span class="chg">${s.changed}</span> <span class="mono">${s.times}${ratio(p1.l1, p0.l1)}, ${s.times}${ratio(p1.l2, p0.l2)}</span>`}</div>
      <div><span class="tag">${s.vecs}:</span> ${R.vecsSame ? `<span class="ok">${s.same}</span>` : `<span class="chg">${s.moved}</span> <span class="mono">${fmt(p0.axis, 1)}° → ${fmt(p1.axis, 1)}°</span>`}</div>
      <div class="tag">${s.legend}</div>`;
    const opVals = em.kind === 'complex' ? `λ = ${fmt(em.re)} ± ${fmt(em.im)}·i, |λ| = ${fmt(Math.hypot(em.re, em.im))}` : em.kind === 'every' || em.kind === 'double' ? `λ = ${fmt(em.vals[0])}, ${fmt(em.vals[1])}` : `λ = ${fmt(em.vals[0])}, ${fmt(em.vals[1])}`;
    const opDirs = em.kind === 'complex' ? s.noReal : em.kind === 'every' ? s.every : `${s.dirs}: ${em.dirs.map((d) => `<span class="mono">(${fmt(d.v[0])}, ${fmt(d.v[1])})</span>`).join(', ')}`;
    q('.b-op').innerHTML = `<h4>2 · ${s.opTitle}</h4>
      <div><span class="mono">M = ${mat(M)}</span></div>
      <div><span class="tag">${s.vals}:</span> <span class="mono">${opVals}</span></div>
      <div>${opDirs}</div>
      ${cfg.op === 'rotate' ? `<div class="tag">${s.ruleRot}</div>` : ''}`;
    q('.lesson').textContent = R.valsSame && R.vecsSame ? s.l_none : R.valsSame ? s.l_turned : R.vecsSame ? s.l_scaled : s.l_both;
    q('.calc ol').innerHTML = [
      [s.s1, `${s.mean} = (${fmt(pic.mx)}, ${fmt(pic.my)}),  n = ${pic.n} ${s.pts}`],
      [s.s2, `C = (1/n)·Σ (x, y)ᵀ(x, y) = ${mat(pic.C)}`],
      [s.s3, `M = ${mat(M)}`],
      [s.s4, `C′ = M·C·Mᵀ = ${mat(C2)}`],
      [s.s5, `λ² − ${par(p0.tr)}·λ + ${par(p0.det)} = 0  →  λ₁ = ${fmt(p0.l1)},  λ₂ = ${fmt(p0.l2)}`],
      [s.s6, `λ² − ${par(p1.tr)}·λ + ${par(p1.det)} = 0  →  λ₁ = ${fmt(p1.l1)},  λ₂ = ${fmt(p1.l2)}`],
      [s.s7, `λ² − ${par(em.tr)}·λ + ${par(em.det)} = 0  →  ${opVals}`],
    ].map(([k, t]) => `<li><b>${k}.</b> <code>${t}</code></li>`).join('');
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfEigenImage);
if (typeof window !== 'undefined') { window.__ofEigen = window.__ofEigen || {}; window.__ofEigen.image = { analyse, eigen, pcaOf, SHAPES }; }
})();
