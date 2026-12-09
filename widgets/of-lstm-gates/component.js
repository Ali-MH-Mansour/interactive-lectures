/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-lstm-gates> — gates fix the memory. One LSTM cell with a single unit, drawn large: x_t and h_{t−1} enter along the
// bottom, the cell state runs as a conveyor c_{t−1} → c_t across the top, and the three gates — forget f_t, input i_t,
// output o_t — are sigmoid valves whose fill is their value in (0, 1). The candidate c̃_t = tanh(·) is written into the
// conveyor through the input gate, the old state passes through the forget gate, and h_t = o_t·tanh(c_t) leaves on the
// right. The gate WEIGHTS are fixed small constants (below); the learner moves only the three gate BIASES b_f, b_i, b_o,
// types the sequence x_1 … x_T (4–8 numbers in [−1, 1], default a pulse 1, 0, 0, 0, 0, 0) and steps through it. Under the
// cell a trace shows c_t and h_t per step next to the plain RNN h_t = tanh(x_t + 0.5·h_{t−1}) on the same sequence (the
// <of-vanishing-gradient> default) — the pulse survives in c_t while the plain RNN forgets it. Everything is computed in
// the browser — no data file, no network. Plain script wrapped in an IIFE (loads from file:// and via import()).
(() => {
const TAG = 'of-lstm-gates';
const MIN_LEN = 4, MAX_LEN = 8, MIN_B = -4, MAX_B = 4, PLAY_MS = 700, RNN_WX = 1, RNN_WH = 0.5, RNN_B = 0;
const DEFAULT_SEQ = [1, 0, 0, 0, 0, 0];
// fixed gate weights: z_f = wf·x + uf·h + b_f, z_i = wi·x + ui·h + b_i, z_o = wo·x + uo·h + b_o, z_c = wc·x + uc·h + bc
const WEIGHTS = Object.freeze({ wf: -1, uf: 0.5, wi: 4, ui: 0.5, wo: 0.5, uo: 0.5, wc: 2, uc: 0.5, bc: 0 });
const DEFAULT_CONFIG = Object.freeze({ sequence: Object.freeze([...DEFAULT_SEQ]), bf: 2, bi: -2, bo: 1, step: 0, autoplay: false });

const I18N = {
  en: { title: 'LSTM gates — a memory that does not fade',
        hint: 'One LSTM cell with a single unit. The cell state c_t runs along the top as a conveyor; three sigmoid valves decide what passes: forget f_t (keep the old state), input i_t (write the candidate c̃_t), output o_t (show tanh(c_t) as h_t). Move the gate biases, type a sequence, press Step.',
        seq: 'Sequence x_1 … x_T', seqHint: '4–8 numbers in [−1, 1], comma or space separated',
        bf: 'b_f (forget-gate bias)', bi: 'b_i (input-gate bias)', bo: 'b_o (output-gate bias)',
        step: 'Step', play: 'Play', pause: 'Pause', reset: 'Reset',
        forget: 'forget', input: 'input', output: 'output', cand: 'candidate', cellLbl: 'LSTM cell (1 unit)', conveyor: 'cell state — the conveyor',
        inX: 'x_t', inH: 'h_{t−1}', cPrev: 'c_{t−1}', cNow: 'c_t', hNow: 'h_t', tanhLbl: 'tanh',
        traceL: 'LSTM: c_t (gold) and h_t (blue) per step', traceR: 'plain RNN: h_t = tanh(x_t + 0.5·h_{t−1})',
        rest: (f, i, o) => `t = 0 — resting values with x = 0, h₀ = 0, c₀ = 0: f = σ(b_f) = ${f}, i = σ(b_i) = ${i}, o = σ(b_o) = ${o}; press «Step»`,
        done: (t, T) => `step ${t} of ${T}`, none: (T) => `no step taken yet — ${T} steps ahead, h_0 = 0, c_0 = 0`,
        lineF: (t, x, hp, bf, z, f) => `f_${t} = σ(W_f·x_${t} + U_f·h_${t - 1} + b_f) = σ(${fw(WEIGHTS.wf)}·${x} + ${fw(WEIGHTS.uf)}·${hp} + ${bf}) = σ(${z}) = ${f}`,
        lineI: (t, x, hp, bi, z, i) => `i_${t} = σ(W_i·x_${t} + U_i·h_${t - 1} + b_i) = σ(${fw(WEIGHTS.wi)}·${x} + ${fw(WEIGHTS.ui)}·${hp} + ${bi}) = σ(${z}) = ${i}`,
        lineO: (t, x, hp, bo, z, o) => `o_${t} = σ(W_o·x_${t} + U_o·h_${t - 1} + b_o) = σ(${fw(WEIGHTS.wo)}·${x} + ${fw(WEIGHTS.uo)}·${hp} + ${bo}) = σ(${z}) = ${o}`,
        lineG: (t, x, hp, z, g) => `c̃_${t} = tanh(W_c·x_${t} + U_c·h_${t - 1} + b_c) = tanh(${fw(WEIGHTS.wc)}·${x} + ${fw(WEIGHTS.uc)}·${hp} + ${fw(WEIGHTS.bc)}) = tanh(${z}) = ${g}`,
        lineC: (t, f, cp, i, g, c) => `c_${t} = f_${t}·c_${t - 1} + i_${t}·c̃_${t} = ${f}·${cp} + ${i}·${g} = ${c}`,
        lineH: (t, o, c, tc, h) => `h_${t} = o_${t}·tanh(c_${t}) = ${o}·tanh(${c}) = ${o}·${tc} = ${h}`,
        rnnLine: (t, h) => `plain RNN for comparison (W_x = 1, W_h = 0.5, b = 0): h_${t} = ${h}`,
        keep: (t, pc, pr) => `${t - 1} steps after the pulse the LSTM cell state keeps ${pc} % of c_1; the plain RNN keeps ${pr} % of h_1`,
        wiped: 'b_f very negative — the forget gate is nearly closed (f ≈ 0): the old state is wiped at every step, exactly what the plain RNN does',
        hidden: 'b_o very negative — the output gate is nearly closed (o ≈ 0): c_t is stored unchanged but h_t ≈ 0 — the memory is hidden, not destroyed',
        memory: 'f ≈ 1 and i ≈ 0 after the pulse — the conveyor copies c_t almost unchanged; the per-step factor is f_t, not W_h·f′',
        write: 'the input gate is open for every step (i not small) — the state is rewritten rather than remembered' },
  ru: { title: 'Вентили LSTM — память, которая не затухает',
        hint: 'Одна ячейка LSTM с одним нейроном. Состояние ячейки c_t идёт поверху как конвейер; три сигмоидных вентиля решают, что пройдёт: забывания f_t (сохранить старое состояние), входа i_t (записать кандидата c̃_t), выхода o_t (показать tanh(c_t) как h_t). Двигайте смещения вентилей, введите последовательность, нажмите «Шаг».',
        seq: 'Последовательность x_1 … x_T', seqHint: '4–8 чисел в [−1, 1] через запятую или пробел',
        bf: 'b_f (смещение вентиля забывания)', bi: 'b_i (смещение входного вентиля)', bo: 'b_o (смещение выходного вентиля)',
        step: 'Шаг', play: 'Пуск', pause: 'Пауза', reset: 'Сброс',
        forget: 'забывание', input: 'вход', output: 'выход', cand: 'кандидат', cellLbl: 'ячейка LSTM (1 нейрон)', conveyor: 'состояние ячейки — конвейер',
        inX: 'x_t', inH: 'h_{t−1}', cPrev: 'c_{t−1}', cNow: 'c_t', hNow: 'h_t', tanhLbl: 'tanh',
        traceL: 'LSTM: c_t (золотой) и h_t (синий) по шагам', traceR: 'простая RNN: h_t = tanh(x_t + 0.5·h_{t−1})',
        rest: (f, i, o) => `t = 0 — значения покоя при x = 0, h₀ = 0, c₀ = 0: f = σ(b_f) = ${f}, i = σ(b_i) = ${i}, o = σ(b_o) = ${o}; нажмите «Шаг»`,
        done: (t, T) => `шаг ${t} из ${T}`, none: (T) => `ни одного шага — впереди ${T} шагов, h_0 = 0, c_0 = 0`,
        lineF: (t, x, hp, bf, z, f) => `f_${t} = σ(W_f·x_${t} + U_f·h_${t - 1} + b_f) = σ(${fw(WEIGHTS.wf)}·${x} + ${fw(WEIGHTS.uf)}·${hp} + ${bf}) = σ(${z}) = ${f}`,
        lineI: (t, x, hp, bi, z, i) => `i_${t} = σ(W_i·x_${t} + U_i·h_${t - 1} + b_i) = σ(${fw(WEIGHTS.wi)}·${x} + ${fw(WEIGHTS.ui)}·${hp} + ${bi}) = σ(${z}) = ${i}`,
        lineO: (t, x, hp, bo, z, o) => `o_${t} = σ(W_o·x_${t} + U_o·h_${t - 1} + b_o) = σ(${fw(WEIGHTS.wo)}·${x} + ${fw(WEIGHTS.uo)}·${hp} + ${bo}) = σ(${z}) = ${o}`,
        lineG: (t, x, hp, z, g) => `c̃_${t} = tanh(W_c·x_${t} + U_c·h_${t - 1} + b_c) = tanh(${fw(WEIGHTS.wc)}·${x} + ${fw(WEIGHTS.uc)}·${hp} + ${fw(WEIGHTS.bc)}) = tanh(${z}) = ${g}`,
        lineC: (t, f, cp, i, g, c) => `c_${t} = f_${t}·c_${t - 1} + i_${t}·c̃_${t} = ${f}·${cp} + ${i}·${g} = ${c}`,
        lineH: (t, o, c, tc, h) => `h_${t} = o_${t}·tanh(c_${t}) = ${o}·tanh(${c}) = ${o}·${tc} = ${h}`,
        rnnLine: (t, h) => `простая RNN для сравнения (W_x = 1, W_h = 0.5, b = 0): h_${t} = ${h}`,
        keep: (t, pc, pr) => `через ${t - 1} шагов после импульса состояние ячейки LSTM хранит ${pc} % от c_1; простая RNN — ${pr} % от h_1`,
        wiped: 'b_f сильно отрицательно — вентиль забывания почти закрыт (f ≈ 0): старое состояние стирается на каждом шаге, ровно как в простой RNN',
        hidden: 'b_o сильно отрицательно — выходной вентиль почти закрыт (o ≈ 0): c_t хранится без изменений, но h_t ≈ 0 — память спрятана, а не уничтожена',
        memory: 'f ≈ 1 и i ≈ 0 после импульса — конвейер копирует c_t почти без изменений; множитель за шаг — это f_t, а не W_h·f′',
        write: 'входной вентиль открыт на каждом шаге (i не мало) — состояние переписывается, а не запоминается' },
};
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const f2 = (x) => Number(x).toFixed(2), f3 = (x) => Number(x).toFixed(3);
const fmt = (x) => { const s = f2(x); return s.startsWith('-') ? `(${s.replace('-', '−')})` : s; };   // negative numbers in parentheses inside a formula
const fw = (w) => (w < 0 ? `(${String(w).replace('-', '−')})` : String(w));                           // a fixed weight, as written in WEIGHTS
const clampNum = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : 0));
const parseSequence = (text) => { const out = []; for (const tok of String(text).split(/[\s,;]+/).filter(Boolean)) { const v = Number(tok.replace('−', '-')); if (Number.isFinite(v)) out.push(clampNum(v, -1, 1)); } return out; };
const sigmoid = (z) => 1 / (1 + Math.exp(-z));
// one LSTM step on scalars: gates f, i, o = σ(W·x + U·h_{t−1} + b), candidate g = tanh(·), c = f·c_{t−1} + i·g, h = o·tanh(c)
function lstmStep(x, hp, cp, bf, bi, bo, w = WEIGHTS) {
  const zf = w.wf * x + w.uf * hp + bf, zi = w.wi * x + w.ui * hp + bi, zo = w.wo * x + w.uo * hp + bo, zc = w.wc * x + w.uc * hp + w.bc;
  const f = sigmoid(zf), i = sigmoid(zi), o = sigmoid(zo), g = Math.tanh(zc), c = f * cp + i * g, tc = Math.tanh(c), h = o * tc;
  return { x, hp, cp, zf, zi, zo, zc, f, i, o, g, c, tc, h };
}
// the whole forward pass over a sequence, h_0 = 0, c_0 = 0; returns one record per step
const runLstm = (xs, bf, bi, bo, w = WEIGHTS) => { let h = 0, c = 0; return xs.map((x) => { const s = lstmStep(x, h, c, bf, bi, bo, w); h = s.h; c = s.c; return s; }); };
// the plain RNN on the same sequence: h_t = tanh(wx·x_t + wh·h_{t−1} + b), h_0 = 0 (the <of-vanishing-gradient> default when called with no weights)
const runRnn = (xs, wx = RNN_WX, wh = RNN_WH, b = RNN_B) => { let h = 0; return xs.map((x) => { const hp = h, z = wx * x + wh * hp + b; h = Math.tanh(z); return { x, hp, z, h }; }); };
if (typeof module !== 'undefined' && module.exports) module.exports = { lstmStep, runLstm, runRnn, parseSequence, sigmoid, WEIGHTS, DEFAULT_SEQ, DEFAULT_CONFIG, RNN_WX, RNN_WH, RNN_B };

const STYLE = `
  :host { display: block; inline-size: 100%; color: var(--text, #e6e9ee); font-family: var(--font, system-ui, sans-serif); container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  label { font-size: 0.85rem; } .ctl { display: grid; gap: 3px; } .ctl small { color: var(--text-muted, #9aa4b2); font-size: 0.75rem; }
  input[type="text"], button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 5px 8px; }
  input[type="text"] { inline-size: 100%; box-sizing: border-box; font-family: ui-monospace, Consolas, monospace; }
  input[type="range"] { accent-color: var(--accent, #5a8af0); inline-size: 100%; }
  button { cursor: pointer; padding: 5px 10px; } button:disabled { opacity: 0.4; cursor: default; }
  input:focus-visible, button:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  .controls { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 8px 14px; margin-block: 8px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr 1fr; } }
  .buttons { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-block: 6px; } .buttons .pos { color: var(--text-muted, #9aa4b2); font-size: 0.82rem; }
  svg { inline-size: 100%; block-size: auto; background: var(--bg, #0f1216); border-radius: 6px; display: block; }
  svg text { font-size: 11px; fill: var(--text, #e6e9ee); pointer-events: none; font-family: ui-monospace, Consolas, monospace; }
  svg text.lbl { fill: var(--text-muted, #9aa4b2); font-family: var(--font, system-ui, sans-serif); } svg text.w { fill: var(--accent-2, #f9c74f); } svg text.sm { font-size: 9.5px; }
  .read { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.82rem; font-family: ui-monospace, Consolas, monospace; display: grid; gap: 4px; overflow-wrap: anywhere; }
  .read .gold { color: var(--accent-2, #f9c74f); } .read .muted { color: var(--text-muted, #9aa4b2); } .read .acc { color: var(--accent, #5a8af0); } .read .pink { color: #f28482; } .read .cur { font-weight: bold; }
`;

const Base = typeof HTMLElement !== 'undefined' ? HTMLElement : class {}; // lets Node require() the pure functions above
class OfLstmGates extends Base {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = this._parseConfig(null); this._raf = null; this._timer = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); if (this._cfg.autoplay) this._play(); }
  disconnectedCallback() { this._stop(); if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._stop(); this._cfg = this._parseConfig(n); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) { if (k === 'sequence') { if (v.join(',') !== DEFAULT_SEQ.join(',')) out.sequence = [...v]; } else if (v !== DEFAULT_CONFIG[k]) out[k] = v; } return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    const clamp = (cfg) => { cfg.sequence = (Array.isArray(cfg.sequence) ? cfg.sequence.filter((v) => typeof v === 'number' && Number.isFinite(v)).map((v) => clampNum(v, -1, 1)) : []).slice(0, MAX_LEN); if (cfg.sequence.length < MIN_LEN) cfg.sequence = [...DEFAULT_SEQ];
      for (const k of ['bf', 'bi', 'bo']) cfg[k] = Math.round(clampNum(cfg[k], MIN_B, MAX_B) * 10) / 10; cfg.step = Math.min(cfg.sequence.length, Math.max(0, Math.round(clampNum(cfg.step, 0, MAX_LEN)))); cfg.autoplay = !!cfg.autoplay; return cfg; };
    if (!raw) return clamp({ ...DEFAULT_CONFIG });
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; return clamp(cfg); }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return clamp({ ...DEFAULT_CONFIG }); }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const slider = (k, label) => `<label class="ctl"><span>${label} <b class="v-${k}">${f2(c[k])}</b></span><input type="range" name="${k}" min="${MIN_B}" max="${MAX_B}" step="0.1" value="${c[k]}"></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="controls">
        <label class="ctl"><span>${s.seq}</span><input type="text" name="sequence" value="${esc(c.sequence.map(f2).join(', '))}" spellcheck="false"><small>${s.seqHint}</small></label>
        ${slider('bf', s.bf)}${slider('bi', s.bi)}${slider('bo', s.bo)}
      </div>
      <div class="buttons"><button type="button" name="step">${s.step}</button><button type="button" name="play">${s.play}</button><button type="button" name="reset">${s.reset}</button><span class="pos"></span></div>
      <svg viewBox="0 0 640 470" role="img"></svg>
      <div class="read" aria-live="polite"></div>`;
    this.shadowRoot.querySelectorAll('input').forEach((el) => el.addEventListener('input', this._onInput));
    const q = (n) => this.shadowRoot.querySelector(`button[name="${n}"]`);
    q('step').addEventListener('click', () => { this._stop(); this._doStep(); });
    q('play').addEventListener('click', () => (this._timer ? this._stop() : this._play()));
    q('reset').addEventListener('click', () => { this._stop(); this._cfg = this._parseConfig(null); this._render(); this._emit(); });
    this._syncPlay(); this._scheduleDraw();
  }
  _onInput(e) { const el = e.target, { name } = el, c = this._cfg;
    if (name === 'sequence') { const xs = parseSequence(el.value).slice(0, MAX_LEN); if (xs.length >= MIN_LEN) { c.sequence = xs; if (c.step > xs.length) c.step = xs.length; } }
    else if (el.type === 'range') { c[name] = Math.round(Number(el.value) * 10) / 10; const b = this.shadowRoot.querySelector(`.v-${name}`); if (b) b.textContent = f2(c[name]); }
    this._scheduleDraw(); this._emit(); }
  _doStep() { const c = this._cfg; if (c.step >= c.sequence.length) { this._stop(); return; } c.step += 1; this._scheduleDraw(); this._emit(); }
  _play() { if (this._timer) return; if (this._cfg.step >= this._cfg.sequence.length) this._cfg.step = 0; this._timer = setInterval(() => { this._doStep(); if (this._cfg.step >= this._cfg.sequence.length) this._stop(); }, PLAY_MS); this._syncPlay(); }
  _stop() { if (this._timer) { clearInterval(this._timer); this._timer = null; } this._syncPlay(); }
  _syncPlay() { const b = this.shadowRoot.querySelector('button[name="play"]'); if (b) b.textContent = I18N[this._lang][this._timer ? 'pause' : 'play']; }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _draw() {
    const s = I18N[this._lang], c = this._cfg, q = (k) => this.shadowRoot.querySelector(k), svg = q('svg');
    const xs = c.sequence, T = xs.length, t = c.step, steps = runLstm(xs, c.bf, c.bi, c.bo), rnn = runRnn(xs);
    const col = (name, fb) => (getComputedStyle(this).getPropertyValue(name) || '').trim() || fb;
    const acc = col('--accent', '#5a8af0'), neg = col('--accent-3', '#f3722c'), gold = col('--accent-2', '#f9c74f'), muted = col('--text-muted', '#9aa4b2'), elev = col('--bg-elev', '#161b22'), border = col('--border', '#2a323d'), pink = '#f28482';
    // the cell shown: the last taken step, or at t = 0 the resting gates (x = 0, h_0 = 0, c_0 = 0)
    const cur = t > 0 ? steps[t - 1] : lstmStep(0, 0, 0, c.bf, c.bi, c.bo), sub = t > 0 ? String(t) : '0';
    const W = 640, cy = 62, gy = 160, by = 240, R = 22;                      // conveyor y, gate row y, input bus y, gate radius
    const fx = 200, ix = 290, gx = 380, ox = 470, oy = 205;                  // gate x positions; output gate sits lower, under the ⊙ node
    const mark = `<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${acc}"/></marker><marker id="ag" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${gold}"/></marker></defs>`;
    const arrow = (x1, y1, x2, y2, colr, m) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${colr}" stroke-width="2" marker-end="url(#${m})"/>`;
    const node = (x, y, sym) => `<circle cx="${x}" cy="${y}" r="11" fill="${elev}" stroke="${gold}" stroke-width="1.5"/><text x="${x}" y="${y + 4}" text-anchor="middle" class="w">${sym}</text>`;
    // a gate = a sigmoid valve: a circle filled with the accent colour at opacity = its value, the value printed beneath
    const gate = (x, y, name, sym, v, z) => `<circle cx="${x}" cy="${y}" r="${R}" fill="${acc}" fill-opacity="${(0.08 + 0.92 * v).toFixed(3)}" stroke="${v > 0.5 ? acc : border}" stroke-width="2"><title>${esc(name)}: σ(${f2(z)}) = ${f3(v)}</title></circle><text x="${x}" y="${y + 4}" text-anchor="middle" fill="${v > 0.55 ? '#0f1216' : '#e6e9ee'}">${sym}</text><text x="${x}" y="${y + R + 13}" text-anchor="middle" class="sm">${f2(v)}</text><text x="${x}" y="${y - R - 6}" text-anchor="middle" class="lbl sm">${esc(name)}</text>`;
    let out = mark;
    // the cell box and the conveyor
    out += `<rect x="130" y="24" width="440" height="252" rx="12" fill="${elev}" stroke="${border}"/><text x="140" y="270" class="lbl sm">${esc(s.cellLbl)}</text>`;
    out += `<text x="24" y="${cy + 4}" class="lbl">${s.cPrev}</text><text x="24" y="${cy + 18}" class="sm">${f2(cur.cp)}</text>`;
    out += arrow(70, cy, fx - 13, cy, gold, 'ag') + node(fx, cy, '×') + arrow(fx + 12, cy, ix + 40 - 13, cy, gold, 'ag') + node(ix + 40, cy, '+') + arrow(ix + 52, cy, ox - 4, cy, gold, 'ag') + `<circle cx="${ox}" cy="${cy}" r="3.5" fill="${gold}"/>` + arrow(ox, cy, 600, cy, gold, 'ag');
    out += `<text x="604" y="${cy + 4}" class="lbl">${s.cNow}</text><text x="604" y="${cy + 18}" class="w">${f2(cur.c)}</text><text x="${(fx + ox) / 2 + 15}" y="${cy - 20}" text-anchor="middle" class="lbl sm">${esc(s.conveyor)}</text>`;
    // gates: forget → ×, input and candidate → ⊙ → +, output → ⊙ with tanh(c_t)
    out += gate(fx, gy, s.forget, 'f', cur.f, cur.zf) + arrow(fx, gy - R - 2, fx, cy + 13, acc, 'ah');
    out += gate(ix, gy, s.input, 'i', cur.i, cur.zi);
    out += `<rect x="${gx - R}" y="${gy - R}" width="${2 * R}" height="${2 * R}" rx="6" fill="${elev}" stroke="${Math.abs(cur.g) > 0.5 ? acc : border}" stroke-width="2"><title>${esc(s.cand)}: tanh(${f2(cur.zc)}) = ${f3(cur.g)}</title></rect><text x="${gx}" y="${gy + 4}" text-anchor="middle">c̃</text><text x="${gx}" y="${gy + R + 13}" text-anchor="middle" class="sm">${f2(cur.g)}</text><text x="${gx}" y="${gy - R - 6}" text-anchor="middle" class="lbl sm">${esc(s.cand)} tanh</text>`;
    const px = ix + 40, py = 108;   // the i·c̃ product node
    out += node(px, py, '×') + `<line x1="${ix}" y1="${gy - R - 2}" x2="${px - 8}" y2="${py + 8}" stroke="${acc}" stroke-width="2"/><line x1="${gx}" y1="${gy - R - 2}" x2="${px + 8}" y2="${py + 8}" stroke="${acc}" stroke-width="2"/>` + arrow(px, py - 11, px, cy + 13, acc, 'ah');
    out += `<text x="${px + 16}" y="${py + 4}" class="sm">i·c̃ = ${f2(cur.i * cur.g)}</text>`;
    // output branch: c_t → tanh → ⊙ with o_t → h_t
    const ty = 108;
    out += arrow(ox, cy + 4, ox, ty - 14, gold, 'ag') + `<rect x="${ox - 20}" y="${ty - 12}" width="40" height="24" rx="6" fill="${elev}" stroke="${border}"/><text x="${ox}" y="${ty + 4}" text-anchor="middle">tanh</text><text x="${ox + 26}" y="${ty + 4}" class="sm">${f2(cur.tc)}</text>`;
    out += arrow(ox, ty + 12, ox, gy - 13, gold, 'ag') + node(ox, gy, '×') + gate(ox, oy, s.output, 'o', cur.o, cur.zo) + arrow(ox, oy - R - 2, ox, gy + 13, acc, 'ah');
    out += arrow(ox + 12, gy, 600, gy, acc, 'ah') + `<text x="604" y="${gy + 4}" class="lbl">${s.hNow}</text><text x="604" y="${gy + 18}" fill="${acc}">${f2(cur.h)}</text>`;
    // inputs along the bottom: a two-line bus x_t / h_{t−1} feeding every gate and the candidate
    out += `<text x="24" y="${by - 2}" class="lbl">${s.inX}</text><text x="24" y="${by + 16}" class="lbl">${s.inH}</text><text x="80" y="${by - 2}" class="sm">${f2(cur.x)}</text><text x="80" y="${by + 16}" class="sm">${f2(cur.hp)}</text>`;
    out += `<line x1="110" y1="${by - 6}" x2="${ox + 30}" y2="${by - 6}" stroke="${acc}" stroke-width="1.5" opacity="0.8"/><line x1="110" y1="${by + 12}" x2="${ox + 30}" y2="${by + 12}" stroke="${muted}" stroke-width="1.5" opacity="0.8"/>`;
    for (const [x, y] of [[fx, gy], [ix, gy], [gx, gy]]) out += `<line x1="${x}" y1="${by + 12}" x2="${x}" y2="${y + R + 16}" stroke="${muted}" stroke-width="1.5" opacity="0.8"/>`;
    out += `<line x1="${ox}" y1="${by + 12}" x2="${ox}" y2="${oy + R + 16}" stroke="${muted}" stroke-width="1.5" opacity="0.8"/>`;
    out += `<text x="${(fx + ox) / 2 - 20}" y="${by + 28}" text-anchor="middle" class="lbl sm">t = ${sub}: x = ${f2(cur.x)}, h_{t−1} = ${f2(cur.hp)}, c_{t−1} = ${f2(cur.cp)}</text>`;
    // trace: left = LSTM c_t (gold) and h_t (blue), right = plain RNN h_t; same vertical scale, zero line in the middle
    const t0 = 300, t1 = 455, mid = (t0 + t1) / 2, half = (t1 - t0) / 2 - 8;
    const vmax = Math.max(1, ...steps.map((o) => Math.abs(o.c))), yv = (v) => mid - v / vmax * half;
    const panel = (x0, x1, title, draw) => { out += `<text x="${x0}" y="${t0 - 8}" class="lbl sm">${esc(title)}</text><line x1="${x0}" y1="${mid}" x2="${x1}" y2="${mid}" stroke="${border}"/><text x="${x0 - 4}" y="${mid + 4}" text-anchor="end" class="lbl sm">0</text><text x="${x0 - 4}" y="${t0 + 10}" text-anchor="end" class="lbl sm">${f2(vmax)}</text>`; draw(x0, x1); };
    const bars = (x0, x1, vals, colr, title, off, wfrac) => { const gap = (x1 - x0) / T, bw = gap * wfrac; vals.forEach((v, k) => { const done = k < t, x = x0 + k * gap + gap / 2 + off; out += `<rect x="${(x - bw / 2).toFixed(1)}" y="${Math.min(yv(v), mid).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.abs(yv(v) - mid).toFixed(1)}" fill="${v < 0 ? neg : colr}" opacity="${done ? 0.9 : 0.22}"><title>${title}_${k + 1} = ${f3(v)}</title></rect>`; if (off >= 0) out += `<text x="${(x0 + k * gap + gap / 2).toFixed(1)}" y="${t1 + 12}" text-anchor="middle" class="lbl sm">${k + 1}</text>`; }); };
    panel(60, 330, s.traceL, (x0, x1) => { const gap = (x1 - x0) / T; bars(x0, x1, steps.map((o) => o.c), gold, 'c', -gap * 0.17, 0.3); bars(x0, x1, steps.map((o) => o.h), acc, 'h', gap * 0.17, 0.3); });
    panel(380, 620, s.traceR, (x0, x1) => bars(x0, x1, rnn.map((o) => o.h), pink, 'h', 0, 0.5));
    svg.innerHTML = out;
    // readout: the six equations for the current step with the real numbers, the plain-RNN value, and a verdict
    q('.pos').textContent = t ? s.done(t, T) : s.none(T);
    const lines = [];
    if (!t) lines.push(`<span class="muted">${esc(s.rest(f3(cur.f), f3(cur.i), f3(cur.o)))}</span>`);
    else {
      const o = cur, k = t;
      lines.push(`<span class="cur">${esc(s.lineF(k, fmt(o.x), fmt(o.hp), fmt(c.bf), f2(o.zf), f3(o.f)))}</span>`);
      lines.push(`<span class="cur">${esc(s.lineI(k, fmt(o.x), fmt(o.hp), fmt(c.bi), f2(o.zi), f3(o.i)))}</span>`);
      lines.push(`<span class="cur">${esc(s.lineO(k, fmt(o.x), fmt(o.hp), fmt(c.bo), f2(o.zo), f3(o.o)))}</span>`);
      lines.push(`<span>${esc(s.lineG(k, fmt(o.x), fmt(o.hp), f2(o.zc), f3(o.g)))}</span>`);
      lines.push(`<span class="gold">${esc(s.lineC(k, f3(o.f), fmt(o.cp), f3(o.i), fmt(o.g), f3(o.c)))}</span>`);
      lines.push(`<span class="acc">${esc(s.lineH(k, f3(o.o), f3(o.c), f3(o.tc), f3(o.h)))}</span>`);
      lines.push(`<span class="pink">${esc(s.rnnLine(k, f3(rnn[k - 1].h)))}</span>`);
      const pulse = xs[0] !== 0 && xs.slice(1, t).every((v) => v === 0);
      if (pulse && t >= 2 && steps[0].c !== 0) lines.push(`<span class="muted">${esc(s.keep(t, Math.round(100 * steps[t - 1].c / steps[0].c), Math.round(100 * rnn[t - 1].h / rnn[0].h)))}</span>`);
      const tail = steps.slice(1, t);
      let note = '';
      if (c.bf <= -2) note = s.wiped; else if (c.bo <= -2) note = s.hidden;
      else if (tail.length && tail.every((o2) => o2.f >= 0.95 && o2.i <= 0.05)) note = s.memory;
      else if (tail.length && tail.every((o2) => o2.i >= 0.5)) note = s.write;
      if (note) lines.push(`<span class="gold">${esc(note)}</span>`);
    }
    q('.read').innerHTML = lines.join('');
  }
}
if (typeof customElements !== 'undefined' && !customElements.get(TAG)) customElements.define(TAG, OfLstmGates);
})();
