/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-chain-rule-back> — the chain rule read backwards: the loss does not contain the first weight, so start at the loss and
// go back link by link (output, activation input, first neuron) until the first weight is reached; the product grows on the way.
// Plain script in an IIFE. No imports, no exports.
(() => {
const TAG = 'of-chain-rule-back';

const DEFAULT_CONFIG = Object.freeze({ w1: 0.8, w2: 2, x: 1.5, y: 1, act: 'sigmoid', step: 0 });
const B1 = -0.5, B2 = -1, N = 5, ACTS = ['sigmoid', 'tanh', 'relu'];

const I18N = {
  en: { title: 'The chain rule backwards: from the loss to the first weight', hint: 'The formula of the loss does not contain w₁, so its derivative cannot be read off directly. Start at the loss and go back one link at a time; multiply what you collect.',
        w1: 'First weight w₁', w2: 'Second weight w₂', x: 'Input x', y: 'Target y', act: 'Activation', sigmoid: 'sigmoid', tanh: 'tanh', relu: 'ReLU', next: 'Go back one link', all: 'Go all the way', reset: 'Start again',
        n1: 'neuron 1', n2: 'neuron 2', link: 'link', soFar: 'product so far', ask: '∂L/∂w₁ = ?', check: 'Check: a tiny nudge of w₁ gives', free: 'On the way, for w₂:',
        s: ['L depends on a₂ only. How does w₁ get there? Through z₁, a₁, z₂ and a₂.', 'Start at the end: how does the loss react to the output?', 'Through the activation of the output neuron: its slope at z₂.', 'Through the weight between the neurons: z₂ grows by w₂ when a₁ grows by 1.', 'Through the activation of the first neuron: its slope at z₁.', 'We have reached the first weight: z₁ grows by x when w₁ grows by 1.'] },
  ru: { title: 'Цепное правило в обратную сторону: от потерь к первому весу', hint: 'В формуле потерь нет w₁, поэтому производную нельзя найти сразу. Начните с потерь и возвращайтесь по одному звену, перемножая то, что собрали.',
        w1: 'Первый вес w₁', w2: 'Второй вес w₂', x: 'Вход x', y: 'Цель y', act: 'Активация', sigmoid: 'сигмоида', tanh: 'tanh', relu: 'ReLU', next: 'На одно звено назад', all: 'Пройти весь путь', reset: 'Начать сначала',
        n1: 'нейрон 1', n2: 'нейрон 2', link: 'звено', soFar: 'произведение', ask: '∂L/∂w₁ = ?', check: 'Проверка: крошечный сдвиг w₁ даёт', free: 'По пути, для w₂:',
        s: ['L зависит только от a₂. Как туда попадает w₁? Через z₁, a₁, z₂ и a₂.', 'Начинаем с конца: как потери отвечают на изменение выхода?', 'Через активацию выходного нейрона: её наклон в точке z₂.', 'Через вес между нейронами: z₂ растёт на w₂, когда a₁ растёт на 1.', 'Через активацию первого нейрона: её наклон в точке z₁.', 'Мы дошли до первого веса: z₁ растёт на x, когда w₁ растёт на 1.'] },
  ar: { title: 'قاعدة السلسلة إلى الخلف: من الخطأ إلى الوزن الأول', hint: 'معادلة الخطأ لا تحتوي على w₁، لذلك لا نستطيع حساب مشتقها بالنسبة إليه مباشرة. ابدأ من الخطأ وارجع حلقة بعد حلقة، واضرب ما تجمعه.',
        w1: 'الوزن الأول w₁', w2: 'الوزن الثاني w₂', x: 'المدخل x', y: 'الهدف y', act: 'دالة التنشيط', sigmoid: 'sigmoid', tanh: 'tanh', relu: 'ReLU', next: 'ارجع حلقة واحدة', all: 'ارجع حتى البداية', reset: 'ابدأ من جديد',
        n1: 'العصبون 1', n2: 'العصبون 2', link: 'الحلقة', soFar: 'حاصل الضرب حتى الآن', ask: '∂L/∂w₁ = ?', check: 'للتحقق: تحريك w₁ مقدارًا ضئيلًا يعطي', free: 'وفي الطريق، للوزن w₂:',
        s: ['الخطأ L يعتمد على a₂ فقط. كيف يصل إليه w₁؟ عبر z₁ ثم a₁ ثم z₂ ثم a₂.', 'نبدأ من النهاية: كيف يتغيّر الخطأ عندما يتغيّر الخرج؟', 'نمرّ بدالة التنشيط في عصبون الخرج: ميلها عند z₂.', 'نمرّ بالوزن بين العصبونين: يزيد z₂ بمقدار w₂ عندما يزيد a₁ بمقدار 1.', 'نمرّ بدالة التنشيط في العصبون الأول: ميلها عند z₁.', 'وصلنا إلى الوزن الأول: يزيد z₁ بمقدار x عندما يزيد w₁ بمقدار 1.'] },
};

const num = (n, d) => { const t = Number(n).toFixed(d); return (Number(t) === 0 ? (0).toFixed(d) : t).replace('-', '−'); };
const val = (n) => num(n, Math.abs(n) < 0.1 && n !== 0 ? 3 : 2), rate = (n) => num(n, Math.abs(n) < 1 ? 3 : 2), fine = (n) => num(n, 4), par = (t) => (t[0] === '−' ? `(${t})` : t);
const F = {
  sigmoid: { f: (z) => 1 / (1 + Math.exp(-z)), d: (z) => { const a = 1 / (1 + Math.exp(-z)); return a * (1 - a); }, t: (i) => `a${i}·(1 − a${i})` },
  tanh: { f: Math.tanh, d: (z) => 1 - Math.tanh(z) ** 2, t: (i) => `1 − a${i}²` },
  relu: { f: (z) => Math.max(0, z), d: (z) => (z > 0 ? 1 : 0), t: (i) => `z${i} > 0 ? 1 : 0` },
};
function model(c) {
  const A = F[c.act], fwd = (w1) => { const z1 = w1 * c.x + B1, a1 = A.f(z1), z2 = c.w2 * a1 + B2, a2 = A.f(z2); return { z1, a1, z2, a2, L: 0.5 * (a2 - c.y) ** 2 }; }, v = fwd(c.w1);
  const back = [['L', 'a₂', 'a₂ − y', v.a2 - c.y], ['a₂', 'z₂', A.t('₂'), A.d(v.z2)], ['z₂', 'a₁', 'w₂', c.w2], ['a₁', 'z₁', A.t('₁'), A.d(v.z1)], ['z₁', 'w₁', 'x', c.x]];
  let p = 1; const rows = back.map(([o, i, text, s]) => { p *= s; return { o, i, text, s, p }; });
  return { v, rows, g2: rows[1].p * v.a1, check: (fwd(c.w1 + 1e-5).L - fwd(c.w1 - 1e-5).L) / 2e-5 };
}

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); }
  .say { margin: 10px 0 6px; min-block-size: 2.7em; font-size: 0.95rem; line-height: 1.35; }
  .rows { display: grid; gap: 3px; direction: ltr; font: 0.88rem ui-monospace, Consolas, monospace; }
  .rows div { display: grid; grid-template-columns: 1.5fr 1fr 1.5fr; gap: 10px; padding: 3px 8px; border-radius: 6px; border-inline-start: 3px solid transparent; }
  .rows .off { opacity: 0.4; } .rows .now { background: var(--bg-elev, #161b22); border-inline-start-color: var(--accent-2, #f9c74f); }
  .rows .v { color: var(--accent-3, #f3722c); } .rows .p { color: var(--accent-2, #f9c74f); text-align: end; }
  @container (max-width: 560px) { .rows { font-size: 0.78rem; } .rows div { grid-template-columns: 1.5fr 1.2fr; } .rows .p { grid-column: 1 / -1; text-align: start; } }
  .res { margin-block-start: 8px; min-block-size: 4.4em; font-size: 0.9rem; line-height: 1.5; }
  .res p { margin: 0; } .res b { font: 600 0.92rem ui-monospace, Consolas, monospace; direction: ltr; unicode-bidi: isolate; display: inline-block; }
  .res .g { color: var(--accent-2, #f9c74f); } .res .c { color: var(--accent, #5a8af0); } .res .w { color: var(--text-muted, #9aa4b2); }
  .buttons { display: flex; gap: 10px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  .controls { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-block-start: 12px; align-items: end; }
  @container (max-width: 640px) { .controls { grid-template-columns: 1fr 1fr; } }
  label { display: grid; gap: 4px; font-size: 0.9rem; } .row { display: flex; justify-content: space-between; gap: 6px; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  button, select { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  button[name="next"] { border-color: var(--accent-2, #f9c74f); }
  button:disabled { opacity: 0.45; cursor: default; }
`;

class OfChainRuleBack extends HTMLElement {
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
      const lim = (v, a, b) => Math.min(b, Math.max(a, v)); for (const k of ['w1', 'w2', 'x']) cfg[k] = lim(cfg[k], -3, 3); cfg.y = lim(cfg.y, 0, 1); cfg.step = lim(Math.round(cfg.step), 0, N); if (!ACTS.includes(cfg.act)) cfg.act = DEFAULT_CONFIG.act; return cfg;
    } catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const sl = (k, min, max, step) => `<label><span class="row"><span>${s[k]}</span><output name="${k}"></output></span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${c[k]}"></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <canvas aria-label="${s.title}" role="img"></canvas>
      <div class="buttons"><button type="button" name="next">${s.next}</button><button type="button" name="all">${s.all}</button><button type="button" name="reset">${s.reset}</button></div>
      <p class="say" aria-live="polite"></p><div class="rows"></div><div class="res"></div>
      <div class="controls">${sl('w1', -3, 3, 0.1)}${sl('w2', -3, 3, 0.1)}${sl('x', -3, 3, 0.1)}${sl('y', 0, 1, 0.05)}<label><span>${s.act}</span><select name="act">${ACTS.map((v) => `<option value="${v}" ${c.act === v ? 'selected' : ''}>${s[v]}</option>`).join('')}</select></label></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    const go = (name, to) => this.shadowRoot.querySelector(`button[name="${name}"]`).addEventListener('click', () => { this._cfg.step = to(); this._changed(); });
    go('next', () => Math.min(N, this._cfg.step + 1)); go('all', () => N); go('reset', () => 0);
    this._sync(); this._scheduleDraw();
  }
  _onInput(e) { const { name, type } = e.target; this._cfg[name] = type === 'range' ? Number(e.target.value) : e.target.value; this._changed(); }
  _changed() { this._sync(); this._scheduleDraw(); this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _sync() {
    const c = this._cfg, s = I18N[this._lang], q = (k) => this.shadowRoot.querySelector(k), m = model(c);
    for (const k of ['w1', 'w2', 'x', 'y']) { q(`output[name="${k}"]`).textContent = num(c[k], 2); if (Number(q(`input[name="${k}"]`).value) !== c[k]) q(`input[name="${k}"]`).value = String(c[k]); }
    q('select').value = c.act; q('.say').textContent = s.s[c.step];
    q('.rows').innerHTML = m.rows.map((r, i) => { const on = i < c.step; return `<div class="${on ? (i === c.step - 1 ? 'now' : '') : 'off'}"><span>∂${r.o}/∂${r.i} = ${on ? r.text.replace('>', '&gt;') : '?'}</span><span class="v">${on ? rate(r.s) : ''}</span><span class="p">∂L/∂${r.i} = ${on ? fine(r.p) : '?'}</span></div>`; }).join('');
    q('.res').innerHTML = (c.step === N ? `<p><b class="g">∂L/∂w₁ = ${m.rows.map((r) => par(rate(r.s))).join(' × ')} = ${fine(m.rows[4].p)}</b></p><p>${s.check} <b class="c">${fine(m.check)}</b></p>` : `<p><b class="g">${s.ask}</b></p>`) + (c.step >= 2 ? `<p class="w">${s.free} <b>∂L/∂w₂ = ∂L/∂z₂ · a₁ = ${fine(m.g2)}</b></p>` : '');
    q('button[name="next"]').disabled = q('button[name="all"]').disabled = c.step === N; q('button[name="reset"]').disabled = c.step === 0;
  }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, m = model(c), dpr = window.devicePixelRatio || 1, w = Math.max(280, canvas.clientWidth || this.clientWidth || 320);
    const gap = (w - 12) / 6, r = Math.min(30, gap * 0.31), h = Math.round(r * 2 + 190), y0 = 108 + r * 0.2;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.direction = 'ltr';
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const grid = col('--border', '#2a323d'), muted = col('--text-muted', '#9aa4b2'), text = col('--text', '#e6e9ee'), line = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), hot = col('--accent-3', '#f3722c'), bg = col('--bg', '#0f1216'), card = col('--bg-card', '#1b2129');
    ctx.clearRect(0, 0, w, h); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const mono = 'ui-monospace, Consolas, monospace', fs = Math.max(11, Math.min(15, gap * 0.17));
    const put = (t, x, y, color, font) => { ctx.fillStyle = color; ctx.font = font; ctx.fillText(t, x, y); };
    const arrow = (x1, y1, x2, y2, color, lw) => { const a = Math.atan2(y2 - y1, x2 - x1), k = 6 + lw; ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * k * 0.7, y2 - Math.sin(a) * k * 0.7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - k * Math.cos(a - 0.45), y2 - k * Math.sin(a - 0.45)); ctx.lineTo(x2 - k * Math.cos(a + 0.45), y2 - k * Math.sin(a + 0.45)); ctx.fill(); };
    // left to right: w₁ → z₁ → a₁ → z₂ → a₂ → L; the walk back uses the arcs below the row
    const X = (i) => 6 + gap * (i + 0.5), names = ['w₁', 'z₁', 'a₁', 'z₂', 'a₂', 'L'], values = [c.w1, m.v.z1, m.v.a1, m.v.z2, m.v.a2, m.v.L], reached = N - c.step;
    for (const [i, t] of [[1, s.n1], [3, s.n2]]) { ctx.strokeStyle = grid; ctx.lineWidth = 1.5; ctx.fillStyle = card; ctx.beginPath(); ctx.roundRect(X(i) - r - 7, y0 - r - 9, gap + 2 * r + 14, 2 * r + 18, 14); ctx.fill(); ctx.stroke(); put(t, X(i) + gap * 0.62, y0 - r - 21, muted, `12px system-ui, "Segoe UI", Arial, sans-serif`); }
    for (let i = 0; i < 5; i++) arrow(X(i) + r + 2, y0, X(i + 1) - r - 2, y0, muted, 1.5);
    for (const [i, t, v] of [[1, 'x', c.x], [3, 'w₂', c.w2], [5, 'y', c.y]]) { put(t, X(i), 16, i === 3 && c.step >= 2 ? gold : muted, `600 ${fs}px ${mono}`); put(val(v), X(i), 33, text, `${fs - 1}px ${mono}`); arrow(X(i), 44, X(i), y0 - r - 3, muted, 1.2); }
    names.forEach((t, i) => {
      const lit = c.step > 0 && i >= reached, aim = i === 0; ctx.beginPath(); ctx.arc(X(i), y0, r, 0, 7); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = lit ? gold : aim ? hot : line; ctx.lineWidth = lit || aim ? 3 : 2; if (aim && !lit) ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
      put(t, X(i), y0 - r * 0.32, text, `700 ${fs}px ${mono}`); put(val(values[i]), X(i), y0 + r * 0.34, muted, `${Math.max(10, fs - 2)}px ${mono}`);
    });
    m.rows.forEach((k, j) => {
      const from = N - j, to = from - 1, on = j < c.step, now = j === c.step - 1, yb = y0 + r + 12, dip = 26; if (!on) { ctx.globalAlpha = 0.35; ctx.setLineDash([3, 4]); }
      const xa = X(from) - 5, xb = X(to) + 5, color = on ? (now ? gold : hot) : grid; ctx.strokeStyle = color; ctx.lineWidth = now ? 3 : 2; ctx.beginPath(); ctx.moveTo(xa, yb); ctx.bezierCurveTo(xa - 4, yb + dip, xb + 4, yb + dip, xb, yb + 5); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(xb, yb - 3); ctx.lineTo(xb - 5, yb + 7); ctx.lineTo(xb + 6, yb + 6); ctx.fill(); ctx.globalAlpha = 1;
      const mx = (xa + xb) / 2; put(on ? rate(k.s) : '?', mx, yb + dip + 7, on ? color : muted, `700 ${fs}px ${mono}`);
      if (on && j < 4) put('×', X(to), yb + dip + 7, muted, `700 ${fs}px ${mono}`);
    });
    const last = c.step ? m.rows[c.step - 1] : null; put(last ? `∂L/∂${last.i} = ${fine(last.p)}` : s.ask, w / 2, h - 18, gold, `700 ${Math.max(14, fs + 2)}px ${mono}`);
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfChainRuleBack);
})();
