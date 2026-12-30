/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-manifold-transfer> — one space of pictures, several surfaces: natural-looking faces, cartoons and pencil sketches. One
// direction leads from surface to surface, other directions (man–woman, age, crown) stay on it. Shows that image translation is a
// move between two distributions. Faces are drawn in code; mixtures and arithmetic are computed on their pixels. IIFE, no imports.
(() => {
const TAG = 'of-manifold-transfer';

const DEFAULT_CONFIG = Object.freeze({ view: 'one', style: 0, g: -0.6, a: 0.3, c: 0 });
const VIEWS = ['one', 'same', 'many'], S = 96, D = S * S * 3;

const I18N = {
  en: { title: 'One space, several worlds: from natural faces to cartoons', hint: 'Natural faces, cartoons and sketches are three surfaces in the same space of pictures. One direction takes you from world to world. Other directions change the person and keep you in the same world.',
        one: 'One face', same: 'Same direction, other face', many: 'A whole distribution', style: 'Between worlds', g: 'Man – woman', a: 'Age', c: 'Power (crown)', all: 'all possible pictures', s0: 'sketches', s1: 'natural faces', s2: 'cartoons', here: 'this point', twins: 'the same person in every world',
        on: (n) => `On a surface: ${n}.`, gap: (p, n) => `Between two surfaces: ${p}% of the way to “${n}”. This mixture belongs to neither world.`, pix: 'pixels', sur: 'surface', king: 'king − man + woman = ?', toon: 'cartoon A − natural A + natural B = ?',
        sameSay: 'The crown is a simple direction: even plain pixel arithmetic works. The change of world is not: pixel arithmetic leaves ghosts, so a network has to learn the way to the surface.', manySay: 'Every point moves in its own place: age, hair and crown stay, only the world changes. This is what a translation network learns.' },
  ru: { title: 'Одно пространство, несколько миров: от естественных лиц к мультфильму', hint: 'Естественные лица, мультяшные лица и эскизы – три поверхности в одном пространстве изображений. Одно направление ведёт из мира в мир. Другие направления меняют человека, но оставляют вас в том же мире.',
        one: 'Одно лицо', same: 'То же направление, другое лицо', many: 'Целое распределение', style: 'Между мирами', g: 'Мужчина – женщина', a: 'Возраст', c: 'Власть (корона)', all: 'все возможные изображения', s0: 'эскизы', s1: 'естественные лица', s2: 'мультфильм', here: 'эта точка', twins: 'тот же человек в каждом мире',
        on: (n) => `На поверхности: ${n}.`, gap: (p, n) => `Между двумя поверхностями: пройдено ${p}% пути к миру «${n}». Такая смесь не принадлежит ни одному из миров.`, pix: 'пиксели', sur: 'поверхность', king: 'король − мужчина + женщина = ?', toon: 'мульт. A − естеств. A + естеств. B = ?',
        sameSay: 'Корона – простое направление: работает даже арифметика пикселей. Смена мира сложнее: арифметика пикселей оставляет «призраков», поэтому путь к поверхности должна выучить сеть.', manySay: 'Каждая точка сохраняет своё место: возраст, волосы и корона остаются, меняется только мир. Именно этому учится сеть перевода изображений.' },
  ar: { title: 'فضاء واحد وعوالم متعددة: من الوجوه الطبيعية إلى الكرتون', hint: 'الوجوه الطبيعية والكرتون والرسم بالقلم ثلاثة سطوح في فضاء الصور نفسه. اتجاه واحد ينقلك من عالم إلى عالم، واتجاهات أخرى تغيّر الشخص وتبقيك في عالمه.',
        one: 'وجه واحد', same: 'الاتجاه نفسه لوجه آخر', many: 'توزيع كامل', style: 'بين العوالم', g: 'رجل – امرأة', a: 'العمر', c: 'السلطة (التاج)', all: 'كل الصور الممكنة', s0: 'رسم بالقلم', s1: 'وجوه طبيعية', s2: 'كرتون', here: 'هذه النقطة', twins: 'الشخص نفسه في كل عالم',
        on: (n) => `على سطح: ${n}.`, gap: (p, n) => `بين سطحين: قطعت ${p}% من الطريق إلى «${n}». هذا الخليط لا ينتمي إلى أي من العالمين.`, pix: 'بكسلات', sur: 'السطح', king: 'ملك − رجل + امرأة = ؟', toon: 'كرتون أ − طبيعي أ + طبيعي ب = ؟',
        sameSay: 'التاج اتجاه بسيط، ويكفي فيه جمع البكسلات وطرحها. أما تغيير العالم فأصعب: حساب البكسلات يترك أشباحًا، لذلك يجب أن تتعلم الشبكة الطريق إلى السطح.', manySay: 'كل نقطة تحتفظ بمكانها: يبقى العمر والشعر والتاج، ويتغير العالم فقط. هذا ما تتعلمه شبكة تحويل الصور.' },
};

const fmt = (n, d = 1) => { const t = Number(n).toFixed(d); return (Number(t) === 0 ? (0).toFixed(d) : t).replace('-', '−'); };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), rgb = (c, al = 1) => `rgba(${c.map((q) => Math.round(q)).join(',')},${al})`;

// One person = three numbers: g (man −1 … woman +1), a (age 0 … 1), c (crown 0 … 1). w is the world: 0 sketch, 1 natural, 2 cartoon.
const CACHE = new Map();
function face(w, g, a, c) {
  const key = [w, g.toFixed(2), a.toFixed(2), c.toFixed(2)].join(); if (CACHE.has(key)) return CACHE.get(key); if (CACHE.size > 400) CACHE.clear();
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d', { willReadFrequently: true }); x.lineCap = x.lineJoin = 'round';
  const nat = w === 1, toon = w === 2, ink = toon ? '#2a1a1a' : '#4a4a4e', f = (g + 1) / 2, cx = 48, cy = 53, rx = (toon ? 24 : 22) - 2.2 * f, ry = toon ? 25 : 27;
  const skin = nat ? [226, 178, 148] : [255, 208, 164], hair = mix(nat ? [70, 44, 30] : [122, 62, 30], nat ? [186, 184, 182] : [214, 214, 222], Math.max(0, a - 0.25) / 0.75);
  const lin = (y0, y1, p, q) => { const G = x.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, p); G.addColorStop(1, q); return G; };
  const shape = (fn, fill, lw = 0, st = ink) => { x.beginPath(); fn(); if (fill) { x.fillStyle = w === 0 ? 'rgb(250,248,242)' : fill; x.fill(); } if (w === 0 && !lw) lw = 1.1; if (lw && !nat) { x.lineWidth = lw; x.strokeStyle = st; x.stroke(); } };
  const ell = (X, Y, A, B) => () => x.ellipse(X, Y, A, B, 0, 0, 7), line = (pts, col, lw) => { x.beginPath(); x.moveTo(pts[0], pts[1]); pts.length === 6 ? x.quadraticCurveTo(...pts.slice(2)) : x.lineTo(pts[2], pts[3]); x.strokeStyle = col; x.lineWidth = lw; x.stroke(); };
  x.fillStyle = w === 0 ? 'rgb(250,248,242)' : nat ? lin(0, S, '#8fa3a8', '#5c6f70') : '#7fd0f2'; x.fillRect(0, 0, S, S); if (nat) { const G = x.createRadialGradient(28, 22, 4, 40, 40, 80); G.addColorStop(0, 'rgba(255,255,255,.35)'); G.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = G; x.fillRect(0, 0, S, S); }
  const ow = toon ? 2.6 : 1.2, len = 10 + 26 * Math.max(0, f - 0.3) / 0.7;
  // hair behind the head: grows with g
  shape(() => { const W = rx + 5 + 3 * f; x.moveTo(cx - W, cy - 8); x.bezierCurveTo(cx - W, cy - 40, cx + W, cy - 40, cx + W, cy - 8); x.quadraticCurveTo(cx + W + 2, cy + len * 0.6, cx + W - 3, cy + len); x.lineTo(cx - W + 3, cy + len); x.quadraticCurveTo(cx - W - 2, cy + len * 0.6, cx - W, cy - 8); }, nat ? lin(14, 92, rgb(mix(hair, [255, 255, 255], 0.12)), rgb(mix(hair, [0, 0, 0], 0.35))) : rgb(hair), ow);
  const cloth = mix(nat ? [52, 72, 96] : [46, 120, 214], nat ? [118, 56, 66] : [232, 76, 116], f);
  shape(() => { x.moveTo(12, 100); x.quadraticCurveTo(16, 84, 36, 82); x.lineTo(60, 82); x.quadraticCurveTo(80, 84, 84, 100); }, nat ? lin(80, 98, rgb(cloth), rgb(mix(cloth, [0, 0, 0], 0.4))) : rgb(cloth), ow);
  shape(() => { x.moveTo(40, 72); x.lineTo(40, 82); x.quadraticCurveTo(48, 90, 56, 82); x.lineTo(56, 72); }, rgb(mix(skin, [90, 40, 20], nat ? 0.3 : 0.12)), ow);
  for (const s of [-1, 1]) if (f < 0.75) shape(ell(cx + s * (rx + 0.5), cy + 2, 3.6, 5.4), rgb(mix(skin, [120, 50, 30], nat ? 0.18 : 0.05)), ow);
  // head; the jaw is wider on the man side
  const jaw = 0.62 - 0.14 * f; let G = rgb(skin); if (nat) { G = x.createRadialGradient(cx - 8, cy - 9, 3, cx, cy, 34); G.addColorStop(0, rgb(mix(skin, [255, 255, 255], 0.3))); G.addColorStop(0.55, rgb(skin)); G.addColorStop(1, rgb(mix(skin, [96, 44, 26], 0.55))); }
  shape(() => { x.moveTo(cx - rx, cy - 6); x.bezierCurveTo(cx - rx, cy - ry - 6, cx + rx, cy - ry - 6, cx + rx, cy - 6); x.bezierCurveTo(cx + rx, cy + ry * 0.55, cx + rx * jaw, cy + ry, cx, cy + ry); x.bezierCurveTo(cx - rx * jaw, cy + ry, cx - rx, cy + ry * 0.55, cx - rx, cy - 6); }, G, ow);
  const beard = Math.max(0, 0.45 - f) / 0.45; if (beard > 0 && w) { x.save(); x.beginPath(); x.ellipse(cx, cy + 15, rx * 0.72, 11, 0, 0, 7); x.fillStyle = rgb(hair, (nat ? 0.3 : 0.25) * beard); x.fill(); x.restore(); }
  if (beard > 0 && !w) for (let i = -6; i <= 6; i++) line([cx + i * 2.2, cy + 17 + 0.12 * (36 - i * i) * 0.5, cx + i * 2.2 - 1, cy + 20 + 0.12 * (36 - i * i) * 0.5], `rgba(74,74,78,${0.7 * beard})`, 0.9);
  // fringe
  const back = 6 * a * (1 - f); shape(() => { x.moveTo(cx - rx - 1, cy - 3 - 3 * (1 - f)); x.bezierCurveTo(cx - rx - 3, cy - 38, cx + rx + 3, cy - 38, cx + rx + 1, cy - 3 - 3 * (1 - f)); x.quadraticCurveTo(cx + rx - 3, cy - 17 - back, cx + 5, cy - 19 - back); x.quadraticCurveTo(cx - rx * 0.6, cy - 17 - back, cx - rx - 1, cy - 3 - 3 * (1 - f)); }, nat ? lin(18, 44, rgb(mix(hair, [255, 255, 255], 0.18)), rgb(mix(hair, [0, 0, 0], 0.2))) : rgb(hair), ow);
  if (nat || !w) for (let i = -5; i <= 5; i++) line([cx + i * 2, cy - 31 + Math.abs(i) * 0.5, cx + i * 3.6, cy - 27, cx + i * 4, cy - 21 - back + Math.abs(i) * 0.9], nat ? rgb(mix(hair, i % 2 ? [255, 255, 255] : [0, 0, 0], 0.25), 0.55) : 'rgba(74,74,78,.55)', 0.8);
  // eyes and brows
  for (const s of [-1, 1]) {
    const X = cx + s * (toon ? 9.5 : 9), Y = cy - 1; if (nat) { x.fillStyle = 'rgba(96,44,26,.22)'; x.beginPath(); x.ellipse(X, Y - 0.5, 6.4, 4.8, 0, 0, 7); x.fill(); }
    const eh = (toon ? 7.4 : 2.7) * (1 - 0.22 * a), ew = toon ? 5.6 : 4.5; x.beginPath(); x.ellipse(X, Y, ew, eh, 0, 0, 7); x.fillStyle = '#fff'; x.fill(); if (!nat) { x.lineWidth = toon ? 1.8 : 1; x.strokeStyle = ink; x.stroke(); }
    x.save(); x.beginPath(); x.ellipse(X, Y, ew, eh, 0, 0, 7); x.clip(); x.beginPath(); x.arc(X, Y + (toon ? 1 : 0), toon ? 3.9 : 2.5, 0, 7); x.fillStyle = w === 0 ? '#77777c' : nat ? '#5b4a34' : '#2f7fd6'; x.fill(); x.beginPath(); x.arc(X, Y + (toon ? 1 : 0), toon ? 2.2 : 1.2, 0, 7); x.fillStyle = '#15100e'; x.fill(); x.beginPath(); x.arc(X - 1.1, Y - (toon ? 1.6 : 0.9), toon ? 1.5 : 0.7, 0, 7); x.fillStyle = '#fff'; x.fill(); x.restore();
    line([X - ew - 0.3, Y - eh * 0.3, X, Y - eh * 1.75, X + ew + 0.3, Y - eh * 0.3], w === 0 ? ink : nat ? 'rgba(50,28,20,.8)' : ink, (nat ? 0.9 : 1.2) + 0.9 * f); // lid, heavier lashes with g
    line([X - 5.6, Y - (toon ? 11 : 7.5) + s * -0.6, X, Y - (toon ? 13.4 : 10), X + 5.6, Y - (toon ? 11 : 7.5) + s * 0.6], w === 0 ? ink : rgb(mix(hair, [20, 10, 5], 0.35)), (toon ? 2.9 : 2.2) - 1.1 * f);
    if (a > 0.3) { const al = (a - 0.3) / 0.7, wc = w === 0 ? `rgba(74,74,78,${al * 0.8})` : `rgba(110,56,36,${al * 0.75})`; line([X - 4, Y + eh + 2.4, X, Y + eh + 4.4, X + 4, Y + eh + 2.2], wc, 0.9); line([cx + s * 6, cy + 9, cx + s * 11, cy + 11, cx + s * 10.5, cy + 17], wc, 1); line([cx + s * (rx - 2), cy - 3, cx + s * (rx - 5), cy - 1.5], wc, 0.8); if (s > 0) for (const h of [-17.5, -14.5]) line([cx - 9, cy + h + 1.5, cx, cy + h, cx + 9, cy + h + 1.5], wc, 0.8); }
  }
  // nose, cheeks, mouth
  if (nat) { line([cx + 1.5, cy + 1, cx + 3.6, cy + 7, cx + 2.6, cy + 9], 'rgba(120,60,38,.5)', 1.6); line([cx - 3, cy + 9.4, cx, cy + 11, cx + 3, cy + 9.4], 'rgba(96,40,26,.6)', 1.1); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(cx - 0.6, cy + 5, 1.1, 3.6, 0, 0, 7); x.fill(); } else line([cx + 0.5, cy + 4, cx + 3.6, cy + 8.6, cx - 0.6, cy + 9], ink, toon ? 1.7 : 1.1);
  if (toon) for (const s of [-1, 1]) { x.fillStyle = 'rgba(255,120,110,.45)'; x.beginPath(); x.ellipse(cx + s * 14.5, cy + 9, 4, 2.6, 0, 0, 7); x.fill(); }
  const lip = mix(nat ? [168, 92, 80] : [150, 60, 50], nat ? [186, 62, 72] : [226, 48, 84], f), my = cy + 15; if (w && f > 0.15) { x.beginPath(); x.moveTo(cx - 7, my - 0.5); x.quadraticCurveTo(cx - 3, my - 3.2 * f, cx, my - 1.6 * f); x.quadraticCurveTo(cx + 3, my - 3.2 * f, cx + 7, my - 0.5); x.quadraticCurveTo(cx, my + 3 + 4 * f, cx - 7, my - 0.5); x.fillStyle = rgb(lip, 0.95); x.fill(); }
  line([cx - 7.4, my - 0.8, cx, my + 3, cx + 7.4, my - 0.8], w === 0 ? ink : nat ? 'rgba(92,30,28,.85)' : ink, toon ? 1.9 : 1.2);
  if (!w) for (let i = 0; i < 8; i++) line([cx + rx - 9 + i * 0.6, cy + 14 - i * 3, cx + rx - 3 + i * 0.25, cy + 9 - i * 3], 'rgba(74,74,78,.35)', 0.8);
  if (c > 0.02) { x.save(); x.globalAlpha = Math.min(1, c * 1.6); x.translate(cx, 27); x.scale(0.55 + 0.45 * c, 0.55 + 0.45 * c); shape(() => { x.moveTo(-19, 1); x.lineTo(-22, -17); x.lineTo(-11, -8); x.lineTo(0, -22); x.lineTo(11, -8); x.lineTo(22, -17); x.lineTo(19, 1); x.quadraticCurveTo(0, 5, -19, 1); }, nat ? lin(-20, 4, '#f7dd86', '#96701c') : '#ffd23f', ow); for (const [X, col] of [[-10, '#c8324a'], [0, '#2f78c8'], [10, '#c8324a']]) { x.beginPath(); x.arc(X, -2.4, 2.1, 0, 7); x.fillStyle = w ? col : '#9a9aa0'; x.fill(); } x.restore(); }
  const im = x.getImageData(0, 0, S, S).data, p = new Float32Array(D); for (let i = 0; i < S * S; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = im[i * 4 + k] / 255;
  CACHE.set(key, p); return p;
}
const combine = (list) => { const p = new Float32Array(D); for (const [q, t] of list) for (let i = 0; i < D; i++) p[i] += q[i] * t; return p; };
const at = (s, g, a, c) => (s === 0 ? face(1, g, a, c) : combine([[face(1, g, a, c), 1 - Math.abs(s)], [face(s > 0 ? 2 : 0, g, a, c), Math.abs(s)]]));
// The drawing: height = world, width = man–woman, depth = age; the crown shifts the point a little to the back right.
const place = (s, g, a, c) => { const u = 0.72 * g + 0.26 * c, v = 0.72 * (2 * a - 1) - 0.26 * c; return sheet(s, u, v); };
const sheet = (s, u, v) => [1.55 * u, 1.5 * s + 0.42 * Math.cos(1.5 * u) - 0.25 + 0.1 * Math.sin(2 * v), 1.15 * v];
const PEOPLE = (() => { const r = rng(11), out = []; for (let i = 0; i < 12; i++) out.push([Math.round((((i % 4) / 3) * 2 - 1 + (r() - 0.5) * 0.4) * 10) / 10, Math.round((Math.floor(i / 4) / 2 * 0.9 + r() * 0.1) * 20) / 20, [2, 7, 9].includes(i) ? 1 : 0].map((q, k) => (k ? q : Math.max(-1, Math.min(1, q))))); return out; })();
const A0 = [0.8, 0.2, 0]; // person A of the arithmetic view

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-block-end: 8px; }
  .tabs button[aria-pressed="true"] { border-color: var(--accent, #5a8af0); color: var(--accent, #5a8af0); }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  .say { margin: 10px 0 0; min-block-size: 2.8em; font-size: 0.95rem; line-height: 1.4; }
  .controls { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-block-start: 8px; align-items: end; }
  @container (max-width: 620px) { .controls { grid-template-columns: 1fr 1fr; } }
  label { display: grid; gap: 4px; font-size: 0.9rem; } .row { display: flex; justify-content: space-between; gap: 6px; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); direction: ltr; }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input:focus-visible, button:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  [hidden] { display: none !important; }
`;

class OfManifoldTransfer extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = Number.isFinite(v) ? Number(v.toFixed(3)) : v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try {
      const obj = JSON.parse(raw), cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      const lim = (v, a, b) => Math.min(b, Math.max(a, v)); cfg.style = lim(cfg.style, -1, 1); cfg.g = lim(cfg.g, -1, 1); cfg.a = lim(cfg.a, 0, 1); cfg.c = lim(cfg.c, 0, 1); if (!VIEWS.includes(cfg.view)) cfg.view = 'one'; return cfg;
    } catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const sl = (k, views, min, max, step) => `<label data-views="${views}"><span class="row"><span>${s[k]}</span><output name="${k}"></output></span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${c[k]}"></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="tabs">${VIEWS.map((v) => `<button type="button" name="${v}">${s[v]}</button>`).join('')}</div>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <p class="say" aria-live="polite"></p>
      <div class="controls">${sl('style', 'one many', -1, 1, 0.05)}${sl('g', 'one same', -1, 1, 0.1)}${sl('a', 'one same', 0, 1, 0.05)}${sl('c', 'one', 0, 1, 0.1)}</div>`;
    this.shadowRoot.querySelectorAll('input').forEach((el) => el.addEventListener('input', this._onInput));
    for (const v of VIEWS) this.shadowRoot.querySelector(`button[name="${v}"]`).addEventListener('click', () => { this._cfg.view = v; this._changed(); });
    this._sync(); this._scheduleDraw();
  }
  _onInput(e) { this._cfg[e.target.name] = Number(e.target.value); this._changed(); }
  _changed() { this._sync(); this._scheduleDraw(); this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _sync() {
    const c = this._cfg, s = I18N[this._lang], root = this.shadowRoot, q = (k) => root.querySelector(k), t = Math.abs(c.style), goal = c.style > 0 ? s.s2 : s.s0;
    for (const k of ['style', 'g', 'a', 'c']) { q(`output[name="${k}"]`).textContent = fmt(c[k], k === 'style' || k === 'a' ? 2 : 1); if (Number(q(`input[name="${k}"]`).value) !== c[k]) q(`input[name="${k}"]`).value = String(c[k]); }
    root.querySelectorAll('[data-views]').forEach((el) => { el.hidden = !el.dataset.views.split(' ').includes(c.view); }); for (const v of VIEWS) q(`button[name="${v}"]`).setAttribute('aria-pressed', String(c.view === v));
    const where = t === 0 ? s.on(s.s1) : t === 1 ? s.on(goal) : s.gap(Math.round(t * 100), goal);
    q('.say').textContent = c.view === 'one' ? where : c.view === 'many' ? `${where} ${s.manySay}` : s.sameSay;
  }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _picture(ctx, p, x, y, size, color, lw = 2) {
    const o = document.createElement('canvas'); o.width = o.height = S; const g = o.getContext('2d'), im = g.createImageData(S, S); for (let i = 0; i < S * S; i++) { for (let k = 0; k < 3; k++) im.data[i * 4 + k] = p[i * 3 + k] * 255; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(o, x, y, size, size); if (color) { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.strokeRect(x, y, size, size); }
  }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, dpr = window.devicePixelRatio || 1, w = Math.max(280, canvas.clientWidth || this.clientWidth || 320), wide = w >= 600;
    const sw = wide ? Math.round(w * 0.52) : w, sh = Math.round(wide ? Math.min(sw * 0.95, 430) : Math.min(w * 0.95, 380)), pw = wide ? w - sw - 16 : w - 24, px = wide ? sw + 4 : 12, g5 = pw / 5, extra = c.view === 'one' ? 190 : c.view === 'same' ? 2 * g5 + 110 : (pw / 4) * 3 + 14, h = Math.round(wide ? sh : sh + extra), py = wide ? 0 : sh;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.direction = this._lang === 'ar' ? 'rtl' : 'ltr';
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const grid = col('--border', '#2a323d'), muted = col('--text-muted', '#9aa4b2'), text = col('--text', '#e6e9ee'), line = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), hot = col('--accent-3', '#f3722c'), bg = col('--bg', '#0f1216');
    const COL = [muted, line, hot], NAME = [s.s0, s.s1, s.s2], sans = 'system-ui, "Segoe UI", Arial, sans-serif', put = (t, x, y, color, font, align = 'center', max) => { ctx.fillStyle = color; ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y, max); };
    const ya = -0.45, pi = 0.42, k = Math.min(sw / 4.9, sh / 5.3), P = ([x, y, z]) => { const a = x * Math.cos(ya) - z * Math.sin(ya), b = x * Math.sin(ya) + z * Math.cos(ya); return [sw / 2 + a * k, sh / 2 + 10 - (y * Math.cos(pi) - b * Math.sin(pi)) * k]; };
    const path = (pts, color, lw, dash = [], fill = null) => { ctx.beginPath(); pts.forEach((q, i) => { const [x, y] = P(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); if (fill) { ctx.fillStyle = fill; ctx.closePath(); ctx.fill(); } if (color) { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); } };
    const dot = (q, color, r = 6, ring = text) => { const [x, y] = P(q); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = ring; ctx.stroke(); };
    const arrow = (a, b, color, lw = 2.5) => { const [x1, y1] = P(a), [x2, y2] = P(b), t = Math.atan2(y2 - y1, x2 - x1), e = 7; ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(t) * e, y2 - Math.sin(t) * e); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - (e + 5) * Math.cos(t - 0.4), y2 - (e + 5) * Math.sin(t - 0.4)); ctx.lineTo(x2 - (e + 5) * Math.cos(t + 0.4), y2 - (e + 5) * Math.sin(t + 0.4)); ctx.fill(); };
    const r = rng(5); ctx.globalAlpha = 0.5; ctx.fillStyle = muted; for (let i = 0; i < 150; i++) ctx.fillRect(r() * (sw - 8) + 3, r() * (sh - 30) + 26, 2.4, 2.4); ctx.globalAlpha = 1;
    put(s.all, sw / 2, 13, muted, `12.5px ${sans}`);
    const run = (f) => Array.from({ length: 21 }, (_, i) => f(-1 + i / 10));
    for (const j of [0, 1, 2]) {
      const z = j - 1, edge = [...run((q) => sheet(z, q, -1)), ...run((q) => sheet(z, 1, q)), ...run((q) => sheet(z, -q, 1)), ...run((q) => sheet(z, -1, -q))];
      path(edge, null, 0, [], bg); ctx.globalAlpha = 0.2; path(edge, null, 0, [], COL[j]); ctx.globalAlpha = 0.4; for (let t = -1; t <= 1.01; t += 0.25) { path(run((q) => sheet(z, q, t)), COL[j], 0.7); path(run((q) => sheet(z, t, q)), COL[j], 0.7); } ctx.globalAlpha = 1; path(edge, COL[j], 2);
      const left = edge.map(P).reduce((a, b) => (b[0] < a[0] ? b : a)); put(NAME[j], Math.max(8, left[0] - 26), left[1] - 20, COL[j], `600 13px ${sans}`, 'left');
    }
    const cx = px + pw / 2;
    if (c.view === 'one') {
      const me = place(c.style, c.g, c.a, c.c), t = Math.abs(c.style), on = t === 0 || t === 1; path([place(-1, c.g, c.a, c.c), place(1, c.g, c.a, c.c)], gold, 1.8, [5, 4]); for (const z of [-1, 0, 1]) dot(place(z, c.g, c.a, c.c), COL[z + 1], 4.5); dot(me, on ? gold : bg, 8, gold);
      const o = [c.g, c.a, c.c], step = 0.7; for (const [d, n] of [[[step, 0, 0], s.g], [[0, step * 0.7, 0], s.a]]) { const to = o.map((q, i) => q + d[i]); if (to[0] > 1.35 || to[1] > 1.1) to.forEach((_, i) => { to[i] = o[i] - d[i]; }); arrow(me, place(c.style, ...to), text, 1.8); const [tx, ty] = P(place(c.style, ...to)), [mx, my] = P(me), L = Math.hypot(tx - mx, ty - my) || 1; ctx.font = `12px ${sans}`; const tw = ctx.measureText(n).width, X = Math.min(sw - tw / 2 - 4, Math.max(tw / 2 + 4, tx + (tx - mx) / L * (tw / 2 + 8))), Y = ty + (ty - my) / L * 13; ctx.globalAlpha = 0.75; ctx.fillStyle = bg; ctx.fillRect(X - tw / 2 - 3, Y - 8, tw + 6, 16); ctx.globalAlpha = 1; put(n, X, Y, text, `12px ${sans}`); }
      const big = wide ? Math.min(pw * 0.8, h - 176) : 150, y = py + 26, x = wide ? cx - big / 2 : px; put(s.here, x + big / 2, y - 12, muted, `12.5px ${sans}`); this._picture(ctx, at(c.style, ...o), x, y, big, gold, 3);
      if (wide) { const sm = Math.min(84, pw / 3 - 10), y2 = y + big + 32; put(s.twins, cx, y2 - 13, muted, `12.5px ${sans}`, 'center', pw); [0, 1, 2].forEach((j) => this._picture(ctx, face(j, ...o), cx + (j - 1.5) * (sm + 8) + 4, y2, sm, COL[j], 2)); } else { const sm = 46, X = px + 150 + (pw - 150 - sm) / 2; [2, 1, 0].forEach((j, i) => this._picture(ctx, face(j, ...o), X, y + i * (sm + 6), sm, COL[j], 2)); }
    } else if (c.view === 'same') {
      const man = [-0.8, 0.45, 0], king = [-0.8, 0.45, 1], wom = [0.8, 0.45, 0], queen = [0.8, 0.45, 1], B = [c.g, c.a, 0], F = (j, q) => face(j, ...q);
      arrow(place(0, ...man), place(0, ...king), gold); arrow(place(0, ...wom), place(0, ...queen), gold); arrow(place(0, ...A0), place(1, ...A0), text); arrow(place(0, ...B), place(1, ...B), text); for (const q of [man, wom, king, queen]) dot(place(0, ...q), gold, 5); for (const [q, n] of [[A0, this._lang === 'ar' ? 'أ' : 'A'], [B, this._lang === 'ar' ? 'ب' : 'B']]) { dot(place(0, ...q), text, 5); dot(place(1, ...q), text, 5); const [x, y] = P(place(1, ...q)); put(n, x, y - 15, text, `700 14px ${sans}`); }
      const sz = g5 - 12, rows = [[s.king, [F(1, king), F(1, man), F(1, wom)], F(1, queen), [line, line, line], line, gold], [s.toon, [F(2, A0), F(1, A0), F(1, B)], F(2, B), [hot, line, line], hot, text]], y0 = py + (wide ? Math.max(50, (h - 2 * sz - 90) / 2) : 30);
      rows.forEach(([t, v, goal, cs, gc, tc], i) => { const y = y0 + i * (sz + 74); put(t, cx, y - 14, tc, `600 13px ${sans}`, 'center', pw); v.forEach((p, q) => { this._picture(ctx, p, px + q * g5, y, sz, cs[q], 1.5); put(['−', '+', '='][q], px + q * g5 + sz + 6, y + sz / 2, text, `700 15px ${sans}`); }); const out = combine([[v[0], 1], [v[1], -1], [v[2], 1]]).map((q) => Math.min(1, Math.max(0, q))); this._picture(ctx, out, px + 3 * g5, y, sz, muted, 2); this._picture(ctx, goal, px + 4 * g5, y, sz, gc, 3); put(s.pix, px + 3 * g5 + sz / 2, y + sz + 12, muted, `11.5px ${sans}`, 'center', g5); put(s.sur, px + 4 * g5 + sz / 2, y + sz + 12, gc, `600 11.5px ${sans}`, 'center', g5); });
    } else {
      for (const q of PEOPLE) { const a = place(0, ...q), b = place(c.style, ...q); if (c.style) path([a, b], gold, 1.2, [3, 3]); dot(a, line, 3.5); if (c.style) dot(b, gold, 5.5); }
      const gw = pw / 4, y0 = py + (wide ? (h - 3 * gw) / 2 : 6); PEOPLE.forEach((q, i) => this._picture(ctx, at(c.style, ...q), px + (i % 4) * gw + 2, y0 + Math.floor(i / 4) * gw, gw - 6, c.style === 1 ? hot : c.style === -1 ? muted : c.style === 0 ? line : gold, 1.5));
    }
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfManifoldTransfer);
})();
