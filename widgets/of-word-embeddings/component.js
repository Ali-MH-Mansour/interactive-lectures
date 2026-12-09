/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-word-embeddings> — words as points. Two modes. (A) co-occurrence: the learner's own small corpus is tokenised with the
// word tokenizer of <of-tokenizer>, every word gets a row of counts «how often each other word stood within ±window of me»,
// and the rows are projected to 2-D by PCA (power iteration, in this file) — words used in similar company land near each
// other with no labels given. (B) a shipped teaching table: 77 English words × 8 dimensions (below, hand-built offline from
// named features — royalty, gender, animal, human role, food, place, country/capital, action — plus small noise; NOT a
// word2vec/GloVe table, the numbers are small enough to check by hand), same PCA map, k nearest neighbours by cosine, and
// an analogy a − b + c drawn as a vector sum on the map (king − man + woman → queen). Everything is computed in the browser
// from the literals below — no data file, no network. Plain script wrapped in an IIFE (loads from file:// and via import()).
(() => {
const TAG = 'of-word-embeddings';
const MODES = ['cooc', 'table'], MIN_WIN = 1, MAX_WIN = 5, MIN_K = 3, MAX_K = 10, MAX_VOCAB = 40, DIM = 8;
const DEFAULT_CORPUS = [
  'the cat sat on the mat', 'the dog sat on the rug', 'the kitten slept on the mat', 'the puppy slept on the rug',
  'the cat chased the mouse', 'the dog chased the cat', 'the king ruled the land', 'the queen ruled the land',
  'the king wore a crown', 'the queen wore a crown', 'the prince rode a horse', 'the princess rode a horse',
  'the man drank coffee', 'the woman drank tea', 'the boy ate bread', 'the girl ate cheese',
];
// A small English stop-word list (function words that carry no topic). Shared literally with <of-bag-of-words> and <of-tfidf>.
const STOP = ['a', 'an', 'the', 'and', 'or', 'but', 'of', 'in', 'on', 'at', 'to', 'for', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'it', 'this', 'that', 'as', 'not'];
// The shipped teaching table — 77 words × 8 dimensions (royalty, gender −male/+female, animal, human role, food, place, country +1 / capital −1, action).
const TABLE = {king: [1.02, -1.05, -0.04, 1.01, -0.02, 0.05, 0.03, 0.04], queen: [0.99, 1.04, 0.01, 1.04, -0.02, 0.01, -0.01, -0.01], prince: [0.79, -1.01, -0.04, 0.96, -0.02, 0.02, 0.02, 0.03], princess: [0.83, 1.04, -0.05, 0.99, 0.01, -0.05, 0.04, 0.03], man: [-0.02, -1.06, -0.05, 0.94, -0.03, -0.03, -0.04, -0], woman: [0.04, 1.02, 0.02, 1.05, 0, -0.06, -0.05, -0.05], boy: [-0.01, -0.98, 0.05, 0.76, -0, 0.02, -0, -0.03], girl: [-0.04, 1.04, 0.05, 0.77, -0.03, -0, -0.01, 0.02], father: [-0.05, -1.02, 0.04, 1.01, -0.05, 0.24, 0.03, -0.04], mother: [0.02, 1, -0.04, 1.05, 0.04, 0.26, -0.01, 0.05], son: [0.01, -1.01, -0.05, 0.75, 0, 0.15, 0.04, 0.01], daughter: [-0.04, 1.01, 0.01, 0.78, -0.05, 0.25, 0.05, 0.03], brother: [0.05, -1.05, 0.02, 0.95, 0.02, 0.13, 0.03, 0.06], sister: [-0, 1.01, 0, 0.92, -0.05, 0.09, -0.03, 0.03], husband: [-0.03, -0.96, 0.03, 0.95, -0.03, 0.32, -0.05, 0.02], wife: [-0.03, 0.95, 0.05, 0.96, 0.05, 0.31, -0, 0.01], uncle: [0.01, -1.06, 0.01, 0.88, 0.01, 0.15, 0.03, -0], aunt: [0.02, 1, 0.06, 0.86, 0.03, 0.06, 0.05, 0.02], actor: [0.01, -0.94, -0, 0.99, -0.02, -0.01, 0.06, 0.43], actress: [-0.04, 0.98, 0.04, 1, -0.02, -0.04, -0.03, 0.38], waiter: [0.05, -0.98, 0.05, 1.05, 0.48, 0.02, 0.03, 0.26], waitress: [0.03, 0.97, -0.06, 0.95, 0.46, 0.05, -0.02, 0.32], teacher: [-0.04, 0.02, -0.05, 1.05, -0.02, 0.46, -0.03, 0.27], doctor: [-0.02, -0.04, 0, 1.06, -0.01, 0.26, -0.02, 0.3], nurse: [0.03, 0.35, -0.03, 0.99, -0.05, 0.26, 0.01, 0.33], student: [0.02, 0.04, 0.02, 0.88, 0.04, 0.55, -0.06, 0.35], dog: [-0.06, -0.05, 1.02, -0.05, -0.03, 0.15, 0.04, 0.18], puppy: [0.04, -0.05, 0.96, -0.25, 0.05, 0.04, 0.04, 0.24], cat: [-0.03, -0.01, 1.06, -0.05, -0.05, 0.18, -0.05, 0.1], kitten: [-0.02, -0.05, 1.02, -0.34, -0.05, 0.1, 0.03, 0.15], horse: [0.01, -0.06, 1.02, -0.01, -0.04, 0.08, 0, 0.56], foal: [-0.05, 0.02, 1.02, -0.35, 0.06, 0.1, -0.05, 0.52], cow: [-0.03, 0.02, 0.96, -0.06, 0.25, 0.09, -0.01, -0.02], calf: [-0.03, -0.03, 1.04, -0.28, 0.35, 0.09, 0.02, -0.04], lion: [0.28, 0.04, 1.02, -0.02, -0.06, -0.21, -0.02, 0.36], tiger: [0.2, -0.06, 0.98, 0.03, -0.05, -0.17, 0.04, 0.34], wolf: [-0.02, -0.05, 0.96, 0.01, 0.02, -0.18, -0.02, 0.28], fish: [0.06, -0.06, 0.89, 0.06, 0.27, -0.05, -0.04, 0.16], bird: [-0.04, 0.05, 0.9, -0.02, 0.01, 0.04, -0.05, 0.36], apple: [0.01, 0.05, -0.03, 0.04, 1.01, 0.01, -0.02, 0.04], bread: [0.06, 0.05, 0.01, 0.04, 1.01, 0.09, 0.03, -0.03], cheese: [0.02, 0, 0.02, -0.04, 0.98, 0.11, -0.01, -0.06], milk: [-0.04, -0.01, 0.1, 0, 0.99, 0.05, 0.04, -0.01], coffee: [0.01, 0.02, -0.03, -0.02, 0.94, 0.09, -0.04, 0.06], tea: [-0.05, 0.01, 0, -0.01, 0.91, 0.09, 0, 0.15], pizza: [-0.02, -0.02, 0.02, 0.01, 1.01, 0.12, -0.14, 0.03], rice: [0.01, 0.01, 0.04, -0, 0.97, 0.05, 0.06, 0.04], city: [0.04, 0.04, 0.06, 0.05, -0.03, 1.01, -0.29, -0.03], village: [-0.06, -0.05, -0.01, -0.05, -0.03, 1.02, -0.06, -0.04], house: [-0.04, 0.05, -0.02, 0.08, 0.04, 1.02, -0.01, -0.01], school: [0.02, 0.01, 0.01, 0.3, -0.02, 1.01, -0, -0.03], kitchen: [-0.05, 0, -0.06, -0.03, 0.44, 0.95, -0.05, -0.02], river: [-0.02, -0.03, 0.12, 0.04, 0.04, 0.87, -0.03, 0.16], forest: [0.01, 0.04, 0.23, 0.03, 0.05, 0.9, 0.01, -0.01], mountain: [-0.05, -0.04, -0.01, 0.03, 0.05, 0.92, -0.01, -0.01], france: [0.03, 0, 0.05, -0.05, 0.06, 0.5, 1, 0.39], paris: [-0.01, 0.04, 0.02, 0, 0.05, 0.47, -1, 0.34], italy: [-0.02, -0, -0.03, 0, 0.55, 0.54, 1.06, -0.05], rome: [0.25, 0.02, -0.03, -0.01, 0.54, 0.56, -1.02, -0.01], germany: [-0.01, -0.02, 0.02, 0.35, -0.02, 0.5, 1.04, 0.03], berlin: [-0.03, -0.03, 0.04, 0.44, -0.06, 0.47, -0.99, 0.03], russia: [-0.02, -0.03, 0.01, 0.02, 0.06, 1, 1.03, -0.31], moscow: [0.02, -0, -0.04, 0.05, 0.01, 0.97, -1.01, -0.31], japan: [-0.03, 0.02, 0.45, -0.04, 0.2, 0.45, 0.98, 0.04], tokyo: [-0, 0.05, 0.4, 0.04, 0.17, 0.48, -1, -0.01], run: [0.03, -0.02, 0.05, 0.02, 0.02, -0.03, 0.02, 0.97], walk: [-0.03, 0.04, -0.01, 0.04, 0.04, 0.04, 0, 0.94], swim: [0.04, 0.05, 0.06, 0.04, 0.01, 0.15, 0.03, 0.96], fly: [0.05, 0.03, 0.14, -0.06, 0.04, -0.04, -0, 1.01], eat: [-0.02, -0, 0, 0, 0.56, -0.04, -0.04, 0.89], drink: [-0.05, 0.03, -0.05, 0.02, 0.47, -0.04, -0.05, 0.87], big: [0.04, -0.01, 0.03, 0.2, -0.05, -0, 0.04, 0.67], small: [0.02, 0, -0.03, -0.15, 0.05, 0.01, 0.01, 0.76], fast: [-0.02, -0.01, 0.05, 0.02, -0.02, 0.02, 0.01, 0.88], slow: [-0.02, -0.03, 0.05, -0.01, 0.01, 0.04, -0.01, 0.94], hot: [0.03, 0, 0.06, 0.03, 0.21, 0.03, -0.02, 0.75], cold: [0.02, -0.01, 0.01, 0.05, 0.24, 0, 0.05, 0.65]};
const DIMS = ['royal', 'gender', 'animal', 'human', 'food', 'place', 'country', 'action'];
const DEFAULT_CONFIG = Object.freeze({ mode: 'table', corpus: Object.freeze([...DEFAULT_CORPUS]), window: 2, stopwords: true, word: 'king', k: 5, a: 'king', b: 'man', c: 'woman' });

const I18N = {
  en: { title: 'Word embeddings: words as points',
        hint: 'A word becomes a vector, and the vector is placed as a point. Words that keep similar company land near each other — meaning from context. Click a word on the map or in the list; hover for its vector.',
        modeCooc: 'A · co-occurrence from your text', modeTable: 'B · shipped table (77 words × 8 dims)', corpus: 'Corpus (one sentence per line, 3–30 lines)',
        window: 'Window ±', stopwords: 'Remove stop-words', k: 'Neighbours k', analogy: 'Analogy', minus: '−', plus: '+', equals: '→',
        map: (n, d) => `${n} words, ${d} dimensions each, projected to 2-D by PCA (the two directions of largest spread)`,
        vec: 'vector of the hovered / chosen word', coocRow: (w) => `co-occurrence row of «${w}»: how often each word stood within the window`,
        tableRow: (w) => `embedding of «${w}» (${DIMS.join(' · ')})`,
        nn: (w, k) => `${k} nearest neighbours of «${w}» by cosine`, cosLine: (u, v, d, nu, nv, c) => `cos(${u}, ${v}) = ${d} / (${nu} × ${nv}) = ${c}`,
        anaRes: (a, b, c, r, cs) => `${a} − ${b} + ${c} → «${r}» (cosine ${cs})`, anaNote: 'the dotted arrow b → a is copied onto c: the same shift (e.g. male → female) applied to another word lands on its counterpart',
        anaMiss: 'all three analogy words must be in the table', unknown: (w) => `«${w}» is not in the vocabulary — pick a word on the map`,
        empty: 'too few words — type at least three sentences', tiny: 'a tiny corpus: counts of 1 and 2 decide where words land, so the map is noisy — real embeddings are fitted on millions of sentences',
        noticeA: (u, v) => `«${u}» and «${v}» never occur together, yet they are neighbours — they keep the same company`,
        noticeB: 'king and queen differ along one axis (gender) and agree on the rest — that is why one vector shift turns one into the other',
        build: 'Rebuild', reset: 'Reset corpus' },
  ru: { title: 'Векторные представления слов: слова как точки',
        hint: 'Слово становится вектором, а вектор — точкой. Слова, встречающиеся в похожем окружении, оказываются рядом — смысл из контекста. Нажмите на слово на карте или в списке; наведите курсор, чтобы увидеть вектор.',
        modeCooc: 'A · совместная встречаемость по вашему тексту', modeTable: 'B · встроенная таблица (77 слов × 8 измерений)', corpus: 'Корпус (одно предложение в строке, 3–30 строк)',
        window: 'Окно ±', stopwords: 'Убрать стоп-слова', k: 'Соседей k', analogy: 'Аналогия', minus: '−', plus: '+', equals: '→',
        map: (n, d) => `${n} слов по ${d} измерений, спроецированы на плоскость методом PCA (два направления наибольшего разброса)`,
        vec: 'вектор слова под курсором / выбранного слова', coocRow: (w) => `строка совместной встречаемости «${w}»: сколько раз каждое слово стояло в окне`,
        tableRow: (w) => `вектор «${w}» (${DIMS.join(' · ')})`,
        nn: (w, k) => `${k} ближайших соседей «${w}» по косинусу`, cosLine: (u, v, d, nu, nv, c) => `cos(${u}, ${v}) = ${d} / (${nu} × ${nv}) = ${c}`,
        anaRes: (a, b, c, r, cs) => `${a} − ${b} + ${c} → «${r}» (косинус ${cs})`, anaNote: 'пунктирная стрелка b → a перенесена на c: тот же сдвиг (например, мужской → женский), приложенный к другому слову, приводит к его паре',
        anaMiss: 'все три слова аналогии должны быть в таблице', unknown: (w) => `«${w}» нет в словаре — выберите слово на карте`,
        empty: 'слишком мало слов — введите хотя бы три предложения', tiny: 'крошечный корпус: где окажется слово, решают счётчики 1 и 2, поэтому карта шумная — настоящие векторы обучают на миллионах предложений',
        noticeA: (u, v) => `«${u}» и «${v}» ни разу не встретились вместе, но они соседи — у них одно и то же окружение`,
        noticeB: 'king и queen различаются по одной оси (gender) и совпадают по остальным — поэтому один сдвиг вектора превращает одно слово в другое',
        build: 'Пересчитать', reset: 'Вернуть корпус' },
};
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const f2 = (x) => Number(x).toFixed(2), f3 = (x) => Number(x).toFixed(3);
// Word tokenizer (the «words» mode of <of-tokenizer>): runs of letters/digits, lowercased; stop-words optional.
function tokenize(text, stopwords = false) { const toks = (String(text).match(/[\p{L}\p{N}]+/gu) || []).map((t) => t.toLowerCase()); return stopwords ? toks.filter((t) => !STOP.includes(t)) : toks; }
function dot(u, v) { let s = 0; for (let i = 0; i < u.length; i++) s += u[i] * v[i]; return s; }
function norm(u) { return Math.sqrt(dot(u, u)); }
function cosine(u, v) { const d = dot(u, v), nu = norm(u), nv = norm(v); return { dot: d, nu, nv, cos: nu && nv ? d / (nu * nv) : 0 }; }
// Co-occurrence: vocabulary = the MAX_VOCAB most frequent words (ties by first appearance); M[i][j] = how often word j stood within ±window of word i.
function buildCooc(corpus, { window = 2, stopwords = true } = {}) {
  const sents = corpus.map((s) => tokenize(s, stopwords)).filter((t) => t.length), freq = new Map();
  for (const ts of sents) for (const t of ts) freq.set(t, (freq.get(t) || 0) + 1);
  const vocab = [...freq.keys()].sort((p, q) => freq.get(q) - freq.get(p)).slice(0, MAX_VOCAB), idx = new Map(vocab.map((w, i) => [w, i]));
  const M = vocab.map(() => vocab.map(() => 0));
  for (const ts of sents) for (let i = 0; i < ts.length; i++) { const a = idx.get(ts[i]); if (a === undefined) continue;
    for (let j = Math.max(0, i - window); j <= Math.min(ts.length - 1, i + window); j++) { if (j === i) continue; const b = idx.get(ts[j]); if (b !== undefined) M[a][b] += 1; } }
  return { vocab, M, freq };
}
// PCA to 2-D by power iteration with deflation: center the rows, find the top eigenvector of XᵀX, remove it, find the next.
function pca2(rows) {
  const n = rows.length, d = rows[0].length, mean = Array(d).fill(0);
  for (const r of rows) for (let j = 0; j < d; j++) mean[j] += r[j] / n;
  const X = rows.map((r) => r.map((v, j) => v - mean[j]));
  const C = Array.from({ length: d }, () => Array(d).fill(0));
  for (const x of X) for (let i = 0; i < d; i++) if (x[i]) for (let j = 0; j < d; j++) C[i][j] += x[i] * x[j];
  const axes = [];
  for (let k = 0; k < 2; k++) {
    let v = Array.from({ length: d }, (_, i) => Math.cos(i * 1.7 + k) + 1e-3), lambda = 0;
    for (let it = 0; it < 200; it++) { const w = C.map((row) => dot(row, v)); const nw = norm(w); if (!nw) break; v = w.map((x) => x / nw); lambda = nw; }
    axes.push(v);
    for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) C[i][j] -= lambda * v[i] * v[j];
  }
  return { points: X.map((x) => [dot(x, axes[0]), dot(x, axes[1])]), axes, mean };
}
function neighbours(vecs, vocab, vec, k, exclude = []) { return vocab.map((w, i) => ({ w, ...cosine(vec, vecs[i]) })).filter((o) => !exclude.includes(o.w)).sort((p, q) => q.cos - p.cos).slice(0, k); }
if (typeof module !== 'undefined' && module.exports) module.exports = { tokenize, buildCooc, pca2, cosine, neighbours, TABLE, DIMS, STOP, DEFAULT_CORPUS, DEFAULT_CONFIG };

const STYLE = `
  :host { display: block; inline-size: 100%; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d);
          border-radius: 10px; padding: 12px; box-sizing: border-box; container-type: inline-size; }
  :host([lang="ar"]) { direction: rtl; }
  h2 { font-size: 1rem; margin: 0 0 6px 0; }
  .hint { color: var(--text-muted, #9aa4b2); font-size: 0.85rem; margin: 0 0 8px 0; }
  .modes { display: flex; gap: 14px; flex-wrap: wrap; font-size: 0.85rem; margin-block-end: 8px; }
  .modes label, .chk { display: flex; gap: 6px; align-items: center; } .modes input, .chk input { accent-color: var(--accent, #5a8af0); }
  label { font-size: 0.85rem; } .ctl { display: grid; gap: 3px; }
  textarea, input[type="text"], input[type="number"], select, button { font: inherit; color: var(--text, #e6e9ee); background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; padding: 5px 8px; }
  textarea { inline-size: 100%; box-sizing: border-box; min-block-size: 110px; font-family: ui-monospace, Consolas, monospace; font-size: 0.8rem; line-height: 1.4; resize: vertical; }
  input[type="range"] { accent-color: var(--accent, #5a8af0); inline-size: 100%; }
  input[type="text"] { inline-size: 7.5em; } button { cursor: pointer; padding: 5px 10px; } button:disabled { opacity: 0.4; cursor: default; }
  textarea:focus-visible, input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--accent, #5a8af0); outline-offset: 2px; }
  .controls { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px 14px; margin-block: 8px; align-items: end; }
  @container (max-width: 560px) { .controls { grid-template-columns: 1fr 1fr; } }
  .ana { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; font-size: 0.9rem; } .ana .op { color: var(--text-muted, #9aa4b2); }
  .sub { color: var(--text-muted, #9aa4b2); font-size: 0.82rem; margin: 10px 0 4px; }
  svg { inline-size: 100%; block-size: auto; background: var(--bg, #0f1216); border-radius: 6px; display: block; }
  svg text { font-size: 11px; fill: var(--text, #e6e9ee); pointer-events: none; } svg circle { cursor: pointer; }
  .pt { fill: var(--text-muted, #9aa4b2); } .pt.sel { fill: var(--accent, #5a8af0); } .pt.nb { fill: var(--accent-2, #f9c74f); } .pt.ana { fill: #f28482; }
  text.sel { fill: var(--accent, #5a8af0); font-weight: bold; } text.nb { fill: var(--accent-2, #f9c74f); } text.ana { fill: #f28482; }
  .read { margin-block-start: 8px; background: var(--bg, #0f1216); border-radius: 6px; padding: 8px 10px; font-size: 0.82rem; font-family: ui-monospace, Consolas, monospace; display: grid; gap: 4px; overflow-wrap: anywhere; }
  .read .gold { color: var(--accent-2, #f9c74f); } .read .muted { color: var(--text-muted, #9aa4b2); } .read .acc { color: var(--accent, #5a8af0); } .read .pink { color: #f28482; }
  .bars { display: flex; gap: 6px; flex-wrap: wrap; } .bars span { display: inline-flex; flex-direction: column; align-items: center; min-inline-size: 3.2em; } .bars i { display: block; inline-size: 100%; background: var(--accent, #5a8af0); opacity: 0.8; border-radius: 2px; }
  .bars b { font-weight: normal; color: var(--text-muted, #9aa4b2); font-size: 0.72rem; } .bars small { font-size: 0.75rem; }
  table { border-collapse: collapse; font-size: 0.82rem; font-family: ui-monospace, Consolas, monospace; } td, th { border: 1px solid var(--border, #2a323d); padding: 3px 8px; text-align: start; }
  th { color: var(--text-muted, #9aa4b2); font-weight: normal; } td.w { cursor: pointer; color: var(--accent-2, #f9c74f); } td.w:hover { text-decoration: underline; }
`;

class OfWordEmbeddings extends HTMLElement {
  static get observedAttributes() { return ['lang', 'config']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._cfg = this._parseConfig(null); this._raf = null; this._hover = null; this._onInput = this._onInput.bind(this); this._onMap = this._onMap.bind(this); }
  connectedCallback() { this._cfg = this._parseConfig(this.getAttribute('config')); this._render(); }
  disconnectedCallback() { if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  attributeChangedCallback(name, o, n) { if (o === n || !this.shadowRoot.firstChild) return; if (name === 'config') this._cfg = this._parseConfig(n); this._render(); }
  getConfig() { const out = {}; for (const [k, v] of Object.entries(this._cfg)) { if (k === 'corpus') { if (v.join('\n') !== DEFAULT_CORPUS.join('\n')) out.corpus = [...v]; } else if (v !== DEFAULT_CONFIG[k]) out[k] = v; } return out; }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return I18N[l] ? l : 'en'; }
  _parseConfig(raw) {
    const clamp = (cfg) => { if (!MODES.includes(cfg.mode)) cfg.mode = 'table'; cfg.corpus = (Array.isArray(cfg.corpus) ? cfg.corpus.filter((s) => typeof s === 'string') : []).slice(0, 30); if (!cfg.corpus.length) cfg.corpus = [...DEFAULT_CORPUS];
      cfg.window = Math.min(MAX_WIN, Math.max(MIN_WIN, Math.round(cfg.window))); cfg.k = Math.min(MAX_K, Math.max(MIN_K, Math.round(cfg.k))); for (const key of ['word', 'a', 'b', 'c']) cfg[key] = String(cfg[key]).trim().toLowerCase(); return cfg; };
    if (!raw) return clamp({ ...DEFAULT_CONFIG });
    try { const obj = JSON.parse(raw); const cfg = { ...DEFAULT_CONFIG }; for (const k of Object.keys(DEFAULT_CONFIG)) if (k in obj && typeof obj[k] === typeof DEFAULT_CONFIG[k]) cfg[k] = obj[k]; return clamp(cfg); }
    catch (e) { console.warn(`<${TAG}> invalid config attribute, using defaults:`, e.message); return clamp({ ...DEFAULT_CONFIG }); }
  }
  // the model for the current mode: vocab + one vector per word (co-occurrence rows or the table), the 2-D points, the readout sources
  _model() { const c = this._cfg; if (c.mode === 'cooc') { const { vocab, M } = buildCooc(c.corpus, c); return vocab.length >= 3 ? { vocab, vecs: M, dims: vocab, ...pca2(M) } : null; }
    const vocab = Object.keys(TABLE), vecs = vocab.map((w) => TABLE[w]); return { vocab, vecs, dims: DIMS, ...pca2(vecs) }; }
  _render() {
    const s = I18N[this._lang], c = this._cfg, cooc = c.mode === 'cooc';
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <h2>${s.title}</h2><p class="hint">${s.hint}</p>
      <div class="modes"><label><input type="radio" name="mode" value="cooc" ${cooc ? 'checked' : ''}><span>${s.modeCooc}</span></label><label><input type="radio" name="mode" value="table" ${cooc ? '' : 'checked'}><span>${s.modeTable}</span></label></div>
      ${cooc ? `<label class="ctl"><span>${s.corpus}</span><textarea name="corpus" spellcheck="false">${esc(c.corpus.join('\n'))}</textarea></label>
      <div class="controls"><label class="ctl"><span>${s.window} <b class="winv">${c.window}</b></span><input type="range" name="window" min="${MIN_WIN}" max="${MAX_WIN}" step="1" value="${c.window}"></label>
        <label class="chk"><input type="checkbox" name="stopwords" ${c.stopwords ? 'checked' : ''}><span>${s.stopwords}</span></label>
        <label class="ctl"><span>${s.k} <b class="kv">${c.k}</b></span><input type="range" name="k" min="${MIN_K}" max="${MAX_K}" step="1" value="${c.k}"></label>
        <span><button type="button" name="reset">${s.reset}</button></span></div>`
      : `<div class="controls"><label class="ctl"><span>${s.k} <b class="kv">${c.k}</b></span><input type="range" name="k" min="${MIN_K}" max="${MAX_K}" step="1" value="${c.k}"></label>
        <div class="ana" style="grid-column: span 2"><span>${s.analogy}:</span><input type="text" name="a" value="${esc(c.a)}" list="words"><span class="op">${s.minus}</span><input type="text" name="b" value="${esc(c.b)}" list="words"><span class="op">${s.plus}</span><input type="text" name="c" value="${esc(c.c)}" list="words"><span class="op">${s.equals}</span><b class="anaw pink"></b></div>
        <datalist id="words">${Object.keys(TABLE).map((w) => `<option value="${w}">`).join('')}</datalist></div>`}
      <p class="sub mapl"></p>
      <svg viewBox="0 0 640 380" role="img"></svg>
      <div class="read" aria-live="polite"><span class="muted vecl"></span><div class="bars"></div><span class="muted nnl"></span><div class="nn"></div><span class="gold cosl"></span><span class="pink anal"></span><span class="muted ananote"></span><span class="acc note"></span></div>`;
    this.shadowRoot.querySelectorAll('input, textarea').forEach((el) => el.addEventListener('input', this._onInput));
    const rs = this.shadowRoot.querySelector('button[name="reset"]'); if (rs) rs.addEventListener('click', () => { this._cfg.corpus = [...DEFAULT_CORPUS]; this._render(); this._emit(); });
    const svg = this.shadowRoot.querySelector('svg'); svg.addEventListener('click', this._onMap); svg.addEventListener('mouseover', this._onMap); svg.addEventListener('mouseleave', () => { this._hover = null; this._scheduleDraw(); });
    this.shadowRoot.querySelector('.nn').addEventListener('click', this._onMap);
    this._scheduleDraw();
  }
  _onInput(e) { const el = e.target, { name } = el, c = this._cfg;
    if (name === 'mode') { c.mode = el.value; c.word = c.mode === 'table' ? (TABLE[c.word] ? c.word : 'king') : c.word; this._render(); this._emit(); return; }
    if (name === 'corpus') c.corpus = el.value.split('\n').slice(0, 30); else if (el.type === 'checkbox') c[name] = el.checked; else if (el.type === 'range') { c[name] = Number(el.value); const b = this.shadowRoot.querySelector(name === 'k' ? '.kv' : '.winv'); if (b) b.textContent = el.value; } else c[name] = el.value.trim().toLowerCase();
    this._scheduleDraw(); this._emit(); }
  _onMap(e) { const el = e.target.closest('[data-w]'); if (!el) { if (e.type === 'mouseover') { this._hover = null; this._scheduleDraw(); } return; }
    if (e.type === 'mouseover') { this._hover = el.dataset.w; } else { this._cfg.word = el.dataset.w; this._emit(); } this._scheduleDraw(); }
  _emit() { this.dispatchEvent(new CustomEvent('change', { detail: this.getConfig(), bubbles: true, composed: true })); }
  _scheduleDraw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); }); }
  _draw() {
    const s = I18N[this._lang], c = this._cfg, q = (k) => this.shadowRoot.querySelector(k), svg = q('svg'), m = this._model(), cooc = c.mode === 'cooc';
    const clear = () => { ['.mapl', '.vecl', '.nnl', '.cosl', '.anal', '.ananote', '.note'].forEach((k) => { q(k).textContent = ''; }); q('.bars').innerHTML = ''; q('.nn').innerHTML = ''; };
    if (!m) { clear(); svg.innerHTML = ''; q('.note').textContent = s.empty; return; }
    const { vocab, vecs, points, dims } = m, n = vocab.length, D = vecs[0].length;
    // the chosen word: the configured one if present, else the most frequent (first) one
    let si = vocab.indexOf(c.word); if (si < 0) si = 0;
    const word = vocab[si], hi = this._hover && vocab.includes(this._hover) ? vocab.indexOf(this._hover) : si;
    const nn = neighbours(vecs, vocab, vecs[si], c.k, [word]), nnSet = new Set(nn.map((o) => o.w));
    // analogy (table mode): a − b + c, nearest word excluding the three
    let ana = null;
    if (!cooc && TABLE[c.a] && TABLE[c.b] && TABLE[c.c]) { const v = TABLE[c.a].map((x, i) => x - TABLE[c.b][i] + TABLE[c.c][i]); const best = neighbours(vecs, vocab, v, 1, [c.a, c.b, c.c])[0]; ana = { v, best, pt: m.axes.map((ax) => dot(v.map((x, i) => x - m.mean[i]), ax)) }; }
    // map: fit the points into the viewBox with padding
    const W = 640, H = 380, pad = 36, xs = points.map((p) => p[0]).concat(ana ? [ana.pt[0]] : []), ys = points.map((p) => p[1]).concat(ana ? [ana.pt[1]] : []);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), sx = (x) => pad + (x - x0) / ((x1 - x0) || 1) * (W - 2 * pad), sy = (y) => H - pad - (y - y0) / ((y1 - y0) || 1) * (H - 2 * pad);
    const cls = (w) => (w === word ? 'sel' : ana && [c.a, c.b, c.c, ana.best && ana.best.w].includes(w) ? 'ana' : nnSet.has(w) ? 'nb' : '');
    const arrow = (p, r, dash) => `<line x1="${sx(p[0])}" y1="${sy(p[1])}" x2="${sx(r[0])}" y2="${sy(r[1])}" stroke="#f28482" stroke-width="1.5" ${dash ? 'stroke-dasharray="5 4"' : ''} marker-end="url(#ah)"/>`;
    let anaSvg = '';
    if (ana) { const P = (w) => points[vocab.indexOf(w)]; anaSvg = `<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#f28482"/></marker></defs>${arrow(P(c.b), P(c.a), true)}${arrow(P(c.c), ana.pt, false)}<text x="${sx(ana.pt[0]) + 6}" y="${sy(ana.pt[1]) - 6}" class="ana">×</text>`; }
    svg.innerHTML = `${anaSvg}${vocab.map((w, i) => `<circle data-w="${esc(w)}" cx="${sx(points[i][0])}" cy="${sy(points[i][1])}" r="${i === si ? 6 : 4}" class="pt ${cls(w)}"><title>${esc(w)}</title></circle><text data-w="${esc(w)}" x="${sx(points[i][0]) + 6}" y="${sy(points[i][1]) - 5}" class="${cls(w)}">${esc(w)}</text>`).join('')}`;
    q('.mapl').textContent = s.map(n, D);
    // vector of the hovered (or chosen) word
    const hw = vocab[hi], hv = vecs[hi];
    q('.vecl').textContent = cooc ? s.coocRow(hw) : s.tableRow(hw);
    const shown = cooc ? dims.map((d, i) => [d, hv[i]]).filter((p) => p[1] > 0).sort((p, r) => r[1] - p[1]).slice(0, 12) : dims.map((d, i) => [d, hv[i]]);
    const mx = Math.max(...shown.map((p) => Math.abs(p[1])), 1e-9);
    q('.bars').innerHTML = shown.map(([d, v]) => `<span><small>${cooc ? v : f2(v)}</small><i style="block-size:${(4 + 36 * Math.abs(v) / mx).toFixed(0)}px; ${v < 0 ? 'opacity:0.35' : ''}"></i><b>${esc(d)}</b></span>`).join('');
    // neighbours table + the cosine of the first one spelled out
    q('.nnl').textContent = s.nn(word, c.k);
    q('.nn').innerHTML = `<table><tbody>${nn.map((o) => `<tr><td class="w" data-w="${esc(o.w)}">${esc(o.w)}</td><td>${f3(o.cos)}</td></tr>`).join('')}</tbody></table>`;
    if (nn[0]) q('.cosl').textContent = s.cosLine(word, nn[0].w, f3(nn[0].dot), f3(nn[0].nu), f3(nn[0].nv), f3(nn[0].cos));
    // analogy readout and notes
    const anaw = q('.anaw');
    if (!cooc) { if (ana && ana.best) { q('.anal').textContent = s.anaRes(c.a, c.b, c.c, ana.best.w, f3(ana.best.cos)); q('.ananote').textContent = s.anaNote; if (anaw) anaw.textContent = ana.best.w; } else { q('.anal').textContent = s.anaMiss; q('.ananote').textContent = ''; if (anaw) anaw.textContent = '?'; } }
    else { q('.anal').textContent = ''; q('.ananote').textContent = ''; }
    let note = c.word && !vocab.includes(c.word) ? s.unknown(c.word) : '';
    if (!note) { if (cooc) { const pair = nn.find((o) => vecs[si][vocab.indexOf(o.w)] === 0 && o.cos > 0); note = pair ? s.noticeA(word, pair.w) : s.tiny; } else note = s.noticeB; }
    q('.note').textContent = note;
  }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfWordEmbeddings);
})();
