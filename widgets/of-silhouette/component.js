/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-silhouette> — friends or neighbours? Five draggable points in two clusters. Silhouette mode: the average
// distance a from the chosen point to its own cluster, the average distance b to the other one, s = (b − a)/max(a, b),
// and s of every point as a bar. k-means mode: one round on the same points by hand, with the distance table and J.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-silhouette';

// points: "x,y;x,y;…" · clusters: one digit (1 or 2) per point · centres: "x,y;x,y" for the k-means round
const DEFAULT_CONFIG = Object.freeze({ mode: 'silhouette', points: '0,0;1,2;3,1;5,4;6,3', clusters: '11122', selected: 'B', centres: '1,1;5,5', showCalc: true });
const XM = 8, YM = 6, MAX = 8, NAMES = 'ABCDEFGH';

const parsePairs = (str) => str.split(';').map((p) => p.split(',').map(Number)).filter((p) => p.length === 2 && p.every(Number.isFinite)).map(([x, y]) => [Math.max(0, Math.min(XM, x)), Math.max(0, Math.min(YM, y))]);
const pairs = (list) => list.map((p) => p.map((v) => Math.round(v * 100) / 100).join(',')).join(';');
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

// Pure maths. A point alone in its cluster has s = 0 by convention; with one cluster s is not defined.
function silhouette(P, C, i) {
  const own = [], other = [];
  P.forEach((p, j) => { if (j !== i) (C[j] === C[i] ? own : other).push([j, dist(P[i], p)]); });
  if (!other.length) return { own, other, a: null, b: null, s: null };
  const b = mean(other.map((o) => o[1])); if (!own.length) return { own, other, a: null, b, s: 0 };
  const a = mean(own.map((o) => o[1])), m = Math.max(a, b); return { own, other, a, b, s: m > 0 ? (b - a) / m : 0 };
}

const I18N = {
  en: {
    title: 'Friends or neighbours? (silhouette)',
    hint: 'Drag a point. Solid lines go to its friends (own cluster), dashed lines to its neighbours (the other cluster). Neighbours closer than friends: s falls below zero.',
    hintK: 'One round of k-means. Assign gives every point to its nearest centre; Move puts every centre at the average of its points. Points and centres can be dragged.',
    mode: 'What to compute', modes: { silhouette: 'silhouette', kmeans: 'one round of k-means' },
    point: 'Point', x: 'its x', y: 'its y', swap: 'Move it to the other cluster', reset: 'Reset', assign: 'Assign', move: 'Move the centres', showCalc: 'Show the calculation',
    bars: 'silhouette of every point', avg: 'average',
    good: 'fits its cluster', border: 'on the border between the clusters', wrong: 'probably in the wrong cluster', alone: 'alone in its cluster: s = 0 by agreement', one: 'only one cluster: nothing to compare with',
    calcTitle: 'The calculation', a: 'a, friends', b: 'b, neighbours', s: 's',
    jNote: 'J, the sum of squared distances', table: 'distance to each centre', cluster: 'cluster', next: 'next', done: 'no point changed its cluster: k-means stops', to: 'to', newC: 'new',
  },
  ru: {
    title: 'Друзья или соседи? (силуэт)',
    hint: 'Перетащите точку. Сплошные линии ведут к друзьям (свой кластер), пунктирные — к соседям (другой кластер). Соседи ближе друзей — s падает ниже нуля.',
    hintK: 'Одна итерация k-средних. «Назначить» отдаёт точку ближайшему центру, «Сдвинуть центры» ставит центр в среднее его точек. Точки и центры можно перетаскивать.',
    mode: 'Что вычислить', modes: { silhouette: 'силуэт', kmeans: 'одна итерация k-средних' },
    point: 'Точка', x: 'её x', y: 'её y', swap: 'Перенести в другой кластер', reset: 'Сброс', assign: 'Назначить', move: 'Сдвинуть центры', showCalc: 'Показать вычисление',
    bars: 'силуэт каждой точки', avg: 'среднее',
    good: 'хорошо подходит своему кластеру', border: 'на границе между кластерами', wrong: 'вероятно, не в своём кластере', alone: 'одна в своём кластере: s = 0 по договорённости', one: 'только один кластер: не с чем сравнивать',
    calcTitle: 'Вычисление', a: 'a, друзья', b: 'b, соседи', s: 's',
    jNote: 'J, сумма квадратов расстояний', table: 'расстояние до каждого центра', cluster: 'кластер', next: 'далее', done: 'ни одна точка не сменила кластер: k-средних останавливается', to: 'до', newC: 'новый',
  },
};

const fmt = (n, d = 2) => { const s = Number(n).toFixed(d); return s === `-${(0).toFixed(d)}` ? (0).toFixed(d) : s.replace('-', '−'); };
const short = (n) => String(Math.round(n * 100) / 100);

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; } h3 { font-size: 0.9rem; margin: 10px 0 4px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .plots { display: grid; grid-template-columns: 1.7fr 1fr; gap: 10px; align-items: start; }
  .controls { display: grid; grid-template-columns: 1.4fr 0.7fr 1fr 1fr; gap: 10px; margin-block-start: 10px; align-items: end; }
  @container (max-width: 560px) { .plots { grid-template-columns: 1fr; } .controls { grid-template-columns: 1fr 1fr; } }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  canvas.main { touch-action: none; }
  .buttons { display: flex; gap: 6px 12px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 4px; font-size: 0.9rem; } label.check { grid-template-columns: auto 1fr; align-items: center; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  select, button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; min-inline-size: 0; }
  button { cursor: pointer; } button.next { border-color: var(--accent, #5a8af0); } button:disabled { opacity: 0.45; cursor: default; }
  .readout { margin-block-start: 8px; font-family: ui-monospace, Consolas, monospace; color: var(--accent-2, #f9c74f); display: flex; gap: 4px 16px; flex-wrap: wrap; }
  .readout .state { color: var(--text-muted, #9aa4b2); } .readout .state.ok { color: var(--ok, #43aa8b); font-weight: 700; } .readout .state.bad { color: var(--danger, #f94144); font-weight: 700; }
  .calc ol { margin: 0; padding-inline-start: 20px; display: grid; gap: 4px; font-size: 0.85rem; }
  .calc code { font-family: ui-monospace, Consolas, monospace; } .calc b { font-weight: 600; }
  table { border-collapse: collapse; font-size: 0.85rem; font-variant-numeric: tabular-nums; inline-size: 100%; } caption { text-align: start; color: var(--text-muted, #9aa4b2); padding-block-end: 4px; }
  th, td { border-block-end: 1px solid var(--border, #2a323d); padding: 4px 6px; text-align: start; } td.min { color: var(--ok, #43aa8b); font-weight: 700; }
`;

class OfSilhouette extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._load(); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._cfg = this._parseConfig(n); this._load(); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try {
      const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      const n = parsePairs(cfg.points).length;
      if (n < 2 || n > MAX || !new RegExp(`^[12]{${n}}$`).test(cfg.clusters)) { cfg.points = DEFAULT_CONFIG.points; cfg.clusters = DEFAULT_CONFIG.clusters; }
      if (parsePairs(cfg.centres).length !== 2) cfg.centres = DEFAULT_CONFIG.centres;
      if (cfg.mode !== 'kmeans') cfg.mode = 'silhouette';
      if (cfg.selected.length !== 1 || !NAMES.slice(0, parsePairs(cfg.points).length).includes(cfg.selected)) cfg.selected = 'A';
      return cfg;
    } catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _load() { const c = this._cfg; this._P = parsePairs(c.points); this._C = [...c.clusters].map(Number); this._M = parsePairs(c.centres); this._i = NAMES.indexOf(c.selected); this._startRound(); }
  _startRound() { this._A = this._P.map(() => 0); this._phase = 'assign'; this._done = false; this._log = []; }
  _save() { const c = this._cfg; c.points = pairs(this._P); c.clusters = this._C.join(''); c.centres = pairs(this._M); c.selected = NAMES[this._i]; }
  _J() { return this._P.reduce((s, p, i) => s + dist(p, this._M[this._A[i] - 1]) ** 2, 0); }
  _assign() { let changed = 0; this._P.forEach((p, i) => { const k = dist(p, this._M[0]) <= dist(p, this._M[1]) ? 1 : 2; if (k !== this._A[i]) changed++; this._A[i] = k; }); this._done = changed === 0; this._phase = 'move'; this._log.push(this._J()); }
  _move() { [1, 2].forEach((k) => { const own = this._P.filter((_, i) => this._A[i] === k); if (own.length) this._M[k - 1] = [mean(own.map((p) => p[0])), mean(own.map((p) => p[1]))]; }); this._phase = 'assign'; this._log.push(this._J()); }
  _render() {
    const s = I18N[this._lang], c = this._cfg, k = c.mode === 'kmeans';
    const slider = (n, label, max, v) => `<label><span class="row"><span>${label}</span><output name="${n}">${short(v)}</output></span><input type="range" name="${n}" min="0" max="${max}" step="0.1" value="${v}"></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${k ? s.hintK : s.hint}</p>
      <div class="plots"><canvas class="main" aria-label="${s.title}" role="img"></canvas>${k ? '<div class="table"></div>' : `<canvas class="bars" aria-label="${s.bars}" role="img"></canvas>`}</div>
      <div class="readout" aria-live="polite"><span class="r-a"></span><span class="r-b"></span><span class="r-s"></span><span class="state"></span></div>
      <div class="controls">
        <label><span>${s.mode}</span><select name="mode">${['silhouette', 'kmeans'].map((m) => `<option value="${m}" ${c.mode === m ? 'selected' : ''}>${s.modes[m]}</option>`).join('')}</select></label>
        <label><span>${s.point}</span><select name="selected">${this._P.map((_, i) => `<option value="${NAMES[i]}" ${i === this._i ? 'selected' : ''}>${NAMES[i]}</option>`).join('')}</select></label>
        ${slider('px', s.x, XM, this._P[this._i][0])}${slider('py', s.y, YM, this._P[this._i][1])}
      </div>
      <div class="buttons">${k ? `<button type="button" name="assign">${s.assign}</button><button type="button" name="move">${s.move}</button>` : `<button type="button" name="swap">${s.swap}</button>`}<button type="button" name="reset">${s.reset}</button><label class="check"><input type="checkbox" name="showCalc" ${c.showCalc ? 'checked' : ''}><span>${s.showCalc}</span></label></div>
      <div class="calc" ${c.showCalc ? '' : 'hidden'}><h3>${s.calcTitle}</h3><ol></ol></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    const on = (n, fn) => { const b = this.shadowRoot.querySelector(`button[name="${n}"]`); if (b) b.addEventListener('click', () => { fn(); this._scheduleDraw(); this._emit(); }); };
    on('swap', () => { this._C[this._i] = 3 - this._C[this._i]; this._save(); });
    // the round is not part of the config: a snippet copied half-way still starts from the learner's own centres
    on('assign', () => this._assign()); on('move', () => this._move());
    on('reset', () => { const { mode, showCalc } = this._cfg; this._cfg = { ...this._parseConfig(this.getAttribute('config')), mode, showCalc }; this._load(); this._sync(); });
    const canvas = this.shadowRoot.querySelector('canvas.main'); let grab = null;
    const at = (e) => { const r = canvas.getBoundingClientRect(), g = this._geo; return [(e.clientX - r.left - g.x0) / g.u, (g.y0 - (e.clientY - r.top)) / g.u]; };
    const near = (p) => { const all = [...this._P.map((q, i) => ({ q, i })), ...(k ? this._M.map((q, m) => ({ q, m })) : [])].map((o) => ({ ...o, d: dist(o.q, p) })).sort((a, b) => a.d - b.d)[0]; return all.d * this._geo.u < 24 ? all : null; };
    canvas.addEventListener('pointerdown', (e) => { grab = near(at(e)); if (!grab) return; e.preventDefault(); canvas.setPointerCapture(e.pointerId); if (grab.i !== undefined) { this._i = grab.i; this._cfg.selected = NAMES[this._i]; this._sync(); this._scheduleDraw(); this._emit(); } });
    canvas.addEventListener('pointermove', (e) => {
      if (!grab) { canvas.style.cursor = near(at(e)) ? 'grab' : 'default'; return; }
      const p = at(e), q = [Math.max(0, Math.min(XM, Math.round(p[0] * 10) / 10)), Math.max(0, Math.min(YM, Math.round(p[1] * 10) / 10))];
      if (dist(q, grab.m !== undefined ? this._M[grab.m] : this._P[this._i]) < 0.05) return;
      if (grab.m !== undefined) { this._M[grab.m] = q; this._startRound(); this._save(); } else this._setPoint(q);
      this._sync(); this._scheduleDraw(); this._emit();
    });
    for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { grab = null; });
    this._scheduleDraw();
  }
  _setPoint(q) { this._P[this._i] = q; if (this._cfg.mode === 'kmeans') this._startRound(); this._save(); }
  _sync() { const f = (n) => this.shadowRoot.querySelector(`[name="${n}"]:not(output)`), p = this._P[this._i]; f('selected').value = NAMES[this._i]; [['px', p[0]], ['py', p[1]]].forEach(([n, v]) => { f(n).value = v; this.shadowRoot.querySelector(`output[name="${n}"]`).textContent = short(v); }); }
  _onInput(e) {
    const { name, value, checked } = e.target;
    if (name === 'showCalc') { this._cfg.showCalc = checked; this.shadowRoot.querySelector('.calc').hidden = !checked; }
    else if (name === 'mode') { this._cfg.mode = value; this._M = parsePairs(this._cfg.centres); this._startRound(); this._render(); this.shadowRoot.querySelector('select[name="mode"]').focus(); }
    else { if (name === 'selected') { this._i = NAMES.indexOf(value); this._cfg.selected = value; } else { const p = [...this._P[this._i]]; p[name === 'px' ? 0 : 1] = Number(value); this._setPoint(p); } this._sync(); }
    this._scheduleDraw(); this._emit();
  }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _setup(canvas, ratio) { const dpr = window.devicePixelRatio || 1, w = Math.max(180, canvas.clientWidth || 320), h = Math.round(w * ratio); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`; const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h }; }
  _draw() {
    const main = this.shadowRoot.querySelector('canvas.main'); if (!main) return;
    const s = I18N[this._lang], km = this._cfg.mode === 'kmeans', P = this._P, i = this._i, q = (k) => this.shadowRoot.querySelector(k);
    const css = getComputedStyle(this), col = (n, fb) => css.getPropertyValue(n).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), grid = col('--border', '#2a323d'), COL = [muted, col('--accent', '#5a8af0'), col('--accent-3', '#f3722c')], bad = col('--danger', '#f94144'), gold = col('--accent-2', '#f9c74f'), bg = col('--bg', '#0f1216');
    const lab = km ? this._A : this._C, S = km ? null : silhouette(P, this._C, i);
    const { ctx, w, h } = this._setup(main, 0.78), u = Math.min((w - 44) / XM, (h - 40) / YM), x0 = (w - XM * u) / 2 + 6, y0 = (h + YM * u) / 2 - 6, X = (x) => x0 + x * u, Y = (y) => y0 - y * u;
    this._geo = { x0, y0, u };
    ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let x = 0; x <= XM; x++) { ctx.beginPath(); ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x), Y(YM)); ctx.stroke(); ctx.fillText(String(x), X(x), Y(0) + 11); }
    for (let y = 0; y <= YM; y++) { ctx.beginPath(); ctx.moveTo(X(0), Y(y)); ctx.lineTo(X(XM), Y(y)); ctx.stroke(); if (y) ctx.fillText(String(y), X(0) - 10, Y(y)); }
    const link = (p, r, c, dash) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.lineTo(X(r[0]), Y(r[1])); ctx.stroke(); ctx.setLineDash([]); };
    const tag = (p, r, note) => { const mx = (X(p[0]) + X(r[0])) / 2, my = (Y(p[1]) + Y(r[1])) / 2; ctx.font = '11px system-ui, sans-serif'; const tw = ctx.measureText(note).width + 6; ctx.fillStyle = bg; ctx.fillRect(mx - tw / 2, my - 8, tw, 16); ctx.fillStyle = text; ctx.fillText(note, mx, my); };
    if (km) P.forEach((p, j) => { if (lab[j]) link(p, this._M[lab[j] - 1], COL[lab[j]], []); });
    else { for (const [j] of S.other) link(P[i], P[j], COL[lab[j]], [6, 5]); for (const [j] of S.own) link(P[i], P[j], COL[lab[i]], []); for (const [j, d] of [...S.other, ...S.own]) if (d * u > 70) tag(P[i], P[j], fmt(d)); }
    P.forEach((p, j) => { ctx.fillStyle = COL[lab[j]]; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 12, 0, Math.PI * 2); ctx.fill(); if (j === i) { ctx.strokeStyle = text; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 15, 0, Math.PI * 2); ctx.stroke(); } ctx.fillStyle = bg; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillText(NAMES[j], X(p[0]), Y(p[1])); });
    if (km) { this._M.forEach((m, k) => { const r = 9; ctx.strokeStyle = COL[k + 1]; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(m[0]) - r, Y(m[1]) - r); ctx.lineTo(X(m[0]) + r, Y(m[1]) + r); ctx.moveTo(X(m[0]) + r, Y(m[1]) - r); ctx.lineTo(X(m[0]) - r, Y(m[1]) + r); ctx.stroke(); ctx.fillStyle = text; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.fillText(`C${k + 1}`, X(m[0]) + 20, Y(m[1]) - 12); }); this._drawRound(s, q); return; }

    const all = P.map((_, j) => silhouette(P, this._C, j).s), avg = all.every((v) => v !== null) ? mean(all) : null;
    { // one bar per point, from −1 to 1
      const { ctx: c, w: W, h: H } = this._setup(q('canvas.bars'), 1.32), T = 30, rowH = (H - T - 30) / (P.length + 1), L = 26, Z = (v) => L + (v + 1) / 2 * (W - L - 40);
      c.font = '11px system-ui, sans-serif'; c.textBaseline = 'middle'; c.fillStyle = muted; c.textAlign = 'left'; c.fillText(s.bars, 6, 12, W - 12);
      c.lineWidth = 1; c.textAlign = 'center'; for (const v of [-1, 0, 1]) { c.strokeStyle = v ? grid : muted; c.beginPath(); c.moveTo(Z(v), T); c.lineTo(Z(v), H - 22); c.stroke(); c.fillText(fmt(v, 0), Z(v), H - 11); }
      const bar = (y, name, v, color, bold) => { c.textAlign = 'left'; c.fillStyle = text; c.font = `${bold ? 'bold ' : ''}13px system-ui, sans-serif`; c.fillText(name, 6, y); if (v === null) return; c.fillStyle = v < 0 ? bad : color; const a = Z(Math.min(0, v)), b = Z(Math.max(0, v)); c.fillRect(a, y - rowH * 0.28, Math.max(1.5, b - a), rowH * 0.56); c.fillStyle = text; c.font = '12px system-ui, sans-serif'; c.fillText(fmt(v), b + 5, y); };
      P.forEach((_, j) => bar(T + rowH * (j + 0.5), NAMES[j], all[j], COL[this._C[j]], j === i));
      bar(T + rowH * (P.length + 0.5), 'Ø', avg, gold, false);
    }
    const n = NAMES[i], v = S.s;
    q('.r-a').textContent = S.a === null ? '' : `a = ${fmt(S.a, 3)}`; q('.r-b').textContent = S.b === null ? '' : `b = ${fmt(S.b, 3)}`; q('.r-s').textContent = v === null ? '' : `s(${n}) = ${fmt(v, 3)}`;
    const st = q('.state'), clear = v !== null && S.a !== null; st.textContent = (v === null ? s.one : !clear ? s.alone : `${n}: ${v < -0.1 ? s.wrong : v < 0.1 ? s.border : s.good}`) + (avg === null ? '' : `  ·  ${s.avg} ${fmt(avg, 3)}`); st.classList.toggle('ok', clear && v >= 0.1); st.classList.toggle('bad', clear && v < -0.1);
    const sum = (list) => `(${list.map(([, d]) => fmt(d, 3)).join(' + ')}) / ${list.length}`, li = (k, t) => `<li><b>${k}.</b> <code>${t}</code></li>`;
    const ds = [...S.own, ...S.other].map(([j, d]) => { const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1]; return li(`d(${n}, ${NAMES[j]})`, `√(${short(Math.abs(dx))}² + ${short(Math.abs(dy))}²) = ${fmt(d, 3)}`); });
    if (S.a !== null) ds.push(li(s.a, `a = ${sum(S.own)} = ${fmt(S.a, 3)}`)); if (S.b !== null) ds.push(li(s.b, `b = ${sum(S.other)} = ${fmt(S.b, 3)}`));
    if (clear) ds.push(li(s.s, `s = (b − a) / max(a, b) = (${fmt(S.b, 3)} − ${fmt(S.a, 3)}) / ${fmt(Math.max(S.a, S.b), 3)} = ${fmt(v, 3)}`));
    q('.calc ol').innerHTML = ds.join('');
  }
  _drawRound(s, q) {
    const P = this._P, M = this._M, A = this._A, has = A[0] > 0, c = M.map((m) => `(${m.map((v) => fmt(v)).join(', ')})`);
    q('.table').innerHTML = `<table><caption>${s.table}</caption><thead><tr><th>${s.point}</th><th>${s.to} C1</th><th>${s.to} C2</th><th>${s.cluster}</th></tr></thead><tbody>${P.map((p, j) => { const d = M.map((m) => dist(p, m)); return `<tr><td>${NAMES[j]}(${short(p[0])}, ${short(p[1])})</td>${d.map((v) => `<td class="${has && v === Math.min(...d) ? 'min' : ''}">${fmt(v)}</td>`).join('')}<td>${A[j] || '?'}</td></tr>`; }).join('')}</tbody></table>`;
    q('.r-a').textContent = `C1 ${c[0]}`; q('.r-b').textContent = `C2 ${c[1]}`; q('.r-s').textContent = has ? `J = ${fmt(this._J())}` : '';
    const st = q('.state'); st.textContent = this._done ? s.done : `${s.next}: ${this._phase === 'assign' ? s.assign : s.move}`; st.classList.toggle('ok', this._done);
    for (const n of ['assign', 'move']) { const b = q(`button[name="${n}"]`); b.disabled = this._done || this._phase !== n; b.classList.toggle('next', !b.disabled); }
    const li = (k, t) => `<li><b>${k}.</b> <code>${t}</code></li>`, out = [], p = P[this._i], n = NAMES[this._i];
    M.forEach((m, k) => out.push(li(`d(${n}, C${k + 1})`, `√((${short(p[0])} − ${short(m[0])})² + (${short(p[1])} − ${short(m[1])})²) = ${fmt(dist(p, m))}`)));
    if (has) {
      [1, 2].forEach((k) => { const own = P.filter((_, j) => A[j] === k); if (own.length) out.push(li(`${this._phase === 'move' && !this._done ? `${s.newC} ` : ''}C${k}`, `( (${own.map((o) => short(o[0])).join(' + ')})/${own.length}, (${own.map((o) => short(o[1])).join(' + ')})/${own.length} ) = (${fmt(mean(own.map((o) => o[0])))}, ${fmt(mean(own.map((o) => o[1])))})`)); });
      out.push(li(s.jNote, `${P.map((o, j) => fmt(dist(o, M[A[j] - 1]) ** 2)).join(' + ')} = ${fmt(this._J())}`)); if (this._log.length > 1) out.push(li('J', this._log.map((v) => fmt(v)).join('  →  ')));
    }
    q('.calc ol').innerHTML = out.join('');
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfSilhouette);
})();
