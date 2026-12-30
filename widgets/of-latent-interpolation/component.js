/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-latent-interpolation> — the mathematics behind moving between worlds of pictures: every world is a normal distribution in a
// plane of two hidden coordinates; a point has a density, two points are joined by interpolation, two distributions by a map.
// Every number is computed from the formulas shown. Photo versions come from data.js beside this file. IIFE, no imports.
(() => {
const TAG = 'of-latent-interpolation', HERE = (document.currentScript && document.currentScript.src) || '';

const DEFAULT_CONFIG = Object.freeze({ view: 'point', who: 'photo', x: 0.5, y: 1, bx: 4.4, by: -0.9, t: 0.5, gap: 4, spread: 1, to: 'cartoon' });
const VIEWS = ['point', 'path', 'dist'], WHO = ['photo', 'drawn'], TO = ['cartoon', 'sketch'], S = 96, D = S * S * 3, XR = 7.4;
const LIM = { x: [-7, 7], y: [-3, 3], bx: [-7, 7], by: [-3, 3], t: [0, 1], gap: [1.5, 5], spread: [0.5, 1.3] };

const I18N = {
  en: { title: 'The mathematics of moving between pictures', hint: 'Each world of pictures is a cloud of points with its own normal distribution. Click or drag in the plane: the picture and all the formulas follow the point.',
        point: 'One point', path: 'Between two points', dist: 'Between two distributions', who: 'Face', photo: 'photo', drawn: 'drawn', x: 'z₁', y: 'z₂', bx: 'B: z₁', by: 'B: z₂', t: 'Position t', gap: 'Distance between worlds', spread: 'Spread of the clouds', to: 'Target world', play: 'Play', stop: 'Stop',
        w: ['sketches', 'natural faces', 'cartoons'], lp: 'Point', ld: 'Distribution', lu: 'Its own coordinates', lq: 'Distance from the centre', lf: 'Density', lr: 'World', lz: 'Interpolation', lm: 'Density on the way', lx: 'The same in pixels', lT: 'Map', lv: 'Velocity', lS: 'The cloud at t', lc: 'Check',
        chance: 'probability of each world', latent: 'interpolation of the coordinates', pixel: 'interpolation of the pixels', one: 'one face on its way', all: 'seven faces of the cloud at t', far: 'Far from every cloud: here no picture is likely, and the decoder adds noise.', diff: 'difference in the middle' },
  ru: { title: 'Математика движения между изображениями', hint: 'Каждый мир изображений – облако точек со своим нормальным распределением. Щёлкните или тяните точку на плоскости: изображение и все формулы следуют за ней.',
        point: 'Одна точка', path: 'Между двумя точками', dist: 'Между двумя распределениями', who: 'Лицо', photo: 'фото', drawn: 'рисованное', x: 'z₁', y: 'z₂', bx: 'B: z₁', by: 'B: z₂', t: 'Положение t', gap: 'Расстояние между мирами', spread: 'Разброс облаков', to: 'Целевой мир', play: 'Пуск', stop: 'Стоп',
        w: ['эскизы', 'естественные лица', 'мультфильм'], lp: 'Точка', ld: 'Распределение', lu: 'Собственные координаты', lq: 'Расстояние от центра', lf: 'Плотность', lr: 'Мир', lz: 'Интерполяция', lm: 'Плотность на пути', lx: 'То же в пикселях', lT: 'Отображение', lv: 'Скорость', lS: 'Облако в момент t', lc: 'Проверка',
        chance: 'вероятность каждого мира', latent: 'интерполяция координат', pixel: 'интерполяция пикселей', one: 'одно лицо в пути', all: 'семь лиц облака в момент t', far: 'Далеко от всех облаков: здесь изображения маловероятны, и декодер добавляет шум.', diff: 'различие в середине' },
  ar: { title: 'رياضيات الانتقال بين الصور', hint: 'كل عالم من الصور سحابة نقاط لها توزيع طبيعي خاص. اضغط أو اسحب في المستوي، فتتبع الصورةُ والمعادلاتُ النقطةَ.',
        point: 'نقطة واحدة', path: 'بين نقطتين', dist: 'بين توزيعين', who: 'الوجه', photo: 'صورة', drawn: 'مرسوم', x: 'z₁', y: 'z₂', bx: 'B: z₁', by: 'B: z₂', t: 'الموضع t', gap: 'المسافة بين العوالم', spread: 'اتساع السحب', to: 'العالم الهدف', play: 'تشغيل', stop: 'إيقاف',
        w: ['رسم بالقلم', 'وجوه طبيعية', 'كرتون'], lp: 'النقطة', ld: 'التوزيع', lu: 'إحداثياتها داخل عالمها', lq: 'البعد عن المركز', lf: 'الكثافة', lr: 'العالم', lz: 'الاستيفاء (interpolation)', lm: 'الكثافة على الطريق', lx: 'الشيء نفسه بالبكسلات', lT: 'التحويل', lv: 'السرعة', lS: 'السحابة عند t', lc: 'التحقق',
        chance: 'احتمال كل عالم', latent: 'استيفاء الإحداثيات', pixel: 'استيفاء البكسلات', one: 'وجه واحد في طريقه', all: 'سبعة وجوه من السحابة عند t', far: 'بعيدًا عن كل السحب: لا توجد هنا صورة محتملة، فيضيف المفكّك ضجيجًا.', diff: 'الفرق في المنتصف' },
};

const fmt = (n, d = 2) => { const t = Number(n).toFixed(d); return (Number(t) === 0 ? (0).toFixed(d) : t).replace('-', '−'); };
const small = (n) => (n >= 0.0005 ? fmt(n, 4) : n > 0 && n > 1e-300 ? (() => { const e = Math.floor(Math.log10(n)), sup = '⁰¹²³⁴⁵⁶⁷⁸⁹'; return `${fmt(n / 10 ** e, 1)}·10⁻${String(-e).replace(/\d/g, (q) => sup[q])}`; })() : '0');
const vec = (v) => `(${fmt(v[0])}, ${fmt(v[1])})`, mat = (m) => `[${fmt(m[0][0])} ${fmt(m[0][1])}; ${fmt(m[1][0])} ${fmt(m[1][1])}]`;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), rgb = (c, al = 1) => `rgba(${c.map((q) => Math.round(q)).join(',')},${al})`;


const mul = (m, v) => [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]], mm = (a, b) => [[a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]], [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]]];
const tr = (m) => [[m[0][0], m[1][0]], [m[0][1], m[1][1]]], det = (m) => m[0][0] * m[1][1] - m[0][1] * m[1][0], inv = (m) => { const d = det(m); return [[m[1][1] / d, -m[0][1] / d], [-m[1][0] / d, m[0][0] / d]]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], lerp = (a, b, t) => [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t], lerpM = (a, b, t) => a.map((r, i) => lerp(r, b[i], t)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Three worlds, each N(μ, Σ) with Σ = S·Sᵀ, S = rotation · diag(σ₁, σ₂). u = S⁻¹(z − μ) are the coordinates of a point inside its world.
function worlds(c) {
  const mk = (mx, my, s1, s2, deg) => { const a = deg * Math.PI / 180, q = c.spread, M = [[Math.cos(a) * s1 * q, -Math.sin(a) * s2 * q], [Math.sin(a) * s1 * q, Math.cos(a) * s2 * q]]; return { mu: [mx, my], S: M, I: inv(M), C: mm(M, tr(M)), dt: Math.abs(det(M)) }; };
  return [mk(-c.gap, -0.15, 0.65, 0.95, 18), mk(0, 0.25, 0.8, 1.05, -14), mk(c.gap, -0.15, 0.95, 0.7, 10)];
}
const coords = (W, z) => mul(W.I, sub(z, W.mu)), dens = (W, z) => { const u = coords(W, z); return Math.exp(-(u[0] ** 2 + u[1] ** 2) / 2) / (2 * Math.PI * W.dt); };
function look(Ws, z) { // probability of each world at z (equal priors), computed through logarithms so that far points do not divide 0 by 0
  const us = Ws.map((W) => coords(W, z)), d2 = us.map((u) => u[0] ** 2 + u[1] ** 2), l = Ws.map((W, i) => -d2[i] / 2 - Math.log(W.dt)), m = Math.max(...l), e = l.map((q) => Math.exp(q - m)), s = e.reduce((a, b) => a + b, 0), r = e.map((q) => q / s);
  return { us, d2, r, best: r.indexOf(Math.max(...r)), u: us.reduce((a, q, i) => add(a, [q[0] * r[i], q[1] * r[i]]), [0, 0]), noise: clamp((Math.min(...d2) - 9) / 36, 0, 0.95), p: Ws.reduce((a, W) => a + dens(W, z) / 3, 0) };
}
const CACHE = new Map();
function face(w, g, a, c) {
  const key = [w, g.toFixed(2), a.toFixed(2), c.toFixed(2)].join(); if (CACHE.has(key)) return CACHE.get(key); if (CACHE.size > 150) CACHE.clear();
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

// The photo in three worlds; the second hidden coordinate tilts the head.
const SHOTS = {}; let PHOTO = null;
function loadPhoto(done) {
  if (PHOTO === 'ready') return done(); (PHOTO = PHOTO || []).push(done); if (PHOTO.length > 1) return;
  const use = () => { const d = (window.OF_DATA || {})[TAG]; if (!d) return; let left = 3; for (const k of ['sketch', 'natural', 'cartoon']) { const im = new Image(); im.onload = () => { SHOTS[k] = im; if (!--left) { const q = PHOTO; PHOTO = 'ready'; q.forEach((f) => f()); } }; im.src = d[k]; } };
  if ((window.OF_DATA || {})[TAG]) return use(); const el = document.createElement('script'); el.src = new URL('data.js', HERE || document.baseURI).href; el.onload = use; document.head.append(el);
}
function shot(w, tilt) {
  const key = `p${w},${tilt.toFixed(2)}`; if (CACHE.has(key)) return CACHE.get(key); if (CACHE.size > 150) CACHE.clear();
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d', { willReadFrequently: true }); x.translate(S / 2, S * 0.62); x.rotate(tilt * 0.26); x.scale(1.16, 1.16); x.drawImage(SHOTS[['sketch', 'natural', 'cartoon'][w]], -S / 2, -S * 0.6, S, S);
  const im = x.getImageData(0, 0, S, S).data, p = new Float32Array(D); for (let i = 0; i < S * S; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = im[i * 4 + k] / 255; CACHE.set(key, p); return p;
}
const NOISE = (() => { const r = rng(7), p = new Float32Array(D), n = S / 3; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = r(); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) p[((j * 3 + a) * S + i * 3 + b) * 3 + k] = v; } return p; })();
const combine = (list) => { const p = new Float32Array(D); for (const [q, t] of list) if (t > 0.001) for (let i = 0; i < D; i++) p[i] += q[i] * t; return p; };
// The decoder: worlds are mixed by their probabilities, u₁ sets the light, u₂ the head tilt (photo) or man–woman (drawn).
function decode(Ws, z, who) {
  if (who === 'photo' && PHOTO !== 'ready') return NOISE; const q = look(Ws, z), v = Math.round(clamp(q.u[1] / 2, -1, 1) * 20) / 20, light = 1 + 0.2 * clamp(q.u[0] / 2, -1, 1);
  return combine([...[0, 1, 2].map((w) => [q.r[w] > 0.001 ? (who === 'photo' ? shot(w, v) : face(w, v, 0.25, 0)) : NOISE, q.r[w] > 0.001 ? q.r[w] * (1 - q.noise) * light : 0]), [NOISE, q.noise]]);
}
const CLOUD = (() => { const r = rng(21), g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return Array.from({ length: 110 }, () => [g(), g()]); })();
const SEVEN = [[-1.2, -1.4], [0.9, -1], [-0.4, -0.5], [0.2, 0.1], [1.3, 0.5], [-0.9, 1], [0.5, 1.6]];

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .math { margin-block-start: 10px; display: grid; grid-template-columns: max-content 1fr; gap: 5px 14px; font-size: 0.88rem; align-items: baseline; }
  .math span { color: var(--text-muted, #9aa4b2); } .math b { font: 500 0.88rem ui-monospace, Consolas, monospace; direction: ltr; unicode-bidi: isolate; text-align: start; overflow-wrap: anywhere; } .math b.k { color: var(--accent-2, #f9c74f); }
  @container (max-width: 560px) { .math { grid-template-columns: 1fr; gap: 1px; } .math b { margin-block-end: 6px; font-size: 0.8rem; } }
  .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-block-end: 8px; }
  .tabs button[aria-pressed="true"] { border-color: var(--accent, #5a8af0); color: var(--accent, #5a8af0); }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); cursor: crosshair; touch-action: none; }
  .say { margin: 10px 0 0; min-block-size: 1.4em; font-size: 0.95rem; line-height: 1.4; }
  .controls { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-block-start: 8px; align-items: end; }
  @container (max-width: 620px) { .controls { grid-template-columns: 1fr 1fr; } }
  label { display: grid; gap: 4px; font-size: 0.9rem; } .row { display: flex; justify-content: space-between; gap: 6px; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); direction: ltr; }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input:focus-visible, select:focus-visible, button:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  select { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 10px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  [hidden] { display: none !important; }
`;


class OfLatentInterpolation extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._anim = null; this._ro = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); loadPhoto(() => { if (this.isConnected) { this._sync(); this._scheduleDraw(); } }); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } this._stop(); }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._stop(); this._cfg = this._parseConfig(n); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = Number.isFinite(v) ? Number(v.toFixed(3)) : v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try {
      const obj = JSON.parse(raw), cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      for (const [k, [a, b]] of Object.entries(LIM)) cfg[k] = clamp(cfg[k], a, b); for (const [k, l] of [['view', VIEWS], ['who', WHO], ['to', TO]]) if (!l.includes(cfg[k])) cfg[k] = DEFAULT_CONFIG[k]; return cfg;
    } catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const sl = (k, views, step) => `<label data-views="${views}"><span class="row"><span>${s[k]}</span><output name="${k}"></output></span><input type="range" name="${k}" min="${LIM[k][0]}" max="${LIM[k][1]}" step="${step}" value="${c[k]}"></label>`;
    const sel = (k, views, list, names) => `<label data-views="${views}"><span>${s[k]}</span><select name="${k}">${list.map((v, i) => `<option value="${v}" ${c[k] === v ? 'selected' : ''}>${names[i]}</option>`).join('')}</select></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="tabs">${VIEWS.map((v) => `<button type="button" name="${v}">${s[v]}</button>`).join('')}</div>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <p class="say" aria-live="polite"></p><div class="math"></div>
      <div class="controls">${sl('t', 'path dist', 0.01)}<button type="button" name="play" data-views="path dist"></button>${sel('to', 'dist', TO, [s.w[2], s.w[0]])}${sl('x', 'point path dist', 0.1)}${sl('y', 'point path dist', 0.1)}${sl('bx', 'path', 0.1)}${sl('by', 'path', 0.1)}${sl('gap', 'point path dist', 0.1)}${sl('spread', 'point path dist', 0.05)}${sel('who', 'point path dist', WHO, [s.photo, s.drawn])}</div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput)); const btn = (n, f) => this.shadowRoot.querySelector(`button[name="${n}"]`).addEventListener('click', f);
    for (const v of VIEWS) btn(v, () => { this._stop(); this._cfg.view = v; this._changed(); }); btn('play', () => (this._anim ? (this._stop(), this._changed()) : this._play()));
    const cv = this.shadowRoot.querySelector('canvas'); let hold = null;
    const spot = (e) => { const r = cv.getBoundingClientRect(); return this._back ? this._back(e.clientX - r.left, e.clientY - r.top) : null; };
    const move = (e) => { if (!hold) return; const z = spot(e); if (!z) return; const q = [clamp(Math.round(z[0] * 10) / 10, -7, 7), clamp(Math.round(z[1] * 10) / 10, -3, 3)]; if (hold === 'b') [this._cfg.bx, this._cfg.by] = q; else [this._cfg.x, this._cfg.y] = q; this._changed(); };
    cv.addEventListener('pointerdown', (e) => { const z = spot(e), c2 = this._cfg; if (!z || Math.abs(z[1]) > 3.4) return; this._stop(); hold = c2.view === 'path' && Math.hypot(z[0] - c2.bx, z[1] - c2.by) < Math.hypot(z[0] - c2.x, z[1] - c2.y) ? 'b' : 'a'; cv.setPointerCapture(e.pointerId); move(e); });
    cv.addEventListener('pointermove', move); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { hold = null; });
    this._sync(); this._scheduleDraw();
  }
  _stop() { if (this._anim) { cancelAnimationFrame(this._anim); this._anim = null; } }
  _play() { let last = null, t = this._cfg.t >= 1 ? 0 : this._cfg.t; const f = (now) => { if (last !== null) t += (now - last) / 5000; last = now; this._cfg.t = Math.min(1, Math.round(t * 100) / 100); this._anim = t < 1 ? requestAnimationFrame(f) : null; this._changed(); }; this._anim = requestAnimationFrame(f); }
  _onInput(e) { const { name, type } = e.target; if (name === 't') this._stop(); this._cfg[name] = type === 'range' ? Number(e.target.value) : e.target.value; this._changed(); }
  _changed() { this._sync(); this._scheduleDraw(); this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _state() {
    const c = this._cfg, Ws = worlds(c), A = [c.x, c.y], B = [c.bx, c.by], T = c.to === 'cartoon' ? 2 : 0;
    if (c.view === 'point') return { Ws, z: A, at: () => A }; if (c.view === 'path') return { Ws, A, B, z: lerp(A, B, c.t), at: (t) => lerp(A, B, t) };
    const u = coords(Ws[1], A), end = add(Ws[T].mu, mul(Ws[T].S, u)), St = lerpM(Ws[1].S, Ws[T].S, c.t), mt = lerp(Ws[1].mu, Ws[T].mu, c.t); return { Ws, A, B: end, T, u, z: lerp(A, end, c.t), at: (t) => lerp(A, end, t), mt, St };
  }
  _sync() {
    const c = this._cfg, s = I18N[this._lang], root = this.shadowRoot, q = (k) => root.querySelector(k), st = this._state(), L = look(st.Ws, st.z), t = c.t, rows = [];
    for (const k of Object.keys(LIM)) { q(`output[name="${k}"]`).textContent = fmt(c[k], k === 't' || k === 'spread' ? 2 : 1); if (Number(q(`input[name="${k}"]`).value) !== c[k]) q(`input[name="${k}"]`).value = String(c[k]); } q('select[name="to"]').value = c.to; q('select[name="who"]').value = c.who;
    root.querySelectorAll('[data-views]').forEach((el) => { el.hidden = !el.dataset.views.split(' ').includes(c.view); }); for (const v of VIEWS) q(`button[name="${v}"]`).setAttribute('aria-pressed', String(c.view === v)); q('button[name="play"]').textContent = this._anim ? s.stop : s.play;
    if (c.view === 'point') {
      const W = st.Ws[L.best], u = L.us[L.best]; rows.push([s.lp, `z = ${vec(st.z)}`], [s.ld, `z ~ N(μ, Σ),  μ = ${vec(W.mu)},  Σ = ${mat(W.C)}`, s.w[L.best]], [s.lu, `u = S⁻¹·(z − μ) = ${vec(u)},  Σ = S·Sᵀ`], [s.lq, `d² = (z − μ)ᵀ·Σ⁻¹·(z − μ) = u₁² + u₂² = ${fmt(L.d2[L.best])}`], [s.lf, `p(z) = e^(−d²/2) / (2π·√|Σ|) = ${small(dens(W, st.z))}`, 1], [s.lr, `P(k | z) = p_k(z) / Σ p_j(z) = ${L.r.map((v) => fmt(v)).join(' | ')}`]);
    } else if (c.view === 'path') {
      const mid = lerp(st.A, st.B, 0.5), pa = decode(st.Ws, st.A, c.who), pb = decode(st.Ws, st.B, c.who), pm = decode(st.Ws, mid, c.who); let e = 0; for (let i = 0; i < D; i++) e += ((pa[i] + pb[i]) / 2 - pm[i]) ** 2;
      rows.push([s.lp, `A = ${vec(st.A)},  B = ${vec(st.B)}`], [s.lz, `z(t) = (1 − t)·A + t·B = ${fmt(1 - t)}·${vec(st.A)} + ${fmt(t)}·${vec(st.B)} = ${vec(st.z)}`, 1], [s.lm, `p(z(t)) = (1/3)·Σ N(z(t); μ_k, Σ_k) = ${small(L.p)}`], [s.lr, `P(k | z(t)) = ${L.r.map((v) => fmt(v)).join(' | ')}`], [s.lx, `x(t) = (1 − t)·x_A + t·x_B,   Δ(0.5) = ${fmt(Math.sqrt(e / D), 3)}`]);
    } else {
      const d1 = st.u[0] ** 2 + st.u[1] ** 2, u2 = coords(st.Ws[st.T], st.B); rows.push([s.lT, `T(z) = μ₂ + S₂·S₁⁻¹·(z − μ₁):  ${vec(st.A)} → ${vec(st.B)}`, 1], [s.lz, `z(t) = (1 − t)·z + t·T(z) = ${vec(st.z)}`], [s.lv, `v = dz/dt = T(z) − z = ${vec(sub(st.B, st.A))}`], [s.lS, `μ(t) = ${vec(st.mt)},  Σ(t) = S(t)·S(t)ᵀ = ${mat(mm(st.St, tr(st.St)))}`], [s.lc, `d² = ${fmt(d1)} → ${fmt(u2[0] ** 2 + u2[1] ** 2)}`]);
    }
    q('.math').innerHTML = rows.map(([a, b, k]) => `<span>${a}${typeof k === 'string' ? `: ${k}` : ''}</span><b class="${k === 1 ? 'k' : ''}">${b}</b>`).join(''); q('.say').textContent = L.noise > 0.15 ? s.far : '';
  }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _picture(ctx, p, x, y, size, color, lw = 2) {
    const o = document.createElement('canvas'); o.width = o.height = S; const g = o.getContext('2d'), im = g.createImageData(S, S); for (let i = 0; i < S * S; i++) { for (let k = 0; k < 3; k++) im.data[i * 4 + k] = p[i * 3 + k] * 255; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(o, x, y, size, size); if (color) { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.strokeRect(x, y, size, size); }
  }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, st = this._state(), L = look(st.Ws, st.z), dpr = window.devicePixelRatio || 1, w = Math.max(280, canvas.clientWidth || this.clientWidth || 320), wide = w >= 600;
    const k = w / (2 * XR), ph = Math.round(6.7 * k), big = wide ? 172 : 128, sx0 = wide ? big + 34 : 10, rw = w - sx0 - 10, cell = rw / 7, two = c.view !== 'point', low = wide ? big + 40 : big + 34 + (two ? 2 * (cell + 24) : 108), h = Math.round(ph + low);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.direction = this._lang === 'ar' ? 'rtl' : 'ltr';
    const css = getComputedStyle(this), col = (n, fb) => css.getPropertyValue(n).trim() || fb;
    const grid = col('--border', '#2a323d'), muted = col('--text-muted', '#9aa4b2'), text = col('--text', '#e6e9ee'), line = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), hot = col('--accent-3', '#f3722c'), COL = [muted, line, hot], sans = 'system-ui, "Segoe UI", Arial, sans-serif', mono = 'ui-monospace, Consolas, monospace';
    const put = (t, x, y, color, font, align = 'center', max) => { ctx.fillStyle = color; ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y, max); };
    const X = (v) => w / 2 + v * k, Y = (v) => ph / 2 - v * k; this._back = (px, py) => (py <= ph ? [(px - w / 2) / k, (ph / 2 - py) / k] : null);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, ph); ctx.clip(); ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.beginPath(); for (let i = -7; i <= 7; i++) { ctx.moveTo(X(i), 0); ctx.lineTo(X(i), ph); } for (let i = -3; i <= 3; i++) { ctx.moveTo(0, Y(i)); ctx.lineTo(w, Y(i)); } ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
    const oval = (mu, M, r) => { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 30 * Math.PI, q = add(mu, mul(M, [r * Math.cos(a), r * Math.sin(a)])); i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1])); } ctx.closePath(); };
    const dot = (q, r, fill, ring) => { ctx.beginPath(); ctx.arc(X(q[0]), Y(q[1]), r, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = 2; ctx.stroke(); } };
    st.Ws.forEach((W, i) => { for (const r of [3, 2, 1]) { oval(W.mu, W.S, r); ctx.globalAlpha = 0.12; ctx.fillStyle = COL[i]; ctx.fill(); ctx.globalAlpha = 0.75; ctx.strokeStyle = COL[i]; ctx.lineWidth = 1.1; ctx.stroke(); } ctx.globalAlpha = 0.6; if (c.view !== 'dist' || i !== 1) for (const u of CLOUD) dot(add(W.mu, mul(W.S, u)), 1.5, COL[i]); ctx.globalAlpha = 1; put(s.w[i], X(W.mu[0]), i % 2 ? 12 : ph - 12, COL[i], `600 13px ${sans}`); });
    if (c.view === 'point') { const W = st.Ws[L.best]; ctx.strokeStyle = gold; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6; oval(W.mu, W.S, Math.sqrt(L.d2[L.best])); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(W.mu[0]), Y(W.mu[1])); ctx.lineTo(X(st.z[0]), Y(st.z[1])); ctx.stroke(); ctx.setLineDash([]); dot(W.mu, 3.5, text); put('μ', X(W.mu[0]) - 10, Y(W.mu[1]) + 9, text, `700 13px ${mono}`); }
    else { if (c.view === 'dist') { for (const r of [2, 1]) { oval(st.mt, st.St, r); ctx.globalAlpha = 0.14; ctx.fillStyle = gold; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = gold; ctx.lineWidth = 1.6; ctx.stroke(); } for (const u of CLOUD) dot(add(st.mt, mul(st.St, u)), 1.9, gold); }
      ctx.strokeStyle = text; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(X(st.A[0]), Y(st.A[1])); ctx.lineTo(X(st.B[0]), Y(st.B[1])); ctx.stroke(); ctx.setLineDash([]); dot(st.A, 5, text); dot(st.B, 5, text); const names = c.view === 'path' ? ['A', 'B'] : ['z', 'T(z)']; put(names[0], X(st.A[0]), Y(st.A[1]) - 15, text, `700 14px ${mono}`); put(names[1], X(st.B[0]), Y(st.B[1]) - 15, text, `700 14px ${mono}`); }
    dot(st.z, 7.5, gold, text); ctx.restore(); ctx.strokeStyle = grid; ctx.beginPath(); ctx.moveTo(0, ph + 0.5); ctx.lineTo(w, ph + 0.5); ctx.stroke();
    const y1 = ph + 24, bx = wide ? 12 : (w - big) / 2; put(two ? `z(t), t = ${fmt(c.t)}` : `z = ${vec(st.z)}`, bx + big / 2, ph + 12, gold, `600 12.5px ${mono}`); this._picture(ctx, decode(st.Ws, st.z, c.who), bx, y1, big, gold, 3);
    const ry = wide ? ph + 24 : y1 + big + 22;
    if (!two) { put(s.chance, sx0 + rw / 2, ry - 11, muted, `12.5px ${sans}`); const lab = Math.min(150, rw * 0.38), bw = rw - lab - 56, step = wide ? 44 : 26; [2, 1, 0].forEach((i, j) => { const y = ry + (wide ? 34 : 14) + j * step; put(s.w[i], sx0 + lab - 8, y, COL[i], `600 13px ${sans}`, 'right', lab - 10); ctx.fillStyle = grid; ctx.fillRect(sx0 + lab, y - 7, bw, 14); ctx.fillStyle = COL[i]; ctx.fillRect(sx0 + lab, y - 7, bw * L.r[i], 14); put(`${fmt(L.r[i] * 100, 0)}%`, sx0 + lab + bw + 8, y, text, `13px ${mono}`, 'left'); }); return; }
    const sz = Math.min(cell - 6, wide ? 76 : 80), strip = (y, title, color, list, mark) => { put(title, sx0 + rw / 2, y - 11, color, `600 12.5px ${sans}`, 'center', rw); list.forEach((p, i) => this._picture(ctx, p, sx0 + i * cell + (cell - sz) / 2, y, sz, i === mark ? gold : grid, i === mark ? 3 : 1)); }, ts = [0, 1, 2, 3, 4, 5, 6].map((i) => i / 6), near = Math.round(c.t * 6), y2 = ry + sz + 26, way = ts.map((t) => decode(st.Ws, st.at(t), c.who));
    if (c.view === 'path') { strip(ry, s.latent, gold, way, near); strip(y2, s.pixel, muted, ts.map((t) => combine([[way[0], 1 - t], [way[6], t]])), near); } else { strip(ry, s.one, gold, way, near); strip(y2, s.all, line, SEVEN.map((u) => decode(st.Ws, add(st.mt, mul(st.St, u)), c.who)), -1); }
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfLatentInterpolation);
})();
