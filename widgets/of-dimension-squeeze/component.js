/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-dimension-squeeze> — why dimensions are compressed: 24 animals with six features cannot be drawn, so the learner first keeps
// two features and then turns the view until it shows the greatest spread (PCA). Shows the share of spread kept, the mixture behind
// each new axis and the mistakes of a straight boundary. Six numbers of one animal are drawn flowing into two, with the answer before and after. The animals are invented for teaching; everything is computed live. IIFE.
(() => {
const TAG = 'of-dimension-squeeze';

const DEFAULT_CONFIG = Object.freeze({ view: 'table', f1: 1, f2: 3, t: 0, row: 1, collar: false });
const VIEWS = ['table', 'pick', 'squeeze', 'both'];
// ear cm, mass kg, snout cm, height cm, body length cm, tail cm, collar number, dog = 1
const DATA = [[7.4, 5.6, 2.4, 24, 45, 30, 2, 0], [8.6, 9, 4.3, 31, 53, 24, 4, 1], [5.7, 5.3, 3.6, 26, 46, 29, 4, 0], [8, 10.6, 5.9, 32, 54, 30, 9, 1],
  [6.6, 4.5, 3.6, 25, 44, 30, 3, 0], [7.4, 6.1, 5.4, 26, 41, 18, 9, 1], [6.2, 5.6, 2.4, 25, 51, 30, 8, 0], [5.7, 5, 5.5, 25, 39, 20, 9, 1],
  [5.9, 5.3, 2.5, 27, 51, 30, 7, 0], [9.4, 4.1, 2.6, 25, 38, 22, 1, 1], [6.6, 4, 3.1, 23, 46, 29, 8, 0], [6.7, 3.6, 4.3, 22, 35, 16, 2, 1],
  [5.7, 4.1, 4.3, 23, 46, 24, 5, 0], [6, 8, 5.7, 30, 44, 24, 8, 1], [5.4, 4.3, 3, 25, 47, 30, 7, 0], [8.3, 6.3, 5.4, 27, 42, 24, 5, 1],
  [7.1, 5.2, 2.4, 24, 47, 31, 7, 0], [6.2, 7.9, 3.5, 27, 48, 24, 6, 1], [6.3, 3.8, 2.4, 24, 44, 27, 3, 0], [5.3, 4.6, 5.5, 25, 45, 20, 4, 1],
  [5.6, 4.4, 3.9, 24, 44, 29, 9, 0], [6.8, 4.3, 4, 22, 37, 22, 9, 1], [7.1, 3.8, 3.4, 24, 43, 26, 9, 0], [9.7, 7.3, 5.7, 28, 43, 20, 8, 1]];

const I18N = {
  en: { title: 'When you cannot draw it: why we compress dimensions', hint: 'Six features mean six axes, but a screen has only two. You can throw four features away, '
      + 'or turn the space until two new axes show as much as possible.',
    table: 'Six features', pick: 'Keep two', squeeze: 'Compress six into two', both: 'Compare', names: ['Ear length', 'Body mass', 'Snout length', 'Height', 'Body length', 'Tail length', 'Collar number'], short: ['ear', 'mass', 'snout', 'height', 'body', 'tail', 'collar'],
    units: ['cm', 'kg', 'cm', 'cm', 'cm', 'cm', ''], cat: 'cat', dog: 'dog', cats: 'cats', dogs: 'small dogs', f1: 'First axis', f2: 'Second axis', t: 'Turn the view', row: 'Animal', collar: 'Add a useless feature: collar number', a1: 'new axis 1', a2: 'new axis 2', from: (n) => `made of ${n} features`, before: (n) => `with all ${n} features`, after: 'with 2 numbers', scale: 'common scale: 0 = average animal; grey = subtracted', same: 'the answer is preserved', other: 'the answer has changed', safe: (n) => `classification preserved: ${n} of 24`, full: (n, m) => `All ${n} features together, before any drawing: ${m} mistakes of 24`, wrong: 'on the wrong side',
    keep: (p) => `spread kept: ${p}%`, miss: (n) => `mistakes: ${n} of 24`, sq: (n) => `${n} features compressed into 2 axes`, mix: (n) => `from ${n} numbers to 2`, two: (n) => `two of ${n} features`,
    tsay: (n) => `Each row is one animal and one point in a space with ${n} axes. Nobody can draw that space.`, psay: (a, b, p, n) => `“${a}” and “${b}” show ${p}% of the spread; the other features are thrown away. The classification stays the same for ${n} animals of 24.`,
    ssay: (p, end, n, d) => `Each axis is compressed from ${d} features. This view keeps ${p}% of the spread, and the classification is preserved for ${n} animals of 24. ${end ? 'No other flat view keeps more spread: this is PCA.' : 'Keep turning.'}`, bsay: (d, a, b) => `The same 24 animals, 2 numbers each. Throwing features away preserves the classification of ${a}, compressing all ${d} features preserves ${b}.` },
  ru: { title: 'Когда нарисовать нельзя: зачем сжимают размерность', hint: 'Шесть признаков – это шесть осей, а на экране их только две. Можно выбросить четыре признака, '
      + 'а можно повернуть пространство так, чтобы две новые оси показали как можно больше.',
    table: 'Шесть признаков', pick: 'Оставить два', squeeze: 'Сжать шесть в два', both: 'Сравнить', names: ['Длина уха', 'Масса тела', 'Длина морды', 'Рост', 'Длина тела', 'Длина хвоста', 'Номер ошейника'], short: ['ухо', 'масса', 'морда', 'рост', 'тело', 'хвост', 'номер'],
    units: ['см', 'кг', 'см', 'см', 'см', 'см', ''], cat: 'кошка', dog: 'собака', cats: 'кошки', dogs: 'маленькие собаки', f1: 'Первая ось', f2: 'Вторая ось', t: 'Повернуть взгляд', row: 'Животное', collar: 'Добавить бесполезный признак: номер ошейника', a1: 'новая ось 1', a2: 'новая ось 2', from: (n) => `собрана из признаков: ${n}`, before: (n) => `по всем признакам (${n})`, after: 'по 2 числам', scale: 'общая шкала: 0 – среднее животное; серое вычитается', same: 'ответ сохранён', other: 'ответ изменился', safe: (n) => `классификация сохранена: ${n} из 24`, full: (n, m) => `Все признаки вместе (${n}), до рисования: ошибок ${m} из 24`, wrong: 'не на своей стороне',
    keep: (p) => `сохранено разброса: ${p}%`, miss: (n) => `ошибок: ${n} из 24`, sq: (n) => `признаков: ${n} → осей: 2`, mix: (n) => `из ${n} чисел – в 2`, two: (n) => `два признака из ${n}`,
    tsay: (n) => `Каждая строка – одно животное и одна точка в пространстве, где осей ${n}. Нарисовать такое пространство нельзя.`, psay: (a, b, p, n) => `«${a}» и «${b}» показывают ${p}% разброса, остальные признаки выброшены. Классификация не изменилась у ${n} животных из 24.`,
    ssay: (p, end, n, d) => `Каждая ось собрана из признаков (их ${d}). Вид сохраняет ${p}% разброса, классификация сохранена у ${n} животных из 24. ${end ? 'Больше разброса не сохранит ни один плоский вид: это и есть PCA.' : 'Поворачивайте дальше.'}`, bsay: (d, a, b) => `Те же 24 животных, у каждого по 2 числа. Если выбросить признаки, классификация сохраняется у ${a}, если сжать все признаки (${d}) – у ${b}.` },
  ar: { title: 'عندما لا يكفي الرسم: لماذا نضغط الأبعاد؟', hint: 'ست ميزات تعني ستة محاور، والشاشة لها محوران فقط. يمكنك أن تتخلص من أربع ميزات، '
      + 'أو أن تدير الفضاء حتى يُظهر محوران جديدان أكبر قدر ممكن.',
    table: 'ست ميزات', pick: 'أبقِ اثنتين', squeeze: 'اضغط الست في محورين', both: 'قارن', names: ['طول الأذن', 'كتلة الجسم', 'طول الخطم', 'الارتفاع', 'طول الجسم', 'طول الذيل', 'رقم الطوق'], short: ['الأذن', 'الكتلة', 'الخطم', 'الارتفاع', 'الجسم', 'الذيل', 'الطوق'],
    units: ['سم', 'كغ', 'سم', 'سم', 'سم', 'سم', ''], cat: 'قط', dog: 'كلب', cats: 'قطط', dogs: 'كلاب صغيرة', f1: 'المحور الأول', f2: 'المحور الثاني', t: 'أدِر زاوية النظر', row: 'الحيوان', collar: 'أضف ميزة بلا فائدة: رقم الطوق', a1: 'المحور الجديد 1', a2: 'المحور الجديد 2', from: (n) => `مضغوط من ${n} ميزات`, before: (n) => `بكل الميزات (${n})`, after: 'برقمين فقط', scale: 'مقياس موحّد: 0 هو الحيوان المتوسط، والرمادي يُطرح', same: 'بقي التصنيف محفوظًا', other: 'تغيّر التصنيف', safe: (n) => `التصنيف محفوظ: ${n} من 24`, full: (n, m) => `كل الميزات معًا (${n}) قبل الرسم: عدد الأخطاء ${m} من 24`, wrong: 'في الجهة الخطأ',
    keep: (p) => `التباين المحفوظ: ${p}%`, miss: (n) => `الأخطاء: ${n} من 24`, sq: (n) => `${n} ميزات مضغوطة في محورين`, mix: (n) => `من ${n} أرقام إلى رقمين`, two: (n) => `ميزتان من ${n}`,
    tsay: (n) => `كل صف حيوان واحد، ونقطة واحدة في فضاء له ${n} محاور. لا يستطيع أحد رسم هذا الفضاء.`, psay: (a, b, p, n) => `«${a}» و«${b}» يُظهران ${p}% من التباين، وبقية الميزات ضاعت. بقي التصنيف كما هو عند ${n} من 24 حيوانًا.`,
    ssay: (p, end, n, d) => `كل محور مضغوط من ${d} ميزات. يحفظ هذا المنظر ${p}% من التباين، وبقي التصنيف محفوظًا عند ${n} من 24 حيوانًا. ${end ? 'لا يوجد منظر مسطح يحفظ تباينًا أكبر، وهذا هو PCA.' : 'تابع الإدارة.'}`, bsay: (d, a, b) => `الحيوانات الـ24 نفسها، ولكل منها رقمان. عند التخلص من الميزات بقي التصنيف محفوظًا عند ${a}، وعند ضغط الميزات كلها (${d}) عند ${b}.` },
};

const fmt = (n, d = 1) => { const t = Number(n).toFixed(d); return (Number(t) === 0 ? (0).toFixed(d) : t).replace('-', '−'); };
const dotp = (a, b) => a.reduce((s, q, i) => s + q * b[i], 0), unit = (a) => { const n = Math.sqrt(dotp(a, a)); return a.map((q) => q / n); };
// Standardised features, their correlation matrix and its eigenvectors (Jacobi rotations), largest first.
const SPACE = {};
function space(D) {
  if (SPACE[D]) return SPACE[D];
  const n = DATA.length, m = [], sd = []; for (let k = 0; k < D; k++) { m[k] = DATA.reduce((a, r) => a + r[k], 0) / n; sd[k] = Math.sqrt(DATA.reduce((a, r) => a + (r[k] - m[k]) ** 2, 0) / n); }
  const Z = DATA.map((r) => m.map((q, k) => (r[k] - q) / sd[k])), C = m.map((_, a) => m.map((_, b) => Z.reduce((t, z) => t + z[a] * z[b], 0) / n)), A = C.map((r) => [...r]), V = m.map((_, a) => m.map((_, b) => (a === b ? 1 : 0)));
  for (let sweep = 0; sweep < 30; sweep++) for (let p = 0; p < D; p++) for (let q = p + 1; q < D; q++) {
    if (Math.abs(A[p][q]) < 1e-14) continue; const th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(th), s = Math.sin(th);
    for (let k = 0; k < D; k++) { const x = A[k][p], y = A[k][q]; A[k][p] = c * x - s * y; A[k][q] = s * x + c * y; } for (let k = 0; k < D; k++) { const x = A[p][k], y = A[q][k]; A[p][k] = c * x - s * y; A[q][k] = s * x + c * y; const u = V[k][p], v = V[k][q]; V[k][p] = c * u - s * v; V[k][q] = s * u + c * v; }
  }
  const pc = m.map((_, i) => i).sort((a, b) => A[b][b] - A[a][a]).slice(0, 2).map((i) => V.map((r) => r[i])); return (SPACE[D] = { D, Z, C, pc });
}
// The two viewing directions: t = 0 are the chosen features, t = 1 the first two principal directions.
function basis(S, f1, f2, t) {
  const e = [f1, f2].map((f) => S.Z[0].map((_, k) => (k === f ? 1 : 0))), pc = S.pc.map((v, i) => { const s = dotp(v, e[i]) || dotp(v, e[1 - i]); return s < 0 ? v.map((q) => -q) : v; });
  const a = unit(e[0].map((q, k) => (1 - t) * q + t * pc[0][k])), b0 = e[1].map((q, k) => (1 - t) * q + t * pc[1][k]), d = dotp(a, b0); return [a, unit(b0.map((q, k) => q - d * a[k]))];
}
function look(D, f1, f2, t) {
  const S = space(D), B = basis(S, f1, f2, t), P = S.Z.map((z) => B.map((b) => dotp(z, b))), kept = B.reduce((s, b) => s + dotp(b, S.C.map((r) => dotp(r, b))), 0) / D;
  const F = classify(P), full = S.full || (S.full = classify(S.Z)); return { B, P, kept, ...F, full, same: F.says.filter((q, i) => q === full.says[i]).length };
}
function solve(A, y) {
  const n = y.length, M = A.map((r, i) => [...r, y[i]]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let k = i; k <= n; k++) M[r][k] -= f * M[i][k]; } }
  return M.map((r, i) => r[n] / r[i]);
}
// Straight boundary in any number of dimensions: logistic regression with a small L2 penalty on scaled coordinates (Newton steps).
function classify(P) {
  const d = P[0].length, sc = P[0].map((_, k) => Math.sqrt(P.reduce((s, p) => s + p[k] ** 2, 0) / P.length)), X = P.map((p) => [...p.map((q, k) => q / sc[k]), 1]); let w = Array(d + 1).fill(0);
  for (let it = 0; it < 40; it++) { const p = X.map((x) => 1 / (1 + Math.exp(-dotp(x, w)))), g = w.map((q, a) => (a < d ? 0.02 * q : 0) + X.reduce((s, x, i) => s + (p[i] - DATA[i][7]) * x[a], 0) / 24), H = w.map((_, a) => w.map((_, b) => (a === b && a < d ? 0.02 : 0) + X.reduce((s, x, i) => s + p[i] * (1 - p[i]) * x[a] * x[b], 0) / 24)), step = solve(H, g); w = w.map((q, k) => q - step[k]); }
  const v = [...w.slice(0, d).map((q, k) => q / sc[k]), w[d]], says = P.map((p) => (p.reduce((s, q, k) => s + q * v[k], v[d]) > 0 ? 1 : 0)), bad = says.map((q, i) => q !== DATA[i][7]); return { v, says, bad, miss: bad.filter(Boolean).length };
}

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
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input:focus-visible, button:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  [hidden] { display: none !important; }
  select { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 6px; padding: 4px 6px; min-inline-size: 0; }
  label.check { display: flex; gap: 8px; align-items: center; margin-block-start: 10px; } label.check input { accent-color: var(--accent, #5a8af0); }
`;

class OfDimensionSqueeze extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = Number.isFinite(v) ? Number(v.toFixed(3)) : v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try {
      const obj = JSON.parse(raw), cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      const lim = (v, a, b) => Math.min(b, Math.max(a, v)); cfg.t = lim(cfg.t, 0, 1); cfg.row = Math.round(lim(cfg.row, 1, 24)); if (!VIEWS.includes(cfg.view)) cfg.view = 'table';
      return this._fix(cfg);
    } catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _fix(c, last) { const D = c.collar ? 7 : 6; for (const k of ['f1', 'f2']) if (!Number.isInteger(c[k]) || c[k] < 0 || c[k] >= D) c[k] = DEFAULT_CONFIG[k]; if (c.f1 === c.f2) { const o = last === 'f1' ? 'f2' : 'f1'; c[o] = (c[o] + 1) % D; } return c; }
  _render() {
    const s = I18N[this._lang], c = this._cfg, D = c.collar ? 7 : 6;
    const pick = (k) => `<label data-views="pick squeeze both"><span>${s[k]}</span><select name="${k}">${s.names.slice(0, D).map((n, i) => `<option value="${i}">${n}</option>`).join('')}</select></label>`;
    const sl = (k, views, a, b, st) => `<label data-views="${views}"><span class="row"><span>${s[k]}</span><output name="${k}"></output></span><input type="range" name="${k}" min="${a}" max="${b}" step="${st}" value="${c[k]}"></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="tabs">${VIEWS.map((v) => `<button type="button" name="${v}">${s[v]}</button>`).join('')}</div>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <p class="say" aria-live="polite"></p>
      <div class="controls">${sl('t', 'squeeze', 0, 1, 0.01)}${pick('f1')}${pick('f2')}${sl('row', 'table pick squeeze both', 1, 24, 1)}</div>
      <label class="check"><input type="checkbox" name="collar"><span>${s.collar}</span></label>`;
    const root = this.shadowRoot; root.querySelectorAll('input[type="range"]').forEach((el) => el.addEventListener('input', () => { this._cfg[el.name] = Number(el.value); this._changed(); }));
    root.querySelectorAll('select').forEach((el) => el.addEventListener('change', (e) => { e.stopPropagation(); this._cfg[el.name] = Number(el.value); this._fix(this._cfg, el.name); this._changed(); }));
    root.querySelector('input[name="collar"]').addEventListener('change', (e) => { e.stopPropagation(); this._cfg.collar = e.target.checked; this._fix(this._cfg); this._render(); this._changed(); root.querySelector('input[name="collar"]').focus(); });
    for (const v of VIEWS) root.querySelector(`button[name="${v}"]`).addEventListener('click', () => { this._cfg.view = v; this._changed(); });
    root.querySelector('canvas').addEventListener('click', (e) => { const hit = (this._dots || []).map(([a, b, i]) => [Math.hypot(a - e.offsetX, b - e.offsetY), i]).sort((a, b) => a[0] - b[0])[0]; if (hit && hit[0] < 14) { this._cfg.row = hit[1] + 1; this._changed(); } });
    this._sync(); this._scheduleDraw();
  }
  _changed() { this._sync(); this._scheduleDraw(); this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _sync() {
    const c = this._cfg, s = I18N[this._lang], root = this.shadowRoot, q = (k) => root.querySelector(k), D = c.collar ? 7 : 6, pc = (t) => fmt(look(D, c.f1, c.f2, t).kept * 100, 0);
    for (const k of ['t', 'row']) { q(`output[name="${k}"]`).textContent = fmt(c[k], k === 't' ? 2 : 0); if (Number(q(`input[name="${k}"]`).value) !== c[k]) q(`input[name="${k}"]`).value = String(c[k]); }
    for (const k of ['f1', 'f2']) q(`select[name="${k}"]`).value = String(c[k]); q('input[name="collar"]').checked = c.collar;
    root.querySelectorAll('[data-views]').forEach((el) => { el.hidden = !el.dataset.views.split(' ').includes(c.view); }); for (const v of VIEWS) q(`button[name="${v}"]`).setAttribute('aria-pressed', String(c.view === v));
const L = (t) => look(D, c.f1, c.f2, t); q('.say').textContent = c.view === 'table' ? s.tsay(D) : c.view === 'pick' ? s.psay(s.names[c.f1], s.names[c.f2], pc(0), L(0).same) : c.view === 'squeeze' ? s.ssay(pc(c.t), c.t === 1, L(c.t).same, D) : s.bsay(D, L(0).same, L(1).same);
  }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, D = c.collar ? 7 : 6, dpr = window.devicePixelRatio || 1, w = Math.max(280, canvas.clientWidth || this.clientWidth || 320), wide = w >= 600, table = c.view === 'table', both = c.view === 'both';
    const pw = table ? w : both ? (wide ? w / 2 : w) : wide ? Math.round(w * 0.58) : w, ph = table ? 0 : Math.round(both ? Math.min(pw * 1.02, 400) : Math.min(pw * 0.92, 420)), top = both ? 26 : 0, side = both ? 0 : 134 + D * 34, h = table ? 34 + 24 * 17 + 8 : both ? top + (wide ? ph : 2 * ph) : wide ? Math.max(ph, side) : ph + side;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb, grid = col('--border', '#2a323d'), muted = col('--text-muted', '#9aa4b2'), text = col('--text', '#e6e9ee'), line = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), hot = col('--accent-3', '#f3722c'), bg = col('--bg', '#0f1216');
    const sans = 'system-ui, "Segoe UI", Arial, sans-serif', CLS = [hot, line], rtl = this._lang === 'ar', me = c.row - 1;
    const put = (t, x, y, color, font, align = 'center', max, dir) => { ctx.direction = dir || (rtl ? 'rtl' : 'ltr'); ctx.fillStyle = color; ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'middle'; if (max) ctx.fillText(t, x, y, max); else ctx.fillText(t, x, y); };
    const mark = (x, y, dog, r = 5.5) => { ctx.beginPath(); if (dog) ctx.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8); else ctx.arc(x, y, r, 0, 7); ctx.fillStyle = CLS[dog]; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = bg; ctx.stroke(); };
    const ring = (x, y, r, color, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.stroke(); }, wrong = (x, y) => { ring(x, y, 9, bg, 4.5); ring(x, y, 9, text, 2); };
    this._dots = [];
    if (table) {
      const x0 = 54, cw = (w - x0 - 10) / D, X = (k) => (rtl ? w - x0 - cw * (k + 0.5) : x0 + cw * (k + 0.5)), mx = rtl ? w - 40 : 40, nx = rtl ? w - 16 : 16;
      s.short.slice(0, D).forEach((n, k) => { put(n, X(k), 11, text, `600 ${wide ? 13 : 11}px ${sans}`, 'center', cw - 2); put(s.units[k], X(k), 25, muted, `11px ${sans}`); });
      DATA.forEach((r, i) => { const y = 43 + i * 17; if (i === me) { ctx.globalAlpha = 0.18; ctx.fillStyle = gold; ctx.fillRect(4, y - 8.5, w - 8, 17); ctx.globalAlpha = 1; } put(String(i + 1), nx, y, muted, `11.5px ${sans}`); mark(mx, y, r[7], 4.5); this._dots.push([mx, y, i]); for (let k = 0; k < D; k++) put(fmt(r[k], k < 3 ? 1 : 0), X(k), y, i === me ? gold : k === 6 ? muted : text, `${i === me ? 600 : 400} 12.5px ${sans}`); });
      return;
    }
    const plot = (x0, y0, W, H, t, head) => { // one flat view of the animals with its boundary
      const L = look(D, c.f1, c.f2, t), k = Math.min((W - 40) / 10.2, (H - 110) / 6.2), cx = x0 + W / 2 + 8, cy = y0 + 64 + (H - 110) / 2, hw = (W - 40) / 2, hh = (H - 110) / 2, X = (q) => cx + q * k, Y = (q) => cy - q * k;
      put(head, x0 + W / 2, y0 + 12, text, `600 13.5px ${sans}`, 'center', W - 8); put(`${s.keep(fmt(L.kept * 100, 0))} · ${s.miss(L.miss)}`, x0 + W / 2, y0 + 31, gold, `600 13px ${sans}`, 'center', W - 8);
      put(`${L.same === 24 ? '✓' : '✗'} ${s.safe(L.same)}`, x0 + W / 2, y0 + 50, L.same === 24 ? text : hot, `700 13px ${sans}`, 'center', W - 8);
      ctx.save(); ctx.beginPath(); ctx.rect(cx - hw, cy - hh, 2 * hw, 2 * hh); ctx.clip(); const [a, b, d] = L.v, n = Math.hypot(a, b), px = -d * a / n / n, py = -d * b / n / n, u = [-b / n, a / n], far = 40;
      for (const g of [1, -1]) { const o = [a / n * g * far, b / n * g * far], q = [[px + u[0] * far, py + u[1] * far], [px - u[0] * far, py - u[1] * far]]; ctx.beginPath(); [...q, [q[1][0] + o[0], q[1][1] + o[1]], [q[0][0] + o[0], q[0][1] + o[1]]].forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.closePath(); ctx.globalAlpha = 0.12; ctx.fillStyle = CLS[g > 0 ? 1 : 0]; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.strokeStyle = text; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(X(px + u[0] * far), Y(py + u[1] * far)); ctx.lineTo(X(px - u[0] * far), Y(py - u[1] * far)); ctx.stroke(); ctx.restore(); ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.strokeRect(cx - hw, cy - hh, 2 * hw, 2 * hh);
      const nm = t === 0 ? [s.names[c.f1], s.names[c.f2]] : [s.a1, s.a2].map((q) => `${q} (${s.from(D)})`); put(nm[0], cx, y0 + H - 34, text, `600 12.5px ${sans}`, 'center', 2 * hw); ctx.save(); ctx.translate(x0 + 12, cy); ctx.rotate(-Math.PI / 2); put(nm[1], 0, 0, text, `600 12.5px ${sans}`, 'center', 2 * hh); ctx.restore();
      L.P.forEach((p, i) => { const x = X(p[0]), y = Y(p[1]); this._dots.push([x, y, i]); mark(x, y, DATA[i][7]); if (L.bad[i]) wrong(x, y); }); ring(X(L.P[me][0]), Y(L.P[me][1]), 11, gold, 3);
      let lx = x0 + 14; const ly = y0 + H - 12; for (const [g, n2] of [[0, s.cats], [1, s.dogs]]) { mark(lx, ly, g, 5); put(n2, lx + 10, ly, text, `12px ${sans}`, 'left', 0, 'ltr'); lx += 24 + ctx.measureText(n2).width; } if (L.miss) { ring(lx + 1, ly, 5.5, text, 1.8); put(s.wrong, lx + 12, ly, text, `12px ${sans}`, 'left', Math.max(40, x0 + W - lx - 16), 'ltr'); } return L;
    };
    if (both) { put(s.full(D, look(D, c.f1, c.f2, 0).full.miss), w / 2, 14, text, `600 13px ${sans}`, 'center', w - 16); ctx.save(); plot(0, top, pw, ph, 0, s.two(D)); plot(wide ? pw : 0, wide ? top : top + ph, pw, ph, 1, s.sq(D)); ctx.restore(); ctx.strokeStyle = grid; ctx.beginPath(); if (wide) { ctx.moveTo(pw, top + 8); ctx.lineTo(pw, top + ph - 8); } else { ctx.moveTo(8, top + ph); ctx.lineTo(w - 8, top + ph); } ctx.stroke(); return; }
    const t = c.view === 'pick' ? 0 : c.t, L = plot(0, 0, pw, ph, t, t === 0 ? s.two(D) : s.sq(D)), x0 = wide ? pw + 8 : 0, W = wide ? w - x0 - 4 : w, y0 = (wide ? Math.max(0, (h - side) / 2) : ph) + 6;
    put(`${s.row} ${c.row}: ${DATA[me][7] ? s.dog : s.cat} · ${s.mix(D)}`, x0 + W / 2, y0 + 8, gold, `600 13px ${sans}`, 'center', W - 8);
    const bw = Math.min(142, W * 0.47), rw = Math.min(96, W * 0.3), lx = rtl ? x0 + W - bw - 6 : x0 + 6, rx = rtl ? x0 + 6 : x0 + W - rw - 6, yb = y0 + 26, mid = yb + D * 17, out = [mid - 46, mid + 10], from = rtl ? lx : lx + bw, to = rtl ? rx + rw : rx;
    // width of a stream = share of the feature in the new axis; grey streams are subtracted
    for (let k = 0; k < D; k++) for (const i of [0, 1]) { const q = L.B[i][k]; if (Math.abs(q) < 0.02) continue; const ya = yb + 15 + k * 34 + (i ? 4 : -4), yz = out[i] + 19, m = (from + to) / 2; ctx.beginPath(); ctx.moveTo(from, ya); ctx.bezierCurveTo(m, ya, m, yz, to, yz); ctx.strokeStyle = q < 0 ? muted : gold; ctx.globalAlpha = 0.65; ctx.lineWidth = Math.max(0.8, Math.abs(q) * 11); ctx.lineCap = 'butt'; ctx.stroke(); ctx.globalAlpha = 1; }
    for (let k = 0; k < D; k++) { const y = yb + k * 34, use = Math.hypot(L.B[0][k], L.B[1][k]) > 0.02, tx = `${fmt(DATA[me][k], k < 3 ? 1 : 0)} ${s.units[k]}`.trim(); ctx.globalAlpha = use ? 1 : 0.5; ctx.fillStyle = bg; ctx.fillRect(lx, y, bw, 29); ctx.strokeStyle = use ? gold : grid; ctx.lineWidth = 1.2; ctx.strokeRect(lx, y, bw, 29); put(s.names[k], rtl ? lx + bw - 6 : lx + 6, y + 15, use ? text : muted, `12.5px ${sans}`, rtl ? 'right' : 'left', bw - 60); put(tx, rtl ? lx + 6 : lx + bw - 6, y + 15, use ? gold : muted, `600 12.5px ${sans}`, rtl ? 'left' : 'right'); if (!use) { ctx.strokeStyle = muted; ctx.beginPath(); ctx.moveTo(lx + 4, y + 15); ctx.lineTo(lx + bw - 4, y + 15); ctx.stroke(); } ctx.globalAlpha = 1; }
    out.forEach((y, i) => { ctx.fillStyle = bg; ctx.fillRect(rx, y, rw, 38); ctx.strokeStyle = gold; ctx.lineWidth = 2; ctx.strokeRect(rx, y, rw, 38); put(t === 0 ? s.names[i ? c.f2 : c.f1] : i ? s.a2 : s.a1, rx + rw / 2, y + 11, text, `11.5px ${sans}`, 'center', rw - 6); put(fmt(L.P[me][i], 2), rx + rw / 2, y + 27, gold, `700 14px ${sans}`, 'center', 0, 'ltr'); });
    // the answer before and after
    put(s.scale, x0 + W / 2, yb + D * 34 + 6, muted, `11.5px ${sans}`, 'center', W - 8); const yv = yb + D * 34 + 22, A = [L.full.says[me], L.says[me]], cw = W / 2 - 9; [s.before(D), s.after].forEach((q, i) => { const x = x0 + 6 + (rtl ? 1 - i : i) * (cw + 6); ctx.strokeStyle = CLS[A[i]]; ctx.lineWidth = 1.6; ctx.strokeRect(x, yv, cw, 42); put(q, x + cw / 2, yv + 12, muted, `12px ${sans}`, 'center', cw - 6); put(A[i] ? s.dog : s.cat, x + cw / 2, yv + 30, CLS[A[i]], `700 15px ${sans}`); });
    const ok = A[0] === A[1]; put(`${ok ? '✓' : '✗'} ${ok ? s.same : s.other}`, x0 + W / 2, yv + 60, ok ? text : hot, `700 13.5px ${sans}`, 'center', W - 8);
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfDimensionSqueeze);
})();
