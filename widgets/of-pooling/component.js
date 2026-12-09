/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-pooling> — max pooling vs average pooling on a small feature map: window size, stride, the window walking over
// the input, which cell wins (max) or the mean (avg), the output grid and its size formula.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-pooling';

const DEFAULT_CONFIG = Object.freeze({ mode: 'max', size: 2, stride: 2, preset: 'edge', n: 6, seed: 5, window: 0 });
const MODES = ['max', 'avg'], PRESETS = ['edge', 'blob', 'random'];

const I18N = {
  en: { title: 'Pooling: max vs average', hint: 'A window of k × k cells slides over the feature map with a step (stride) and leaves one number per position: the largest value (max pooling) or the mean (average pooling). The map shrinks; the strongest responses survive.',
        mode: 'Pooling', max: 'Max', avg: 'Average', size: 'Window k', stride: 'Stride s', preset: 'Input', edge: 'Edge response', blob: 'Blob', random: 'Random', window: 'Window #', play: 'Play', stop: 'Stop', resample: 'New values',
        input: 'input feature map', output: 'output', formula: (n, k, s, m) => `output size = ⌊(n − k) / s⌋ + 1 = ⌊(${n} − ${k}) / ${s}⌋ + 1 = ${m}`,
        win: (r, c, vals, res, mode) => mode === 'max' ? `window at row ${r + 1}, col ${c + 1}: max(${vals}) = ${res}` : `window at row ${r + 1}, col ${c + 1}: (${vals.replace(/, /g, ' + ')}) / ${vals.split(', ').length} = ${res}`,
        cells: (a, b) => `${a} cells → ${b} cells` },
  ru: { title: 'Пулинг: максимум или среднее', hint: 'Окно k × k ячеек скользит по карте признаков с шагом (stride) и оставляет по одному числу на позицию: наибольшее значение (max pooling) или среднее (average pooling). Карта сжимается; самые сильные отклики сохраняются.',
        mode: 'Пулинг', max: 'Максимум', avg: 'Среднее', size: 'Окно k', stride: 'Шаг s', preset: 'Вход', edge: 'Отклик на край', blob: 'Пятно', random: 'Случайный', window: 'Окно №', play: 'Запуск', stop: 'Стоп', resample: 'Новые значения',
        input: 'входная карта признаков', output: 'выход', formula: (n, k, s, m) => `размер выхода = ⌊(n − k) / s⌋ + 1 = ⌊(${n} − ${k}) / ${s}⌋ + 1 = ${m}`,
        win: (r, c, vals, res, mode) => mode === 'max' ? `окно в строке ${r + 1}, столбце ${c + 1}: max(${vals}) = ${res}` : `окно в строке ${r + 1}, столбце ${c + 1}: (${vals.replace(/, /g, ' + ')}) / ${vals.split(', ').length} = ${res}`,
        cells: (a, b) => `${a} ячеек → ${b} ячеек` },
};
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const fmt = (n) => (Number.isInteger(n) ? String(n) : Number(n).toFixed(2).replace(/\.?0+$/, ''));

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); cursor: pointer; }
  .controls { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr 2fr; gap: 8px 12px; margin-block-start: 10px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr 1fr; } }
  .buttons { display: flex; gap: 6px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 3px; font-size: 0.85rem; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  select { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 5px 8px; }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  .read { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.85rem; font-family: ui-monospace, Consolas, monospace; display: grid; gap: 3px; }
  .read .gold { color: var(--accent-2, #f9c74f); }
`;

class OfPooling extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._timer = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._makeData(); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } this._stop(); }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._cfg = this._parseConfig(n); this._makeData(); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      if (!MODES.includes(cfg.mode)) cfg.mode = 'max'; if (!PRESETS.includes(cfg.preset)) cfg.preset = 'edge'; cfg.n = Math.min(8, Math.max(4, Math.round(cfg.n))); cfg.size = Math.min(3, Math.max(2, Math.round(cfg.size))); cfg.stride = Math.min(3, Math.max(1, Math.round(cfg.stride))); return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _makeData() { const c = this._cfg, r = rng(c.seed * 1013 + 7), n = c.n; this._in = [];
    for (let i = 0; i < n; i++) { const row = []; for (let j = 0; j < n; j++) { let v;
      if (c.preset === 'edge') v = j === Math.floor(n / 2) - 1 ? 7 + Math.floor(r() * 3) : j === Math.floor(n / 2) ? 4 + Math.floor(r() * 3) : Math.floor(r() * 3);
      else if (c.preset === 'blob') { const d = Math.hypot(i - (n - 1) / 2, j - (n - 1) / 2); v = Math.max(0, Math.round(9 - 3 * d + (r() - 0.5))); }
      else v = Math.floor(r() * 10); row.push(v); } this._in.push(row); } }
  _outSize() { const c = this._cfg; return Math.floor((c.n - c.size) / c.stride) + 1; }
  _pool(oi, oj) { const c = this._cfg, vals = [], cells = []; for (let a = 0; a < c.size; a++) for (let b = 0; b < c.size; b++) { const i = oi * c.stride + a, j = oj * c.stride + b; vals.push(this._in[i][j]); cells.push([i, j]); }
    if (c.mode === 'max') { let k = 0; vals.forEach((v, idx) => { if (v > vals[k]) k = idx; }); return { v: vals[k], vals, cells, win: cells[k] }; }
    return { v: vals.reduce((x, y) => x + y, 0) / vals.length, vals, cells, win: null }; }
  _render() {
    const s = I18N[this._lang], c = this._cfg, m = this._outSize(); c.window = Math.min(c.window, m * m - 1);
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <div class="controls">
        <label><span>${s.mode}</span><select name="mode">${MODES.map((x) => `<option value="${x}" ${c.mode === x ? 'selected' : ''}>${s[x]}</option>`).join('')}</select></label>
        <label><span class="row"><span>${s.size}</span><output name="size">${c.size}</output></span><input type="range" name="size" min="2" max="3" step="1" value="${c.size}"></label>
        <label><span class="row"><span>${s.stride}</span><output name="stride">${c.stride}</output></span><input type="range" name="stride" min="1" max="3" step="1" value="${c.stride}"></label>
        <label><span>${s.preset}</span><select name="preset">${PRESETS.map((x) => `<option value="${x}" ${c.preset === x ? 'selected' : ''}>${s[x]}</option>`).join('')}</select></label>
        <label><span class="row"><span>${s.window}</span><output name="window">${c.window + 1}</output></span><input type="range" name="window" min="0" max="${m * m - 1}" step="1" value="${c.window}"></label>
      </div>
      <div class="buttons"><button type="button" name="play">${s.play}</button><button type="button" name="resample">${s.resample}</button></div>
      <div class="read" aria-live="polite"><span class="formula"></span><span class="cells"></span><span class="gold win"></span></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="play"]').addEventListener('click', () => this._timer ? this._stop() : this._play());
    this.shadowRoot.querySelector('button[name="resample"]').addEventListener('click', () => { this._stop(); this._cfg.seed += 1; this._makeData(); this._scheduleDraw(); this._emit(); });
    this.shadowRoot.querySelector('canvas').addEventListener('click', (e) => this._pick(e));
    this._scheduleDraw();
  }
  _onInput(e) { const { name, value } = e.target; this._stop(); this._cfg[name] = (name === 'mode' || name === 'preset') ? value : Number(value); if (name === 'preset') this._makeData();
    if (name === 'size' || name === 'stride') { this._render(); } else { const o = this.shadowRoot.querySelector(`output[name="${name}"]`); if (o) o.textContent = name === 'window' ? String(Number(value) + 1) : value; this._scheduleDraw(); } this._emit(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _stop() { if (this._timer) { clearInterval(this._timer); this._timer = null; const b = this.shadowRoot.querySelector('button[name="play"]'); if (b) b.textContent = I18N[this._lang].play; } }
  _play() { const m = this._outSize(); this.shadowRoot.querySelector('button[name="play"]').textContent = I18N[this._lang].stop; this._timer = setInterval(() => { this._cfg.window = (this._cfg.window + 1) % (m * m); this.shadowRoot.querySelector('input[name="window"]').value = this._cfg.window; this.shadowRoot.querySelector('output[name="window"]').textContent = String(this._cfg.window + 1); this._scheduleDraw(); if (this._cfg.window === m * m - 1) this._stop(); }, 700); }
  _pick(e) { const g = this._geom; if (!g) return; const rect = e.target.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top, m = this._outSize();
    const oj = Math.floor((x - g.ox) / g.oc), oi = Math.floor((y - g.oy) / g.oc); if (oi >= 0 && oi < m && oj >= 0 && oj < m) { this._cfg.window = oi * m + oj; } else { const j = Math.floor((x - g.ix) / g.ic), i = Math.floor((y - g.iy) / g.ic); if (i < 0 || j < 0 || i >= this._cfg.n || j >= this._cfg.n) return; this._in[i][j] = (this._in[i][j] + 1) % 10; }
    this._stop(); this.shadowRoot.querySelector('input[name="window"]').value = this._cfg.window; this.shadowRoot.querySelector('output[name="window"]').textContent = String(this._cfg.window + 1); this._scheduleDraw(); this._emit(); }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, n = c.n, m = this._outSize(), dpr = window.devicePixelRatio || 1;
    c.window = Math.max(0, Math.min(c.window, m * m - 1));
    const w = Math.max(240, canvas.clientWidth || this.clientWidth || 320), h = Math.round(w * 0.5); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), accent = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), border = col('--border', '#2a323d');
    const pad = 28, ic = Math.min((w * 0.5 - pad) / n, (h - 2 * pad) / n), ix = pad, iy = (h - ic * n) / 2 + 6, oc = ic, ox = w - pad - oc * m, oy = (h - oc * m) / 2 + 6; this._geom = { ix, iy, ic, ox, oy, oc };
    const oi = Math.floor(c.window / m), oj = c.window % m, P = this._pool(oi, oj);
    const shade = (v) => { const t = Math.min(1, v / 9); return `rgba(90, 138, 240, ${0.08 + 0.55 * t})`; };
    ctx.font = `${Math.max(10, ic * 0.38)}px ui-monospace, Consolas, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = this._in[i][j]; ctx.fillStyle = shade(v); ctx.fillRect(ix + j * ic, iy + i * ic, ic, ic); ctx.strokeStyle = border; ctx.strokeRect(ix + j * ic + 0.5, iy + i * ic + 0.5, ic - 1, ic - 1); ctx.fillStyle = text; ctx.fillText(String(v), ix + (j + 0.5) * ic, iy + (i + 0.5) * ic); }
    // window
    ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.strokeRect(ix + oj * c.stride * ic + 1.5, iy + oi * c.stride * ic + 1.5, c.size * ic - 3, c.size * ic - 3); ctx.lineWidth = 1;
    if (P.win) { const [wi, wj] = P.win; ctx.fillStyle = 'rgba(249, 199, 79, 0.45)'; ctx.fillRect(ix + wj * ic, iy + wi * ic, ic, ic); ctx.fillStyle = '#0f1216'; ctx.fillText(String(this._in[wi][wj]), ix + (wj + 0.5) * ic, iy + (wi + 0.5) * ic); }
    // output grid
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const v = this._pool(i, j).v; ctx.fillStyle = shade(v); ctx.fillRect(ox + j * oc, oy + i * oc, oc, oc); ctx.strokeStyle = border; ctx.strokeRect(ox + j * oc + 0.5, oy + i * oc + 0.5, oc - 1, oc - 1); ctx.fillStyle = text; ctx.fillText(fmt(v), ox + (j + 0.5) * oc, oy + (i + 0.5) * oc); }
    ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.strokeRect(ox + oj * oc + 1.5, oy + oi * oc + 1.5, oc - 3, oc - 3); ctx.lineWidth = 1;
    // arrow + labels
    const ax0 = ix + n * ic + 10, ax1 = ox - 10, ay = h / 2; ctx.strokeStyle = muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax0, ay); ctx.lineTo(ax1, ay); ctx.lineTo(ax1 - 8, ay - 5); ctx.moveTo(ax1, ay); ctx.lineTo(ax1 - 8, ay + 5); ctx.stroke();
    ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif'; ctx.fillText(`${s[c.mode]} ${c.size}×${c.size}, s = ${c.stride}`, (ax0 + ax1) / 2, ay - 12);
    ctx.fillText(`${s.input} ${n}×${n}`, ix + n * ic / 2, iy - 12); ctx.fillText(`${s.output} ${m}×${m}`, ox + m * oc / 2, oy - 12);
    const q = (k) => this.shadowRoot.querySelector(k); q('.formula').textContent = s.formula(n, c.size, c.stride, m); q('.cells').textContent = s.cells(n * n, m * m);
    q('.win').textContent = s.win(oi, oj, P.vals.join(', '), fmt(P.v), c.mode);
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfPooling);
})();
