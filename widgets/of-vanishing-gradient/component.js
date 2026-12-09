/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-vanishing-gradient> — how far back an RNN remembers. One pulse x_1 = 1 (x_t = 0 after) is pushed through a
// one-unit recurrent cell h_t = f(W_x·x_t + W_h·h_{t−1} + b) with W_x = 1, b = 0, h_0 = 0 and f = tanh or identity (linear).
// Top chart: the trace h_1 … h_T as bars; the first step at which |h_t| < 1 % of the pulse is the «memory horizon».
// Bottom chart: the gradient ∂h_T/∂h_t for every t, i.e. the product of the per-step factors W_h·f′(z_k) for k = t+1 … T
// (f′ = 1 for linear, f′ = 1 − h_k² for tanh), on a log10 axis from 10⁴ down to 10⁻⁸ — a straight line in the linear case,
// falling for |W_h| < 1 and rising for |W_h| > 1. Everything is computed in the browser from the sliders — no data file,
// no network. Plain script wrapped in an IIFE (loads from file:// and via import()).
(() => {
const TAG = 'of-vanishing-gradient';
const ACTS = ['tanh', 'linear'], MIN_T = 5, MAX_T = 40, MIN_W = 0.1, MAX_W = 2.0, LOG_MIN = -8, LOG_MAX = 4, HORIZON = 0.01;
const DEFAULT_CONFIG = Object.freeze({ length: 20, wh: 0.5, activation: 'tanh', injected: true });

const I18N = {
  en: { title: 'How far back an RNN remembers',
        hint: 'A single pulse x₁ = 1 enters a one-unit recurrent cell h_t = f(x_t + W_h·h_{t−1}); then only zeros. Watch its trace fade or blow up, and the gradient ∂h_T/∂h_t shrink or grow by one factor W_h·f′ per step.',
        length: 'Sequence length T', wh: 'Recurrent weight W_h', activation: 'Activation', tanh: 'tanh', linear: 'linear', inject: 'Inject pulse', reset: 'Reset',
        trace: 'hidden-state trace h₁ … h_T after the pulse', grad: 'gradient ∂h_T/∂h_t per step t (log scale)', horizon: 'memory horizon', none: 'no horizon', step: 'step', clipped: 'clipped at the axis edge',
        read1: (wh, T, act) => `W_h = ${wh} · T = ${T} · f = ${act} · W_x = 1, b = 0, h₀ = 0`,
        read2: (t, v) => `memory horizon: step ${t} — the first step where |h_t| < 1 % of the pulse (|h_${t}| = ${v})`,
        read2none: (v, T) => `memory horizon: none — |h_T| = ${v} at T = ${T} is still ≥ 1 % of the pulse`,
        read3: (g, n, m) => `∂h_T/∂h₁ = ${g} — the product of ${n} factors W_h·f′, mean factor ${m}`,
        notInjected: 'no pulse injected — the trace is all zeros; press «Inject pulse»',
        vanish: (wh) => `|W_h| = ${wh} < 1: each step multiplies the signal and the gradient by at most ${wh} — exponential decay, a straight falling line on the log scale.`,
        explode: (wh) => `|W_h| = ${wh} > 1, linear: each step multiplies by ${wh} — exponential growth, a straight rising line; nothing stops it.`,
        unit: 'W_h = 1, linear: the pulse is copied unchanged and every gradient is exactly 1 — stable, but only on this knife edge.',
        saturate: (wh, h, f) => `|W_h| = ${wh} > 1, tanh: the state saturates at h ≈ ${h} instead of exploding, but there f′ = 1 − h² ≈ ${f}, so the per-step factor W_h·f′ ≈ ${(wh * f).toFixed(3)} < 1 and the gradient still vanishes.`,
        tanhUnit: (f) => `W_h = 1, tanh: the pulse decays slowly and f′ = 1 − h² < 1 at every step (≈ ${f} at the end), so the gradient still shrinks.` },
  ru: { title: 'Как далеко назад помнит RNN',
        hint: 'Один импульс x₁ = 1 входит в рекуррентную ячейку с одним нейроном h_t = f(x_t + W_h·h_{t−1}); дальше только нули. Смотрите, как его след затухает или взрывается, а градиент ∂h_T/∂h_t уменьшается или растёт на множитель W_h·f′ за шаг.',
        length: 'Длина последовательности T', wh: 'Рекуррентный вес W_h', activation: 'Активация', tanh: 'tanh', linear: 'линейная', inject: 'Подать импульс', reset: 'Сброс',
        trace: 'след скрытого состояния h₁ … h_T после импульса', grad: 'градиент ∂h_T/∂h_t по шагам t (лог. шкала)', horizon: 'горизонт памяти', none: 'горизонта нет', step: 'шаг', clipped: 'обрезано по краю оси',
        read1: (wh, T, act) => `W_h = ${wh} · T = ${T} · f = ${act} · W_x = 1, b = 0, h₀ = 0`,
        read2: (t, v) => `горизонт памяти: шаг ${t} — первый шаг, где |h_t| < 1 % импульса (|h_${t}| = ${v})`,
        read2none: (v, T) => `горизонт памяти: нет — |h_T| = ${v} при T = ${T} всё ещё ≥ 1 % импульса`,
        read3: (g, n, m) => `∂h_T/∂h₁ = ${g} — произведение ${n} множителей W_h·f′, средний множитель ${m}`,
        notInjected: 'импульс не подан — след состоит из нулей; нажмите «Подать импульс»',
        vanish: (wh) => `|W_h| = ${wh} < 1: каждый шаг умножает сигнал и градиент не более чем на ${wh} — экспоненциальное затухание, прямая падающая линия на лог. шкале.`,
        explode: (wh) => `|W_h| = ${wh} > 1, линейная: каждый шаг умножает на ${wh} — экспоненциальный рост, прямая восходящая линия; ничто его не останавливает.`,
        unit: 'W_h = 1, линейная: импульс копируется без изменений, каждый градиент ровно 1 — устойчиво, но только на этом лезвии ножа.',
        saturate: (wh, h, f) => `|W_h| = ${wh} > 1, tanh: состояние насыщается на h ≈ ${h} вместо взрыва, но там f′ = 1 − h² ≈ ${f}, так что множитель за шаг W_h·f′ ≈ ${(wh * f).toFixed(3)} < 1 и градиент всё равно затухает.`,
        tanhUnit: (f) => `W_h = 1, tanh: импульс затухает медленно, и f′ = 1 − h² < 1 на каждом шаге (≈ ${f} в конце), так что градиент всё равно уменьшается.` },
};
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const f2 = (x) => Number(x).toFixed(2), f4 = (x) => Number(x).toFixed(4), sci = (x) => Number(x).toExponential(2).replace('e', ' × 10^').replace('+', '');

// h_t = f(x_t + wh·h_{t−1}) with x_1 = pulse (1 or 0), x_t = 0 after; g[t] = ∂h_T/∂h_t = Π_{k=t+1..T} wh·f′(z_k); horizon = first t with |h_t| < 1 %.
function simulate(T, wh, act, pulse) {
  const h = [0], fp = [1];
  for (let t = 1; t <= T; t++) { const z = (t === 1 ? pulse : 0) + wh * h[t - 1]; const v = act === 'tanh' ? Math.tanh(z) : z; h.push(v); fp.push(act === 'tanh' ? 1 - v * v : 1); }
  const g = new Array(T + 1).fill(1);
  for (let t = T - 1; t >= 1; t--) g[t] = g[t + 1] * wh * fp[t + 1];
  let horizon = null; for (let t = 1; t <= T; t++) if (Math.abs(h[t]) < HORIZON * Math.abs(pulse || 1)) { horizon = t; break; }
  return { h, g, fp, horizon };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { simulate, DEFAULT_CONFIG, HORIZON, LOG_MIN, LOG_MAX };

const STYLE = `
  :host { display: block; inline-size: 100%; color: var(--text, #e6e9ee); font-family: system-ui, sans-serif; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  label { font-size: 0.85rem; } .ctl { display: grid; gap: 3px; }
  .modes { display: flex; gap: 14px; flex-wrap: wrap; font-size: 0.85rem; align-items: center; } .modes label { display: flex; gap: 6px; align-items: center; } .modes input { accent-color: var(--accent, #5a8af0); }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 5px 10px; cursor: pointer; }
  button[name="inject"] { border-color: var(--accent-2, #f9c74f); color: var(--accent-2, #f9c74f); }
  input[type="range"] { accent-color: var(--accent, #5a8af0); inline-size: 100%; }
  input:focus-visible, button:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  .controls { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px 14px; margin-block: 8px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr 1fr; } }
  .buttons { display: flex; gap: 8px; flex-wrap: wrap; }
  svg { inline-size: 100%; block-size: auto; background: var(--bg, #0f1216); border-radius: 6px; display: block; }
  svg text { font-size: 11px; fill: var(--text, #e6e9ee); pointer-events: none; } svg text.muted { fill: var(--text-muted, #9aa4b2); } svg text.gold { fill: var(--accent-2, #f9c74f); }
  .read { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.82rem; font-family: ui-monospace, Consolas, monospace; display: grid; gap: 4px; overflow-wrap: anywhere; }
  .read .gold { color: var(--accent-2, #f9c74f); } .read .muted { color: var(--text-muted, #9aa4b2); } .read .acc { color: var(--accent, #5a8af0); } .read .pink { color: #f28482; }
`;

const Base = typeof HTMLElement !== 'undefined' ? HTMLElement : class {}; // lets Node require() the pure function above
class OfVanishingGradient extends Base {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = this._parseConfig(null); this._raf = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); }
  disconnectedCallback() { if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    const clamp = (cfg) => { if (!ACTS.includes(cfg.activation)) cfg.activation = 'tanh'; cfg.length = Math.min(MAX_T, Math.max(MIN_T, Math.round(Number(cfg.length) || 0)));
      cfg.wh = Math.min(MAX_W, Math.max(MIN_W, Math.round((Number(cfg.wh) || 0) * 20) / 20)); cfg.injected = Boolean(cfg.injected); return cfg; };
    if (!raw) return clamp({ ...DEFAULT_CONFIG });
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; return clamp(cfg); }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return clamp({ ...DEFAULT_CONFIG }); }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="controls">
        <label class="ctl"><span>${s.length} <b class="tv">${c.length}</b></span><input type="range" name="length" min="${MIN_T}" max="${MAX_T}" step="1" value="${c.length}"></label>
        <label class="ctl"><span>${s.wh} <b class="wv">${f2(c.wh)}</b></span><input type="range" name="wh" min="${MIN_W}" max="${MAX_W}" step="0.05" value="${c.wh}"></label>
        <div class="modes"><span>${s.activation}:</span>${ACTS.map((a) => `<label><input type="radio" name="activation" value="${a}" ${c.activation === a ? 'checked' : ''}><span>${s[a]}</span></label>`).join('')}</div>
        <div class="buttons"><button type="button" name="inject">${s.inject}</button><button type="button" name="reset">${s.reset}</button></div>
      </div>
      <svg viewBox="0 0 640 430" role="img"></svg>
      <div class="read" aria-live="polite"><span class="muted l1"></span><span class="gold l2"></span><span class="acc l3"></span><span class="pink l4"></span></div>`;
    this.shadowRoot.querySelectorAll('input').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="inject"]').addEventListener('click', () => { this._cfg.injected = true; this._scheduleDraw(); this._emit(); });
    this.shadowRoot.querySelector('button[name="reset"]').addEventListener('click', () => { this._cfg = this._parseConfig(null); this._render(); this._emit(); });
    this._scheduleDraw();
  }
  _onInput(e) { const el = e.target, { name } = el, c = this._cfg;
    if (name === 'activation') c.activation = el.value;
    else if (el.type === 'range') { c[name] = Number(el.value); const b = this.shadowRoot.querySelector(name === 'wh' ? '.wv' : '.tv'); if (b) b.textContent = name === 'wh' ? f2(el.value) : el.value; }
    this._scheduleDraw(); this._emit(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _draw() {
    const s = I18N[this._lang], c = this._cfg, q = (k) => this.shadowRoot.querySelector(k), svg = q('svg');
    const T = c.length, wh = c.wh, act = c.activation, pulse = c.injected ? 1 : 0, { h, g, fp, horizon } = simulate(T, wh, act, pulse);
    const cs = getComputedStyle(this), col = (n, d) => (cs.getPropertyValue(n) || '').trim() || d;
    const acc = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), pink = '#f28482', border = col('--border', '#2a323d');
    const W = 640, padL = 56, padR = 16, x = (t) => padL + (t - 0.5) / T * (W - padL - padR), bw = Math.max(2, (W - padL - padR) / T * 0.7);
    // top chart: bars of h_t, y from 28 (max) to 190 (zero)
    const top0 = 28, top1 = 190, hmax = Math.max(...h.slice(1).map(Math.abs), 1e-9), yh = (v) => top1 - Math.abs(v) / hmax * (top1 - top0);
    let out = `<text x="${padL}" y="16" class="muted">${esc(s.trace)}</text><line x1="${padL}" y1="${top1}" x2="${W - padR}" y2="${top1}" stroke="${border}"/>`;
    out += `<text x="${padL - 6}" y="${top0 + 4}" text-anchor="end" class="muted">${hmax >= 100 ? sci(hmax) : f2(hmax)}</text><text x="${padL - 6}" y="${top1 + 4}" text-anchor="end" class="muted">0</text>`;
    for (let t = 1; t <= T; t++) out += `<rect x="${(x(t) - bw / 2).toFixed(1)}" y="${yh(h[t]).toFixed(1)}" width="${bw.toFixed(1)}" height="${(top1 - yh(h[t])).toFixed(1)}" fill="${acc}" opacity="${horizon && t >= horizon ? 0.35 : 0.85}"><title>h_${t} = ${f4(h[t])}</title></rect>`;
    for (let t = 1; t <= T; t += T > 20 ? 5 : T > 10 ? 2 : 1) out += `<text x="${x(t)}" y="${top1 + 13}" text-anchor="middle" class="muted">${t}</text>`;
    // horizon marker across both charts
    const bot0 = 240, bot1 = 400;
    if (pulse) { if (horizon) out += `<line x1="${x(horizon)}" y1="${top0 - 4}" x2="${x(horizon)}" y2="${bot1}" stroke="${gold}" stroke-dasharray="5 4"/><text x="${x(horizon) + 5}" y="${top0 + 14}" class="gold">${esc(s.horizon)}: ${esc(s.step)} ${horizon}</text>`;
      else out += `<text x="${W - padR}" y="${top0 + 14}" text-anchor="end" class="gold">${esc(s.horizon)}: ${esc(s.none)}</text>`; }
    // bottom chart: log10 |g_t| from LOG_MAX (top) to LOG_MIN (bottom), base-10 ticks
    const lg = (v) => Math.min(LOG_MAX, Math.max(LOG_MIN, Math.log10(Math.max(Math.abs(v), 1e-300)))), yg = (v) => bot0 + (LOG_MAX - lg(v)) / (LOG_MAX - LOG_MIN) * (bot1 - bot0);
    out += `<text x="${padL}" y="${bot0 - 12}" class="muted">${esc(s.grad)}</text>`;
    for (let e = LOG_MAX; e >= LOG_MIN; e--) { const y = yg(Math.pow(10, e)); out += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${e === 0 ? gold : border}" opacity="${e === 0 ? 0.6 : 1}"/>`;
      if (e % 2 === 0) out += `<text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="muted">10${e === 0 ? '⁰' : e === 1 ? '¹' : e === 2 ? '²' : e === 4 ? '⁴' : `^${e}`}</text>`; }
    let clipped = false; const pts = [];
    for (let t = 1; t <= T; t++) { const raw = Math.log10(Math.max(Math.abs(g[t]), 1e-300)); if (raw > LOG_MAX || raw < LOG_MIN) clipped = true; pts.push([x(t), yg(g[t])]); }
    const lineCol = act === 'linear' && wh > 1 ? pink : acc;
    out += `<polyline points="${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}" fill="none" stroke="${lineCol}" stroke-width="1.5"/>`;
    pts.forEach((p, i) => { out += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="${lineCol}"><title>∂h_${T}/∂h_${i + 1} = ${g[i + 1].toExponential(2)}</title></circle>`; });
    for (let t = 1; t <= T; t += T > 20 ? 5 : T > 10 ? 2 : 1) out += `<text x="${x(t)}" y="${bot1 + 14}" text-anchor="middle" class="muted">${t}</text>`;
    if (clipped) out += `<text x="${W - padR}" y="${bot0 - 12}" text-anchor="end" class="muted">${esc(s.clipped)}</text>`;
    svg.innerHTML = out;
    // readout
    q('.l1').textContent = s.read1(f2(wh), T, s[act]);
    if (!pulse) { q('.l2').textContent = s.notInjected; } else if (horizon) q('.l2').textContent = s.read2(horizon, f4(h[horizon])); else q('.l2').textContent = s.read2none(Math.abs(h[T]) >= 100 ? sci(h[T]) : f4(h[T]), T);
    const n = T - 1, mean = n > 0 ? Math.pow(Math.abs(g[1]), 1 / n) : 1;
    q('.l3').textContent = s.read3(sci(g[1]), n, mean.toFixed(3));
    let note; const fT = fp[T];
    if (act === 'linear') note = wh < 1 ? s.vanish(f2(wh)) : wh > 1 ? s.explode(f2(wh)) : s.unit;
    else note = wh < 1 ? s.vanish(f2(wh)) : wh > 1 ? s.saturate(f2(wh), f2(h[T]), fT.toFixed(3)) : s.tanhUnit(fT.toFixed(3));
    q('.l4').textContent = note;
  }
}
if (typeof customElements !== 'undefined' && !customElements.get(TAG)) customElements.define(TAG, OfVanishingGradient);
})();
