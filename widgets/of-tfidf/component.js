/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-tfidf> — which words matter. The same 2–5 short documents as <of-bag-of-words> (same literal corpus, same stop-list,
// same word tokenizer) are counted into the TF table, every term gets its document frequency df and idf = log(N / df),
// and the two are multiplied into the TF-IDF table. Click any cell (or a term) and the formula is evaluated with the live
// numbers; the chosen document is rendered with each word sized by its weight; the document × document cosine matrix is
// shown with TF-IDF weights next to the raw-count cosine of <of-bag-of-words>. Toggles: stop-words, raw vs length-normalised
// TF, plain vs smoothed IDF. Everything is computed in the browser from the literals below — no data file.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-tfidf';
const MIN_DOCS = 2, MAX_DOCS = 5;
const DEFAULT_DOCS = ['The dog bites the man.', 'The man bites the dog.', 'A cat sleeps on the mat.', 'The kitten naps on the rug.'];
// A small English stop-word list (function words that carry no topic). Shared literally with <of-bag-of-words>.
const STOP = ['a', 'an', 'the', 'and', 'or', 'but', 'of', 'in', 'on', 'at', 'to', 'for', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'it', 'this', 'that', 'as', 'not'];
const TF_MODES = ['raw', 'norm'], IDF_MODES = ['plain', 'smooth'];
const DEFAULT_CONFIG = Object.freeze({ docs: Object.freeze([...DEFAULT_DOCS]), stopwords: false, tf: 'raw', idf: 'plain', doc: 0, term: 'dog' });

const I18N = {
  en: { title: 'TF-IDF: which words matter',
        hint: 'The bag-of-words counts (TF) are re-weighted by how rare each term is across the documents (IDF). Click any cell or term to see the formula evaluated with the live numbers.',
        doc: (i) => `Doc ${i + 1}`, add: '+ Add document', remove: 'Remove', stopwords: 'Remove stop-words', tfl: 'TF', idfl: 'IDF', docl: 'Document',
        tfRaw: 'raw count', tfNorm: 'count / document length', idfPlain: 'log(N / df)', idfSmooth: 'log((1+N) / (1+df)) + 1',
        vocab: (n, k, r) => `vocabulary: ${n} terms × ${k} documents (N = ${k})` + (r ? ` · ${r} stop-word tokens removed` : ''),
        tTf: 'TF — term frequency: how often the term occurs in the document', tIdf: 'IDF — inverse document frequency: df = in how many documents the term occurs',
        tTfidf: 'TF-IDF = TF × IDF', df: 'df', idf: 'idf', words: 'the chosen document, each word sized by its TF-IDF weight',
        cosT: 'cosine between documents with TF-IDF weights (raw-count cosine of the bag of words in grey)',
        formula: (tfm, idfm) => `tf-idf(t, d) = tf(t, d) × idf(t),  tf = ${tfm},  idf = ${idfm}`,
        tfLine: (t, d, e, v) => `tf(${t}, ${d}) = ${e} = ${v}`, idfLine: (t, df, e, v) => `df(${t}) = ${df} → idf(${t}) = ${e} = ${v}`,
        res: (t, d, a, b, v) => `tf-idf(${t}, ${d}) = ${a} × ${b} = ${v}`,
        noteAll: (t) => `«${t}» occurs in every document: df = N, idf = log 1 = 0 — the model ignores it without any stop list`,
        noteOne: (t) => `«${t}» occurs in one document only: the largest idf there is — a rare word is the strongest clue`,
        noteSmooth: 'smoothed idf never reaches 0: a word in every document keeps the weight 1 instead of vanishing',
        noteAbsent: (t, d) => `«${t}» is not in ${d}: tf = 0, so the weight is 0 whatever the idf`,
        empty: 'no terms — type something in a document' },
  ru: { title: 'TF-IDF: какие слова важны',
        hint: 'Счётчики мешка слов (TF) перевзвешиваются тем, насколько термин редок среди документов (IDF). Нажмите на любую ячейку или термин — формула вычислится с живыми числами.',
        doc: (i) => `Док ${i + 1}`, add: '+ Добавить документ', remove: 'Убрать', stopwords: 'Убрать стоп-слова', tfl: 'TF', idfl: 'IDF', docl: 'Документ',
        tfRaw: 'число вхождений', tfNorm: 'вхождения / длина документа', idfPlain: 'log(N / df)', idfSmooth: 'log((1+N) / (1+df)) + 1',
        vocab: (n, k, r) => `словарь: ${n} терминов × ${k} документов (N = ${k})` + (r ? ` · убрано стоп-слов: ${r}` : ''),
        tTf: 'TF — частота термина: сколько раз термин встречается в документе', tIdf: 'IDF — обратная документная частота: df = в скольких документах термин встречается',
        tTfidf: 'TF-IDF = TF × IDF', df: 'df', idf: 'idf', words: 'выбранный документ, размер каждого слова — его вес TF-IDF',
        cosT: 'косинус между документами по весам TF-IDF (серым — косинус по счётчикам мешка слов)',
        formula: (tfm, idfm) => `tf-idf(t, d) = tf(t, d) × idf(t),  tf = ${tfm},  idf = ${idfm}`,
        tfLine: (t, d, e, v) => `tf(${t}, ${d}) = ${e} = ${v}`, idfLine: (t, df, e, v) => `df(${t}) = ${df} → idf(${t}) = ${e} = ${v}`,
        res: (t, d, a, b, v) => `tf-idf(${t}, ${d}) = ${a} × ${b} = ${v}`,
        noteAll: (t) => `«${t}» есть в каждом документе: df = N, idf = log 1 = 0 — модель игнорирует его без всякого стоп-листа`,
        noteOne: (t) => `«${t}» есть только в одном документе: самый большой idf из возможных — редкое слово и есть самая сильная подсказка`,
        noteSmooth: 'сглаженный idf никогда не доходит до 0: слово из каждого документа сохраняет вес 1, а не исчезает',
        noteAbsent: (t, d) => `«${t}» нет в ${d}: tf = 0, поэтому вес 0 при любом idf`,
        empty: 'терминов нет — введите что-нибудь в документ' },
};
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const f3 = (x) => Number(x).toFixed(3);
// Word tokenizer (the «words» mode of <of-tokenizer>): runs of letters/digits, punctuation dropped, lowercased, then stop-words optional.
function tokenize(text, lowercase = true, stopwords = false) {
  const toks = String(text).match(/[\p{L}\p{N}]+/gu) || [], out = lowercase ? toks.map((t) => t.toLowerCase()) : toks;
  return stopwords ? out.filter((t) => !STOP.includes(t.toLowerCase())) : out;
}
// Vocabulary in order of first appearance; counts = one raw count vector per document; tf/idf/tfidf per the two modes.
function buildTfidf(docs, { stopwords = false, tf = 'raw', idf = 'plain' } = {}) {
  const tokens = docs.map((d) => tokenize(d, true, stopwords)), vocab = [], N = docs.length;
  for (const ts of tokens) for (const t of ts) if (!vocab.includes(t)) vocab.push(t);
  const counts = tokens.map((ts) => vocab.map((v) => ts.filter((t) => t === v).length));
  const tfRows = counts.map((r, i) => r.map((n) => (tf === 'norm' ? (tokens[i].length ? n / tokens[i].length : 0) : n)));
  const df = vocab.map((_, j) => counts.filter((r) => r[j] > 0).length);
  const idfs = df.map((d) => (idf === 'smooth' ? Math.log((1 + N) / (1 + d)) + 1 : Math.log(N / d)));
  const rows = tfRows.map((r) => r.map((v, j) => v * idfs[j]));
  return { vocab, tokens, counts, tf: tfRows, df, idf: idfs, rows, N };
}
function cosine(u, v) { let dot = 0, su = 0, sv = 0; for (let i = 0; i < u.length; i++) { dot += u[i] * v[i]; su += u[i] * u[i]; sv += v[i] * v[i]; }
  const na = Math.sqrt(su), nb = Math.sqrt(sv); return { dot, na, nb, cos: na && nb ? dot / (na * nb) : 0 }; }
if (typeof module !== 'undefined' && module.exports) module.exports = { tokenize, buildTfidf, cosine, STOP, DEFAULT_DOCS, DEFAULT_CONFIG };

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .docs { display: grid; gap: 6px; }
  label { display: grid; gap: 3px; font-size: 0.85rem; }
  .row { display: flex; justify-content: space-between; align-items: center; }
  .row button { padding: 2px 8px; font-size: 0.78rem; }
  input[type="text"], select, button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 5px 8px; }
  input[type="text"] { inline-size: 100%; box-sizing: border-box; }
  button { cursor: pointer; padding: 6px 12px; justify-self: start; } button:disabled { opacity: 0.4; cursor: default; }
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  .controls { display: grid; grid-template-columns: auto 1fr 1fr 1fr; gap: 8px 14px; margin-block-start: 10px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr 1fr; } }
  .chk { display: flex; gap: 6px; align-items: center; } .chk input { accent-color: var(--accent, #5a8af0); }
  .sub { color: var(--text-muted, #9aa4b2); font-size: 0.82rem; margin: 10px 0 4px; }
  .matrix { overflow-x: auto; }
  table { border-collapse: collapse; font-size: 0.82rem; font-family: ui-monospace, Consolas, monospace; }
  th, td { border: 1px solid var(--border, #2a323d); padding: 3px 7px; text-align: center; white-space: nowrap; }
  th { color: var(--text-muted, #9aa4b2); font-weight: normal; } td.z { color: var(--border, #2a323d); }
  td[data-j], th[data-j] { cursor: pointer; } td[data-j]:hover, th[data-j]:hover { outline: 1px solid var(--accent, #5a8af0); outline-offset: -1px; }
  .sh { background: rgba(249, 199, 79, 0.12); } tr.ra th { color: var(--accent, #5a8af0); } td.pick { background: rgba(90, 138, 240, 0.25); color: var(--accent, #5a8af0); font-weight: bold; }
  th.pick { color: var(--accent-2, #f9c74f); } tr.idf td { color: var(--accent-2, #f9c74f); }
  .words { margin-block-start: 6px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; line-height: 1.9; display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 10px; }
  .words span { cursor: pointer; } .words span.pick { color: var(--accent, #5a8af0); } .words span.zero { color: var(--text-muted, #9aa4b2); }
  .read { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.82rem; font-family: ui-monospace, Consolas, monospace; display: grid; gap: 3px; overflow-wrap: anywhere; }
  .read .gold { color: var(--accent-2, #f9c74f); } .read .muted { color: var(--text-muted, #9aa4b2); } .read .acc { color: var(--accent, #5a8af0); }
  td small { display: block; color: var(--text-muted, #9aa4b2); font-size: 0.7rem; }
`;

class OfTfidf extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = this._parseConfig(null); this._raf = null; this._onInput = this._onInput.bind(this); this._onPick = this._onPick.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); }
  disconnectedCallback() { if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) { if (k === 'docs') { if (v.join('\n') !== DEFAULT_DOCS.join('\n')) out.docs = [...v]; } else if (v !== DEFAULT_CONFIG[k]) out[k] = v; } return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    const clamp = (cfg) => { cfg.docs = (Array.isArray(cfg.docs) ? cfg.docs.filter((d) => typeof d === 'string') : []).slice(0, MAX_DOCS); if (cfg.docs.length < MIN_DOCS) cfg.docs = [...DEFAULT_DOCS];
      cfg.doc = Number.isInteger(cfg.doc) && cfg.doc >= 0 && cfg.doc < cfg.docs.length ? cfg.doc : 0; if (!TF_MODES.includes(cfg.tf)) cfg.tf = 'raw'; if (!IDF_MODES.includes(cfg.idf)) cfg.idf = 'plain'; cfg.term = cfg.term.toLowerCase(); return cfg; };
    if (!raw) return clamp({ ...DEFAULT_CONFIG });
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; return clamp(cfg); }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return clamp({ ...DEFAULT_CONFIG }); }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg, n = c.docs.length;
    const opt = (v, sel, label) => `<option value="${v}" ${sel === v ? 'selected' : ''}>${label}</option>`;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="docs">${c.docs.map((d, i) => `<label><span class="row"><span>${s.doc(i)}</span><button type="button" name="remove" data-i="${i}" ${n <= MIN_DOCS ? 'disabled' : ''}>${s.remove}</button></span><input type="text" name="doc" data-i="${i}" value="${esc(d)}" maxlength="120" spellcheck="false"></label>`).join('')}
        <button type="button" name="add" ${n >= MAX_DOCS ? 'disabled' : ''}>${s.add}</button></div>
      <div class="controls">
        <label class="chk"><input type="checkbox" name="stopwords" ${c.stopwords ? 'checked' : ''}><span>${s.stopwords}</span></label>
        <label><span>${s.tfl}</span><select name="tf">${opt('raw', c.tf, s.tfRaw)}${opt('norm', c.tf, s.tfNorm)}</select></label>
        <label><span>${s.idfl}</span><select name="idf">${opt('plain', c.idf, s.idfPlain)}${opt('smooth', c.idf, s.idfSmooth)}</select></label>
        <label><span>${s.docl}</span><select name="doc">${c.docs.map((_, i) => opt(i, c.doc, s.doc(i))).join('')}</select></label>
      </div>
      <p class="sub vocab"></p>
      <p class="sub">${s.tTf}</p><div class="matrix tf"></div>
      <p class="sub">${s.tIdf}</p><div class="matrix idf"></div>
      <p class="sub">${s.tTfidf}</p><div class="matrix tfidf"></div>
      <p class="sub">${s.words}</p><div class="words"></div>
      <div class="read" aria-live="polite"><span class="muted formula"></span><span class="tfline"></span><span class="idfline"></span><span class="gold res"></span><span class="acc note"></span></div>
      <p class="sub">${s.cosT}</p><div class="matrix cos"></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="add"]').addEventListener('click', () => { if (c.docs.length < MAX_DOCS) { c.docs.push(''); this._render(); this._emit(); } });
    this.shadowRoot.querySelectorAll('button[name="remove"]').forEach((b) => b.addEventListener('click', () => this._remove(Number(b.dataset.i))));
    this.shadowRoot.querySelectorAll('.matrix, .words').forEach((el) => el.addEventListener('click', this._onPick));
    this._scheduleDraw();
  }
  _remove(i) { const c = this._cfg; if (c.docs.length <= MIN_DOCS) return; c.docs.splice(i, 1); c.doc = Math.min(c.doc, c.docs.length - 1); this._render(); this._emit(); }
  _onInput(e) { const el = e.target, { name } = el; if (name === 'doc' && el.type === 'text') this._cfg.docs[Number(el.dataset.i)] = el.value; else if (el.type === 'checkbox') this._cfg[name] = el.checked; else if (name === 'doc') this._cfg.doc = Number(el.value); else this._cfg[name] = el.value; this._scheduleDraw(); this._emit(); }
  // click on a term header, a matrix cell or a sized word picks the term (and the document, for a cell)
  _onPick(e) { const el = e.target.closest('[data-j]'); if (!el) return; const c = this._cfg; c.term = el.dataset.t; if (el.dataset.i !== undefined) { c.doc = Number(el.dataset.i); const sel = this.shadowRoot.querySelector('select[name="doc"]'); if (sel) sel.value = String(c.doc); } this._scheduleDraw(); this._emit(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _draw() {
    const s = I18N[this._lang], c = this._cfg, q = (k) => this.shadowRoot.querySelector(k), M = buildTfidf(c.docs, c), V = M.vocab.length, N = M.N;
    const removed = c.stopwords ? c.docs.reduce((acc, d) => acc + tokenize(d, true, false).length, 0) - M.tokens.reduce((acc, t) => acc + t.length, 0) : 0;
    q('.vocab').textContent = s.vocab(V, N, removed);
    if (!V) { ['.tf', '.idf', '.tfidf', '.cos'].forEach((k) => { q(k).innerHTML = `<p class="sub">${s.empty}</p>`; }); q('.words').innerHTML = ''; ['.formula', '.tfline', '.idfline', '.res', '.note'].forEach((k) => { q(k).textContent = ''; }); return; }
    // the picked cell: the configured term if the vocabulary has it, else the heaviest term of the chosen document
    const d = c.doc, row = M.rows[d]; let j = M.vocab.indexOf(c.term);
    if (j < 0) { j = row.reduce((best, v, k) => (v > row[best] ? k : best), 0); c.term = M.vocab[j]; }
    const fmt = (v) => (Number.isInteger(v) ? String(v) : f3(v));
    const head = `<thead><tr><th></th>${M.vocab.map((t, k) => `<th data-j="${k}" data-t="${esc(t)}" class="${k === j ? 'pick' : ''}">${esc(t)}</th>`).join('')}</tr></thead>`;
    const body = (rows) => `<tbody>${rows.map((r, i) => `<tr class="${i === d ? 'ra' : ''}"><th>${s.doc(i)}</th>${r.map((v, k) => `<td data-i="${i}" data-j="${k}" data-t="${esc(M.vocab[k])}" class="${v ? '' : 'z'} ${i === d && k === j ? 'pick' : k === j ? 'sh' : ''}">${fmt(v)}</td>`).join('')}</tr>`).join('')}</tbody>`;
    q('.tf').innerHTML = `<table>${head}${body(M.tf)}</table>`;
    q('.idf').innerHTML = `<table>${head}<tbody><tr><th>${s.df}</th>${M.df.map((v, k) => `<td data-j="${k}" data-t="${esc(M.vocab[k])}" class="${k === j ? 'sh' : ''}">${v}</td>`).join('')}</tr><tr class="idf"><th>${s.idf}</th>${M.idf.map((v, k) => `<td data-j="${k}" data-t="${esc(M.vocab[k])}" class="${v ? '' : 'z'} ${k === j ? 'sh' : ''}">${f3(v)}</td>`).join('')}</tr></tbody></table>`;
    q('.tfidf').innerHTML = `<table>${head}${body(M.rows)}</table>`;
    // the chosen document with each word sized by its weight
    const mx = Math.max(...row, 1e-9);
    q('.words').innerHTML = M.tokens[d].map((t) => { const k = M.vocab.indexOf(t), w = row[k]; return `<span data-j="${k}" data-t="${esc(t)}" class="${k === j ? 'pick' : w ? '' : 'zero'}" style="font-size:${(0.75 + 1.35 * w / mx).toFixed(2)}rem" title="${f3(w)}">${esc(t)}</span>`; }).join('');
    // the formula with the live numbers
    const t = M.vocab[j], cnt = M.counts[d][j], len = M.tokens[d].length, tfv = M.tf[d][j], df = M.df[j], idfv = M.idf[j];
    q('.formula').textContent = s.formula(c.tf === 'norm' ? s.tfNorm : s.tfRaw, c.idf === 'smooth' ? s.idfSmooth : s.idfPlain);
    q('.tfline').textContent = s.tfLine(t, s.doc(d), c.tf === 'norm' ? `${cnt} / ${len}` : String(cnt), fmt(tfv));
    q('.idfline').textContent = s.idfLine(t, df, c.idf === 'smooth' ? `log(${1 + N} / ${1 + df}) + 1` : `log(${N} / ${df})`, f3(idfv));
    q('.res').textContent = s.res(t, s.doc(d), fmt(tfv), f3(idfv), f3(row[j]));
    q('.note').textContent = !cnt ? s.noteAbsent(t, s.doc(d)) : df === N ? (c.idf === 'smooth' ? s.noteSmooth : s.noteAll(t)) : df === 1 ? s.noteOne(t) : '';
    // document × document cosine: TF-IDF weights, raw counts in small grey
    q('.cos').innerHTML = `<table><thead><tr><th></th>${c.docs.map((_, i) => `<th>${s.doc(i)}</th>`).join('')}</tr></thead><tbody>${c.docs.map((_, i) => `<tr class="${i === d ? 'ra' : ''}"><th>${s.doc(i)}</th>${c.docs.map((_, k) => `<td>${f3(cosine(M.rows[i], M.rows[k]).cos)}<small>${f3(cosine(M.counts[i], M.counts[k]).cos)}</small></td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfTfidf);
})();
