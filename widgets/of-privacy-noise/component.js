/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-privacy-noise> — the seventh salary: the learner is the attacker who knows every salary but one. An exact
// published sum gives the last one away; Laplace noise (differential privacy) hides it at the price of a less exact
// sum. Publishing the same sum many times lets the attacker average the noise out.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-privacy-noise';

const DEFAULT_CONFIG = Object.freeze({ noise: false, epsilon: 5, people: 7, seed: 15823, showCalc: true });
// thousands; any one salary lies between 0 and SENS, so one person changes the sum by at most SENS
const SALARIES = [48, 55, 60, 62, 68, 75], SECRET = 71, SENS = 100, SIZES = [7, 70, 700], AXIS = 300, KEEP = 400;
const PATTERN = SALARIES.reduce((a, b) => a + b, 0) + SECRET;

function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function laplace(r) { const u = r() - 0.5; return -Math.sign(u) * Math.log(Math.max(1e-12, 1 - 2 * Math.abs(u))); }

const I18N = {
  en: {
    title: 'Find the seventh salary (differential privacy)',
    hint: 'You are the attacker. You know every salary except one, and the director publishes only the sum. Subtract, and the secret is yours. Then switch the noise on.',
    noise: 'Add random noise to the sum', eps: 'ε (small ε = much noise)', people: 'People in the department', again: 'Publish again', many: 'Publish 100 more times', reset: 'Start again', showCalc: 'Show the calculation',
    known: 'you know these salaries', secret: 'secret', more: (n) => `you know these, and ${n} more like them`, guess: 'your guess', truth: 'true salary',
    published: 'published sum', error: 'you are wrong by', price: 'typical error of the sum', average: 'average', axis: (n) => `your guesses so far: ${n}`,
    out: 'the secret is out: the exact sum gave it away', hid: 'one noisy answer: you cannot be sure', lucky: 'close by luck, but the attacker cannot know that', leak: 'too many answers: the noise averages out and the secret leaks', soon: 'the average is closing in: a few more answers are enough',
    calcTitle: 'The calculation', c1: 'Published', c2: 'Guess', c3: 'Noise size', c4: 'Price for the reader', c5: 'Average of all guesses', noNoise: 'no noise', ofSum: 'of the sum',
  },
  ru: {
    title: 'Найдите седьмую зарплату (дифференциальная приватность)',
    hint: 'Вы — атакующий. Вы знаете все зарплаты, кроме одной, а директор публикует только сумму. Вычтите — и секрет ваш. Затем включите шум.',
    noise: 'Добавить к сумме случайный шум', eps: 'ε (малое ε = много шума)', people: 'Людей в отделе', again: 'Опубликовать ещё раз', many: 'Опубликовать ещё 100 раз', reset: 'Начать заново', showCalc: 'Показать вычисление',
    known: 'эти зарплаты вы знаете', secret: 'секрет', more: (n) => `вы знаете эти и ещё ${n} таких же`, guess: 'ваша догадка', truth: 'истинная зарплата',
    published: 'опубликованная сумма', error: 'вы ошиблись на', price: 'типичная ошибка суммы', average: 'среднее', axis: (n) => `ваших догадок: ${n}`,
    out: 'секрет раскрыт: точная сумма его выдала', hid: 'один зашумлённый ответ: уверенности нет', lucky: 'близко, но случайно, и атакующий этого не знает', leak: 'слишком много ответов: шум усредняется, и секрет утекает', soon: 'среднее приближается: хватит ещё нескольких ответов',
    calcTitle: 'Вычисление', c1: 'Опубликовано', c2: 'Догадка', c3: 'Размер шума', c4: 'Цена для читателя', c5: 'Среднее всех догадок', noNoise: 'без шума', ofSum: 'от суммы',
  },
};

const fmt = (n, d = 1) => { const s = Number(n).toFixed(d); return s === `-${(0).toFixed(d)}` ? (0).toFixed(d) : s.replace('-', '−'); };

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; } h3 { font-size: 0.9rem; margin: 10px 0 4px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); } canvas.axis { margin-block-start: 8px; }
  .controls { display: grid; grid-template-columns: 1fr 1.7fr; gap: 10px; margin-block-start: 10px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr; } }
  .buttons { display: flex; gap: 6px 12px; flex-wrap: wrap; margin-block-start: 8px; align-items: center; }
  label { display: grid; gap: 4px; font-size: 0.9rem; } label.check { grid-template-columns: auto 1fr; align-items: center; } label.on { margin-block-end: 8px; font-weight: 600; }
  .row { display: flex; justify-content: space-between; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  select, button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; }
  button { cursor: pointer; } button:disabled { opacity: 0.45; cursor: default; }
  .readout { margin-block-start: 8px; font-family: ui-monospace, Consolas, monospace; color: var(--accent-2, #f9c74f); display: flex; gap: 4px 16px; flex-wrap: wrap; }
  .readout .state.ok { color: var(--ok, #43aa8b); font-weight: 700; } .readout .state.bad { color: var(--danger, #f94144); font-weight: 700; }
  .calc ol { margin: 0; padding-inline-start: 20px; display: grid; gap: 4px; font-size: 0.85rem; }
  .calc code { font-family: ui-monospace, Consolas, monospace; } .calc b { font-weight: 600; }
`;

class OfPrivacyNoise extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._raf = null; this._ro = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._start(); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._cfg = this._parseConfig(n); this._start(); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; cfg.epsilon = Math.max(1, Math.min(20, Math.round(cfg.epsilon) || 5)); if (!SIZES.includes(cfg.people)) cfg.people = 7; return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  get _b() { return SENS / this._cfg.epsilon; }
  get _sum() { return PATTERN * this._cfg.people / 7; }
  get _knownSum() { return this._sum - SECRET; }
  _start() { const r = rng(this._cfg.seed * 7919 + 31); r(); this._r = r; this._g = []; this._publish(1); }
  _publish(n) { for (let i = 0; i < n && this._g.length <= KEEP; i++) this._g.push(this._cfg.noise ? SECRET + laplace(this._r) * this._b : SECRET); }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <label class="check on"><input type="checkbox" name="noise" ${c.noise ? 'checked' : ''}><span>${s.noise}</span></label>
      <canvas class="main" aria-label="${s.title}" role="img"></canvas>
      <canvas class="axis" aria-label="${s.guess}" role="img"></canvas>
      <div class="readout" aria-live="polite"><span class="r-pub"></span><span class="r-guess"></span><span class="r-err"></span><span class="r-price"></span><span class="state"></span></div>
      <div class="controls">
        <label><span>${s.people}</span><select name="people">${SIZES.map((n) => `<option value="${n}" ${c.people === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label><span class="row"><span>${s.eps}</span><output name="epsilon">${c.epsilon}</output></span><input type="range" name="epsilon" min="1" max="20" step="1" value="${c.epsilon}" ${c.noise ? '' : 'disabled'}></label>
      </div>
      <div class="buttons"><button type="button" name="again">${s.again}</button><button type="button" name="many">${s.many}</button><button type="button" name="reset">${s.reset}</button><label class="check"><input type="checkbox" name="showCalc" ${c.showCalc ? 'checked' : ''}><span>${s.showCalc}</span></label></div>
      <div class="calc" ${c.showCalc ? '' : 'hidden'}><h3>${s.calcTitle}</h3><ol></ol></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    const on = (n, fn) => this.shadowRoot.querySelector(`button[name="${n}"]`).addEventListener('click', () => { fn(); this._scheduleDraw(); });
    on('again', () => this._publish(1)); on('many', () => this._publish(100));
    on('reset', () => { this._cfg = { ...this._parseConfig(this.getAttribute('config')), showCalc: this._cfg.showCalc }; this._start(); this._render(); this._emit(); });
    this._scheduleDraw();
  }
  _onInput(e) {
    const { name, value, checked } = e.target;
    if (name === 'showCalc') { this._cfg.showCalc = checked; this.shadowRoot.querySelector('.calc').hidden = !checked; }
    else {
      if (name === 'noise') { this._cfg.noise = checked; this.shadowRoot.querySelector('input[name="epsilon"]').disabled = !checked; }
      else { this._cfg[name] = Number(value); if (name === 'epsilon') this.shadowRoot.querySelector('output[name="epsilon"]').textContent = value; }
      const n = this._cfg.noise ? this._g.length : 1; this._start(); this._publish(n - 1); // the same draws again, rescaled: only the learner's change is visible
    }
    this._scheduleDraw(); this._emit();
  }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _setup(canvas, h) { const dpr = window.devicePixelRatio || 1, w = Math.max(240, canvas.clientWidth || 320); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`; const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h }; }
  _draw() {
    const main = this.shadowRoot.querySelector('canvas.main'); if (!main) return;
    const s = I18N[this._lang], c = this._cfg, g = this._g, n = g.length, last = g[n - 1], avg = g.reduce((a, v) => a + v, 0) / n, b = this._b;
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), grid = col('--border', '#2a323d'), acc = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), hot = col('--accent-3', '#f3722c'), ok = col('--ok', '#43aa8b');
    { // seven salaries as bars, the seventh unknown; the latest guess is drawn on it
      const { ctx, w, h } = this._setup(main, 170), base = h - 24, top = 34, slot = w / 7.4, bw = Math.min(54, slot * 0.6), Y = (v) => base - Math.max(-5, Math.min(112, v)) / 112 * (base - top);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '12px system-ui, sans-serif';
      SALARIES.forEach((v, i) => { const x = slot * (i + 0.6); ctx.fillStyle = acc; ctx.fillRect(x - bw / 2, Y(v), bw, base - Y(v)); ctx.fillStyle = text; ctx.fillText(String(v), x, Y(v) - 9); ctx.fillStyle = muted; ctx.fillText(String(i + 1), x, base + 12); });
      const x = slot * 6.7; ctx.strokeStyle = muted; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.strokeRect(x - bw / 2, Y(SENS), bw, base - Y(SENS)); ctx.setLineDash([]);
      ctx.fillStyle = muted; ctx.font = 'bold 22px system-ui, sans-serif'; ctx.fillText('?', x, Y(28)); ctx.font = '12px system-ui, sans-serif'; ctx.fillText(s.secret, x, base + 12);
      ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - bw / 2 - 5, Y(last)); ctx.lineTo(x + bw / 2 + 5, Y(last)); ctx.stroke();
      ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, base); ctx.lineTo(w, base); ctx.stroke();
      ctx.textAlign = 'left'; ctx.fillStyle = muted; ctx.fillText(c.people > 7 ? s.more(c.people - 7) : s.known, 8, 12, w * 0.66); ctx.textAlign = 'right'; ctx.fillStyle = gold; ctx.fillText(`${s.guess}: ${c.noise ? fmt(last) : last}`, w - 6, 12);
    }
    { // every guess so far on one axis, stacked; the true salary is the fixed line. Guesses beyond the ends are drawn at the ends.
      const { ctx, w, h } = this._setup(this.shadowRoot.querySelector('canvas.axis'), 150), base = h - 22, X = (v) => 16 + (Math.max(-AXIS, Math.min(AXIS, v - SECRET)) + AXIS) / (2 * AXIS) * (w - 32);
      const bins = new Map(), size = 7, bin = (v) => Math.round(X(v) / size); g.forEach((v) => bins.set(bin(v), (bins.get(bin(v)) || 0) + 1)); const step = Math.min(size, (base - 46) / Math.max(1, ...bins.values()));
      ctx.font = '11px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.fillStyle = muted; ctx.textAlign = 'left'; ctx.fillText(s.axis(n), 8, 12);
      ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, base); ctx.lineTo(w - 8, base); ctx.stroke(); ctx.textAlign = 'center'; for (const v of [-200, -100, 0, 200, 300]) ctx.fillText(fmt(v, 0), X(v), base + 12);
      ctx.strokeStyle = ok; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(SECRET), 26); ctx.lineTo(X(SECRET), base + 4); ctx.stroke(); ctx.fillStyle = ok; ctx.fillText(String(SECRET), X(SECRET), base + 12); ctx.textAlign = 'right'; ctx.fillText(s.truth, X(SECRET) - 8, 30);
      ctx.fillStyle = hot; for (const [k, m] of bins) for (let i = 0; i < m; i++) { ctx.beginPath(); ctx.arc(k * size, base - 4 - i * step, 3, 0, Math.PI * 2); ctx.fill(); }
      if (n > 1 && c.noise) { const ax = X(avg); ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(ax, 42); ctx.lineTo(ax - 6, 30); ctx.lineTo(ax + 6, 30); ctx.fill(); const right = ax < w - 110; ctx.textAlign = right ? 'left' : 'right'; ctx.fillText(`${s.average} ${fmt(avg)}`, ax + (right ? 10 : -10), avg < SECRET && !right ? 44 : 30); }
    }
    const q = (k) => this.shadowRoot.querySelector(k), err = Math.abs(last - SECRET), pub = this._knownSum + last, price = c.noise ? b / this._sum : 0, many = c.noise && n >= 50, guess = c.noise ? fmt(last) : String(last);
    q('.r-pub').textContent = `${s.published} = ${c.noise ? fmt(pub) : pub}`; q('.r-guess').textContent = `${s.guess} = ${guess}`; q('.r-err').textContent = `${s.error} ${c.noise ? fmt(err) : 0}`; q('.r-price').textContent = `${s.price}: ${fmt(100 * price)}%`;
    const st = q('.state'); st.textContent = !c.noise ? s.out : many ? (Math.abs(avg - SECRET) < 10 ? s.leak : s.soon) : err < 5 ? s.lucky : s.hid; st.classList.toggle('bad', !c.noise || many); st.classList.toggle('ok', c.noise && !many);
    q('button[name="again"]').disabled = q('button[name="many"]').disabled = !c.noise || n > KEEP;
    const noise = last - SECRET, li = (k, t) => `<li><b>${k}.</b> <code>${t}</code></li>`, rows = [
      li(s.c1, c.noise ? `${this._sum} ${noise < 0 ? '−' : '+'} ${fmt(Math.abs(noise))} = ${fmt(pub)}` : `${this._sum}  (${s.noNoise})`),
      li(s.c2, `${c.noise ? fmt(pub) : pub} − ${this._knownSum} = ${guess}`)];
    if (c.noise) rows.push(li(s.c3, `${SENS} / ε = ${SENS} / ${c.epsilon} = ${fmt(b)}`), li(s.c4, `${fmt(b)} / ${this._sum} = ${fmt(100 * price)}% ${s.ofSum}`));
    if (c.noise && n > 1) rows.push(li(s.c5, `${fmt(avg)}  (n = ${n})`));
    q('.calc ol').innerHTML = rows.join('');
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfPrivacyNoise);
})();
