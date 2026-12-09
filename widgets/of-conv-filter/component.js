/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-conv-filter> — one convolution filter: an editable 3 × 3 kernel slides over a small image; the window, the
// multiply-add for the current output cell, the feature map filling in, stride, zero padding and the size formula.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-conv-filter';

const KERNELS = {
  vertical: [-1, 0, 1, -1, 0, 1, -1, 0, 1],
  horizontal: [-1, -1, -1, 0, 0, 0, 1, 1, 1],
  sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0],
  blur: [1, 1, 1, 1, 1, 1, 1, 1, 1],
  identity: [0, 0, 0, 0, 1, 0, 0, 0, 0],
};
const KERNEL_NAMES = [...Object.keys(KERNELS), 'custom'], PRESETS = ['bar', 'cross', 'corner', 'random'];
const DEFAULT_CONFIG = Object.freeze({ kernel: 'vertical', k: KERNELS.vertical, stride: 1, padding: 0, preset: 'bar', n: 6, seed: 3, pos: 0, relu: false });

const I18N = {
  en: { title: 'One convolution filter', hint: 'A small kernel of weights slides over the image. At every position it multiplies the 3 × 3 patch under it by the kernel, element by element, and sums — one number of the feature map. Edit the kernel, step through the positions, add stride or zero padding.',
        kernel: 'Kernel', vertical: 'Vertical edge', horizontal: 'Horizontal edge', sharpen: 'Sharpen', blur: 'Blur (box)', identity: 'Identity', custom: 'Custom',
        stride: 'Stride s', padding: 'Padding p', preset: 'Image', bar: 'Bright bar', cross: 'Cross', corner: 'Corner', random: 'Random', pos: 'Position #', relu: 'ReLU after', play: 'Play', stop: 'Stop', resample: 'New values',
        input: 'input', output: 'feature map', kern: 'kernel 3 × 3', pad: 'zero padding',
        formula: (n, p, s, m) => `output size = ⌊(n + 2p − 3) / s⌋ + 1 = ⌊(${n} + ${2 * p} − 3) / ${s}⌋ + 1 = ${m}`,
        params: (c) => `parameters: 9 weights + 1 bias = 10 — the same 10 numbers at all ${c} positions (weight sharing)`,
        calc: (r, c, terms, sum, relu) => `cell (${r + 1}, ${c + 1}): ${terms} = ${sum}${relu ? `  →  ReLU = ${Math.max(0, sum)}` : ''}` },
  ru: { title: 'Один свёрточный фильтр', hint: 'Маленькое ядро весов скользит по изображению. В каждой позиции оно поэлементно умножает участок 3 × 3 под собой на ядро и суммирует — одно число карты признаков. Меняйте ядро, шагайте по позициям, добавьте шаг или дополнение нулями.',
        kernel: 'Ядро', vertical: 'Вертикальный край', horizontal: 'Горизонтальный край', sharpen: 'Резкость', blur: 'Размытие', identity: 'Тождество', custom: 'Своё',
        stride: 'Шаг s', padding: 'Дополнение p', preset: 'Изображение', bar: 'Яркая полоса', cross: 'Крест', corner: 'Угол', random: 'Случайное', pos: 'Позиция №', relu: 'ReLU после', play: 'Запуск', stop: 'Стоп', resample: 'Новые значения',
        input: 'вход', output: 'карта признаков', kern: 'ядро 3 × 3', pad: 'дополнение нулями',
        formula: (n, p, s, m) => `размер выхода = ⌊(n + 2p − 3) / s⌋ + 1 = ⌊(${n} + ${2 * p} − 3) / ${s}⌋ + 1 = ${m}`,
        params: (c) => `параметров: 9 весов + 1 смещение = 10 — одни и те же 10 чисел во всех ${c} позициях (разделение весов)`,
        calc: (r, c, terms, sum, relu) => `ячейка (${r + 1}, ${c + 1}): ${terms} = ${sum}${relu ? `  →  ReLU = ${Math.max(0, sum)}` : ''}` },
};
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const fmt = (n) => (Number.isInteger(n) ? String(n) : Number(n).toFixed(2).replace(/\.?0+$/, '')).replace('-', '−');
const sameK = (a, b) => a.length === 9 && a.every((v, i) => v === b[i]);

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); cursor: pointer; }
  .controls { display: grid; grid-template-columns: 1.2fr 1fr 1fr 1fr 1.6fr; gap: 8px 12px; margin-block-start: 10px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr 1fr; } }
  .buttons { display: flex; gap: 6px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  .kgrid { display: grid; grid-template-columns: repeat(3, 44px); gap: 4px; margin-inline-start: auto; }
  .kgrid input { inline-size: 44px; font: inherit; font-size: 0.85rem; text-align: center; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 6px; padding: 3px 2px; }
  label { display: grid; gap: 3px; font-size: 0.85rem; }
  label.check { grid-template-columns: auto 1fr; align-items: center; gap: 6px; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input[type="checkbox"] { accent-color: var(--accent, #5a8af0); }
  select { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 5px 8px; }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  .read { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.85rem; font-family: ui-monospace, Consolas, monospace; display: grid; gap: 3px; overflow-wrap: anywhere; }
  .read .gold { color: var(--accent-2, #f9c74f); }
  .read .muted { color: var(--text-muted, #9aa4b2); }
`;

class OfConvFilter extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG, k: [...DEFAULT_CONFIG.k] }; this._raf = null; this._ro = null; this._timer = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._makeData(); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } this._stop(); }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._cfg = this._parseConfig(n); this._makeData(); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) { if (k === 'k') { if (this._cfg.kernel === 'custom') out.k = [...v]; } else if (v !== DEFAULT_CONFIG[k]) out[k] = v; } return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    const base = { ...DEFAULT_CONFIG, k: [...DEFAULT_CONFIG.k] };
    if (!raw) return base;
    try { const obj = JSON.parse(raw); const cfg = base;
      for (const k of Object.keys(DEFAULT_CONFIG)) if (k !== 'k' && k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      if (!KERNEL_NAMES.includes(cfg.kernel)) cfg.kernel = 'vertical';
      if (Array.isArray(obj.k) && obj.k.length === 9 && obj.k.every((v) => typeof v === 'number' && Number.isFinite(v))) { cfg.k = obj.k.map((v) => Math.max(-9, Math.min(9, v))); cfg.kernel = Object.keys(KERNELS).find((nm) => sameK(cfg.k, KERNELS[nm])) || 'custom'; }
      else if (cfg.kernel !== 'custom') cfg.k = [...KERNELS[cfg.kernel]]; else cfg.kernel = 'vertical', cfg.k = [...KERNELS.vertical];
      if (!PRESETS.includes(cfg.preset)) cfg.preset = 'bar'; cfg.n = Math.min(8, Math.max(5, Math.round(cfg.n))); cfg.stride = Math.min(2, Math.max(1, Math.round(cfg.stride))); cfg.padding = Math.min(1, Math.max(0, Math.round(cfg.padding))); cfg.pos = Math.max(0, Math.round(cfg.pos)); return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG, k: [...DEFAULT_CONFIG.k] }; }
  }
  _makeData() { const c = this._cfg, r = rng(c.seed * 7919 + 11), n = c.n; this._in = [];
    for (let i = 0; i < n; i++) { const row = []; for (let j = 0; j < n; j++) { let v;
      if (c.preset === 'bar') v = (j === Math.floor(n / 2) - 1 || j === Math.floor(n / 2)) ? 8 + Math.floor(r() * 2) : Math.floor(r() * 2);
      else if (c.preset === 'cross') v = (j === Math.floor(n / 2) || i === Math.floor(n / 2)) ? 8 + Math.floor(r() * 2) : Math.floor(r() * 2);
      else if (c.preset === 'corner') v = (i >= Math.floor(n / 2) && j >= Math.floor(n / 2)) ? 8 + Math.floor(r() * 2) : Math.floor(r() * 2);
      else v = Math.floor(r() * 10); row.push(v); } this._in.push(row); } }
  _outSize() { const c = this._cfg; return Math.floor((c.n + 2 * c.padding - 3) / c.stride) + 1; }
  _px(i, j) { const n = this._cfg.n; return (i < 0 || j < 0 || i >= n || j >= n) ? 0 : this._in[i][j]; }
  _conv(oi, oj) { const c = this._cfg, terms = []; let sum = 0;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const i = oi * c.stride + a - c.padding, j = oj * c.stride + b - c.padding, x = this._px(i, j), w = c.k[a * 3 + b]; terms.push({ i, j, x, w }); sum += x * w; }
    return { sum, out: c.relu ? Math.max(0, sum) : sum, terms }; }
  _render() {
    const s = I18N[this._lang], c = this._cfg, m = this._outSize(); c.pos = Math.min(c.pos, m * m - 1);
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <div class="controls">
        <label><span>${s.kernel}</span><select name="kernel">${KERNEL_NAMES.map((x) => `<option value="${x}" ${c.kernel === x ? 'selected' : ''}>${s[x]}</option>`).join('')}</select></label>
        <label><span class="row"><span>${s.stride}</span><output name="stride">${c.stride}</output></span><input type="range" name="stride" min="1" max="2" step="1" value="${c.stride}"></label>
        <label><span class="row"><span>${s.padding}</span><output name="padding">${c.padding}</output></span><input type="range" name="padding" min="0" max="1" step="1" value="${c.padding}"></label>
        <label><span>${s.preset}</span><select name="preset">${PRESETS.map((x) => `<option value="${x}" ${c.preset === x ? 'selected' : ''}>${s[x]}</option>`).join('')}</select></label>
        <label><span class="row"><span>${s.pos}</span><output name="pos">${c.pos + 1}</output></span><input type="range" name="pos" min="0" max="${m * m - 1}" step="1" value="${c.pos}"></label>
      </div>
      <div class="buttons">
        <button type="button" name="play">${s.play}</button><button type="button" name="resample">${s.resample}</button>
        <label class="check"><input type="checkbox" name="relu" ${c.relu ? 'checked' : ''}><span>${s.relu}</span></label>
        <div class="kgrid" aria-label="${s.kern}">${c.k.map((v, i) => `<input type="number" name="k${i}" min="-9" max="9" step="1" value="${v}" aria-label="w${i + 1}">`).join('')}</div>
      </div>
      <div class="read" aria-live="polite"><span class="formula"></span><span class="muted params"></span><span class="gold calc"></span></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="play"]').addEventListener('click', () => this._timer ? this._stop() : this._play());
    this.shadowRoot.querySelector('button[name="resample"]').addEventListener('click', () => { this._stop(); this._cfg.seed += 1; this._makeData(); this._scheduleDraw(); this._emit(); });
    this.shadowRoot.querySelector('canvas').addEventListener('click', (e) => this._pick(e));
    this._scheduleDraw();
  }
  _onInput(e) { const { name, value } = e.target; this._stop(); const c = this._cfg;
    if (name.startsWith('k') && name.length === 2) { const i = Number(name[1]), v = Number(value); if (!Number.isFinite(v)) return; c.k[i] = Math.max(-9, Math.min(9, Math.round(v))); const nm = Object.keys(KERNELS).find((x) => sameK(c.k, KERNELS[x])) || 'custom'; if (nm !== c.kernel) { c.kernel = nm; this.shadowRoot.querySelector('select[name="kernel"]').value = nm; } this._scheduleDraw(); this._emit(); return; }
    if (name === 'kernel') { c.kernel = value; if (value !== 'custom') { c.k = [...KERNELS[value]]; c.k.forEach((v, i) => { this.shadowRoot.querySelector(`input[name="k${i}"]`).value = v; }); } this._scheduleDraw(); this._emit(); return; }
    if (name === 'relu') { c.relu = e.target.checked; this._scheduleDraw(); this._emit(); return; }
    c[name] = name === 'preset' ? value : Number(value); if (name === 'preset') this._makeData();
    if (name === 'stride' || name === 'padding') { this._render(); } else { const o = this.shadowRoot.querySelector(`output[name="${name}"]`); if (o) o.textContent = name === 'pos' ? String(Number(value) + 1) : value; this._scheduleDraw(); } this._emit(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _setPos(p) { const m = this._outSize(); this._cfg.pos = Math.max(0, Math.min(p, m * m - 1)); const r = this.shadowRoot.querySelector('input[name="pos"]'), o = this.shadowRoot.querySelector('output[name="pos"]'); if (r) r.value = this._cfg.pos; if (o) o.textContent = String(this._cfg.pos + 1); }
  _stop() { if (this._timer) { clearInterval(this._timer); this._timer = null; const b = this.shadowRoot.querySelector('button[name="play"]'); if (b) b.textContent = I18N[this._lang].play; } }
  _play() { const m = this._outSize(); this.shadowRoot.querySelector('button[name="play"]').textContent = I18N[this._lang].stop; this._timer = setInterval(() => { this._setPos((this._cfg.pos + 1) % (m * m)); this._scheduleDraw(); if (this._cfg.pos === m * m - 1) this._stop(); }, 600); }
  _pick(e) { const g = this._geom; if (!g) return; const rect = e.target.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top, m = this._outSize(), n = this._cfg.n;
    const oj = Math.floor((x - g.ox) / g.oc), oi = Math.floor((y - g.oy) / g.oc);
    if (oi >= 0 && oi < m && oj >= 0 && oj < m) { this._setPos(oi * m + oj); }
    else { const j = Math.floor((x - g.ix) / g.ic), i = Math.floor((y - g.iy) / g.ic); if (i < 0 || j < 0 || i >= n || j >= n) return; this._in[i][j] = (this._in[i][j] + 1) % 10; }
    this._stop(); this._scheduleDraw(); this._emit(); }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, n = c.n, p = c.padding, m = this._outSize(), dpr = window.devicePixelRatio || 1;
    c.pos = Math.max(0, Math.min(c.pos, m * m - 1));
    const w = Math.max(260, canvas.clientWidth || this.clientWidth || 320), h = Math.round(w * 0.46); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), gold = col('--accent-2', '#f9c74f'), border = col('--border', '#2a323d');
    const pad = 26, N = n + 2 * p, ic = Math.min((w * 0.40 - pad) / N, (h - 2 * pad) / N), ix = pad + p * ic, iy = (h - ic * n) / 2 + 6;
    const kc = Math.min(ic * 1.1, (w * 0.16) / 3), kx = w * 0.42 + (w * 0.16 - 3 * kc) / 2, ky = (h - 3 * kc) / 2 + 6;
    const oc = Math.min(ic * 1.15, (w * 0.30) / m, (h - 2 * pad) / m), ox = w - pad - oc * m, oy = (h - oc * m) / 2 + 6; this._geom = { ix, iy, ic, ox, oy, oc };
    const oi = Math.floor(c.pos / m), oj = c.pos % m, R = this._conv(oi, oj);
    const shade = (v) => `rgba(90, 138, 240, ${0.08 + 0.55 * Math.min(1, Math.max(0, v) / 9)})`;
    const maxAbs = Math.max(1, ...Array.from({ length: m * m }, (_, q) => Math.abs(this._conv(Math.floor(q / m), q % m).out)));
    const oshade = (v) => v >= 0 ? `rgba(90, 138, 240, ${0.08 + 0.6 * Math.abs(v) / maxAbs})` : `rgba(239, 83, 80, ${0.1 + 0.6 * Math.abs(v) / maxAbs})`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // padding ring
    if (p) { ctx.setLineDash([3, 3]); ctx.strokeStyle = muted; for (let i = -1; i <= n; i++) for (let j = -1; j <= n; j++) { if (i >= 0 && i < n && j >= 0 && j < n) continue; ctx.strokeRect(ix + j * ic + 0.5, iy + i * ic + 0.5, ic - 1, ic - 1); ctx.fillStyle = muted; ctx.font = `${Math.max(9, ic * 0.32)}px ui-monospace, Consolas, monospace`; ctx.fillText('0', ix + (j + 0.5) * ic, iy + (i + 0.5) * ic); } ctx.setLineDash([]); }
    ctx.font = `${Math.max(10, ic * 0.38)}px ui-monospace, Consolas, monospace`;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = this._in[i][j]; ctx.fillStyle = shade(v); ctx.fillRect(ix + j * ic, iy + i * ic, ic, ic); ctx.strokeStyle = border; ctx.strokeRect(ix + j * ic + 0.5, iy + i * ic + 0.5, ic - 1, ic - 1); ctx.fillStyle = text; ctx.fillText(String(v), ix + (j + 0.5) * ic, iy + (i + 0.5) * ic); }
    // window on input
    const wi = oi * c.stride - p, wj = oj * c.stride - p; ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.strokeRect(ix + wj * ic + 1.5, iy + wi * ic + 1.5, 3 * ic - 3, 3 * ic - 3); ctx.lineWidth = 1;
    // kernel
    ctx.font = `${Math.max(10, kc * 0.38)}px ui-monospace, Consolas, monospace`;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const v = c.k[a * 3 + b]; ctx.fillStyle = v > 0 ? 'rgba(249, 199, 79, 0.35)' : v < 0 ? 'rgba(239, 83, 80, 0.35)' : 'rgba(154, 164, 178, 0.15)'; ctx.fillRect(kx + b * kc, ky + a * kc, kc, kc); ctx.strokeStyle = border; ctx.strokeRect(kx + b * kc + 0.5, ky + a * kc + 0.5, kc - 1, kc - 1); ctx.fillStyle = text; ctx.fillText(fmt(v), kx + (b + 0.5) * kc, ky + (a + 0.5) * kc); }
    // output map
    ctx.font = `${Math.max(9, oc * 0.34)}px ui-monospace, Consolas, monospace`;
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const v = this._conv(i, j).out; ctx.fillStyle = oshade(v); ctx.fillRect(ox + j * oc, oy + i * oc, oc, oc); ctx.strokeStyle = border; ctx.strokeRect(ox + j * oc + 0.5, oy + i * oc + 0.5, oc - 1, oc - 1); ctx.fillStyle = text; ctx.fillText(fmt(v), ox + (j + 0.5) * oc, oy + (i + 0.5) * oc); }
    ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.strokeRect(ox + oj * oc + 1.5, oy + oi * oc + 1.5, oc - 3, oc - 3); ctx.lineWidth = 1;
    // arrows + labels
    const arrow = (x0, x1, y) => { ctx.strokeStyle = muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1 - 7, y - 4); ctx.moveTo(x1, y); ctx.lineTo(x1 - 7, y + 4); ctx.stroke(); ctx.lineWidth = 1; };
    arrow(ix + n * ic + p * ic + 8, kx - 8, h / 2 + 6); arrow(kx + 3 * kc + 8, ox - 8, h / 2 + 6);
    ctx.fillStyle = muted; ctx.font = '11px system-ui, sans-serif';
    ctx.fillText('⊛', (ix + n * ic + p * ic + kx) / 2, h / 2 - 6); ctx.fillText(`s = ${c.stride}${c.relu ? ', ReLU' : ''}`, (kx + 3 * kc + ox) / 2, h / 2 - 6);
    ctx.fillText(`${s.input} ${n}×${n}${p ? ` + ${s.pad}` : ''}`, ix + n * ic / 2, iy - p * ic - 12); ctx.fillText(s.kern, kx + 1.5 * kc, ky - 12); ctx.fillText(`${s.output} ${m}×${m}`, ox + m * oc / 2, oy - 12);
    const q = (k) => this.shadowRoot.querySelector(k); q('.formula').textContent = s.formula(n, p, c.stride, m); q('.params').textContent = s.params(m * m);
    const terms = R.terms.map((t, i) => { const neg = t.w < 0; return (i === 0 ? (neg ? '−' : '') : (neg ? ' − ' : ' + ')) + `${fmt(Math.abs(t.w))}·${fmt(t.x)}`; }).join('');
    q('.calc').textContent = s.calc(oi, oj, terms, fmt(R.sum), c.relu);
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfConvFilter);
})();
