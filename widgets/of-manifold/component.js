/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-manifold> — the manifold hypothesis on small colour pictures: all possible 32×32 pictures fill a huge space, the pictures
// of faces form a thin curved patch in it. Move along the patch, cross its edge, leave it, or compare two paths between faces.
// Every picture and every distance is computed on 3072 numbers; only the 3-D scene is a drawing. IIFE, no imports, no exports.
(() => {
const TAG = 'of-manifold';

const DEFAULT_CONFIG = Object.freeze({ view: 'one', u: 0.4, v: 0.6, off: 0, from: -0.9, to: 0.9 });
const VIEWS = ['one', 'path', 'random'], S = 32, D = S * S * 3, EDGE = 1, MAX = 1.6, NR = 20;

const I18N = {
  en: { title: 'The manifold: where the pictures of faces live', hint: 'Every point of this space is one colour picture. Almost all of them are noise. Faces occupy a small curved surface with an edge. Drag the point on the surface, or use the sliders.',
        one: 'One picture', path: 'From face to face', random: 'Random pictures', u: 'Along the surface: head turn', v: 'Along the surface: mood', off: 'Away from the surface', from: 'Start face', to: 'End face', more: '20 more pictures',
        all: 'all possible pictures', faces: 'faces', here: 'this point', nearest: 'nearest face', dist: 'Distance to the nearest face', on: 'On the surface: a proper face.', edge: 'Past the edge: the face falls apart.', away: 'Off the surface: the picture turns into noise.',
        straight: 'straight line through the space', along: 'along the surface', mid: 'Distance to the nearest face in the middle of the path', seen: 'Random pictures', found: 'Faces among them', numbers: '32 × 32 × 3 = 3072 numbers in a picture' },
  ru: { title: 'Многообразие: где живут изображения лиц', hint: 'Каждая точка этого пространства – одно цветное изображение. Почти все они – шум. Лица занимают небольшую изогнутую поверхность с границей. Перетаскивайте точку по поверхности или двигайте ползунки.',
        one: 'Одно изображение', path: 'От лица к лицу', random: 'Случайные изображения', u: 'По поверхности: поворот головы', v: 'По поверхности: настроение', off: 'Прочь от поверхности', from: 'Первое лицо', to: 'Последнее лицо', more: 'Ещё 20 изображений',
        all: 'все возможные изображения', faces: 'лица', here: 'эта точка', nearest: 'ближайшее лицо', dist: 'Расстояние до ближайшего лица', on: 'На поверхности: нормальное лицо.', edge: 'За границей: лицо распадается.', away: 'Вне поверхности: изображение превращается в шум.',
        straight: 'прямая через пространство', along: 'вдоль поверхности', mid: 'Расстояние до ближайшего лица в середине пути', seen: 'Случайных изображений', found: 'Лиц среди них', numbers: '32 × 32 × 3 = 3072 числа в изображении' },
  ar: { title: 'المتشعّب (manifold): أين تقع صور الوجوه', hint: 'كل نقطة في هذا الفضاء صورة ملوّنة واحدة، ومعظمها ضجيج بلا معنى. أما الوجوه فتقع على سطح صغير منحنٍ له حدود. اسحب النقطة على السطح أو استعمل أشرطة التمرير.',
        one: 'صورة واحدة', path: 'من وجه إلى وجه', random: 'صور عشوائية', u: 'على السطح: التفات الرأس', v: 'على السطح: المزاج', off: 'الابتعاد عن السطح', from: 'الوجه الأول', to: 'الوجه الأخير', more: '20 صورة أخرى',
        all: 'كل الصور الممكنة', faces: 'الوجوه', here: 'هذه النقطة', nearest: 'أقرب وجه', dist: 'المسافة إلى أقرب وجه', on: 'على السطح: وجه سليم.', edge: 'خارج الحدود: يتفكك الوجه.', away: 'بعيدًا عن السطح: تتحول الصورة إلى ضجيج.',
        straight: 'خط مستقيم عبر الفضاء', along: 'على السطح', mid: 'المسافة إلى أقرب وجه في منتصف الطريق', seen: 'عدد الصور العشوائية', found: 'الوجوه بينها', numbers: '32 × 32 × 3 = 3072 رقمًا في الصورة' },
};

const fmt = (n, d = 2) => { const t = Number(n).toFixed(d); return (Number(t) === 0 ? (0).toFixed(d) : t).replace('-', '−'); };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// A small colour picture of a face, described by two numbers only: u turns the head, v changes the mood.
function face(u, v) {
  const p = new Float32Array(D), soft = (d) => Math.max(0, Math.min(1, 0.5 - d)), over = Math.max(0, Math.abs(v) - 1) * Math.sign(v);
  const cx = 15.5 + 2.2 * u, cy = 17, fx = cx + 4.2 * u, bend = 2.6 * v + 9 * over, open = 1.5 + 0.35 * v;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const c = [0.36 + 0.004 * j, 0.62 + 0.004 * j, 0.86];
    const put = (col, a) => { if (a > 0) { c[0] += (col[0] - c[0]) * a; c[1] += (col[1] - c[1]) * a; c[2] += (col[2] - c[2]) * a; } }, ell = (x, y, rx, ry) => { const X = (i - x) / rx, Y = (j - y) / ry; return soft((Math.sqrt(X * X + Y * Y) - 1) * Math.min(rx, ry)); };
    put([0.23, 0.42, 0.36], ell(15.5, 35, 13, 7)); // shoulders
    put([0.93, 0.74, 0.6], ell(15.5 + u, 27, 3.6, 5)); // neck
    put([0.25, 0.15, 0.1], ell(cx - 0.8 * u, cy - 3, 10.4, 10.6)); // hair
    put([0.96, 0.79, 0.65], ell(cx + 0.5 * u, cy + 1.2, 8.6, 9.8)); // face
    for (const s of [-1, 1]) {
      const ex = fx + s * 3.7, ey = 15.5;
      put([1, 1, 1], ell(ex, ey, 1.9, open)); put([0.12, 0.16, 0.25], ell(ex + 0.7 * u, ey, 0.95, Math.min(open, 1.2)));
      const by = 12.4 - 0.3 * v; put([0.25, 0.15, 0.1], soft(Math.max(Math.abs(i - ex) - 2, Math.abs(j - (by + s * (i - ex) * 0.22 * v)) - 0.35)));
    }
    put([0.86, 0.6, 0.48], ell(fx + 0.8 * u, 18.9, 1, 1.5)); // nose
    const mx = (i - fx) / 3.9; if (Math.abs(mx) < 1.15) put([0.72, 0.2, 0.22], soft(Math.abs(j - (22.6 + bend * (0.5 - mx * mx))) - 0.35) * soft((Math.abs(mx) - 1) * 3.9));
    const o = (j * S + i) * 3; p[o] = c[0]; p[o + 1] = c[1]; p[o + 2] = c[2];
  }
  return p;
}
function noise(seed) { const r = rng(seed), p = new Float32Array(D); for (let i = 0; i < D; i++) p[i] = r(); return p; }
const blend = (a, b, t) => { const p = new Float32Array(D); for (let i = 0; i < D; i++) p[i] = a[i] * (1 - t) + b[i] * t; return p; };
const NOISE = noise(7);
// All faces of the surface on a 21 × 21 grid; the nearest one is found by comparing all 3072 numbers.
let GRID = null;
function nearest(p) {
  if (!GRID) { GRID = []; for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) GRID.push({ u: a / 10, v: b / 10, p: face(a / 10, b / 10) }); }
  let best = null, m = Infinity; for (const g of GRID) { let s = 0; for (let i = 0; i < D && s < m; i++) { const d = g.p[i] - p[i]; s += d * d; } if (s < m) { m = s; best = g; } }
  return { ...best, dist: Math.sqrt(m / D) };
}
// The drawing: three axes stand in for 3072.
const surf = (u, v) => [1.5 * Math.sin(0.95 * u), 1.35 * Math.cos(1.15 * u) - 0.85 + 0.15 * v * v, 1.05 * v + 0.2 * Math.sin(2 * u)];
const FAR = [0.9, 1.7, -1.5], lerp = (a, b, t) => a.map((q, i) => q * (1 - t) + b[i] * t);
const DOTS = (() => { const r = rng(3), out = []; while (out.length < 190) { const q = [0, 0, 0].map(() => (r() * 2 - 1) * 1.65); let near = false; for (let a = -1; a <= 1 && !near; a += 0.2) for (let b = -1; b <= 1; b += 0.2) { const s = surf(a, b); if (Math.hypot(s[0] - q[0], s[1] - q[1], s[2] - q[2]) < 0.3) { near = true; break; } } if (!near) out.push(q); } return out; })();

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-block-end: 8px; }
  .tabs button[aria-pressed="true"] { border-color: var(--accent, #5a8af0); color: var(--accent, #5a8af0); }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); touch-action: pan-y; }
  .say { margin: 10px 0 0; min-block-size: 2.8em; font-size: 0.95rem; line-height: 1.4; } .say b { color: var(--accent-2, #f9c74f); font-variant-numeric: tabular-nums; direction: ltr; unicode-bidi: isolate; }
  .controls { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-block-start: 8px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr; } }
  label { display: grid; gap: 4px; font-size: 0.9rem; } .row { display: flex; justify-content: space-between; gap: 6px; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input:focus-visible, button:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  [hidden] { display: none !important; }
`;

class OfManifold extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._batch = 1; this._hits = {}; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = Number.isFinite(v) ? Number(v.toFixed(3)) : v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try {
      const obj = JSON.parse(raw), cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      const lim = (v, m) => Math.min(m, Math.max(-m, v)); cfg.u = lim(cfg.u, MAX); cfg.v = lim(cfg.v, MAX); cfg.from = lim(cfg.from, 1); cfg.to = lim(cfg.to, 1); cfg.off = Math.min(1, Math.max(0, cfg.off)); if (!VIEWS.includes(cfg.view)) cfg.view = 'one'; return cfg;
    } catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const sl = (k, view, min, max, step) => `<label data-view="${view}"><span class="row"><span>${s[k]}</span><output name="${k}"></output></span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${c[k]}"></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="tabs">${VIEWS.map((v) => `<button type="button" name="${v}">${s[v]}</button>`).join('')}</div>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <p class="say" aria-live="polite"></p>
      <div class="controls">${sl('u', 'one', -MAX, MAX, 0.1)}${sl('v', 'one', -MAX, MAX, 0.1)}${sl('off', 'one', 0, 1, 0.05)}${sl('from', 'path', -1, 1, 0.1)}${sl('to', 'path', -1, 1, 0.1)}<button type="button" name="more" data-view="random">${s.more}</button></div>`;
    this.shadowRoot.querySelectorAll('input').forEach((el) => el.addEventListener('input', this._onInput));
    for (const v of VIEWS) this.shadowRoot.querySelector(`button[name="${v}"]`).addEventListener('click', () => { this._cfg.view = v; this._changed(); });
    this.shadowRoot.querySelector('button[name="more"]').addEventListener('click', () => { this._batch++; this._changed(); });
    const cv = this.shadowRoot.querySelector('canvas'); let held = false;
    const move = (e) => { if (!held || !this._pick) return; const r = cv.getBoundingClientRect(), g = this._pick(e.clientX - r.left, e.clientY - r.top); if (g && (g[0] !== this._cfg.u || g[1] !== this._cfg.v || this._cfg.off)) { [this._cfg.u, this._cfg.v] = g; this._cfg.off = 0; this._changed(); } };
    cv.addEventListener('pointerdown', (e) => { if (this._cfg.view !== 'one') return; held = true; cv.setPointerCapture(e.pointerId); move(e); }); cv.addEventListener('pointermove', move); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { held = false; });
    this._sync(); this._scheduleDraw();
  }
  _onInput(e) { this._cfg[e.target.name] = Number(e.target.value); this._changed(); }
  _changed() { this._sync(); this._scheduleDraw(); this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _sync() {
    const c = this._cfg, s = I18N[this._lang], root = this.shadowRoot, q = (k) => root.querySelector(k);
    for (const k of ['u', 'v', 'off', 'from', 'to']) { q(`output[name="${k}"]`).textContent = fmt(c[k], k === 'off' ? 2 : 1); if (Number(q(`input[name="${k}"]`).value) !== c[k]) q(`input[name="${k}"]`).value = String(c[k]); }
    root.querySelectorAll('[data-view]').forEach((el) => { el.hidden = el.dataset.view !== c.view; }); for (const v of VIEWS) q(`button[name="${v}"]`).setAttribute('aria-pressed', String(c.view === v));
    if (c.view === 'one') {
      const pic = blend(face(c.u, c.v), NOISE, c.off), near = nearest(pic), out = Math.abs(c.u) > EDGE + 1e-9 || Math.abs(c.v) > EDGE + 1e-9; this._d = { pic, near, out };
      q('.say').innerHTML = `${c.off > 0 ? s.away : out ? s.edge : s.on} ${s.dist}: <b>${fmt(near.dist, 3)}</b>`;
    } else if (c.view === 'path') {
      const A = [c.from, -0.7], B = [c.to, 0.9], fa = face(...A), fb = face(...B), T = [0, 0.25, 0.5, 0.75, 1], at = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
      this._d = { A, B, at, straight: T.map((t) => blend(fa, fb, t)), along: T.map((t) => face(...at(t))) }; const m1 = nearest(this._d.straight[2]).dist, m2 = nearest(this._d.along[2]).dist;
      q('.say').innerHTML = `${s.mid}: ${s.straight} <b>${fmt(m1, 3)}</b>, ${s.along} <b>${fmt(m2, 3)}</b>`;
    } else { this._d = { pics: Array.from({ length: NR }, (_, i) => noise(1000 + this._batch * 100 + i)) }; const ds = this._d.pics.map((p) => nearest(p).dist); this._hits[this._batch] = ds.filter((x) => x < 0.1).length; const hits = Object.values(this._hits).reduce((a, b) => a + b, 0); q('.say').innerHTML = `${s.seen}: <b>${this._batch * NR}</b>. ${s.found}: <b>${hits}</b>. ${s.dist}: <b>${fmt(Math.min(...ds), 3)}</b>`; }
  }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _picture(ctx, p, x, y, size, color, lw = 2) {
    const o = document.createElement('canvas'); o.width = o.height = S; const g = o.getContext('2d'), im = g.createImageData(S, S); for (let i = 0; i < S * S; i++) { for (let k = 0; k < 3; k++) im.data[i * 4 + k] = p[i * 3 + k] * 255; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(o, x, y, size, size); if (color) { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.strokeRect(x, y, size, size); }
  }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas || !this._d) return;
    const s = I18N[this._lang], c = this._cfg, d = this._d, dpr = window.devicePixelRatio || 1, w = Math.max(280, canvas.clientWidth || this.clientWidth || 320), wide = w >= 560;
    const sw = wide ? Math.round(w * 0.56) : w, sh = Math.round(Math.min(sw * 0.8, 400)), pw = wide ? w - sw - 14 : w - 24, px = wide ? sw : 12, extra = c.view === 'one' ? 190 : c.view === 'path' ? 2 * (pw / 5) + 70 : (pw / 5) * 4 + 26, h = Math.round(wide ? sh : sh + extra), py = wide ? 0 : sh, ph = wide ? h : extra;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.direction = this._lang === 'ar' ? 'rtl' : 'ltr';
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const grid = col('--border', '#2a323d'), muted = col('--text-muted', '#9aa4b2'), text = col('--text', '#e6e9ee'), line = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), hot = col('--accent-3', '#f3722c');
    const sans = 'system-ui, "Segoe UI", Arial, sans-serif', put = (t, x, y, color, font, align = 'center', max) => { ctx.fillStyle = color; ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y, max); };
    const ya = -0.42, pi = 0.72, k = Math.min(sw, sh * 1.25) / 6.1, P = ([x, y, z]) => { const a = x * Math.cos(ya) - z * Math.sin(ya), b = x * Math.sin(ya) + z * Math.cos(ya); return [sw / 2 + a * k, sh / 2 + 4 - (y * Math.cos(pi) - b * Math.sin(pi)) * k]; };
    const path = (pts, color, lw, dash = [], fill = null) => { ctx.beginPath(); pts.forEach((q, i) => { const [x, y] = P(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); if (fill) { ctx.fillStyle = fill; ctx.closePath(); ctx.fill(); } if (color) { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); } };
    const R = 1.75, cube = [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]].map((q) => q.map((t) => t * R)), top = cube.map(([x, , z]) => [x, R, z]);
    path([...cube, cube[0]], grid, 1); path([...top, top[0]], grid, 1); cube.forEach((q, i) => path([q, top[i]], grid, 1));
    for (const q of DOTS) { const [x, y] = P(q); ctx.globalAlpha = 0.55; ctx.fillStyle = muted; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); } ctx.globalAlpha = 1;
    ctx.font = `12.5px ${sans}`; const tw = ctx.measureText(s.all).width; ctx.fillStyle = col('--bg', '#0f1216'); ctx.fillRect(sw / 2 - tw / 2 - 6, 3, tw + 12, 19); put(s.all, sw / 2, 12, muted, `12.5px ${sans}`);
    // the surface of faces with its mesh and its edge
    const n = 14, st = 2 / n; ctx.globalAlpha = 0.2; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const u = -1 + a * st, v = -1 + b * st; path([surf(u, v), surf(u + st, v), surf(u + st, v + st), surf(u, v + st)], null, 0, [], line); }
    ctx.globalAlpha = 0.45; const run = (f) => Array.from({ length: 29 }, (_, i) => f(-1 + i / 14)); for (let t = -1; t <= 1.001; t += 0.25) { path(run((q) => surf(q, t)), line, 0.8); path(run((q) => surf(t, q)), line, 0.8); } ctx.globalAlpha = 1;
    path([...run((q) => surf(q, -1)), ...run((q) => surf(1, q)), ...run((q) => surf(-q, 1)), ...run((q) => surf(-1, -q))], line, 2.5);
    const th = Math.max(26, sw * 0.085); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [x, y] = P(surf(u, v)), [mx, my] = P(surf(0, 0)), L = Math.hypot(x - mx, y - my) || 1; this._picture(ctx, face(u, v), Math.min(sw - th - 4, Math.max(4, x + (x - mx) / L * th * 0.85 - th / 2)), Math.min(sh - th - 4, Math.max(22, y + (y - my) / L * th * 0.85 - th / 2)), th, line, 1.5); }
    const dot = (q, color, r = 7) => { const [x, y] = P(q); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = text; ctx.stroke(); };
    this._pick = (mx, my) => { let best = null, m = 40 * 40; for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) { const [x, y] = P(surf(a / 10, b / 10)), q = (x - mx) ** 2 + (y - my) ** 2; if (q < m) { m = q; best = [a / 10, b / 10]; } } return best; };
    const cx = px + pw / 2;
    if (c.view === 'one') {
      const base = surf(c.u, c.v), q = lerp(base, FAR, c.off), ok = !d.out && c.off === 0, color = ok ? gold : hot; if (!ok) { path([q, surf(d.near.u, d.near.v)], hot, 2, [5, 4]); dot(surf(d.near.u, d.near.v), gold, 5); } dot(q, color);
      const big = Math.min(pw * 0.86, wide ? h - 150 : 150), y = py + (wide ? 30 : 24), x = wide ? cx - big / 2 : px;
      put(s.here, x + big / 2, y - 13, muted, `12.5px ${sans}`); this._picture(ctx, d.pic, x, y, big, color, 3);
      if (!ok) { const sm = wide ? Math.min(80, big * 0.42) : 90, nx = wide ? x + big - sm : w - 12 - sm, ny = wide ? y + big + 16 : y + 30; this._picture(ctx, d.near.p, nx, ny, sm, gold, 2); if (wide) put(s.nearest, nx - 10, ny + sm / 2, muted, `12.5px ${sans}`, 'right', big - sm - 14); else put(s.nearest, nx + sm / 2, ny - 12, muted, `12.5px ${sans}`); } else if (wide) put(s.numbers, cx, y + big + 24, muted, `12.5px ${sans}`, 'center', pw);
    } else if (c.view === 'path') {
      path([surf(...d.A), surf(...d.B)], hot, 2.5, [6, 4]); path(Array.from({ length: 25 }, (_, i) => surf(...d.at(i / 24))), gold, 3); dot(lerp(surf(...d.A), surf(...d.B), 0.5), hot, 6); dot(surf(...d.at(0.5)), gold, 6); dot(surf(...d.A), text, 5); dot(surf(...d.B), text, 5);
      const g = pw / 5, sz = g - 5, y1 = py + (wide ? h / 2 - sz - 34 : 26), y2 = y1 + sz + 40; put(s.straight, cx, y1 - 13, hot, `600 12.5px ${sans}`, 'center', pw); put(s.along, cx, y2 - 13, gold, `600 12.5px ${sans}`, 'center', pw);
      d.straight.forEach((p, i) => this._picture(ctx, p, px + i * g + 2, y1, sz, hot, i === 2 ? 3 : 1)); d.along.forEach((p, i) => this._picture(ctx, p, px + i * g + 2, y2, sz, gold, i === 2 ? 3 : 1));
    } else { const g = pw / 5, y0 = py + (wide ? Math.max(8, (h - 4 * g) / 2) : 6); d.pics.forEach((p, i) => this._picture(ctx, p, px + (i % 5) * g + 2, y0 + Math.floor(i / 5) * g, g - 5, grid, 1)); }
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfManifold);
})();
