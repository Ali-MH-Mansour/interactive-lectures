/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-tokenizer> — cutting text into tokens. A typed sentence goes through one of four tokenizers: whitespace,
// words + punctuation, characters, or subword BPE trained on a tiny editable corpus with 0–30 merges. The text is
// coloured by vocabulary entry, the vocabulary and its size are listed, the BPE merge table fills (pair → symbol),
// an unseen word is shown split into known pieces, and a bar chart compares vocabulary size vs. token count for all
// four tokenizers on the same text. Nothing is fetched — the corpus and default sentence are literals below.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-tokenizer';
const KINDS = ['whitespace', 'words', 'chars', 'bpe'], MAX_MERGES = 30, EOW = '</w>', SEP = '\u0000';
const CORPUS = [ // tiny BPE training corpus: many un-, happ-, -ness words so «unhappiness» (absent here) splits into un · happi · ness
  'the cat was unhappy .',
  'happiness is a gift .',
  'an unhelpful dog .',
  'a helpful cat was happy .',
  'kindness and sadness .',
  'the unkind dog was unlikely to be happier .',
  'happily , the happiest of cats were unwell .',
  'darkness and madness .',
];
const DEFAULT_CONFIG = Object.freeze({ text: 'The unhappiness of the unhappy cat was unhelpful.', tokenizer: 'whitespace', lowercase: true, strip_punct: false, merges: 10 });

const I18N = {
  en: { title: 'Tokenizer: cutting text into tokens',
        hint: 'Type a sentence and switch the tokenizer. Each token is coloured by its vocabulary entry — the same token, the same colour. For BPE, move Merges or press Step to watch the merge table fill from the tiny corpus below, and see how a word the corpus never saw is still split into known pieces.',
        text: 'Text', tokenizer: 'Tokenizer', kinds: { whitespace: 'whitespace', words: 'words + punctuation', chars: 'characters', bpe: 'subword (BPE)' },
        lowercase: 'lowercase', strip_punct: 'strip punctuation', merges: 'Merges', step: 'Step +1', corpus: 'BPE corpus (one sentence per line)', reset: 'Reset corpus',
        tokens: (n) => `tokens: ${n}`, vocabText: (n) => `vocabulary: ${n} distinct tokens in the text`, vocabBpe: (a, m) => `vocabulary: ${a + m} = ${a} characters + ${m} merges, learned from the corpus`,
        mergesHead: (k) => `merge table (${k})`, exhausted: 'no pair occurs twice any more — the corpus is exhausted', legend: '· marks the end of a word · ␣ is a space · ×n = how often the pair occurred in the corpus',
        bar: 'vocabulary size vs. number of tokens, same text', barTok: 'tokens', barVoc: 'vocab',
        unseenBpe: (w, p) => `«${w}» is not in the corpus, yet BPE splits it into known pieces: ${p}`,
        unseenWord: (w) => `«${w}» is not in the corpus — a word-level vocabulary has no entry for it (an unknown token); switch to BPE to see it split`,
        unseenChars: (w) => `«${w}» is not in the corpus, but all its characters are: a character tokenizer never breaks — at the price of a long sequence`,
        allSeen: 'every word of the text occurs in the corpus — type a new word to see what happens to it',
        caseOn: (a, b) => `lowercase on: «${a}» and «${b}» are one token; switch it off and they become two`,
        caseOff: (a, b) => `lowercase off: «${a}» and «${b}» are two different tokens — the model only sees what the tokenizer gives it`,
        caseNone: 'no word repeats in a different case — try «Apple apple»', more: (n) => `… +${n} more` },
  ru: { title: 'Токенизатор: разрезание текста на токены',
        hint: 'Введите предложение и переключайте токенизатор. Каждый токен окрашен по своей записи в словаре: один токен — один цвет. Для BPE двигайте «Слияния» или нажимайте «Шаг», чтобы увидеть, как таблица слияний заполняется из маленького корпуса ниже и как слово, которого корпус не видел, всё равно делится на знакомые куски.',
        text: 'Текст', tokenizer: 'Токенизатор', kinds: { whitespace: 'по пробелам', words: 'слова + пунктуация', chars: 'символы', bpe: 'подслова (BPE)' },
        lowercase: 'нижний регистр', strip_punct: 'убрать пунктуацию', merges: 'Слияния', step: 'Шаг +1', corpus: 'Корпус для BPE (по предложению в строке)', reset: 'Сбросить корпус',
        tokens: (n) => `токенов: ${n}`, vocabText: (n) => `словарь: ${n} различных токенов в тексте`, vocabBpe: (a, m) => `словарь: ${a + m} = ${a} символов + ${m} слияний, выучен по корпусу`,
        mergesHead: (k) => `таблица слияний (${k})`, exhausted: 'ни одна пара больше не встречается дважды — корпус исчерпан', legend: '· отмечает конец слова · ␣ — пробел · ×n — сколько раз пара встретилась в корпусе',
        bar: 'размер словаря и число токенов, один и тот же текст', barTok: 'токены', barVoc: 'словарь',
        unseenBpe: (w, p) => `«${w}» нет в корпусе, но BPE делит его на знакомые куски: ${p}`,
        unseenWord: (w) => `«${w}» нет в корпусе — в словаре слов для него нет записи (неизвестный токен); переключитесь на BPE, чтобы увидеть разбиение`,
        unseenChars: (w) => `«${w}» нет в корпусе, но все его символы есть: символьный токенизатор никогда не ломается — ценой длинной последовательности`,
        allSeen: 'каждое слово текста есть в корпусе — введите новое слово и посмотрите, что с ним будет',
        caseOn: (a, b) => `нижний регистр включён: «${a}» и «${b}» — один токен; выключите, и их станет два`,
        caseOff: (a, b) => `нижний регистр выключен: «${a}» и «${b}» — два разных токена; модель видит только то, что даёт токенизатор`,
        caseNone: 'ни одно слово не повторяется в другом регистре — попробуйте «Яблоко яблоко»', more: (n) => `… ещё ${n}` },
};

// ---- pure tokenizer functions (also exported for a Node check) ----
const PUNCT = /[^\p{L}\p{N}\s]/gu;
function normalize(text, lower, strip) { let t = String(text); if (lower) t = t.toLowerCase(); if (strip) t = t.replace(PUNCT, ''); return t; }
const tokWhitespace = (t) => t.split(/\s+/).filter(Boolean);
const tokWords = (t) => t.match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) || [];
const tokChars = (t) => Array.from(t.replace(/\s+/g, ' ').trim());
function symbols(word) { const cs = Array.from(word); if (cs.length) cs[cs.length - 1] += EOW; return cs; } // Sennrich-style: the last character carries the end-of-word marker
function pairCounts(words) { const m = new Map(); for (const [s, f] of words) for (let i = 0; i + 1 < s.length; i++) { const k = s[i] + SEP + s[i + 1]; m.set(k, (m.get(k) || 0) + f); } return m; }
function mergeSyms(s, a, b) { const out = []; for (let i = 0; i < s.length; i++) { if (i + 1 < s.length && s[i] === a && s[i + 1] === b) { out.push(a + b); i++; } else out.push(s[i]); } return out; }
// Train BPE on a (normalized) corpus: repeat n times — count adjacent symbol pairs over word frequencies, merge the most
// frequent one (ties: first seen; a pair must occur at least twice). Returns the merge list, the per-step table and the vocabulary.
function bpeTrain(corpusText, n) {
  const freq = new Map(); for (const w of tokWords(corpusText)) freq.set(w, (freq.get(w) || 0) + 1);
  let words = [...freq].map(([w, f]) => [symbols(w), f]);
  const alphabet = []; for (const [s] of words) for (const x of s) if (!alphabet.includes(x)) alphabet.push(x);
  const merges = [], steps = []; let exhausted = false;
  for (let k = 0; k < n; k++) { let best = null, bc = 1; for (const [key, c] of pairCounts(words)) if (c > bc) { bc = c; best = key; }
    if (!best) { exhausted = true; break; } const [a, b] = best.split(SEP); merges.push([a, b]); steps.push({ a, b, sym: a + b, count: bc }); words = words.map(([s, f]) => [mergeSyms(s, a, b), f]); }
  return { merges, steps, alphabet, vocab: [...alphabet, ...steps.map((s) => s.sym)], known: new Set(freq.keys()), exhausted };
}
function bpeApply(text, model) { const out = []; for (const w of tokWords(text)) { let s = symbols(w); for (const [a, b] of model.merges) s = mergeSyms(s, a, b); out.push(...s); } return out; }
function tokenize(kind, text, model) { return kind === 'whitespace' ? tokWhitespace(text) : kind === 'words' ? tokWords(text) : kind === 'chars' ? tokChars(text) : bpeApply(text, model); }
// Everything the widget shows, for one config and corpus: normalized text, the BPE model, and tokens + vocabulary per tokenizer.
function analyse(cfg, corpus) {
  const text = normalize(cfg.text, cfg.lowercase, cfg.strip_punct), model = bpeTrain(normalize(corpus, cfg.lowercase, cfg.strip_punct), cfg.merges), by = {};
  for (const k of KINDS) { const tokens = tokenize(k, text, model); by[k] = { tokens, vocab: k === 'bpe' ? model.vocab : [...new Set(tokens)] }; }
  return { text, model, by };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { normalize, tokenize, bpeTrain, bpeApply, analyse, CORPUS, DEFAULT_CONFIG, KINDS, EOW, MAX_MERGES };

const esc = (x) => String(x).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const show = (t) => t.replace(EOW, '·').replace(/ /g, '␣');
const hue = (i) => (i * 47) % 360;
const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint, .muted { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .controls { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 12px; align-items: end; }
  .wide { grid-column: 1 / -1; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr; } }
  label { display: grid; gap: 3px; font-size: 0.85rem; }
  .row { display: flex; justify-content: space-between; }
  .checks { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; }
  .chk { display: flex; gap: 6px; align-items: center; }
  .merge { display: grid; grid-template-columns: 1fr auto; gap: 8px; align-items: end; }
  output { font-variant-numeric: tabular-nums; color: var(--accent, #5a8af0); }
  input[type="range"] { inline-size: 100%; accent-color: var(--accent, #5a8af0); }
  input[type="checkbox"] { accent-color: var(--accent, #5a8af0); }
  textarea, select { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 5px 8px; inline-size: 100%; box-sizing: border-box; resize: vertical; }
  textarea[name="corpus"] { font-family: ui-monospace, Consolas, monospace; font-size: 0.8rem; }
  input:focus-visible, button:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
  .panel { margin-block-start: 10px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; }
  .head { font-size: 0.82rem; color: var(--accent, #5a8af0); margin: 0 0 6px 0; font-family: ui-monospace, Consolas, monospace; }
  .tokens, .vocab { display: flex; flex-wrap: wrap; gap: 4px; font-family: ui-monospace, Consolas, monospace; font-size: 0.9rem; line-height: 1.5; }
  .tok { padding: 0 4px; border-radius: 4px; background: hsl(var(--h) 70% 55% / 0.28); border-bottom: 2px solid hsl(var(--h) 70% 62%); white-space: pre; }
  .tok.unk { background: rgba(154, 164, 178, 0.15); border-bottom-color: var(--text-muted, #9aa4b2); }
  .vocab .tok { font-size: 0.8rem; }
  .bpe { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  @container (max-width: 560px) { .bpe { grid-template-columns: 1fr; } }
  .bpe[hidden] { display: none; }
  ol { margin: 0; padding-inline-start: 1.8em; font-family: ui-monospace, Consolas, monospace; font-size: 0.8rem; max-block-size: 190px; overflow: auto; }
  ol .gold { color: var(--accent-2, #f9c74f); }
  canvas { inline-size: 100%; display: block; border-radius: 6px; background: var(--bg, #0f1216); margin-block-start: 10px; }
  .read { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.82rem; font-family: ui-monospace, Consolas, monospace; display: grid; gap: 3px; overflow-wrap: anywhere; }
  .read .gold { color: var(--accent-2, #f9c74f); }
  .read .acc { color: var(--accent, #5a8af0); }
`;

class OfTokenizer extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = { ...DEFAULT_CONFIG }; this._corpus = CORPUS.join('\n'); this._raf = null; this._ro = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) if (v !== DEFAULT_CONFIG[k]) out[k] = v; return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    if (!raw) return { ...DEFAULT_CONFIG };
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k];
      if (!KINDS.includes(cfg.tokenizer)) cfg.tokenizer = DEFAULT_CONFIG.tokenizer; cfg.merges = Math.min(MAX_MERGES, Math.max(0, Math.round(cfg.merges))); cfg.text = cfg.text.slice(0, 2000); return cfg; }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return { ...DEFAULT_CONFIG }; }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="controls">
        <label class="wide"><span>${s.text}</span><textarea name="text" rows="2">${esc(c.text)}</textarea></label>
        <label><span>${s.tokenizer}</span><select name="tokenizer">${KINDS.map((k) => `<option value="${k}" ${c.tokenizer === k ? 'selected' : ''}>${s.kinds[k]}</option>`).join('')}</select></label>
        <div class="checks"><label class="chk"><input type="checkbox" name="lowercase" ${c.lowercase ? 'checked' : ''}><span>${s.lowercase}</span></label><label class="chk"><input type="checkbox" name="strip_punct" ${c.strip_punct ? 'checked' : ''}><span>${s.strip_punct}</span></label></div>
        <div class="merge wide"><label><span class="row"><span>${s.merges}</span><output name="merges">${c.merges}</output></span><input type="range" name="merges" min="0" max="${MAX_MERGES}" step="1" value="${c.merges}"></label><button type="button" name="step">${s.step}</button></div>
      </div>
      <div class="panel"><p class="head tokhead"></p><div class="tokens" aria-live="polite"></div></div>
      <div class="panel"><p class="head vochead"></p><div class="vocab"></div></div>
      <div class="panel bpe"><div><p class="head mergehead"></p><ol class="merges"></ol><p class="muted exhausted"></p></div>
        <div><label><span>${s.corpus}</span><textarea name="corpus" rows="7">${esc(this._corpus)}</textarea></label><p><button type="button" name="reset">${s.reset}</button></p></div></div>
      <p class="muted legend">${s.legend}</p>
      <canvas aria-label="${s.bar}" role="img"></canvas>
      <div class="read" aria-live="polite"><span class="acc unseen"></span><span class="gold case"></span></div>`;
    this.shadowRoot.querySelectorAll('input, select, textarea').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="step"]').addEventListener('click', () => { this._setMerges(this._cfg.merges + 1); });
    this.shadowRoot.querySelector('button[name="reset"]').addEventListener('click', () => { this._corpus = CORPUS.join('\n'); this.shadowRoot.querySelector('textarea[name="corpus"]').value = this._corpus; this._update(); this._emit(); });
    this._update();
  }
  _setMerges(n) { n = Math.min(MAX_MERGES, Math.max(0, n)); this._cfg.merges = n; this.shadowRoot.querySelector('input[name="merges"]').value = n; this.shadowRoot.querySelector('output[name="merges"]').textContent = n; this._update(); this._emit(); }
  _onInput(e) { const el = e.target, { name } = el;
    if (name === 'corpus') this._corpus = el.value; else if (el.type === 'checkbox') this._cfg[name] = el.checked; else if (name === 'merges') { this._cfg.merges = Number(el.value); this.shadowRoot.querySelector('output[name="merges"]').textContent = el.value; } else this._cfg[name] = el.value;
    this._update(); this._emit(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  // Recompute everything and fill the DOM panels (the controls stay in place so typing never loses focus); the bars redraw via rAF.
  _update() {
    const s = I18N[this._lang], c = this._cfg, q = (k) => this.shadowRoot.querySelector(k), R = this._res = analyse(c, this._corpus), cur = R.by[c.tokenizer], M = R.model;
    const idx = new Map(cur.vocab.map((v, i) => [v, i]));
    const chip = (t) => { const i = idx.get(t); return i === undefined ? `<span class="tok unk" style="--h:0">${esc(show(t))}</span>` : `<span class="tok" style="--h:${hue(i)}">${esc(show(t))}</span>`; };
    q('.tokhead').textContent = s.tokens(cur.tokens.length); q('.tokens').innerHTML = cur.tokens.map(chip).join('');
    q('.vochead').textContent = c.tokenizer === 'bpe' ? s.vocabBpe(M.alphabet.length, M.steps.length) : s.vocabText(cur.vocab.length);
    q('.vocab').innerHTML = cur.vocab.slice(0, 150).map(chip).join('') + (cur.vocab.length > 150 ? `<span class="muted">${s.more(cur.vocab.length - 150)}</span>` : '');
    q('.bpe').hidden = c.tokenizer !== 'bpe';
    q('.mergehead').textContent = s.mergesHead(M.steps.length);
    q('.merges').innerHTML = M.steps.map((st, i) => `<li${i === M.steps.length - 1 ? ' class="gold"' : ''}>${esc(show(st.a))} + ${esc(show(st.b))} → <b>${esc(show(st.sym))}</b> <span class="muted">×${st.count}</span></li>`).join('');
    q('.exhausted').textContent = M.exhausted ? s.exhausted : '';
    // an unseen word: the first word of the text the corpus does not contain
    const unseen = tokWords(R.text).find((w) => /\p{L}/u.test(w) && !M.known.has(w));
    q('.unseen').textContent = !unseen ? s.allSeen : c.tokenizer === 'bpe' ? s.unseenBpe(unseen, bpeApply(unseen, M).map(show).join(' · ')) : c.tokenizer === 'chars' ? s.unseenChars(unseen) : s.unseenWord(unseen);
    // case: a pair of words equal up to case in the raw text
    const raw = tokWhitespace(normalize(c.text, false, c.strip_punct)); let pair = null;
    for (let i = 0; i < raw.length && !pair; i++) for (let j = i + 1; j < raw.length; j++) if (raw[i] !== raw[j] && raw[i].toLowerCase() === raw[j].toLowerCase()) { pair = [raw[i], raw[j]]; break; }
    q('.case').textContent = !pair ? s.caseNone : c.lowercase ? s.caseOn(pair[0], pair[1]) : s.caseOff(pair[0], pair[1]);
    this._scheduleDraw();
  }
  // Bar chart: for each tokenizer two bars — number of tokens and vocabulary size — on the same text; the current one in gold.
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas || !this._res) return;
    const s = I18N[this._lang], c = this._cfg, R = this._res, dpr = window.devicePixelRatio || 1;
    const w = Math.max(300, canvas.clientWidth || this.clientWidth || 320), h = 170; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const text = col('--text', '#e6e9ee'), muted = col('--text-muted', '#9aa4b2'), accent = col('--accent', '#5a8af0'), gold = col('--accent-2', '#f9c74f'), orange = col('--accent-3', '#f3722c');
    const vals = KINDS.map((k) => [R.by[k].tokens.length, R.by[k].vocab.length]), mx = Math.max(1, ...vals.flat());
    const top = 26, bottom = h - 34, H = bottom - top, gw = w / KINDS.length, bw = Math.min(34, gw * 0.3);
    ctx.font = '11px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = muted; ctx.fillText(s.bar, 8, 12);
    ctx.textAlign = 'right'; ctx.fillStyle = accent; ctx.fillText('■ ' + s.barTok, w - 70, 12); ctx.fillStyle = orange; ctx.fillText('■ ' + s.barVoc, w - 8, 12);
    KINDS.forEach((k, g) => { const cx = g * gw + gw / 2, isCur = k === c.tokenizer;
      [accent, orange].forEach((color, b) => { const v = vals[g][b], bh = H * v / mx, x = cx + (b - 1) * bw + (b ? 2 : -2), y = bottom - bh;
        ctx.fillStyle = color; ctx.globalAlpha = isCur ? 1 : 0.45; ctx.fillRect(x, y, bw, bh); ctx.globalAlpha = 1;
        ctx.fillStyle = isCur ? text : muted; ctx.textAlign = 'center'; ctx.font = '11px ui-monospace, Consolas, monospace'; ctx.fillText(String(v), x + bw / 2, y - 8); });
      ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = isCur ? gold : muted; ctx.textAlign = 'center'; ctx.fillText(s.kinds[k], cx, bottom + 12);
      if (isCur) { ctx.fillStyle = gold; ctx.fillRect(cx - gw / 2 + 6, bottom + 22, gw - 12, 2); } });
    ctx.strokeStyle = muted; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(4, bottom + 0.5); ctx.lineTo(w - 4, bottom + 0.5); ctx.stroke(); ctx.globalAlpha = 1;
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfTokenizer);
})();
