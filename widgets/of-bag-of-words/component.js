/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-bag-of-words> — a document as a count vector. 2–5 short editable documents are cut into words (the «words» idea of
// <of-tokenizer>: punctuation stripped, lowercase optional), the union of their terms becomes the vocabulary, each document
// becomes a row of counts over that vocabulary (the document × term matrix, drawn again as bar vectors), and two chosen
// documents are compared by cosine similarity with the formula and the numbers filled in. Toggles: stop-word removal,
// lowercasing, binary (presence) vs counts. Everything is computed in the browser from the literals below — no data file.
// Plain script wrapped in an IIFE (loads from file:// and via import()). No imports, no exports.
(() => {
const TAG = 'of-bag-of-words';
const MIN_DOCS = 2, MAX_DOCS = 5;
const DEFAULT_DOCS = ['The dog bites the man.', 'The man bites the dog.', 'A cat sleeps on the mat.', 'The kitten naps on the rug.'];
// A small English stop-word list (function words that carry no topic). Shared literally with <of-tfidf>.
const STOP = ['a', 'an', 'the', 'and', 'or', 'but', 'of', 'in', 'on', 'at', 'to', 'for', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'it', 'this', 'that', 'as', 'not'];
const DEFAULT_CONFIG = Object.freeze({ docs: Object.freeze([...DEFAULT_DOCS]), stopwords: false, lowercase: true, binary: false, a: 0, b: 1 });

const I18N = {
  en: { title: 'Bag of words: a document as a count vector',
        hint: 'Edit the documents: each becomes a row of counts over the shared vocabulary, drawn again as bars. Pick two and read their cosine with the numbers filled in.',
        doc: (i) => `Doc ${i + 1}`, add: '+ Add document', remove: 'Remove', stopwords: 'Remove stop-words', lowercase: 'Lowercase', binary: 'Binary (presence only)',
        docA: 'Document A', docB: 'Document B', bars: 'each document as a bar vector over the vocabulary', formula: 'cos(A, B) = A·B / (‖A‖ ‖B‖)',
        vocab: (n, k, r) => `vocabulary: ${n} terms (columns) × ${k} documents (rows)` + (r ? ` · ${r} stop-word tokens removed` : ''),
        dot: (t, v) => `A·B = ${t} = ${v}`, norms: (ea, na, eb, nb) => `‖A‖ = ${ea} = ${na} · ‖B‖ = ${eb} = ${nb}`,
        cos: (a, b, d, na, nb, v) => `cos(${a}, ${b}) = ${d} / (${na} × ${nb}) = ${v}`,
        noteEmpty: 'a document has no terms left: its vector is all zeros and the cosine is undefined (shown as 0)',
        noteOrder: 'cosine 1 for two different sentences: the bag keeps the counts and forgets the order',
        noteStop: 'every shared term is a stop-word: the similarity is borrowed from «the», «on», … — switch on Remove stop-words',
        noteZero: 'no shared terms, cosine 0 — even if the documents mean the same thing; word embeddings close this gap',
        empty: 'no terms — type something in a document' },
  ru: { title: 'Мешок слов: документ как вектор счётчиков',
        hint: 'Редактируйте документы: каждый становится строкой счётчиков над общим словарём, нарисованной и столбиками. Выберите два и прочитайте их косинус с подставленными числами.',
        doc: (i) => `Док ${i + 1}`, add: '+ Добавить документ', remove: 'Убрать', stopwords: 'Убрать стоп-слова', lowercase: 'В нижний регистр', binary: 'Бинарно (только наличие)',
        docA: 'Документ A', docB: 'Документ B', bars: 'каждый документ как вектор-столбики над словарём', formula: 'cos(A, B) = A·B / (‖A‖ ‖B‖)',
        vocab: (n, k, r) => `словарь: ${n} терминов (столбцы) × ${k} документов (строки)` + (r ? ` · убрано стоп-слов: ${r}` : ''),
        dot: (t, v) => `A·B = ${t} = ${v}`, norms: (ea, na, eb, nb) => `‖A‖ = ${ea} = ${na} · ‖B‖ = ${eb} = ${nb}`,
        cos: (a, b, d, na, nb, v) => `cos(${a}, ${b}) = ${d} / (${na} × ${nb}) = ${v}`,
        noteEmpty: 'в документе не осталось терминов: его вектор нулевой, косинус не определён (показан 0)',
        noteOrder: 'косинус 1 у двух разных предложений: мешок хранит счётчики и забывает порядок',
        noteStop: 'все общие термины — стоп-слова: сходство взято взаймы у «the», «on», … — включите «Убрать стоп-слова»',
        noteZero: 'общих терминов нет, косинус 0 — даже если документы об одном и том же; этот разрыв закрывают векторные представления слов',
        empty: 'терминов нет — введите что-нибудь в документ' },
};
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const f3 = (x) => Number(x).toFixed(3);
// Word tokenizer (the «words» mode of <of-tokenizer>): runs of letters/digits, punctuation dropped, lowercase optional, then stop-words optional.
function tokenize(text, lowercase = true, stopwords = false) {
  const toks = String(text).match(/[\p{L}\p{N}]+/gu) || [], out = lowercase ? toks.map((t) => t.toLowerCase()) : toks;
  return stopwords ? out.filter((t) => !STOP.includes(t.toLowerCase())) : out;
}
// Vocabulary in order of first appearance; rows = one count vector per document (binary caps every count at 1).
function buildMatrix(docs, { lowercase = true, stopwords = false, binary = false } = {}) {
  const tokens = docs.map((d) => tokenize(d, lowercase, stopwords)), vocab = [];
  for (const ts of tokens) for (const t of ts) if (!vocab.includes(t)) vocab.push(t);
  const rows = tokens.map((ts) => vocab.map((v) => { const n = ts.filter((t) => t === v).length; return binary ? Math.min(1, n) : n; }));
  return { vocab, tokens, rows };
}
function cosine(u, v) { let dot = 0, su = 0, sv = 0; for (let i = 0; i < u.length; i++) { dot += u[i] * v[i]; su += u[i] * u[i]; sv += v[i] * v[i]; }
  const na = Math.sqrt(su), nb = Math.sqrt(sv); return { dot, na, nb, cos: na && nb ? dot / (na * nb) : 0 }; }
if (typeof module !== 'undefined' && module.exports) module.exports = { tokenize, buildMatrix, cosine, STOP, DEFAULT_DOCS, DEFAULT_CONFIG };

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
  input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #4cc9f0); outline-offset: 2px; }
  .controls { display: grid; grid-template-columns: auto auto auto 1fr 1fr; gap: 8px 14px; margin-block-start: 10px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr 1fr; } }
  .chk { display: flex; gap: 6px; align-items: center; } .chk input { accent-color: var(--accent, #4cc9f0); }
  .sub { color: var(--text-muted, #9aa4b2); font-size: 0.82rem; margin: 10px 0 4px; }
  .matrix { overflow-x: auto; }
  table { border-collapse: collapse; font-size: 0.82rem; font-family: ui-monospace, Consolas, monospace; }
  th, td { border: 1px solid var(--border, #2a323d); padding: 3px 7px; text-align: center; white-space: nowrap; }
  th { color: var(--text-muted, #9aa4b2); font-weight: normal; } td.z { color: var(--border, #2a323d); }
  .sh { background: rgba(249, 199, 79, 0.12); } tr.ra th { color: var(--accent, #4cc9f0); } tr.rb th { color: var(--accent-2, #f9c74f); }
  canvas { inline-size: 100%; display: block; margin-block-start: 8px; border-radius: 6px; background: var(--bg, #0f1216); }
  .read { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.82rem; font-family: ui-monospace, Consolas, monospace; display: grid; gap: 3px; overflow-wrap: anywhere; }
  .read .gold { color: var(--accent-2, #f9c74f); } .read .muted { color: var(--text-muted, #9aa4b2); } .read .acc { color: var(--accent, #4cc9f0); }
`;

class OfBagOfWords extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = this._parseConfig(null); this._raf = null; this._ro = null; this._onInput = this._onInput.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); this._ro = new ResizeObserver(() => this._scheduleDraw()); this._ro.observe(this); }
  disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) { if (k === 'docs') { if (v.join('\n') !== DEFAULT_DOCS.join('\n')) out.docs = [...v]; } else if (v !== DEFAULT_CONFIG[k]) out[k] = v; } return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    const clamp = (cfg) => { cfg.docs = (Array.isArray(cfg.docs) ? cfg.docs.filter((d) => typeof d === 'string') : []).slice(0, MAX_DOCS); if (cfg.docs.length < MIN_DOCS) cfg.docs = [...DEFAULT_DOCS];
      const n = cfg.docs.length, idx = (v, d) => (Number.isInteger(v) && v >= 0 && v < n ? v : d); cfg.a = idx(cfg.a, 0); cfg.b = idx(cfg.b, 1); return cfg; };
    if (!raw) return clamp({ ...DEFAULT_CONFIG });
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; return clamp(cfg); }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return clamp({ ...DEFAULT_CONFIG }); }
  }
  _render() {
    const s = I18N[this._lang], c = this._cfg, n = c.docs.length;
    const opts = (sel) => c.docs.map((_, i) => `<option value="${i}" ${sel === i ? 'selected' : ''}>${s.doc(i)}</option>`).join('');
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="docs">${c.docs.map((d, i) => `<label><span class="row"><span>${s.doc(i)}</span><button type="button" name="remove" data-i="${i}" ${n <= MIN_DOCS ? 'disabled' : ''}>${s.remove}</button></span><input type="text" name="doc" data-i="${i}" value="${esc(d)}" maxlength="120" spellcheck="false"></label>`).join('')}
        <button type="button" name="add" ${n >= MAX_DOCS ? 'disabled' : ''}>${s.add}</button></div>
      <div class="controls">
        <label class="chk"><input type="checkbox" name="stopwords" ${c.stopwords ? 'checked' : ''}><span>${s.stopwords}</span></label>
        <label class="chk"><input type="checkbox" name="lowercase" ${c.lowercase ? 'checked' : ''}><span>${s.lowercase}</span></label>
        <label class="chk"><input type="checkbox" name="binary" ${c.binary ? 'checked' : ''}><span>${s.binary}</span></label>
        <label><span>${s.docA}</span><select name="a">${opts(c.a)}</select></label>
        <label><span>${s.docB}</span><select name="b">${opts(c.b)}</select></label>
      </div>
      <p class="sub vocab"></p><div class="matrix"></div>
      <p class="sub">${s.bars}</p><canvas aria-label="${s.bars}" role="img"></canvas>
      <div class="read" aria-live="polite"><span class="muted">${s.formula}</span><span class="dot"></span><span class="norms"></span><span class="gold cos"></span><span class="acc note"></span></div>`;
    this.shadowRoot.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', this._onInput));
    this.shadowRoot.querySelector('button[name="add"]').addEventListener('click', () => { if (c.docs.length < MAX_DOCS) { c.docs.push(''); this._render(); this._emit(); } });
    this.shadowRoot.querySelectorAll('button[name="remove"]').forEach((b) => b.addEventListener('click', () => this._remove(Number(b.dataset.i))));
    this._scheduleDraw();
  }
  _remove(i) { const c = this._cfg; if (c.docs.length <= MIN_DOCS) return; c.docs.splice(i, 1); const last = c.docs.length - 1; c.a = Math.min(c.a, last); c.b = Math.min(c.b, last); this._render(); this._emit(); }
  _onInput(e) { const el = e.target, { name } = el; if (name === 'doc') this._cfg.docs[Number(el.dataset.i)] = el.value; else if (el.type === 'checkbox') this._cfg[name] = el.checked; else this._cfg[name] = Number(el.value); this._scheduleDraw(); this._emit(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _draw() {
    const canvas = this.shadowRoot.querySelector('canvas'); if (!canvas) return;
    const s = I18N[this._lang], c = this._cfg, q = (k) => this.shadowRoot.querySelector(k);
    const M = buildMatrix(c.docs, c), V = M.vocab.length, A = M.rows[c.a], B = M.rows[c.b], shared = M.vocab.map((_, j) => A[j] > 0 && B[j] > 0);
    const removed = c.stopwords ? c.docs.reduce((acc, d) => acc + tokenize(d, c.lowercase, false).length, 0) - M.tokens.reduce((acc, t) => acc + t.length, 0) : 0;
    q('.vocab').textContent = s.vocab(V, c.docs.length, removed);
    // the document × term matrix as a table; shared columns of the chosen pair are tinted
    q('.matrix').innerHTML = V ? `<table><thead><tr><th></th>${M.vocab.map((t, j) => `<th class="${shared[j] ? 'sh' : ''}">${esc(t)}</th>`).join('')}</tr></thead><tbody>${M.rows.map((r, i) => `<tr class="${i === c.a ? 'ra' : i === c.b ? 'rb' : ''}"><th>${s.doc(i)}</th>${r.map((v, j) => `<td class="${v ? '' : 'z'} ${shared[j] ? 'sh' : ''}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>` : `<p class="sub">${s.empty}</p>`;
    // bar vectors: one row per document, one bar per vocabulary term
    const dpr = window.devicePixelRatio || 1, w = Math.max(300, canvas.clientWidth || this.clientWidth || 320), rowH = 40, h = c.docs.length * rowH + 22;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const css = getComputedStyle(this), col = (k, fb) => css.getPropertyValue(k).trim() || fb;
    const muted = col('--text-muted', '#9aa4b2'), accent = col('--accent', '#4cc9f0'), gold = col('--accent-2', '#f9c74f'), border = col('--border', '#2a323d');
    const x0 = 46, cw = V ? (w - x0 - 6) / V : 0, mx = Math.max(1, ...M.rows.flat()); ctx.textBaseline = 'middle';
    M.rows.forEach((r, i) => { const y = i * rowH, color = i === c.a ? accent : i === c.b ? gold : muted; ctx.strokeStyle = border; ctx.beginPath(); ctx.moveTo(x0, y + rowH - 4.5); ctx.lineTo(w - 6, y + rowH - 4.5); ctx.stroke();
      ctx.fillStyle = color; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(s.doc(i), 4, y + rowH / 2);
      r.forEach((v, j) => { if (!v) return; const bh = (rowH - 10) * v / mx; ctx.globalAlpha = i === c.a || i === c.b ? (shared[j] ? 1 : 0.45) : 0.35; ctx.fillRect(x0 + j * cw + 2, y + rowH - 5 - bh, Math.max(1, cw - 4), bh); ctx.globalAlpha = 1; }); });
    ctx.fillStyle = muted; ctx.font = '9px system-ui, sans-serif'; ctx.textAlign = 'center';
    M.vocab.forEach((t, j) => { let label = t; while (label.length > 1 && ctx.measureText(label).width > cw - 2) label = label.slice(0, -1); if (label !== t) label = label.slice(0, -1) + '…'; if (cw >= 14) ctx.fillText(label, x0 + j * cw + cw / 2, h - 10); });
    // the cosine of the chosen pair, with every number shown
    const R = cosine(A, B), sq = (v) => { const p = v.filter((x) => x); return p.length ? `√(${p.map((x) => `${x}²`).join('+')})` : '√0'; };
    const terms = M.vocab.map((t, j) => (shared[j] ? `${t} ${A[j]}×${B[j]}` : null)).filter(Boolean);
    q('.dot').textContent = s.dot(terms.length ? terms.join(' + ') : '0', R.dot);
    q('.norms').textContent = s.norms(sq(A), f3(R.na), sq(B), f3(R.nb));
    q('.cos').textContent = s.cos(s.doc(c.a), s.doc(c.b), R.dot, f3(R.na), f3(R.nb), f3(R.cos));
    const onlyStop = terms.length > 0 && M.vocab.every((t, j) => !shared[j] || STOP.includes(t.toLowerCase()));
    q('.note').textContent = !R.na || !R.nb ? s.noteEmpty : R.cos > 0.9995 && c.docs[c.a].trim() !== c.docs[c.b].trim() ? s.noteOrder : onlyStop ? s.noteStop : R.cos === 0 ? s.noteZero : '';
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfBagOfWords);
})();
