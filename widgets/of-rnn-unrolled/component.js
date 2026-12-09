/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-rnn-unrolled> — the loop, unrolled. The learner types a short sequence x_1 … x_T (4–8 numbers in [−1, 1]; letters
// a–z are mapped to numbers in [−1, 1] as a fallback), sets the two weights W_x, W_h and the bias b with sliders, and steps
// through the sequence. The same cell is drawn twice: as a LOOP (one neuron with an arrow back into itself) and UNROLLED as
// a chain of identical cells, one per time step, every cell labelled with the same W_x / W_h. At each taken step the
// computation h_t = tanh(W_x·x_t + W_h·h_{t−1} + b) is shown with the real numbers substituted, the hidden state as a bar
// (length = |h_t|, colour = sign) inside the cell, and the output y_t = h_t. Cells not yet stepped are dimmed, the current one
// is highlighted. Changing a slider or the sequence recomputes every taken step live. Everything is computed in the browser —
// no data file, no network. Plain script wrapped in an IIFE (loads from file:// and via import()).
(() => {
const TAG = 'of-rnn-unrolled';
const MIN_LEN = 4, MAX_LEN = 8, MIN_W = -2, MAX_W = 2, MIN_B = -1, MAX_B = 1, PLAY_MS = 700;
const DEFAULT_SEQ = [1, 0, 0, 0, 0];
const DEFAULT_CONFIG = Object.freeze({ sequence: Object.freeze([...DEFAULT_SEQ]), wx: 1, wh: 0.5, b: 0, step: 0, autoplay: false });

const I18N = {
  en: { title: 'An RNN unrolled over a sequence',
        hint: 'One cell, the same weights at every step, a hidden state carried forward. Type a sequence, press Step, and watch h_t = tanh(W_x·x_t + W_h·h_{t−1} + b) pass through the chain.',
        seq: 'Sequence x_1 … x_T', seqHint: '4–8 numbers in [−1, 1], comma or space separated (letters a–z map to [−1, 1])',
        wx: 'W_x (input weight)', wh: 'W_h (recurrent weight)', b: 'b (bias)',
        step: 'Step', play: 'Play', pause: 'Pause', reset: 'Reset',
        loop: 'as a loop', unrolled: 'unrolled: one cell per step',
        same: 'the same W_x and W_h in every cell', cell: 'cell', input: 'x', hidden: 'h', output: 'y', prev: 'h_{t−1}', zero: 'h_0 = 0',
        notYet: 'not stepped yet', done: (t, T) => `step ${t} of ${T}`, none: (T) => `no step taken yet — ${T} steps ahead, h_0 = 0`,
        line: (t, wx, x, wh, hp, b, z, h) => `h_${t} = tanh(${wx}·${x} + ${wh}·${hp} + ${b}) = tanh(${z}) = ${h}`,
        out: (t, h) => `y_${t} = h_${t} = ${h}`,
        fade: 'the pulse from x_1 fades: each step multiplies it by about W_h and squashes it with tanh',
        grow: '|W_h| > 1 — the pulse does not fade; tanh keeps it below 1 in size',
        flip: 'W_h < 0 — the sign of h flips at every step',
        memory: (T) => `h_${T} depends on every input x_1 … x_${T} — through h_${T - 1}, h_${T - 2}, … all the way back` },
  ru: { title: 'RNN, развёрнутая по последовательности',
        hint: 'Одна ячейка, одни и те же веса на каждом шаге, скрытое состояние передаётся дальше. Введите последовательность, нажмите «Шаг» и смотрите, как h_t = tanh(W_x·x_t + W_h·h_{t−1} + b) проходит по цепочке.',
        seq: 'Последовательность x_1 … x_T', seqHint: '4–8 чисел в [−1, 1] через запятую или пробел (буквы a–z отображаются в [−1, 1])',
        wx: 'W_x (вес входа)', wh: 'W_h (рекуррентный вес)', b: 'b (смещение)',
        step: 'Шаг', play: 'Пуск', pause: 'Пауза', reset: 'Сброс',
        loop: 'как цикл', unrolled: 'развёрнуто: одна ячейка на шаг',
        same: 'одни и те же W_x и W_h в каждой ячейке', cell: 'ячейка', input: 'x', hidden: 'h', output: 'y', prev: 'h_{t−1}', zero: 'h_0 = 0',
        notYet: 'шаг ещё не сделан', done: (t, T) => `шаг ${t} из ${T}`, none: (T) => `ни одного шага — впереди ${T} шагов, h_0 = 0`,
        line: (t, wx, x, wh, hp, b, z, h) => `h_${t} = tanh(${wx}·${x} + ${wh}·${hp} + ${b}) = tanh(${z}) = ${h}`,
        out: (t, h) => `y_${t} = h_${t} = ${h}`,
        fade: 'импульс от x_1 затухает: каждый шаг умножает его примерно на W_h и сжимает через tanh',
        grow: '|W_h| > 1 — импульс не затухает; tanh держит его по модулю меньше 1',
        flip: 'W_h < 0 — знак h меняется на каждом шаге',
        memory: (T) => `h_${T} зависит от всех входов x_1 … x_${T} — через h_${T - 1}, h_${T - 2}, … до самого начала` },
};
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const f2 = (x) => Number(x).toFixed(2);
const fmt = (x) => { const s = f2(x); return s.startsWith('-') ? `(${s.replace('-', '−')})` : s; };   // negative numbers in parentheses inside a formula
const clampNum = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : 0));
// a letter a–z → a number in [−1, 1] (a = −1, z = 1); anything else that parses as a number is clamped to [−1, 1]
const letterToNum = (ch) => -1 + 2 * (ch.toLowerCase().charCodeAt(0) - 97) / 25;
const parseSequence = (text) => { const out = []; for (const tok of String(text).split(/[\s,;]+/).filter(Boolean)) { if (/^[a-z]$/i.test(tok)) out.push(letterToNum(tok)); else if (/^[a-z]+$/i.test(tok)) for (const ch of tok) out.push(letterToNum(ch)); else { const v = Number(tok.replace('−', '-')); if (Number.isFinite(v)) out.push(clampNum(v, -1, 1)); } } return out; };
// the whole forward pass: h_t = tanh(wx·x_t + wh·h_{t−1} + b), h_0 = 0; returns [{ x, hp, z, h }] per step
const runRnn = (xs, wx, wh, b) => { let h = 0; return xs.map((x) => { const hp = h, z = wx * x + wh * hp + b; h = Math.tanh(z); return { x, hp, z, h }; }); };
if (typeof module !== 'undefined' && module.exports) module.exports = { parseSequence, runRnn, letterToNum, DEFAULT_SEQ, DEFAULT_CONFIG };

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
  svg text.lbl { fill: var(--text-muted, #9aa4b2); font-family: var(--font, system-ui, sans-serif); } svg text.w { fill: var(--accent-2, #f9c74f); }
  .read { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.82rem; font-family: ui-monospace, Consolas, monospace; display: grid; gap: 4px; overflow-wrap: anywhere; }
  .read .gold { color: var(--accent-2, #f9c74f); } .read .muted { color: var(--text-muted, #9aa4b2); } .read .acc { color: var(--accent, #5a8af0); } .read .cur { color: var(--accent, #5a8af0); font-weight: bold; }
`;

class OfRnnUnrolled extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = this._parseConfig(null); this._raf = null; this._timer = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); if (this._cfg.autoplay) this._play(); }
  disconnectedCallback() { this._stop(); if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') { this._stop(); this._cfg = this._parseConfig(n); } this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) { if (k === 'sequence') { if (v.join(',') !== DEFAULT_SEQ.join(',')) out.sequence = [...v]; } else if (v !== DEFAULT_CONFIG[k]) out[k] = v; } return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    const clamp = (cfg) => { cfg.sequence = (Array.isArray(cfg.sequence) ? cfg.sequence.filter((v) => typeof v === 'number' && Number.isFinite(v)).map((v) => clampNum(v, -1, 1)) : []).slice(0, MAX_LEN); if (cfg.sequence.length < MIN_LEN) cfg.sequence = [...DEFAULT_SEQ];
      cfg.wx = clampNum(cfg.wx, MIN_W, MAX_W); cfg.wh = clampNum(cfg.wh, MIN_W, MAX_W); cfg.b = clampNum(cfg.b, MIN_B, MAX_B); cfg.step = Math.min(cfg.sequence.length, Math.max(0, Math.round(clampNum(cfg.step, 0, MAX_LEN)))); cfg.autoplay = !!cfg.autoplay; return cfg; };
    if (!raw) return clamp({ ...DEFAULT_CONFIG });
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; return clamp(cfg); }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return clamp({ ...DEFAULT_CONFIG }); }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    const slider = (k, label, min, max, step) => `<label class="ctl"><span>${label} <b class="v-${k}">${f2(c[k])}</b></span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${c[k]}"></label>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="controls">
        <label class="ctl"><span>${s.seq}</span><input type="text" name="sequence" value="${esc(c.sequence.map(f2).join(', '))}" spellcheck="false"><small>${s.seqHint}</small></label>
        ${slider('wx', s.wx, MIN_W, MAX_W, 0.1)}${slider('wh', s.wh, MIN_W, MAX_W, 0.1)}${slider('b', s.b, MIN_B, MAX_B, 0.1)}
      </div>
      <div class="buttons"><button type="button" name="step">${s.step}</button><button type="button" name="play">${s.play}</button><button type="button" name="reset">${s.reset}</button><span class="pos"></span></div>
      <svg viewBox="0 0 640 300" role="img"></svg>
      <div class="read" aria-live="polite"></div>`;
    this.shadowRoot.querySelectorAll('input').forEach((el) => el.addEventListener('input', this._onInput));
    const q = (n) => this.shadowRoot.querySelector(`button[name="${n}"]`);
    q('step').addEventListener('click', () => { this._stop(); this._doStep(); });
    q('play').addEventListener('click', () => (this._timer ? this._stop() : this._play()));
    q('reset').addEventListener('click', () => { this._stop(); this._cfg.step = 0; this._scheduleDraw(); this._emit(); });
    this._syncPlay(); this._scheduleDraw();
  }
  _onInput(e) { const el = e.target, { name } = el, c = this._cfg;
    if (name === 'sequence') { const xs = parseSequence(el.value).slice(0, MAX_LEN); if (xs.length >= MIN_LEN) { c.sequence = xs; if (c.step > xs.length) c.step = xs.length; } }
    else if (el.type === 'range') { c[name] = Number(el.value); const b = this.shadowRoot.querySelector(`.v-${name}`); if (b) b.textContent = f2(c[name]); }
    this._scheduleDraw(); this._emit(); }
  _doStep() { const c = this._cfg; if (c.step >= c.sequence.length) { this._stop(); return; } c.step += 1; this._scheduleDraw(); this._emit(); }
  _play() { if (this._timer) return; if (this._cfg.step >= this._cfg.sequence.length) this._cfg.step = 0; this._timer = setInterval(() => { this._doStep(); if (this._cfg.step >= this._cfg.sequence.length) this._stop(); }, PLAY_MS); this._syncPlay(); }
  _stop() { if (this._timer) { clearInterval(this._timer); this._timer = null; } this._syncPlay(); }
  _syncPlay() { const b = this.shadowRoot.querySelector('button[name="play"]'); if (b) b.textContent = I18N[this._lang][this._timer ? 'pause' : 'play']; }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _draw() {
    const s = I18N[this._lang], c = this._cfg, q = (k) => this.shadowRoot.querySelector(k), svg = q('svg');
    const xs = c.sequence, T = xs.length, t = c.step, steps = runRnn(xs, c.wx, c.wh, c.b);
    const col = (name, fb) => (getComputedStyle(this).getPropertyValue(name) || '').trim() || fb;
    const pos = col('--accent', '#5a8af0'), neg = col('--accent-3', '#f3722c'), gold = col('--accent-2', '#f9c74f'), muted = col('--text-muted', '#9aa4b2'), elev = col('--bg-elev', '#161b22'), border = col('--border', '#2a323d');
    const W = 640, R = 22, cy = 150;
    const hcol = (h) => (h >= 0 ? pos : neg);
    // one cell: circle, W_x / W_h labels, the hidden-state bar inside, x below, y above
    const cell = (cx, k, label, done, cur, x, h) => {
      const dim = done ? 1 : 0.3, stroke = cur ? gold : border;
      const bar = done ? `<rect x="${cx - 8}" y="${(cy + 10 - 20 * Math.abs(h)).toFixed(1)}" width="16" height="${(20 * Math.abs(h)).toFixed(1)}" fill="${hcol(h)}" opacity="0.9"/>` : '';
      return `<g opacity="${dim}">
        <line x1="${cx}" y1="${cy + 48}" x2="${cx}" y2="${cy + R + 2}" stroke="${pos}" stroke-width="2" marker-end="url(#ah)"/><text x="${cx + 5}" y="${cy + 40}" class="w">W_x</text>
        <text x="${cx}" y="${cy + 64}" text-anchor="middle">${label.x}${done ? ' = ' + f2(x) : ''}</text>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="${elev}" stroke="${stroke}" stroke-width="${cur ? 3 : 1.5}"/>${bar}
        <text x="${cx}" y="${cy - R - 24}" text-anchor="middle" fill="${done ? hcol(h) : muted}">${label.y}${done ? ' = ' + f2(h) : ''}</text>
        <line x1="${cx}" y1="${cy - R - 2}" x2="${cx}" y2="${cy - R - 18}" stroke="${muted}" stroke-width="1.5" marker-end="url(#ah)"/>
        <text x="${cx}" y="${cy + R + 14}" text-anchor="middle" class="lbl">${label.name}</text></g>`;
    };
    // the loop: one cell with an arrow back into itself, at the left
    const lx = 70;
    const loop = `<path d="M ${lx + R} ${cy - 6} C ${lx + R + 40} ${cy - 50}, ${lx - R - 40} ${cy - 50}, ${lx - R - 2} ${cy - 6}" fill="none" stroke="${pos}" stroke-width="2" marker-end="url(#ah)"/><text x="${lx}" y="${cy - 44}" text-anchor="middle" class="w">W_h</text>
      ${cell(lx, 0, { x: 'x_t', y: 'h_t', name: s.cell }, t > 0, false, t > 0 ? xs[t - 1] : 0, t > 0 ? steps[t - 1].h : 0)}
      <text x="${lx}" y="${cy + 92}" text-anchor="middle" class="lbl">${s.loop}</text>`;
    // the chain: one cell per step, W_h arrows between them, h_0 = 0 at the start
    const x0 = 180, x1 = W - 40, gap = (x1 - x0) / Math.max(T - 1, 1), cx = (k) => (T === 1 ? (x0 + x1) / 2 : x0 + k * gap);
    let chain = `<text x="${x0 - 50}" y="${cy + 4}" text-anchor="middle" class="lbl">${s.zero}</text><line x1="${x0 - 28}" y1="${cy}" x2="${cx(0) - R - 2}" y2="${cy}" stroke="${pos}" stroke-width="2" marker-end="url(#ah)"/>`;
    for (let k = 0; k < T; k++) {
      const done = k < t, cur = k === t - 1;
      if (k > 0) chain += `<line x1="${cx(k - 1) + R + 2}" y1="${cy}" x2="${cx(k) - R - 2}" y2="${cy}" stroke="${pos}" stroke-width="2" marker-end="url(#ah)" opacity="${k <= t ? 1 : 0.3}"/><text x="${(cx(k - 1) + cx(k)) / 2}" y="${cy - 6}" text-anchor="middle" class="w" opacity="${k <= t ? 1 : 0.3}">W_h</text>`;
      chain += cell(cx(k), k, { x: `x_${k + 1}`, y: `h_${k + 1}`, name: `t = ${k + 1}` }, done, cur, xs[k], steps[k].h);
    }
    chain += `<text x="${(x0 + x1) / 2}" y="${cy + 92}" text-anchor="middle" class="lbl">${s.unrolled} — ${s.same}</text>`;
    svg.innerHTML = `<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${pos}"/></marker></defs>${loop}${chain}`;
    // readout: one line per taken step with the real numbers substituted, the current step highlighted
    q('.pos').textContent = t ? s.done(t, T) : s.none(T);
    const lines = steps.slice(0, t).map((o, k) => `<span class="${k === t - 1 ? 'cur' : ''}">${esc(s.line(k + 1, fmt(c.wx), fmt(o.x), fmt(c.wh), fmt(o.hp), fmt(c.b), f2(o.z), f2(o.h)))}</span><span class="muted">${esc(s.out(k + 1, f2(o.h)))}</span>`);
    if (!t) lines.push(`<span class="muted">${esc(s.none(T))}</span>`);
    else if (t >= 2) { const tail = steps.slice(1, t).every((o) => o.x === 0);   // a single pulse at x_1 followed by zeros: say what happens to it
      let note = '';
      if (tail && c.wh < 0 && steps[0].h !== 0) note = s.flip; else if (tail && Math.abs(c.wh) > 1) note = s.grow; else if (tail && Math.abs(steps[t - 1].h) < Math.abs(steps[0].h)) note = s.fade;
      if (note) lines.push(`<span class="gold">${esc(note)}</span>`); lines.push(`<span class="acc">${esc(s.memory(t))}</span>`); }
    q('.read').innerHTML = lines.join('');
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfRnnUnrolled);
})();
