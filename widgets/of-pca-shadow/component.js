/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-pca-shadow> — PCA as the direction of greatest spread: turn a line through the mean of the points, project
// the points onto it, and the spread of the projections (the variance along the line) changes with the angle. The learner
// looks for the largest spread by hand, then compares with the first eigenvector of the covariance matrix.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-pca-shadow';

const DEFAULT_CONFIG = Object.freeze({ data: 'five', angle: 0, showCalc: true });
const SETS = {
  five: [['A', 0, 0], ['B', 1, 2], ['C', 3, 1], ['D', 5, 4], ['E', 6, 3]],
  diagonal: [['A', 1, 2], ['B', 2, 1], ['C', 3, 3], ['D', 4, 5], ['E', 5, 4]],
  falling: [['A', 1, 5], ['B', 2, 3], ['C', 3, 4], ['D', 4, 1], ['E', 5, 2]],
};

// Pure maths. The covariance divides by n, as in the course.
function stats(pts) {
  const n = pts.length, mx = pts.reduce((s, p) => s + p[1], 0) / n, my = pts.reduce((s, p) => s + p[2], 0) / n;
  const c = pts.map((p) => [p[0], p[1] - mx, p[2] - my]);
  const cxx = c.reduce((s, p) => s + p[1] * p[1], 0) / n, cyy = c.reduce((s, p) => s + p[2] * p[2], 0) / n, cxy = c.reduce((s, p) => s + p[1] * p[2], 0) / n;
  const tr = cxx + cyy, root = Math.sqrt((cxx - cyy) ** 2 + 4 * cxy * cxy), l1 = (tr + root) / 2, l2 = (tr - root) / 2;
  const best = ((Math.atan2(l1 - cxx, cxy) * 180 / Math.PI) % 180 + 180) % 180;
  return { mx, my, c, cxx, cyy, cxy, tr, l1, l2, best };
}
const dir = (deg) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
const spread = (st, deg) => { const [a, b] = dir(deg); return a * a * st.cxx + 2 * a * b * st.cxy + b * b * st.cyy; };

const I18N = {
  en: {
    title: 'The direction of greatest spread (PCA)',
    hint: 'Turn the line: drag it on the picture or move the slider. Every point is projected onto the line. Find the angle where the projections are spread the most.',
    data: 'Points', sets: { five: 'five points A–E', diagonal: 'along the diagonal', falling: 'falling to the right' },
    angle: 'Angle of the line', find: 'Show the best direction', reset: 'Start again', showCalc: 'Show the calculation',
    spread: 'spread of the projections', kept: 'kept', best: 'your best so far', shadow: 'the projection alone: one number per point', trace: 'spread at each angle you tried',
    won: 'this is the direction of greatest spread: the main component', near: 'very close, keep turning a little', worst: 'the smallest spread: almost everything is lost', far: 'keep looking',
    calcTitle: 'The calculation',
    s1: 'Centre', s2: 'Covariance', s3: 'Direction', s4: 'Projection of A', s5: 'Spread', s6: 'Kept', s7: 'Largest possible', total: 'total', hidden: 'find it by hand first, or press the button',
  },
  ru: {
    title: 'Направление наибольшего разброса (PCA)',
    hint: 'Поворачивайте прямую: тяните её на рисунке или двигайте ползунок. Каждая точка проецируется на прямую. Найдите угол, при котором проекции разбросаны сильнее всего.',
    data: 'Точки', sets: { five: 'пять точек A–E', diagonal: 'вдоль диагонали', falling: 'убывают вправо' },
    angle: 'Угол прямой', find: 'Показать лучшее направление', reset: 'Начать заново', showCalc: 'Показать вычисление',
    spread: 'разброс проекций', kept: 'сохранено', best: 'ваш лучший результат', shadow: 'только проекция: одно число на точку', trace: 'разброс при каждом испробованном угле',
    won: 'это направление наибольшего разброса — главная компонента', near: 'очень близко, поверните ещё немного', worst: 'наименьший разброс: почти всё потеряно', far: 'ищите дальше',
    calcTitle: 'Вычисление',
    s1: 'Центрирование', s2: 'Ковариация', s3: 'Направление', s4: 'Проекция точки A', s5: 'Разброс', s6: 'Сохранено', s7: 'Наибольший возможный', total: 'всего', hidden: 'сначала найдите вручную или нажмите кнопку',
  },
};

const fmt = (n, d = 2) => { const s = Number(n).toFixed(d); return s === `-${(0).toFixed(d)}` ? (0).toFixed(d) : s.replace('-', '−'); };
const par = (n, d = 2) => (n < 0 ? `(${fmt(n, d)})` : fmt(n, d));

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; } h3 { font-size: 0.9rem; margin: 10px 0 4px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .plots { display: grid; grid-template-columns: 1.7fr 1fr; gap: 10px; align-items: start; }
  @container (max-width: 560px) { .plots, .controls { grid-template-columns: 1fr !important; } }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  canvas.main { cursor: grab; touch-action: none; } canvas.main.drag { cursor: grabbing; }
  .controls { display: grid; grid-template-columns: 1fr 1.7fr; gap: 10px; margin-block-start: 10px; align-items: end; }
  .buttons { display: flex; gap: 6px 12px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 4px; font-size: 0.9rem; } label.check { grid-template-columns: auto 1fr; align-items: center; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  select, button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; }
  button { cursor: pointer; }
  .readout { margin-block-start: 8px; font-family: ui-monospace, Consolas, monospace; color: var(--accent-2, #f9c74f); display: flex; gap: 4px 16px; flex-wrap: wrap; }
  .readout .state { color: var(--text-muted, #9aa4b2); } .readout .state.ok { color: var(--ok, #43aa8b); font-weight: 700; }
  .calc ol { margin: 0; padding-inline-start: 20px; display: grid; gap: 4px; font-size: 0.85rem; }
  .calc code { font-family: ui-monospace, Consolas, monospace; } .calc b { font-weight: 600; }
`;

class OfPcaShadow extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._anim = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._start(); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { this._stop(); if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; this._stop(); if (name === 'config') { this._cfg = this._parseConfig(n); this._start(); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; if (!SETS[cfg.data]) cfg.data = DEFAULT_CONFIG.data; cfg.angle = Number.isFinite(cfg.angle) ? ((cfg.angle % 180) + 180) % 180 : 0; return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _start() { this._st = stats(SETS[this._cfg.data]); this._seen = new Set(); this._revealed = false; this._bestSeen = 0; this._visit(this._cfg.angle); }
  _visit(a) { this._seen.add(Math.round(a) % 180); const v = spread(this._st, a); if (v > this._bestSeen) this._bestSeen = v; if (v >= this._st.l1 * 0.9995) this._revealed = true; }
  _setAngle(a) { const next = ((a % 180) + 180) % 180, prev = this._cfg.angle; let d = next - prev; if (d > 90) d -= 180; if (d < -90) d += 180; const n = Math.ceil(Math.abs(d)); for (let i = 1; i < n; i++) this._visit(((prev + d * i / n) % 180 + 180) % 180); this._cfg.angle = next; this._visit(next); this._sync(); this._scheduleDraw(); }
  _sync() { const i = this.shadowRoot.querySelector('input[name="angle"]'); if (i) { i.value = this._cfg.angle; this.shadowRoot.querySelector('output[name="angle"]').textContent = `${fmt(this._cfg.angle, 1)}°`; } }
  _stop() { if (this._anim) { clearInterval(this._anim); this._anim = null; } }
  _find() { // turn the line to the best angle in small steps, so the spread is seen growing
    this._stop(); const to = this._st.best; let d = to - this._cfg.angle; if (d > 90) d -= 180; if (d < -90) d += 180; const from = this._cfg.angle, n = Math.max(1, Math.ceil(Math.abs(d) / 1.5)); let i = 0;
    this._anim = setInterval(() => { i++; this._setAngle(i >= n ? to : from + d * i / n); if (i >= n) { this._stop(); this._emit(); } }, 25);
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="plots"><canvas class="main" aria-label="${s.title}" role="img"></canvas><canvas class="trace" aria-label="${s.trace}" role="img"></canvas></div>
      <div class="readout" aria-live="polite"><span class="r-spread"></span><span class="r-kept"></span><span class="r-best"></span><span class="state"></span></div>
      <div class="controls">
        <label><span>${s.data}</span><select name="data">${Object.keys(SETS).map((k) => `<option value="${k}" ${c.data === k ? 'selected' : ''}>${s.sets[k]}</option>`).join('')}</select></label>
        <label><span class="row"><span>${s.angle}</span><output name="angle"></output></span><input type="range" name="angle" min="0" max="180" step="1" value="${c.angle}"></label>
      </div>
      <div class="buttons"><button type="button" name="find">${s.find}</button><button type="button" name="reset">${s.reset}</button><label class="check"><input type="checkbox" name="showCalc" ${c.showCalc ? 'checked' : ''}><span>${s.showCalc}</span></label></div>
      <div class="calc" ${c.showCalc ? '' : 'hidden'}><h3>${s.calcTitle}</h3><ol></ol></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="find"]').addEventListener('click', () => this._find());
    this.shadowRoot.querySelector('button[name="reset"]').addEventListener('click', () => { this._stop(); this._cfg.angle = 0; this._start(); this._sync(); this._scheduleDraw(); this._emit(); });
    const canvas = this.shadowRoot.querySelector('canvas.main');
    const turn = (e) => { const r = canvas.getBoundingClientRect(), g = this._geo; if (!g) return; const dx = e.clientX - r.left - g.cx, dy = g.cy - (e.clientY - r.top); if (Math.hypot(dx, dy) > 6) this._setAngle(Math.atan2(dy, dx) * 180 / Math.PI); };
    canvas.addEventListener('pointerdown', (e) => { this._stop(); canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); turn(e); this._emit(); });
    canvas.addEventListener('pointermove', (e) => { if (canvas.classList.contains('drag')) { turn(e); this._emit(); } });
    for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => canvas.classList.remove('drag'));
    this._sync(); this._scheduleDraw();
  }
  _onInput(e) {
    const { name, value, checked } = e.target; this._stop();
    if (name === 'showCalc') { this._cfg.showCalc = checked; this.shadowRoot.querySelector('.calc').hidden = !checked; }
    else if (name === 'data') { this._cfg.data = value; this._cfg.angle = 0; this._start(); this._sync(); }
    else this._setAngle(Number(value) === 180 ? 179.9 : Number(value));
    this._scheduleDraw(); this._emit();
  }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _setup(canvas, ratio) { const dpr = window.devicePixelRatio || 1, w = Math.max(180, canvas.clientWidth || 320), h = Math.round(w * ratio); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`; const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h }; }
  _draw() {
    const main = this.shadowRoot.querySelector('canvas.main'); if (!main) return;
    const s = I18N[this._lang], st = this._st, a = this._cfg.angle, [vx, vy] = dir(a), v = spread(st, a), share = v / st.tr;
    const css = getComputedStyle(this), col = (n, fb) => css.getPropertyValue(n).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), grid = col('--border', '#2a323d'), acc = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), hot = col('--accent-3', '#f3722c'), ok = col('--ok', '#43aa8b');
    const won = v >= st.l1 * 0.9995, line = won ? ok : gold;
    { // the plane, the line and the projections; below it the projection alone
      const { ctx, w, h } = this._setup(main, 0.82), strip = 58, u = Math.min(w / 9.4, (h - strip) / 7.6), cx = w / 2, cy = (h - strip) / 2, X = (x) => cx + x * u, Y = (y) => cy - y * u;
      this._geo = { cx, cy };
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h - strip); ctx.clip();
      ctx.strokeStyle = grid; ctx.lineWidth = 1;
      for (let i = -9; i <= 9; i++) { ctx.beginPath(); ctx.moveTo(X(i), 0); ctx.lineTo(X(i), h - strip); ctx.moveTo(0, Y(i)); ctx.lineTo(w, Y(i)); ctx.stroke(); }
      ctx.strokeStyle = line; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X(-12 * vx), Y(-12 * vy)); ctx.lineTo(X(12 * vx), Y(12 * vy)); ctx.stroke();
      for (const [, x, y] of st.c) { const z = x * vx + y * vy; ctx.strokeStyle = muted; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(z * vx), Y(z * vy)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = hot; ctx.beginPath(); ctx.arc(X(z * vx), Y(z * vy), 5, 0, Math.PI * 2); ctx.fill(); }
      ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const [n, x, y] of st.c) { ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(X(x), Y(y), 7, 0, Math.PI * 2); ctx.fill(); const side = x * -vy + y * vx >= 0 ? 1 : -1; ctx.fillStyle = text; ctx.fillText(n, X(x) - vy * side * 17, Y(y) - vx * side * 17); }
      ctx.strokeStyle = text; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy); ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5); ctx.stroke();
      ctx.restore();
      const y0 = h - 16; ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(s.shadow, 8, h - strip + 10);
      ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(-4.5), y0); ctx.lineTo(X(4.5), y0); ctx.stroke();
      ctx.textAlign = 'center'; ctx.font = 'bold 11px system-ui, sans-serif'; const placed = [];
      for (const [n, x, y] of [...st.c].sort((p, q) => (p[1] * vx + p[2] * vy) - (q[1] * vx + q[2] * vy))) { const px = X(x * vx + y * vy); ctx.fillStyle = hot; ctx.beginPath(); ctx.arc(px, y0, 5, 0, Math.PI * 2); ctx.fill(); let lx = px; if (placed.length && lx - placed[placed.length - 1] < 11) lx = placed[placed.length - 1] + 11; placed.push(lx); ctx.fillStyle = text; ctx.fillText(n, lx, y0 - 14); }
    }
    { // the spread at every angle tried so far
      const { ctx, w, h } = this._setup(this.shadowRoot.querySelector('canvas.trace'), 1.0), L = 30, B = 26, T = 26, X = (d) => L + d / 180 * (w - L - 10), top = st.tr * 1.02, Y = (q) => h - B - q / top * (h - B - T);
      ctx.font = '11px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.fillStyle = muted; ctx.textAlign = 'left'; ctx.fillText(s.trace, 6, 11, w - 12);
      ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.textAlign = 'right';
      for (let q = 0; q <= top; q += top > 5 ? 2 : 1) { ctx.beginPath(); ctx.moveTo(L, Y(q)); ctx.lineTo(w - 10, Y(q)); ctx.stroke(); ctx.fillText(String(q), L - 6, Y(q)); }
      ctx.textAlign = 'center'; for (const d of [0, 45, 90, 135, 180]) ctx.fillText(`${d}°`, Math.min(X(d), w - 14), h - B + 13);
      ctx.fillStyle = acc; for (const d of this._seen) { ctx.beginPath(); ctx.arc(X(d), Y(spread(st, d)), 2, 0, Math.PI * 2); ctx.fill(); }
      if (this._revealed) { ctx.strokeStyle = ok; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(L, Y(st.l1)); ctx.lineTo(w - 10, Y(st.l1)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = ok; ctx.textAlign = 'right'; ctx.fillText(`λ₁ = ${fmt(st.l1)}`, w - 10, Y(st.l1) - 8); }
      ctx.fillStyle = line; ctx.strokeStyle = text; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X(a), Y(v), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    const q = (k) => this.shadowRoot.querySelector(k), pct = (x) => `${(100 * x).toFixed(1)}%`;
    q('.r-spread').textContent = `${s.spread} = ${fmt(v)}`; q('.r-kept').textContent = `${s.kept} ${pct(share)}`; q('.r-best').textContent = `${s.best}: ${fmt(this._bestSeen)}`;
    q('.state').textContent = won ? s.won : v > st.l1 * 0.985 ? s.near : v < st.l2 + 0.02 * st.tr ? s.worst : s.far; q('.state').classList.toggle('ok', won);
    const A = st.c[0];
    q('.calc ol').innerHTML = [
      [s.s1, `(x − ${fmt(st.mx, 0)}, y − ${fmt(st.my, 0)}):  ${st.c.map(([n, x, y]) => `${n}(${fmt(x, 0)}, ${fmt(y, 0)})`).join('  ')}`],
      [s.s2, `cxx = ${fmt(st.cxx)},  cxy = ${fmt(st.cxy)},  cyy = ${fmt(st.cyy)};  ${s.total} = cxx + cyy = ${fmt(st.tr)}`],
      [s.s3, `v = (cos ${fmt(a, 1)}°, sin ${fmt(a, 1)}°) = (${fmt(vx)}, ${fmt(vy)})`],
      [s.s4, `z = ${par(A[1], 0)}·${par(vx)} + ${par(A[2], 0)}·${par(vy)} = ${fmt(A[1] * vx + A[2] * vy)}`],
      [s.s5, `( ${st.c.map(([, x, y]) => `${par(x * vx + y * vy)}²`).join(' + ')} ) / ${st.c.length} = ${fmt(v)}`],
      [s.s6, `${fmt(v)} / ${fmt(st.tr)} = ${pct(share)}`],
      [s.s7, this._revealed ? `λ₁ = ${fmt(st.l1)}  (${fmt(st.best, 1)}°, ${pct(st.l1 / st.tr)});  λ₂ = ${fmt(st.l2)}` : s.hidden],
    ].map(([k, t]) => `<li><b>${k}.</b> <code>${t}</code></li>`).join('');
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfPcaShadow);
})();
