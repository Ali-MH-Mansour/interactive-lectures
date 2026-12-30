/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-features> — what a feature is: measure a cat or a small dog, put it on a line, on a plane and in a space with three axes,
// watch the model's answer (and the drawing) turn from cat to dog as the numbers change, then compare features (they belong to the animal) with weights (they belong to the model and are learned). The 24 animals are
// invented for teaching; boundaries are fitted live by logistic regression. IIFE, no imports.
(() => {
const TAG = 'of-features';

const DEFAULT_CONFIG = Object.freeze({ view: 'card', ear: 6, mass: 4.5, snout: 3, extra: false, spots: 4, count: 24, turn: 35, w1: 1, w2: 0, b: -7 });
const PRESET = { cat: { ear: 6, mass: 4.5, snout: 3 }, dog: { ear: 8, mass: 7, snout: 5 } };
const VIEWS = ['card', 'one', 'two', 'three', 'weights'], KEYS = ['ear', 'mass', 'snout'], ALL = ['ear', 'mass', 'snout', '', 'spots'];
const RANGE = { ear: [4, 11, 0.1], mass: [2, 12, 0.1], snout: [1.5, 7, 0.1], spots: [0, 9, 1], count: [0, 24, 1], turn: [0, 360, 5], w1: [-1, 3, 0.01], w2: [-1, 3, 0.01], b: [-20, 5, 0.01] };
// ear length (cm), body mass (kg), snout length (cm), dog = 1, spots on the coat (spread equally over cats and dogs, so they say nothing about the kind)
const DATA = [[7.4, 5.6, 2.4, 0, 3], [8.6, 9, 4.3, 1, 6], [5.7, 5.3, 3.6, 0, 0], [8, 10.6, 5.9, 1, 0], [6.6, 4.5, 3.6, 0, 5], [7.4, 6.1, 5.4, 1, 3], [6.2, 5.6, 2.4, 0, 2], [5.7, 5, 5.5, 1, 9],
  [5.9, 5.3, 2.5, 0, 8], [9.4, 4.1, 2.6, 1, 6], [6.6, 4, 3.1, 0, 6], [6.7, 3.6, 4.3, 1, 2], [5.7, 4.1, 4.3, 0, 9], [6, 8, 5.7, 1, 5], [5.4, 4.3, 3, 0, 3], [8.3, 6.3, 5.4, 1, 1],
  [7.1, 5.2, 2.4, 0, 6], [6.2, 7.9, 3.5, 1, 7], [6.3, 3.8, 2.4, 0, 4], [5.3, 4.6, 5.5, 1, 4], [5.6, 4.4, 3.9, 0, 7], [6.8, 4.3, 4, 1, 3], [7.1, 3.8, 3.4, 0, 1], [9.7, 7.3, 5.7, 1, 8]];

const I18N = {
  en: { title: 'What is a feature? From a cat to a point', hint: 'A feature is one number that describes the animal. Measure one feature and the animal is a point on a line; '
      + 'two features put it on a plane, three in a space. Each new feature is a new axis.',
    card: 'Measure one animal', one: '1 feature', two: '2 features', three: '3 features', weights: 'Features and weights', cat: 'cat', dog: 'dog', pcat: 'Typical cat', pdog: 'Typical dog', now: 'Classification now', sure: (p) => `${p}% sure`, pull: 'what pushes the answer', truth: (k) => `in reality: ${k}`, cats: 'cats', dogs: 'small dogs', you: 'your animal',
    ear: 'Ear length', mass: 'Body mass', snout: 'Snout length', count: 'Animals measured', turn: 'Turn the space', w1: 'Weight of the ear, w₁', w2: 'Weight of the snout, w₂', b: 'Shift b', learn: 'Let the model learn', cm: 'cm', kg: 'kg',
    cardSay: 'Change the numbers and watch the answer. The model never sees the animal, only this row of numbers; the drawing shows what the model takes it for.', vec: 'what the model sees', axes: (n) => `${n} features = ${n} axes = one point in space`, spots: 'Spots on the coat', extra: 'Add a feature that does not matter: spots on the coat', weight: 'weight', idle: 'Spots are a feature too, but cats and dogs have them equally often. The model learned the weight 0.00 for them: change the number, and the answer does not change.',
    part: (n) => `${n} of 24 animals measured. Each one becomes one point.`, err: (n, k) => `The best boundary the model learned with ${k === 1 ? '1 feature' : `${k} features`} makes ${n} mistakes out of 24.`,
    wsay: (n) => `With these weights the boundary makes ${n} ${n === 1 ? 'mistake' : 'mistakes'} out of 24. The points did not move: weights change only the line.`,
    from: 'from the animal: features', model: 'from the model: weights', score: 'score', more: 'above 0: dog, below 0: cat', wrong: 'on the wrong side',
    note: 'Body mass in kilograms is a feature too, not a weight of the model.' },
  ru: { title: 'Что такое признак? От кошки к точке', hint: 'Признак – это одно число, которое описывает животное. Один признак – и животное становится точкой на прямой; '
      + 'два признака дают плоскость, три – пространство. Каждый новый признак – новая ось.',
    card: 'Измерить одно животное', one: '1 признак', two: '2 признака', three: '3 признака', weights: 'Признаки и веса', cat: 'кошка', dog: 'собака', pcat: 'Типичная кошка', pdog: 'Типичная собака', now: 'Классификация сейчас', sure: (p) => `уверенность ${p}%`, pull: 'что толкает ответ', truth: (k) => `на самом деле: ${k}`, cats: 'кошки', dogs: 'маленькие собаки', you: 'ваше животное',
    ear: 'Длина уха', mass: 'Масса тела', snout: 'Длина морды', count: 'Измерено животных', turn: 'Повернуть пространство', w1: 'Вес уха, w₁', w2: 'Вес морды, w₂', b: 'Сдвиг b', learn: 'Пусть модель учится', cm: 'см', kg: 'кг',
    cardSay: 'Меняйте числа и следите за ответом. Модель не видит животное, только эту строку чисел; рисунок показывает, за кого она его принимает.', vec: 'что видит модель', axes: (n) => `${n} признака = ${n} оси = одна точка в пространстве`, spots: 'Пятна на шерсти', extra: 'Добавить признак, который не важен: пятна на шерсти', weight: 'вес', idle: 'Пятна – тоже признак, но у кошек и собак они встречаются одинаково часто. Модель выучила для них вес 0.00: меняйте число, ответ не изменится.',
    part: (n) => `Измерено животных: ${n} из 24. Каждое становится одной точкой.`, err: (n, k) => `Лучшая граница, которую модель выучила по ${k === 1 ? '1 признаку' : `${k} признакам`}: ошибок ${n} из 24.`,
    wsay: (n) => `С такими весами граница ошибается ${n} раз из 24. Точки не сдвинулись: веса меняют только линию.`,
    from: 'от животного: признаки', model: 'от модели: веса', score: 'оценка', more: 'больше 0 – собака, меньше 0 – кошка', wrong: 'не на своей стороне',
    note: 'Масса тела в килограммах – тоже признак, а не вес модели.' },
  ar: { title: 'ما هي الميزة (feature)؟ من القط إلى نقطة', hint: 'الميزة رقم واحد يصف الحيوان. بميزة واحدة يصبح الحيوان نقطة على خط، وبميزتين نقطة على مستوٍ، '
      + 'وبثلاث ميزات نقطة في فضاء. كل ميزة جديدة هي محور جديد.',
    card: 'قِس حيوانًا واحدًا', one: 'ميزة واحدة', two: 'ميزتان', three: 'ثلاث ميزات', weights: 'الميزات والأوزان', cat: 'قط', dog: 'كلب', pcat: 'قط نموذجي', pdog: 'كلب نموذجي', now: 'التصنيف الآن', sure: (p) => `الثقة ${p}%`, pull: 'ما الذي يدفع الجواب', truth: (k) => `في الحقيقة: ${k}`, cats: 'قطط', dogs: 'كلاب صغيرة', you: 'حيوانك',
    ear: 'طول الأذن', mass: 'كتلة الجسم', snout: 'طول الخطم', count: 'عدد الحيوانات المقيسة', turn: 'أدِر الفضاء', w1: 'وزن الأذن w₁', w2: 'وزن الخطم w₂', b: 'الإزاحة b', learn: 'دع النموذج يتعلم', cm: 'سم', kg: 'كغ',
    cardSay: 'غيّر الأرقام وراقب الجواب. النموذج لا يرى الحيوان، بل يرى هذا الصف من الأرقام فقط، والرسم يُظهر ما يظنه النموذج.', vec: 'ما يراه النموذج', axes: (n) => `${n} ميزات = ${n} محاور = نقطة واحدة في الفضاء`, spots: 'عدد البقع على الفرو', extra: 'أضف ميزة غير مهمة: عدد البقع على الفرو', weight: 'الوزن', idle: 'البقع ميزة أيضًا، لكنها موزعة بالتساوي بين القطط والكلاب. تعلّم النموذج لها الوزن 0.00، فغيّر عددها ولن يتغير الجواب.',
    part: (n) => `قيس ${n} من 24 حيوانًا. كل حيوان يصبح نقطة واحدة.`, err: (n, k) => `أفضل حد تعلّمه النموذج من ${k === 1 ? 'ميزة واحدة' : k === 2 ? 'ميزتين' : 'ثلاث ميزات'}: عدد الأخطاء ${n} من 24.`,
    wsay: (n) => `بهذه الأوزان عدد أخطاء الحد ${n} من 24. لم تتحرك النقاط، فالأوزان تغيّر الخط فقط.`,
    from: 'من الحيوان: الميزات', model: 'من النموذج: الأوزان', score: 'النتيجة', more: 'فوق الصفر كلب، وتحت الصفر قط', wrong: 'في الجهة الخطأ',
    note: 'كتلة الجسم بالكيلوغرام ميزة أيضًا، وليست وزنًا في النموذج.' },
};

// Mixes two CSS colours; the browser turns them into numbers.
let ink = null; function blend(a, b, q) { ink = ink || document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const C = [a, b].map((k) => { ink.fillStyle = k; ink.fillRect(0, 0, 1, 1); return ink.getImageData(0, 0, 1, 1).data; }); return `rgb(${[0, 1, 2].map((i) => Math.round(C[0][i] + (C[1][i] - C[0][i]) * q)).join(',')})`; }
const fmt = (n, d = 1) => { const t = Number(n).toFixed(d); return (Number(t) === 0 ? (0).toFixed(d) : t).replace('-', '−'); };
// Logistic regression with a small L2 penalty on standardised features; the answer is returned in the original units.
const LAM = 0.02;
function scale(cols) { return cols.map((k) => { const v = DATA.map((r) => r[k]), m = v.reduce((a, q) => a + q, 0) / v.length; return [m, Math.sqrt(v.reduce((a, q) => a + (q - m) ** 2, 0) / v.length)]; }); }
function solve(A, y) {
  const n = y.length, M = A.map((r, i) => [...r, y[i]]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let k = i; k <= n; k++) M[r][k] -= f * M[i][k]; } }
  return M.map((r, i) => r[n] / r[i]);
}
function slope(Z, w) { const g = w.map((q, k) => (k < w.length - 1 ? LAM * q : 0)), p = Z.map((z) => 1 / (1 + Math.exp(-z.reduce((a, q, k) => a + q * w[k], 0)))); Z.forEach((z, i) => z.forEach((q, k) => { g[k] += (p[i] - DATA[i][3]) * q / Z.length; })); return [g, p]; }
function prepare(cols) {
  const sc = scale(cols), Z = DATA.map((r) => [...cols.map((k, i) => (r[k] - sc[i][0]) / sc[i][1]), 1]);
  return { Z, raw: (w) => { const o = sc.map(([, d], i) => w[i] / d); return [...o, w[sc.length] - o.reduce((a, q, i) => a + q * sc[i][0], 0)]; }, std: (v) => [...sc.map(([, d], i) => v[i] * d), v[sc.length] + sc.reduce((a, [m], i) => a + v[i] * m, 0)] };
}
const FITS = new Map();
function fit(cols) {
  const key = cols.join(); if (FITS.has(key)) return FITS.get(key);
  const { Z, raw } = prepare(cols), n = cols.length + 1; let w = Array(n).fill(0);
  for (let it = 0; it < 40; it++) { const [g, p] = slope(Z, w), H = g.map((_, a) => g.map((_, b) => Z.reduce((t, z, i) => t + z[a] * z[b] * p[i] * (1 - p[i]), 0) / Z.length + (a === b && a < n - 1 ? LAM : 0))), d = solve(H, g); w = w.map((q, k) => q - d[k]); }
  const v = raw(w), res = { v, bad: wrong(cols, v) }; FITS.set(key, res); return res;
}
const scoreOf = (cols, v, r) => cols.reduce((a, k, i) => a + v[i] * r[k], v[cols.length]);
function wrong(cols, v) { return DATA.map((r) => (scoreOf(cols, v, r) > 0 ? 1 : 0) !== r[3]); }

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
  label.check { display: flex; gap: 8px; align-items: center; margin-block-start: 10px; } label.check input { accent-color: var(--accent, #5a8af0); }
  [hidden] { display: none !important; }
`;

class OfFeatures extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { this._stop(); if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; this._stop(); if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = Number.isFinite(v) ? Number(v.toFixed(3)) : v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try {
      const obj = JSON.parse(raw), cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      for (const [k, [a, b]] of Object.entries(RANGE)) cfg[k] = Math.min(b, Math.max(a, cfg[k])); cfg.count = Math.round(cfg.count); cfg.spots = Math.round(cfg.spots); if (!VIEWS.includes(cfg.view)) cfg.view = 'card'; return cfg;
    } catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const sl = (k, views) => { const [a, b, st] = RANGE[k]; return `<label data-views="${views}"><span class="row"><span>${s[k]}</span><output name="${k}"></output></span><input type="range" name="${k}" min="${a}" max="${b}" step="${st}" value="${c[k]}"></label>`; };
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="tabs">${VIEWS.map((v) => `<button type="button" name="${v}">${s[v]}</button>`).join('')}</div>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <p class="say" aria-live="polite"></p>
      <div class="tabs kinds"><button type="button" name="cat">${s.pcat}</button><button type="button" name="dog">${s.pdog}</button><button type="button" name="learn" data-views="weights">${s.learn}</button></div>
      <div class="controls">${sl('count', 'one two three')}${sl('ear', 'card one two three weights')}${sl('mass', 'card two three')}${sl('snout', 'card three weights')}${sl('spots', 'card')}${sl('turn', 'three')}${sl('w1', 'weights')}${sl('w2', 'weights')}${sl('b', 'weights')}</div>
      <label class="check" data-views="card"><input type="checkbox" name="extra"><span>${s.extra}</span></label>`;
    const root = this.shadowRoot, q = (n) => root.querySelector(`button[name="${n}"]`); root.querySelector('input[name="extra"]').addEventListener('change', (e) => { e.stopPropagation(); this._cfg.extra = e.target.checked; this._changed(); }); root.querySelectorAll('input[type="range"]').forEach((el) => el.addEventListener('input', this._onInput));
    for (const v of VIEWS) q(v).addEventListener('click', () => { this._stop(); this._cfg.view = v; this._changed(); });
    for (const k of ['cat', 'dog']) q(k).addEventListener('click', () => { Object.assign(this._cfg, PRESET[k]); this._changed(); });
    q('learn').addEventListener('click', () => this._learn());
    const cv = root.querySelector('canvas'); let from = null;
    cv.addEventListener('pointerdown', (e) => { from = [e.offsetX, e.offsetY, this._cfg.turn, false]; });
    cv.addEventListener('pointermove', (e) => { if (!from || this._cfg.view !== 'three' || !e.buttons) return; const d = e.offsetX - from[0]; if (Math.abs(d) > 4) from[3] = true; if (from[3]) { this._cfg.turn = Math.round((((from[2] + d) % 360) + 360) % 360); this._changed(); } });
    cv.addEventListener('pointerup', (e) => { if (from && !from[3]) this._pick(e.offsetX, e.offsetY); from = null; });
    this._sync(); this._scheduleDraw();
  }
  _pick(x, y) { // a click on a point turns it into the measured animal
    const hit = (this._dots || []).map(([a, b, i]) => [Math.hypot(a - x, b - y), i]).sort((a, b) => a[0] - b[0])[0]; if (!hit || hit[0] > 14) return;
    const r = DATA[hit[1]]; Object.assign(this._cfg, { ear: r[0], mass: r[1], snout: r[2] }); this._changed();
  }
  _stop() { if (this._run) { cancelAnimationFrame(this._run); this._run = null; } }
  _learn() { // plain gradient descent from the current weights; it ends at the fitted values
    this._stop(); const cols = [0, 2], P = prepare(cols), goal = fit(cols).v; let w = P.std([this._cfg.w1, this._cfg.w2, this._cfg.b]), n = 0;
    const put = (v) => { [this._cfg.w1, this._cfg.w2, this._cfg.b] = v.map((q) => Number(q.toFixed(2))); this._changed(); };
    const step = () => { for (let i = 0; i < 1 + n / 3; i++) { const [g] = slope(P.Z, w); w = w.map((q, k) => q - 1.2 * g[k]); } if (++n >= 90) { this._run = null; put(goal); return; } put(P.raw(w)); this._run = requestAnimationFrame(step); };
    this._run = requestAnimationFrame(step);
  }
  _onInput(e) { this._stop(); this._cfg[e.target.name] = Number(e.target.value); this._changed(); }
  _changed() { this._sync(); this._scheduleDraw(); this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _cols() { return { card: this._cfg.extra ? [0, 1, 2, 4] : [0, 1, 2], one: [0], two: [0, 1], three: [0, 1, 2], weights: [0, 2] }[this._cfg.view]; }
  _model() { // the model of this stage: its features, weights, score and probability of “dog” for the learner's animal
    const c = this._cfg, cols = this._cols(), v = c.view === 'weights' ? [c.w1, c.w2, c.b] : fit(cols).v, me = [c.ear, c.mass, c.snout, 0, c.spots], sc = scoreOf(cols, v, me), real = DATA.find((r) => r[0] === me[0] && r[1] === me[1] && r[2] === me[2]);
    return { cols, v, me, sc, p: 1 / (1 + Math.exp(-sc)), dog: sc > 0 ? 1 : 0, real };
  }
  _sync() {
    const c = this._cfg, s = I18N[this._lang], root = this.shadowRoot, q = (k) => root.querySelector(k), unit = { ear: s.cm, mass: s.kg, snout: s.cm, turn: '°' };
    for (const k of Object.keys(RANGE)) { q(`output[name="${k}"]`).textContent = `\u200e${fmt(c[k], ['w1', 'w2', 'b'].includes(k) ? 2 : ['count', 'turn', 'spots'].includes(k) ? 0 : 1)}${k === 'turn' ? '' : ' '}${unit[k] || ''}`.trim(); if (Number(q(`input[name="${k}"]`).value) !== c[k]) q(`input[name="${k}"]`).value = String(c[k]); }
    root.querySelectorAll('[data-views]').forEach((el) => { el.hidden = !el.dataset.views.split(' ').includes(c.view); }); q('input[name="spots"]').closest('label').hidden = c.view !== 'card' || !c.extra; q('input[name="extra"]').checked = c.extra;
    for (const v of VIEWS) q(`button[name="${v}"]`).setAttribute('aria-pressed', String(c.view === v));
    const cols = this._cols(); let say = c.extra ? s.idle : s.cardSay;
    if (c.view === 'weights') say = `${s.wsay(wrong(cols, [c.w1, c.w2, c.b]).filter(Boolean).length)} ${s.note}`; else if (c.view !== 'card') say = c.count < 24 ? s.part(c.count) : s.err(fit(cols).bad.filter(Boolean).length, cols.length);
    q('.say').textContent = say;
  }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  // Side view, looking right; q goes from 0 (cat) to 1 (dog) and bends the ear, the tail and the colour. All lengths in centimetres.
  _animal(ctx, ox, oy, k, a, q, col) {
    const mx = (u, v) => u + (v - u) * q, L = (40 + 2.4 * (a.mass - 4.5)) * 0.72, H = 23 + 1.3 * (a.mass - 4.5), R = 5.6 + 0.3 * (a.mass - 4.5), th = 5.2 + 0.75 * (a.mass - 4.5), hx = L / 2 + R * 0.75, hy = H + R * 0.55, by = H - th;
    const X = (x) => ox + x * k, Y = (y) => oy - y * k; ctx.lineCap = ctx.lineJoin = 'round'; ctx.fillStyle = ctx.strokeStyle = col.fur;
    const ell = (x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(X(x), Y(y), Math.max(0.5, rx * k), Math.max(0.5, ry * k), 0, 0, 7); ctx.fill(); };
    ctx.lineWidth = mx(2.4, 3) * k; ctx.beginPath(); ctx.moveTo(X(-L / 2 + 2), Y(by + 1)); ctx.bezierCurveTo(X(-L / 2 - mx(12, 5)), Y(by + mx(0, 1.5)), X(-L / 2 - mx(6, 7)), Y(by + mx(16, 7)), X(-L / 2 - mx(13, 9)), Y(by + mx(19, 14))); ctx.stroke();
    ctx.lineWidth = 3.6 * k; for (const x of [-L / 2 + 3.5, -L / 2 + 8, L / 2 - 7, L / 2 - 2.5]) { ctx.beginPath(); ctx.moveTo(X(x), Y(by)); ctx.lineTo(X(x), Y(1.8)); ctx.stroke(); }
    ell(0, by, L / 2 + 1, th); if (a.spots) { ctx.fillStyle = col.ink; ctx.globalAlpha = 0.45; [[-0.72, 0.1], [0.62, 0.42], [-0.35, 0.66], [0.3, -0.66], [-0.5, -0.55], [0.12, 0.72], [0.78, -0.2], [-0.1, -0.72], [-0.88, -0.25]].slice(0, a.spots).forEach(([u, v], i) => ell(u * L / 2, by + v * th, 1.5 + (i % 3) * 0.35, 1.2 + (i % 2) * 0.35)); ctx.globalAlpha = 1; ctx.fillStyle = col.fur; } ctx.lineWidth = R * 1.15 * k; ctx.beginPath(); ctx.moveTo(X(L / 2 - 4), Y(by + 1)); ctx.lineTo(X(hx), Y(hy)); ctx.stroke(); ell(hx, hy, R, R);
    const sx = hx + R * 0.72, sy = hy - R * 0.32, sr = R * mx(0.42, 0.46), tip = hx + R + a.snout; ctx.lineWidth = sr * 2 * k; ctx.beginPath(); ctx.moveTo(X(sx - 1), Y(sy)); ctx.lineTo(X(Math.max(sx - 0.5, tip - sr)), Y(sy)); ctx.stroke();
    ctx.fillStyle = col.ink; ell(tip - 0.6, sy + sr * 0.45, 0.95, 0.8); ell(hx + R * 0.42, hy + R * 0.25, 0.85, 1.05); ctx.strokeStyle = col.ink; ctx.lineWidth = 1;
    if (q < 0.98) { ctx.globalAlpha = 1 - q; for (const d of [-1.6, 0, 1.6]) { ctx.beginPath(); ctx.moveTo(X(tip - 2), Y(sy - 0.3)); ctx.lineTo(X(tip - 8), Y(sy - 0.6 + d)); ctx.stroke(); } ctx.globalAlpha = 1; }
    // the ear: a pointed triangle standing up becomes a rounded one hanging down, always a.ear centimetres long
    const g = (95 + 160 * q) * Math.PI / 180, e0 = [hx - R * mx(0.25, 0.35), hy + R * mx(0.72, 0.8)], u = [Math.cos(g), Math.sin(g)], n = [-u[1], u[0]], e1 = [e0[0] + u[0] * a.ear, e0[1] + u[1] * a.ear], pt = (f, s) => [X(e0[0] + u[0] * a.ear * f + n[0] * s), Y(e0[1] + u[1] * a.ear * f + n[1] * s)], b = mx(2.7, 1.6), w = mx(1.35, 3.1), z = mx(0.05, 2.6);
    ctx.fillStyle = col.fur; ctx.beginPath(); ctx.moveTo(...pt(0, b)); ctx.quadraticCurveTo(...pt(0.5, w), ...pt(mx(1, 0.8), z)); ctx.quadraticCurveTo(...pt(mx(1, 1.12), 0), ...pt(mx(1, 0.8), -z)); ctx.quadraticCurveTo(...pt(0.5, -w), ...pt(0, -b)); ctx.closePath(); ctx.fill(); ctx.stroke();
    return { ear: [[X(e0[0]), Y(e0[1])], [X(e1[0]), Y(e1[1])]], snout: [[X(hx + R), Y(sy - sr)], [X(tip), Y(sy - sr)]], body: [X(0), Y(by)] };
  }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, dpr = window.devicePixelRatio || 1, w = Math.max(280, canvas.clientWidth || this.clientWidth || 320), wide = w >= 600, card = c.view === 'card', wv = c.view === 'weights';
    const sw = wide ? Math.round(w * (card ? 0.6 : 0.6)) : w, sh = c.view === 'one' ? (wide ? 310 : 230) : Math.round(wide ? Math.min(sw * 0.82, 400) : Math.min(w * (card ? 0.68 : 0.92), 380)), ph = card ? 292 : wv ? 336 : 232, px = wide ? sw + 14 : 0, py = wide ? 0 : sh + 8, pw = wide ? w - px : w, h = wide ? sh : sh + ph;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const grid = col('--border', '#2a323d'), muted = col('--text-muted', '#9aa4b2'), text = col('--text', '#e6e9ee'), line = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), hot = col('--accent-3', '#f3722c'), bg = col('--bg', '#0f1216');
    const sans = 'system-ui, "Segoe UI", Arial, sans-serif', CLS = [hot, line], rtl = this._lang === 'ar', M = this._model(), { me, cols, v } = M;
    const put = (t, x, y, color, font, align = 'center', max, dir) => { ctx.direction = dir || (rtl ? 'rtl' : 'ltr'); ctx.fillStyle = color; ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'middle'; if (max) ctx.fillText(t, x, y, max); else ctx.fillText(t, x, y); };
    const seg = (a, b, color, lw = 1, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); ctx.setLineDash([]); };
    const mark = (x, y, dog, r = 5.5, ring = bg) => { ctx.beginPath(); if (dog) ctx.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8); else ctx.arc(x, y, r, 0, 7); ctx.fillStyle = CLS[dog]; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = ring; ctx.stroke(); };
    const cross = (x, y) => { for (const [lw, q] of [[4.5, bg], [2, text]]) { ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.lineWidth = lw; ctx.strokeStyle = q; ctx.stroke(); } };
    const own = (x, y) => { ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = gold; ctx.stroke(); mark(x, y, M.dog, 5.5); };
    const paint = { fur: blend(hot, line, M.p), ink: bg }, unit = [s.cm, s.kg, s.cm, '', ''], NAME = ALL.map((k) => s[k]), val = (i) => `${fmt(me[i], i === 4 ? 0 : 1)} ${unit[i]}`.trim(), rowH = cols.length > 3 ? 33 : 42;
    const verdict = (x, y, W) => { // the answer now, with a bar between cat and dog
      put(`${s.now}: ${M.dog ? s.dog : s.cat}`, x + W / 2, y + 10, CLS[M.dog], `700 17px ${sans}`, 'center', W - 4); const bx = x + 8, bw = W - 16, by = y + 26; ctx.lineCap = 'butt';
      ctx.fillStyle = hot; ctx.fillRect(bx, by, bw / 2, 7); ctx.fillStyle = line; ctx.fillRect(bx + bw / 2, by, bw / 2, 7); const kx = bx + bw * M.p; ctx.beginPath(); ctx.arc(kx, by + 3.5, 7.5, 0, 7); ctx.fillStyle = gold; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = bg; ctx.stroke();
      put(s.cat, bx, by + 20, muted, `12px ${sans}`, 'left', 0, 'ltr'); put(s.dog, bx + bw, by + 20, muted, `12px ${sans}`, 'right', 0, 'ltr'); const big = Math.round(Math.max(M.p, 1 - M.p) * 100); put(s.sure(big > 99 ? '>99' : big), x + W / 2, by + 20, text, `12.5px ${sans}`);
      if (M.real) put(s.truth(M.real[3] ? s.dog : s.cat), x + W / 2, by + 38, CLS[M.real[3]], `600 12.5px ${sans}`);
    };
    this._dots = [];
    if (card) {
      const k = Math.min(sw / 76, (sh - 40) / 48), g = this._animal(ctx, sw * 0.43, sh - 16, k, c.extra ? c : { ...c, spots: 0 }, M.p, paint); seg([8, sh - 14], [sw - 8, sh - 14], grid, 2);
      const halo = (tx, x, y, al) => { ctx.font = `600 13px ${sans}`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = bg; ctx.strokeText(tx, x, y); put(tx, x, y, gold, `600 13px ${sans}`, al); };
      const [a, b] = g.ear, d0 = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = Math.sin(d0) * 13, ny = -Math.cos(d0) * 13, sg = nx > 0 ? -1 : 1, A = [a[0] + nx * sg, a[1] + ny * sg], B2 = [b[0] + nx * sg, b[1] + ny * sg]; seg(A, B2, gold, 2.5); for (const p of [A, B2]) seg([p[0] - nx * 0.4, p[1] - ny * 0.4], [p[0] + nx * 0.4, p[1] + ny * 0.4], gold, 2.5);
      halo(`${NAME[0]}: ${val(0)}`, Math.min(A[0], B2[0]) - 10, (A[1] + B2[1]) / 2 - 6, 'right');
      const [d, e] = g.snout, y = d[1] + 9; seg([d[0], y], [e[0], y], gold, 2.5); for (const p of [d, e]) seg([p[0], y - 5], [p[0], y + 5], gold, 2.5); halo(`${NAME[2]}: ${val(2)}`, Math.min((d[0] + e[0]) / 2, sw - 70), y + 19, 'center');
      put(`${NAME[1]}: ${val(1)}`, g.body[0], g.body[1], bg, `700 13px ${sans}`);
      const bx = px + 6, bw = pw - 12, y0 = py + (wide ? sh / 2 - 142 : 6), mean = scale(cols).map((q) => q[0]); verdict(px, y0, pw); put(`${s.vec} · ${s.pull}`, px + pw / 2, y0 + 88, muted, `12.5px ${sans}`, 'center', bw);
      cols.forEach((f, i) => { // the number, and how far it pushes the answer compared with the average animal
        const yy = y0 + 102 + i * rowH, cx = bx + bw / 2, pu = v[i] * (me[f] - mean[i]), len = Math.min(1, Math.abs(pu) / 5) * (bw / 2 - 6); ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.strokeRect(bx, yy, bw, rowH - 6); put(NAME[f], rtl ? bx + bw - 9 : bx + 9, yy + 11, muted, `13px ${sans}`, rtl ? 'right' : 'left'); put(val(f), rtl ? bx + 9 : bx + bw - 9, yy + 11, gold, `600 14px ${sans}`, rtl ? 'left' : 'right');
        if (f === 4) put(`${s.weight} = ${fmt(v[i], 2)}`, rtl ? cx - 8 : cx + 8, yy + rowH - 13, muted, `600 12px ${sans}`, rtl ? 'right' : 'left'); ctx.fillStyle = CLS[pu > 0 ? 1 : 0]; ctx.fillRect(pu > 0 ? cx : cx - len, yy + rowH - 17, len, 7); ctx.fillStyle = muted; ctx.fillRect(cx - 0.75, yy + rowH - 20, 1.5, 13); });
      put(`x = (${cols.map((f) => fmt(me[f], f === 4 ? 0 : 1)).join(', ')})`, px + pw / 2, y0 + 249, text, `600 17px ui-monospace, Consolas, monospace`, 'center', bw, 'ltr'); put(s.axes(cols.length), px + pw / 2, y0 + 271, muted, `12.5px ${sans}`, 'center', bw); return;
    }
    const n = wv ? 24 : c.count, bad = wv ? wrong(cols, v) : n === 24 ? fit(cols).bad : [], R3 = [RANGE.ear, RANGE.mass, RANGE.snout], shown = DATA.slice(0, n);
    const legend = (y) => { let x = 12; for (const [d, t] of [[0, s.cats], [1, s.dogs]]) { mark(x, y, d, 5); ctx.font = `12.5px ${sans}`; put(t, x + 11, y, text, `12.5px ${sans}`, 'left', 0, 'ltr'); x += 26 + ctx.measureText(t).width; } if (bad.some(Boolean)) { ctx.save(); ctx.translate(x + 2, y); ctx.scale(0.65, 0.65); cross(0, 0); ctx.restore(); put(s.wrong, x + 13, y, text, `12.5px ${sans}`, 'left', Math.max(40, sw - x - 16), 'ltr'); } };
    if (c.view === 'one') {
      const [a, b] = R3[0], X = (q) => 26 + (q - a) / (b - a) * (sw - 52), y0 = sh - 58, stack = new Map(); seg([14, y0], [sw - 14, y0], muted, 2); for (let q = a; q <= b; q++) { seg([X(q), y0 - 4], [X(q), y0 + 4], muted, 1.5); put(String(q), X(q), y0 + 16, muted, `12px ${sans}`); }
      put(`${NAME[0]}, ${s.cm}`, sw / 2, y0 + 38, text, `600 13px ${sans}`);
      if (n === 24) { const x = X(-v[1] / v[0]); for (const [p, q, k] of [[14, x, 0], [x, sw - 14, 1]]) { ctx.globalAlpha = 0.12; ctx.fillStyle = CLS[k]; ctx.fillRect(p, 34, q - p, y0 - 34); ctx.globalAlpha = 1; } seg([x, 34], [x, y0], text, 2, [6, 4]); }
      shown.forEach((r, i) => { const k = Math.round(r[0] * 2.5), z = stack.get(k) || 0; stack.set(k, z + 1); const x = X(r[0]), y = y0 - 13 - z * 19; this._dots.push([x, y, i]); mark(x, y, r[3]); if (bad[i]) cross(x, y); });
      const x = X(c.ear), y = y0 - 13 - (stack.get(Math.round(c.ear * 2.5)) || 0) * 19; seg([x, y + 10], [x, y0], gold, 1.5, [3, 3]); own(x, y); legend(14);
    } else if (cols.length === 2) {
      const [a, b] = R3[cols[0]], [d, e] = R3[cols[1]], X = (q) => 44 + (q - a) / (b - a) * (sw - 56), Y = (q) => sh - 40 - (q - d) / (e - d) * (sh - 72), box = [44, 32, sw - 56, sh - 72];
      ctx.save(); ctx.beginPath(); ctx.rect(...box); ctx.clip();
      if (n === 24 && (v[0] || v[1])) { // colour the two sides, then the line where the score is 0
        const f = (x, y) => v[0] * x + v[1] * y + v[2], C = [[a, d], [b, d], [b, e], [a, e]], side = (k) => { const o = []; C.forEach((p, i) => { const q = C[(i + 1) % 4], fp = f(...p) * k, fq = f(...q) * k; if (fp >= 0) o.push(p); if (fp * fq < 0) { const t = fp / (fp - fq); o.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } }); return o; };
        for (const k of [1, -1]) { const o = side(k); if (o.length < 3) continue; ctx.beginPath(); o.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.closePath(); ctx.globalAlpha = 0.12; ctx.fillStyle = CLS[k > 0 ? 1 : 0]; ctx.fill(); ctx.globalAlpha = 1; }
        const L = Math.abs(v[1]) > Math.abs(v[0]) * 0.02 ? [[a, -(v[0] * a + v[2]) / v[1]], [b, -(v[0] * b + v[2]) / v[1]]] : [[-v[2] / v[0], d], [-v[2] / v[0], e]]; seg([X(L[0][0]), Y(L[0][1])], [X(L[1][0]), Y(L[1][1])], text, 2.4);
      }
      ctx.restore(); ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.strokeRect(...box); for (let q = Math.ceil(a); q <= b; q++) put(String(q), X(q), sh - 28, muted, `12px ${sans}`); for (let q = Math.ceil(d); q <= e; q += cols[1] === 1 ? 2 : 1) put(String(q), 34, Y(q), muted, `12px ${sans}`);
      put(`${NAME[cols[0]]}, ${unit[cols[0]]}`, 44 + box[2] / 2, sh - 10, text, `600 13px ${sans}`); ctx.save(); ctx.translate(12, 32 + box[3] / 2); ctx.rotate(-Math.PI / 2); put(`${NAME[cols[1]]}, ${unit[cols[1]]}`, 0, 0, text, `600 13px ${sans}`); ctx.restore();
      shown.forEach((r, i) => { const x = X(r[cols[0]]), y = Y(r[cols[1]]); this._dots.push([x, y, i]); mark(x, y, r[3]); if (bad[i]) cross(x, y); });
      const x = X(me[cols[0]]), y = Y(me[cols[1]]); seg([x, y], [x, sh - 40], gold, 1.5, [3, 3]); seg([44, y], [x, y], gold, 1.5, [3, 3]); own(x, y); legend(14);
    } else {
      const t = c.turn * Math.PI / 180, tilt = 0.38, k = Math.min(sw / 3.5, (sh - 40) / 3), N = (r) => r.slice(0, 3).map((q, i) => (q - R3[i][0]) / (R3[i][1] - R3[i][0]) * 2 - 1);
      const P = ([x, y, z]) => { const a = x * Math.cos(t) - y * Math.sin(t), b = x * Math.sin(t) + y * Math.cos(t); return [sw / 2 + a * k, sh / 2 + 14 - (z * Math.cos(tilt) + b * Math.sin(tilt)) * k, b * Math.cos(tilt) - z * Math.sin(tilt)]; };
      const xy = (p) => P(p).slice(0, 2), E = []; for (const a of [-1, 1]) for (const b of [-1, 1]) E.push([[-1, a, b], [1, a, b]], [[a, -1, b], [a, 1, b]], [[a, b, -1], [a, b, 1]]);
      for (const [p, q] of E) seg(xy(p), xy(q), grid, 1); const O = [-1, -1, -1]; [[1, -1, -1], [-1, 1, -1], [-1, -1, 1]].forEach((p, i) => { seg(xy(O), xy(p), muted, 2.6); const q = P(p.map((u, j) => (j === i ? 1.16 : u))); ctx.font = `600 13px ${sans}`; const hw = ctx.measureText(`${NAME[i]}, ${unit[i]}`).width / 2 + 4; put(`${NAME[i]}, ${unit[i]}`, Math.min(sw - hw, Math.max(hw, q[0])), q[1] - (i === 2 ? 2 : -4), text, `600 13px ${sans}`); });
      if (n === 24) { // the plane where the score is 0, cut by the cube
        const f = (p) => scoreOf([0, 1, 2], v, p.map((u, i) => R3[i][0] + (u + 1) / 2 * (R3[i][1] - R3[i][0]))), pts = []; for (const [p, q] of E) { const a = f(p), b = f(q); if (a * b < 0) pts.push(p.map((u, i) => u + (q[i] - u) * a / (a - b))); }
        if (pts.length > 2) { const S2 = pts.map(xy), m = [0, 1].map((i) => S2.reduce((a, q) => a + q[i], 0) / S2.length); S2.sort((a, b) => Math.atan2(a[1] - m[1], a[0] - m[0]) - Math.atan2(b[1] - m[1], b[0] - m[0])); ctx.beginPath(); S2.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.closePath(); ctx.globalAlpha = 0.16; ctx.fillStyle = text; ctx.fill(); ctx.globalAlpha = 0.8; ctx.strokeStyle = text; ctx.lineWidth = 1.6; ctx.stroke(); ctx.globalAlpha = 1; }
      }
      const all = [...shown.map((r, i) => [...P(N(r)), i, r]), [...P(N(me)), -1]].sort((a, b) => b[2] - a[2]);
      for (const [x, y, , i, r] of all) { const p = i < 0 ? N(me) : N(r), f = xy([p[0], p[1], -1]); if (i < 0) { seg([x, y], f, gold, 1.5, [3, 3]); own(x, y); } else { ctx.globalAlpha = 0.35; seg([x, y], f, CLS[r[3]], 1); ctx.globalAlpha = 1; this._dots.push([x, y, i]); mark(x, y, r[3]); if (bad[i]) cross(x, y); } }
      legend(14);
    }
    const mid = px + pw / 2, ay = py + (wide ? Math.min(150, sh * 0.4) : 118), mono = 'ui-monospace, Consolas, monospace', half = pw / 2; this._animal(ctx, mid - 8, ay, Math.min(pw / 78, 2.6), { ...c, spots: 0 }, M.p, paint); verdict(px, ay + 12, pw); let y = ay + 98;
    if (!wv) { put(`x = (${cols.map((i) => fmt(me[i])).join(', ')})`, mid, y, gold, `600 16px ${mono}`, 'center', pw - 8, 'ltr'); return; }
    put(s.from, px + half / 2, y, gold, `600 12px ${sans}`, 'center', half - 6); put(s.model, px + half * 1.5, y, text, `600 12px ${sans}`, 'center', half - 6); y += 21;
    [['x₁', me[0], 1, 'w₁', c.w1], ['x₂', me[2], 1, 'w₂', c.w2]].forEach(([a, q, d, b, r]) => { put(`${a} = ${fmt(q, d)}`, px + half / 2, y, gold, `600 15px ${mono}`, 'center', half, 'ltr'); put(`${b} = ${fmt(r, 2)}`, px + half * 1.5, y, text, `600 15px ${mono}`, 'center', half, 'ltr'); y += 20; }); put(`b = ${fmt(c.b, 2)}`, px + half * 1.5, y, text, `600 15px ${mono}`, 'center', half, 'ltr'); y += 23;
    put(`w₁·x₁ + w₂·x₂ + b = ${fmt(M.sc, 2)}`, mid, y, text, `600 14px ${mono}`, 'center', pw - 6, 'ltr'); put(s.more, mid, y + 20, muted, `12px ${sans}`, 'center', pw - 6);
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfFeatures);
})();
