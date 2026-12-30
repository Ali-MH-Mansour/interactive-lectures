/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-chain-rule> — the chain rule on one neuron: nudge the weight, watch the change pass from link to link, multiply the
// slopes of the links and compare the product with the change that really happened. A second neuron makes the chain longer.
// Plain script in an IIFE. No imports, no exports.
(() => {
const TAG = 'of-chain-rule';

const DEFAULT_CONFIG = Object.freeze({ w: 0.8, x: 1.5, y: 1, dw: 0.5, two: false, step: 0 });
const B1 = -0.5, V = 2, B2 = -1; // fixed bias of the first neuron, weight and bias of the second

const I18N = {
  en: { title: 'The chain rule: how a small change of a weight reaches the loss', hint: 'Nudge the weight and follow the change from link to link. Each curve shows how fast its output follows its input. Multiply the slopes and compare with what really happened.',
        w: 'Weight w', x: 'Input x', y: 'Target y', dw: 'Nudge Δw', next: 'Next link', all: 'Show all links', two: 'Add a second neuron', slope: 'slope', product: 'product of slopes', measured: 'measured', gap: 'difference', same: 'the two agree' },
  ru: { title: 'Цепное правило: как малое изменение веса доходит до потерь', hint: 'Сдвиньте вес и проследите изменение от звена к звену. Каждая кривая показывает, как быстро выход следует за входом. Перемножьте наклоны и сравните с тем, что произошло на самом деле.',
        w: 'Вес w', x: 'Вход x', y: 'Цель y', dw: 'Сдвиг Δw', next: 'Следующее звено', all: 'Показать все звенья', two: 'Добавить второй нейрон', slope: 'наклон', product: 'произведение наклонов', measured: 'измерено', gap: 'расхождение', same: 'совпадают' },
  ar: { title: 'قاعدة السلسلة: كيف يصل تغيير صغير في الوزن إلى الخطأ', hint: 'حرّك الوزن قليلًا وتابع التغيير من حلقة إلى التي بعدها. كل منحنى يبيّن سرعة تغيّر المخرج مع المدخل. اضرب الميول ثم قارن الناتج بما حدث فعلًا.',
        w: 'الوزن w', x: 'المدخل x', y: 'الهدف y', dw: 'مقدار التحريك Δw', next: 'الحلقة التالية', all: 'أظهر كل الحلقات', two: 'أضف عصبونًا ثانيًا', slope: 'الميل', product: 'حاصل ضرب الميول', measured: 'المقيس', gap: 'الفرق', same: 'متطابقان' },
};

const num = (n, d) => { const t = Number(n).toFixed(d); return (Number(t) === 0 ? (0).toFixed(d) : t).replace('-', '−'); };
const val = (n) => num(n, Math.abs(n) < 0.1 && n !== 0 ? 3 : 2), rate = (n) => num(n, Math.abs(n) < 1 ? 3 : 2), fine = (n) => num(n, 4);
const sig = (z) => 1 / (1 + Math.exp(-z)), dsig = (z) => sig(z) * (1 - sig(z));

// The chain as a list of links; every link knows its function, its slope and the values before and after the nudge.
function chain(c) {
  const L = (i, o, text, f, d, dom) => ({ i, o, text, f, d, dom });
  const loss = (a) => 0.5 * (a - c.y) ** 2, dloss = (a) => a - c.y, first = (w) => w * c.x + B1;
  const list = c.two
    ? [L('w', 'z₁', 'z₁ = w·x − 0.5', first, () => c.x, [-3, 4]), L('z₁', 'a₁', 'a₁ = σ(z₁)', sig, dsig, [-6, 6]), L('a₁', 'z₂', 'z₂ = 2·a₁ − 1', (a) => V * a + B2, () => V, [0, 1]), L('z₂', 'a₂', 'a₂ = σ(z₂)', sig, dsig, [-6, 6]), L('a₂', 'L', 'L = (a₂ − y)² / 2', loss, dloss, [0, 1])]
    : [L('w', 'z', 'z = w·x − 0.5', first, () => c.x, [-3, 4]), L('z', 'a', 'a = σ(z)', sig, dsig, [-6, 6]), L('a', 'L', 'L = (a − y)² / 2', loss, dloss, [0, 1])];
  let p = c.w, q = c.w + c.dw, prod = 1;
  for (const l of list) { l.p = p; l.q = q; l.P = l.f(p); l.Q = l.f(q); l.s = l.d(p); prod *= l.s; l.prod = prod; l.real = (l.Q - l.P) / c.dw; p = l.P; q = l.Q; }
  return list;
}

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  .controls { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-block-start: 10px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr 1fr; } }
  .buttons { display: flex; gap: 12px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 4px; font-size: 0.9rem; } .buttons label { grid-template-columns: auto auto; align-items: center; gap: 6px; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input:focus-visible, button:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  button:disabled { opacity: 0.45; cursor: default; }
  .calc { margin-block-start: 10px; display: grid; grid-template-columns: auto 1fr; gap: 6px 12px; align-items: center; font-size: 0.9rem; }
  .calc b { font: 600 0.95rem ui-monospace, Consolas, monospace; direction: ltr; unicode-bidi: isolate; text-align: start; overflow-wrap: anywhere; }
  .calc .d { color: var(--text-muted, #9aa4b2); }
  .calc .p { color: var(--accent-2, #f9c74f); } .calc .m { color: var(--accent, #5a8af0); }
`;

class OfChainRule extends HTMLElement {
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
      const lim = (v, a, b) => Math.min(b, Math.max(a, v)); cfg.w = lim(cfg.w, -3, 3); cfg.x = lim(cfg.x, -3, 3); cfg.y = lim(cfg.y, 0, 1); cfg.dw = lim(cfg.dw, 0.01, 1); cfg.step = lim(Math.round(cfg.step), 0, cfg.two ? 5 : 3); return cfg;
    } catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const sl = (k, min, max, step) => `<label><span class="row"><span>${s[k]}</span><output name="${k}"></output></span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${c[k]}"></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <div class="calc" aria-live="polite"><span>${s.product}</span><b class="p"></b><span>${s.measured}</span><b class="m"></b><span></span><span class="d"></span></div>
      <div class="controls">${sl('w', -3, 3, 0.1)}${sl('dw', 0.01, 1, 0.01)}${sl('x', -3, 3, 0.1)}${sl('y', 0, 1, 0.05)}</div>
      <div class="buttons"><button type="button" name="next">${s.next}</button><button type="button" name="all">${s.all}</button><label><input type="checkbox" name="two" ${c.two ? 'checked' : ''}><span>${s.two}</span></label></div>`;
    this.shadowRoot.querySelectorAll('input').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="next"]').addEventListener('click', () => { const n = this._cfg.two ? 5 : 3; this._cfg.step = this._cfg.step >= n ? 1 : this._cfg.step + 1; this._changed(); });
    this.shadowRoot.querySelector('button[name="all"]').addEventListener('click', () => { this._cfg.step = 0; this._changed(); });
    this._sync(); this._scheduleDraw();
  }
  _onInput(e) { const { name, type } = e.target; this._cfg[name] = type === 'checkbox' ? e.target.checked : Number(e.target.value); if (name === 'two') this._cfg.step = 0; this._changed(); }
  _changed() { this._sync(); this._scheduleDraw(); this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _sync() {
    const c = this._cfg, s = I18N[this._lang], q = (k) => this.shadowRoot.querySelector(k);
    for (const k of ['w', 'x', 'y', 'dw']) { q(`output[name="${k}"]`).textContent = num(c[k], 2); if (Number(q(`input[name="${k}"]`).value) !== c[k]) q(`input[name="${k}"]`).value = String(c[k]); }
    const all = chain(c), shown = c.step ? all.slice(0, c.step) : all, last = shown[shown.length - 1], par = (t) => (t[0] === '−' ? `(${t})` : t);
    q('.p').textContent = `d${last.o}/dw = ${shown.map((l) => par(rate(l.s))).join(' × ')}${shown.length > 1 ? ` = ${fine(last.prod)}` : ''}`;
    const diff = Math.abs(last.prod - last.real), rel = diff / Math.max(Math.abs(last.prod), 1e-9);
    q('.m').textContent = `Δ${last.o}/Δw = ${par(fine(last.Q - last.P))} / ${num(c.dw, 2)} = ${fine(last.real)}`;
    q('.d').textContent = diff < 5e-5 ? s.same : `${s.gap}: ${rel > 9.99 ? '> 999' : Math.max(1, Math.round(rel * 100))}%`;
    q('button[name="all"]').disabled = c.step === 0;
  }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, links = chain(c), n = links.length, dpr = window.devicePixelRatio || 1;
    const w = Math.max(280, canvas.clientWidth || this.clientWidth || 320), pad = 12, gap = 30;
    const per = Math.max(w < 420 ? 1 : 2, Math.min(n, Math.floor((w + gap) / 168))), rows = Math.ceil(n / per), pw = (w - 2 * pad - gap * (per - 1)) / per, ph = Math.min(180, Math.max(96, pw * 0.72)), rh = ph + 84, h = rows * rh + pad;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.direction = 'ltr';
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const grid = col('--border', '#2a323d'), muted = col('--text-muted', '#9aa4b2'), text = col('--text', '#e6e9ee'), line = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), hot = col('--accent-3', '#f3722c');
    ctx.clearRect(0, 0, w, h);
    const label = (t, x, y, color, font, align = 'center') => { ctx.fillStyle = color; ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y, align === 'center' ? pw : undefined); };
    const seg = (x1, y1, x2, y2, color, lw, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
    const sans = 'system-ui, "Segoe UI", Arial, sans-serif', mono = 'ui-monospace, Consolas, monospace';
    links.forEach((l, i) => {
      const x0 = pad + (i % per) * (pw + gap), y0 = pad + Math.floor(i / per) * rh + 44, on = !c.step || i < c.step, now = c.step === i + 1;
      ctx.globalAlpha = on ? 1 : 0.18;
      label(l.text, x0 + pw / 2, y0 - 32, text, `600 14px ${mono}`);
      label(`${l.o}:  ${val(l.P)} → ${val(l.Q)}`, x0 + pw / 2, y0 - 13, muted, `12.5px ${mono}`);
      let lo = Infinity, hi = -Infinity; const [a, b] = l.dom;
      for (let k = 0; k <= 60; k++) { const v = l.f(a + (b - a) * k / 60); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      if (hi - lo < 1e-6) { lo -= 1; hi += 1; } const m = (hi - lo) * 0.1; lo -= m; hi += m;
      const X = (v) => x0 + (v - a) / (b - a) * pw, Y = (v) => y0 + ph - (v - lo) / (hi - lo) * ph;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, pw, ph); ctx.clip();
      if (a < 0 && b > 0) seg(X(0), y0, X(0), y0 + ph, grid, 1); if (lo < 0 && hi > 0) seg(x0, Y(0), x0 + pw, Y(0), grid, 1);
      const far = b - a; seg(X(l.p - far), Y(l.P - l.s * far), X(l.p + far), Y(l.P + l.s * far), gold, 1.5, [5, 4]);
      ctx.strokeStyle = line; ctx.lineWidth = 2.5; ctx.beginPath(); for (let k = 0; k <= 80; k++) { const v = a + (b - a) * k / 80; k ? ctx.lineTo(X(v), Y(l.f(v))) : ctx.moveTo(X(v), Y(l.f(v))); } ctx.stroke();
      seg(X(l.p), Y(l.P), X(l.q), Y(l.P), hot, 3); seg(X(l.q), Y(l.P), X(l.q), Y(l.Q), hot, 3);
      for (const [px, py, fill] of [[l.q, l.Q, hot], [l.p, l.P, text]]) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(X(px), Y(py), 5, 0, 7); ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = now ? gold : grid; ctx.lineWidth = now ? 2 : 1; ctx.strokeRect(x0, y0, pw, ph);
      ctx.fillStyle = col('--bg', '#0f1216'); ctx.fillRect(x0 + pw - 25, y0 + ph - 19, 23, 17); ctx.fillRect(x0 + 2, y0 + 2, 23, 17); // keep the axis names clear of the curve
      label(l.i, x0 + pw - 6, y0 + ph - 10, muted, `12px ${mono}`, 'right'); label(l.o, x0 + 6, y0 + 11, muted, `12px ${mono}`, 'left');
      label(`${s.slope} \u2066${rate(l.s)}\u2069`, x0 + pw / 2, y0 + ph + 19, gold, `700 16px ${sans}`);
      if (i < n - 1 && (i % per) < per - 1) { ctx.globalAlpha = !c.step || i + 1 < c.step ? 1 : 0.18; label('×', x0 + pw + gap / 2, y0 + ph + 19, gold, `700 18px ${sans}`); label('→', x0 + pw + gap / 2, y0 + ph / 2, muted, `700 18px ${sans}`); }
    });
    ctx.globalAlpha = 1;
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfChainRule);
})();
