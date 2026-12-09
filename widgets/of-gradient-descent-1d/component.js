/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-gradient-descent-1d> — gradient descent on one function f(x): pick f, a start x₀ and a learning rate η;
// step or play and watch the point slide along the curve, the tangent at every step, the update
// x ← x − η·f'(x) with real numbers, and a trace table. Shows convergence, oscillation, divergence
// and getting stuck in a local minimum.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-gradient-descent-1d';

const DEFAULT_CONFIG = Object.freeze({ fn: 'parabola', x0: 2.6, lr: 0.3, tangent: true });
const XR = 3.2, MAXSTEPS = 400, TRAIL = 12;

// Each preset: f, its derivative, and the y-range for the plot.
const FNS = {
  parabola: { f: (x) => x * x, d: (x) => 2 * x, ymin: -0.6, ymax: 9.5, expr: 'f(x) = x²', dexpr: "f'(x) = 2x" },
  steep: { f: (x) => 2.5 * x * x, d: (x) => 5 * x, ymin: -1.2, ymax: 22, expr: 'f(x) = 2.5·x²', dexpr: "f'(x) = 5x" },
  wells: { f: (x) => 0.25 * (x * x - 2) ** 2 + 0.35 * x, d: (x) => (x * x - 2) * x + 0.35, ymin: -1.2, ymax: 9.5, expr: 'f(x) = ¼(x² − 2)² + 0.35x', dexpr: "f'(x) = x(x² − 2) + 0.35" },
  wavy: { f: (x) => 0.5 * x * x + 1.2 * Math.sin(2.5 * x), d: (x) => x + 3 * Math.cos(2.5 * x), ymin: -1.6, ymax: 6.5, expr: 'f(x) = ½x² + 1.2·sin(2.5x)', dexpr: "f'(x) = x + 3·cos(2.5x)" },
  vee: { f: (x) => Math.sqrt(x * x + 0.02), d: (x) => x / Math.sqrt(x * x + 0.02), ymin: -0.3, ymax: 3.5, expr: 'f(x) = √(x² + 0.02)', dexpr: "f'(x) = x / √(x² + 0.02)" },
};

const I18N = {
  en: {
    title: 'Gradient descent on f(x): x ← x − η·f′(x)',
    hint: 'Pick a function, a start x₀ and a learning rate η. Each step reads the slope f′(x) at the current point and moves x against it: downhill. Step or Play; raise η until it oscillates and diverges.',
    fn: 'Function f(x)', fnNames: { parabola: 'parabola x²', steep: 'steep bowl 2.5·x²', wells: 'two wells (local minimum)', wavy: 'wavy bowl (many minima)', vee: 'smooth V (constant slope)' },
    x0: 'Start x₀', lr: 'Learning rate η', tangent: 'Show tangent', step: 'Step', play: 'Play', pause: 'Pause', reset: 'Reset',
    k: 'step k', x: 'x', fx: 'f(x)', slope: 'f′(x)', move: '−η·f′(x)', next: 'new x',
    update: 'update', status: 'status',
    s_run: 'descending', s_conv: 'converged — slope ≈ 0, steps vanish', s_osc: 'bouncing across the minimum — η too large for this slope', s_div: 'diverged — |x| exploded', s_stuck: 'stuck in a local minimum — slope ≈ 0, but not the lowest point', s_max: 'stopped after many steps without settling',
  },
  ru: {
    title: 'Градиентный спуск по f(x): x ← x − η·f′(x)',
    hint: 'Выберите функцию, старт x₀ и скорость обучения η. На каждом шаге читается наклон f′(x) в текущей точке, и x сдвигается против него — вниз по склону. Шаг или Пуск; увеличьте η, пока спуск не начнёт колебаться и расходиться.',
    fn: 'Функция f(x)', fnNames: { parabola: 'парабола x²', steep: 'крутая чаша 2.5·x²', wells: 'две ямы (локальный минимум)', wavy: 'волнистая чаша (много минимумов)', vee: 'гладкая V (постоянный наклон)' },
    x0: 'Старт x₀', lr: 'Скорость обучения η', tangent: 'Показывать касательную', step: 'Шаг', play: 'Пуск', pause: 'Пауза', reset: 'Сброс',
    k: 'шаг k', x: 'x', fx: 'f(x)', slope: 'f′(x)', move: '−η·f′(x)', next: 'новый x',
    update: 'обновление', status: 'состояние',
    s_run: 'спускаемся', s_conv: 'сошлось — наклон ≈ 0, шаги исчезают', s_osc: 'прыгает через минимум — η велика для такого наклона', s_div: 'расходится — |x| взорвался', s_stuck: 'застряли в локальном минимуме — наклон ≈ 0, но это не самая низкая точка', s_max: 'остановлено после многих шагов без сходимости',
  },
};

const fmt = (n, d = 3) => (Number.isFinite(n) ? Number(n).toFixed(d) : '—');

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  .controls { display: grid; grid-template-columns: 1.2fr 1fr 1fr; gap: 10px; margin-block-start: 10px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr; } }
  .buttons { display: flex; gap: 6px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 4px; font-size: 0.9rem; }
  label.check { grid-template-columns: auto 1fr; align-items: center; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #4cc9f0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #4cc9f0); }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #4cc9f0); outline-offset: 2px; }
  select, button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 10px; }
  button { cursor: pointer; }
  .equation { margin-block-start: 8px; font-family: ui-monospace, Consolas, monospace; color: var(--accent-2, #f9c74f); font-size: 0.9rem; min-block-size: 1.2em; }
  .status { font-size: 0.85rem; color: var(--text-muted, #9aa4b2); margin-block-start: 4px; } .status.warn { color: var(--danger, #f94144); } .status.ok { color: var(--ok, #90be6d); }
  table { margin-block-start: 8px; border-collapse: collapse; font-family: ui-monospace, Consolas, monospace; font-size: 0.82rem; inline-size: 100%; }
  th { color: var(--text-muted, #9aa4b2); font-weight: 500; text-align: start; padding: 2px 6px; border-block-end: 1px solid var(--border, #2a323d); }
  td { padding: 2px 6px; border-block-end: 1px solid var(--border, #2a323d); font-variant-numeric: tabular-nums; }
  tr.cur td { color: var(--accent-2, #f9c74f); }
`;

class OfGradientDescent1d extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._timer = null; }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._reset(); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { this._stop(); if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; this._stop(); if (name === 'config') { this._cfg = this._parseConfig(n); this._reset(); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; if (!FNS[cfg.fn]) cfg.fn = DEFAULT_CONFIG.fn; return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  get _fn() { return FNS[this._cfg.fn]; }
  _reset() { this._x = this._cfg.x0; this._k = 0; this._rows = []; this._trail = []; this._state = 'run'; }
  // One update x ← x − η·f'(x); records the row and classifies the state.
  _doStep() {
    if (this._state !== 'run' || this._k >= MAXSTEPS) { this._stop(); return; }
    const F = this._fn, x = this._x, g = F.d(x), move = -this._cfg.lr * g, x1 = x + move;
    this._trail.push(x); if (this._trail.length > TRAIL) this._trail.shift();
    this._rows.push({ k: this._k, x, fx: F.f(x), g, move, x1 }); if (this._rows.length > 7) this._rows.shift();
    this._x = x1; this._k++;
    const g1 = F.d(x1);
    if (!Number.isFinite(x1) || Math.abs(x1) > 60) this._state = 'div';
    else if (Math.abs(g1) < 1e-3 || Math.abs(move) < 1e-5) this._state = this._isGlobalMin(x1) ? 'conv' : 'stuck';
    else if (this._bouncing()) this._state = 'osc';
    else if (this._k >= MAXSTEPS) this._state = 'max';
    if (this._state !== 'run') this._stop();
    this._scheduleDraw();
  }
  _bouncing() { // the last three slopes alternate in sign and are not shrinking
    const r = this._rows.slice(-4); if (r.length < 4) return false;
    const alt = r.every((row, i) => i === 0 || Math.sign(row.g) === -Math.sign(r[i - 1].g));
    return alt && Math.abs(r[3].g) >= Math.abs(r[0].g) * 0.98;
  }
  _isGlobalMin(x) { // coarse scan of the plotted range
    const F = this._fn; let best = Infinity; for (let t = -XR; t <= XR; t += 0.01) best = Math.min(best, F.f(t));
    return F.f(x) <= best + 0.05;
  }
  _play() { if (this._timer) return; this._timer = setInterval(() => this._doStep(), 160); this._syncPlay(); }
  _stop() { if (this._timer) { clearInterval(this._timer); this._timer = null; } this._syncPlay(); }
  _syncPlay() { const b = this.shadowRoot && this.shadowRoot.querySelector('button[name="play"]'); if (b) b.textContent = this._timer ? I18N[this._lang].pause : I18N[this._lang].play; }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const opts = Object.keys(FNS).map((k) => `<option value="${k}" ${k === c.fn ? 'selected' : ''}>${s.fnNames[k]}</option>`).join('');
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <div class="equation" aria-live="polite"></div>
      <div class="status" aria-live="polite"></div>
      <div class="controls">
        <label><span class="row"><span>${s.fn}</span><output name="fn"></output></span><select name="fn">${opts}</select></label>
        <label><span class="row"><span>${s.x0}</span><output name="x0">${fmt(c.x0, 2)}</output></span><input type="range" name="x0" min="-3" max="3" step="0.05" value="${c.x0}"></label>
        <label><span class="row"><span>${s.lr}</span><output name="lr">${fmt(c.lr, 2)}</output></span><input type="range" name="lr" min="0.01" max="1.2" step="0.01" value="${c.lr}"></label>
      </div>
      <div class="buttons">
        <button type="button" name="step">${s.step}</button><button type="button" name="play">${s.play}</button><button type="button" name="reset">${s.reset}</button>
        <label class="check"><input type="checkbox" name="tangent" ${c.tangent ? 'checked' : ''}><span>${s.tangent}</span></label>
      </div>
      <table aria-live="polite"><thead><tr><th>${s.k}</th><th>${s.x}</th><th>${s.fx}</th><th>${s.slope}</th><th>${s.move}</th><th>${s.next}</th></tr></thead><tbody></tbody></table>`;
    const sr = this.shadowRoot, q = (sel) => sr.querySelector(sel);
    q('select[name="fn"]').addEventListener('input', (e) => { this._stop(); this._cfg.fn = e.target.value; this._reset(); this._scheduleDraw(); this._emit(); });
    q('input[name="x0"]').addEventListener('input', (e) => { this._stop(); this._cfg.x0 = Number(e.target.value); q('output[name="x0"]').textContent = fmt(this._cfg.x0, 2); this._reset(); this._scheduleDraw(); this._emit(); });
    q('input[name="lr"]').addEventListener('input', (e) => { this._cfg.lr = Number(e.target.value); q('output[name="lr"]').textContent = fmt(this._cfg.lr, 2); if (this._state !== 'run') { this._state = 'run'; } this._scheduleDraw(); this._emit(); });
    q('input[name="tangent"]').addEventListener('input', (e) => { this._cfg.tangent = !!e.target.checked; this._scheduleDraw(); this._emit(); });
    q('button[name="step"]').addEventListener('click', () => { this._stop(); this._doStep(); });
    q('button[name="play"]').addEventListener('click', () => (this._timer ? this._stop() : this._play()));
    q('button[name="reset"]').addEventListener('click', () => { this._stop(); this._reset(); this._scheduleDraw(); });
    this._scheduleDraw();
  }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _draw() {
    const sr = this.shadowRoot, canvas = sr.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, F = this._fn;
    const css = getComputedStyle(this), col = (n, fb) => css.getPropertyValue(n).trim() || fb;
    const grid = col('--border', '#2a323d'), axis = col('--text-muted', '#9aa4b2'), curve = col('--accent', '#4cc9f0'), pt = col('--accent-2', '#f9c74f'), tan = col('--accent-3', '#f3722c'), danger = col('--danger', '#f94144');
    const dpr = window.devicePixelRatio || 1, w = Math.max(280, canvas.clientWidth || this.clientWidth || 320), h = Math.round(w * 0.56);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const pad = 26, sx = (x) => pad + (x + XR) / (2 * XR) * (w - 2 * pad), sy = (y) => h - pad - (y - F.ymin) / (F.ymax - F.ymin) * (h - 2 * pad);
    ctx.strokeStyle = grid; ctx.lineWidth = 1; for (let x = -3; x <= 3; x++) { ctx.beginPath(); ctx.moveTo(sx(x), pad); ctx.lineTo(sx(x), h - pad); ctx.stroke(); }
    ctx.strokeStyle = axis; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pad, sy(0)); ctx.lineTo(w - pad, sy(0)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sx(0), pad); ctx.lineTo(sx(0), h - pad); ctx.stroke();
    ctx.fillStyle = axis; ctx.font = '11px system-ui, sans-serif'; for (let x = -3; x <= 3; x++) ctx.fillText(String(x), sx(x) - 3, sy(0) + 13);
    ctx.fillText(F.expr, pad + 6, pad + 2);
    // the curve
    ctx.strokeStyle = curve; ctx.lineWidth = 2.2; ctx.beginPath(); let first = true;
    for (let i = 0; i <= 300; i++) { const x = -XR + 2 * XR * i / 300, y = F.f(x); if (y > F.ymax + 1) { first = true; continue; } if (first) { ctx.moveTo(sx(x), sy(y)); first = false; } else ctx.lineTo(sx(x), sy(y)); }
    ctx.stroke();
    // trail of previous points
    this._trail.forEach((x, i) => { ctx.globalAlpha = 0.15 + 0.5 * i / this._trail.length; ctx.fillStyle = pt; ctx.beginPath(); ctx.arc(sx(x), sy(F.f(x)), 3.5, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    const x = this._x, fx = F.f(x), g = F.d(x);
    if (Number.isFinite(x) && Math.abs(x) <= XR + 0.5) {
      // step arrow from the last row (where we came from) to the current point
      const last = this._rows.at(-1);
      if (last && Math.abs(last.x) <= XR + 0.5) { ctx.strokeStyle = this._state === 'div' || this._state === 'osc' ? danger : pt; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(sx(last.x), sy(last.fx)); ctx.lineTo(sx(x), sy(fx)); ctx.stroke(); ctx.setLineDash([]); }
      // tangent
      if (c.tangent) { const dx = 0.9; ctx.strokeStyle = tan; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(sx(x - dx), sy(fx - g * dx)); ctx.lineTo(sx(x + dx), sy(fx + g * dx)); ctx.stroke();
        // slope arrow: the direction of −f'(x), along the x axis at the point
        const dir = -Math.sign(g), len = Math.min(70, 18 + 40 * Math.min(1, Math.abs(g) / 4)); if (dir) { const y0 = sy(fx) + 14, x0 = sx(x), x1 = x0 + dir * len; ctx.strokeStyle = pt; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1 - dir * 6, y0 - 4); ctx.moveTo(x1, y0); ctx.lineTo(x1 - dir * 6, y0 + 4); ctx.stroke(); } }
      ctx.fillStyle = pt; ctx.beginPath(); ctx.arc(sx(x), sy(fx), 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = axis; ctx.fillText(`x = ${fmt(x, 2)}`, Math.min(sx(x) + 10, w - 70), Math.max(pad + 12, sy(fx) - 10));
    }
    // readouts
    const eq = sr.querySelector('.equation'), st = sr.querySelector('.status');
    const last = this._rows.at(-1);
    eq.textContent = last ? `x ← ${fmt(last.x)} − ${fmt(c.lr, 2)}·(${fmt(last.g)}) = ${fmt(last.x1)}      ${F.dexpr}` : `x ← x − η·f′(x)      ${F.dexpr}      f′(${fmt(x, 2)}) = ${fmt(g)}`;
    const key = { run: 's_run', conv: 's_conv', osc: 's_osc', div: 's_div', stuck: 's_stuck', max: 's_max' }[this._state];
    st.textContent = `${s.status}: ${s[key]}`; st.className = `status${this._state === 'div' || this._state === 'osc' || this._state === 'stuck' ? ' warn' : this._state === 'conv' ? ' ok' : ''}`;
    sr.querySelector('output[name="fn"]').textContent = '';
    const tb = sr.querySelector('tbody');
    tb.innerHTML = this._rows.map((r, i) => `<tr${i === this._rows.length - 1 ? ' class="cur"' : ''}><td>${r.k}</td><td>${fmt(r.x)}</td><td>${fmt(r.fx)}</td><td>${fmt(r.g)}</td><td>${fmt(r.move)}</td><td>${fmt(r.x1)}</td></tr>`).join('')
      || `<tr class="cur"><td>0</td><td>${fmt(x)}</td><td>${fmt(fx)}</td><td>${fmt(g)}</td><td>${fmt(-c.lr * g)}</td><td>${fmt(x - c.lr * g)}</td></tr>`;
  }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { FNS };
if (typeof customElements !== 'undefined' && !customElements.get(TAG)) customElements.define(TAG, OfGradientDescent1d);
})();
