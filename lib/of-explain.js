/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// <of-explain for="of-xxx" lang="en" open="concept,how"> — renders the explanation a widget ships in
// widgets/<id>/explain.js (registered on window.OF_EXPLAIN[id]). Plain script in an IIFE, no imports,
// no exports: loads from file:// as a classic <script src> and via import() on the library page.
// Data shape: docs/explain-schema.md. The element is pure presentation — all text lives in the data.
(() => {
const TAG = 'of-explain';
const SECTIONS = ['concept', 'formulas', 'computation', 'how', 'notice', 'misconceptions', 'links'];
const L = {
  en: { concept: 'The concept', formulas: 'Formulas', computation: 'How the widget computes what it shows',
        how: 'How to use the widget', notice: 'What to notice', misconceptions: 'Common misconceptions',
        links: 'Related widgets', myth: 'Myth', truth: 'In fact', control: 'control',
        missing: (id) => `No explanation registered for <${id}>: load widgets/${id}/explain.js before this element.` },
  ru: { concept: 'Понятие', formulas: 'Формулы', computation: 'Как виджет вычисляет то, что показывает',
        how: 'Как пользоваться виджетом', notice: 'На что обратить внимание', misconceptions: 'Типичные заблуждения',
        links: 'Связанные виджеты', myth: 'Миф', truth: 'На самом деле', control: 'элемент управления',
        missing: (id) => `Для <${id}> не зарегистрировано объяснение: подключите widgets/${id}/explain.js перед этим элементом.` },
};
// Guided steps (optional `guide` in the data: [{ set, math?, en|ru|ar: { do, see, why } }]). "Set it for me" puts `set` into the
// config of the widget above the panel and keeps the step's text on screen in a bar while the learner looks at the widget.
const G = {
  en: { title: 'Try it step by step', do: 'Do', see: 'You see', why: 'Because', set: 'Set it for me', start: 'Guide me through', step: (i, n) => `Step ${i} of ${n}`, prev: 'Back', next: 'Next', close: 'Close' },
  ru: { title: 'Попробуйте шаг за шагом', do: 'Сделайте', see: 'Вы увидите', why: 'Потому что', set: 'Настроить за меня', start: 'Провести по шагам', step: (i, n) => `Шаг ${i} из ${n}`, prev: 'Назад', next: 'Дальше', close: 'Закрыть' },
  ar: { title: 'جرّب خطوة بخطوة', do: 'افعل', see: 'يحصل', why: 'لأن', set: 'اضبطها لي', start: 'رافقني خطوة خطوة', step: (i, n) => `الخطوة ${i} من ${n}`, prev: 'السابق', next: 'التالي', close: 'إغلاق' },
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Inline mark-up allowed in the data: `code` and **bold**. Nothing else (no underscores: subscripts use them).
const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const paras = (arr) => (arr || []).map((p) => `<p>${inline(p)}</p>`).join('');
const steps = (arr) => `<ol>${(arr || []).map((p) => `<li>${inline(p)}</li>`).join('')}</ol>`;

const STYLE = `
  :host { display: block; inline-size: 100%; box-sizing: border-box; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          color: var(--text, #e6e9ee); background: var(--bg-card, #1b2129); border: 1px solid var(--border, #2a323d); border-radius: 10px; padding: 12px 14px; font-size: 0.92rem; line-height: 1.5; }
  :host([lang="ar"]) { direction: rtl; }
  .summary { margin: 0 0 6px 0; color: var(--text, #e6e9ee); }
  details { border-block-start: 1px solid var(--border, #2a323d); padding: 6px 0; }
  summary { cursor: pointer; font-weight: 600; color: var(--accent, #5a8af0); list-style: none; display: flex; gap: 8px; align-items: center; }
  summary::-webkit-details-marker { display: none; }
  summary::before { content: '▸'; color: var(--text-muted, #9aa4b2); font-size: 0.8em; transition: transform .15s; }
  details[open] > summary::before { transform: rotate(90deg); }
  p { margin: 6px 0; } ol, ul { margin: 6px 0; padding-inline-start: 22px; } li { margin: 3px 0; }
  code { font-family: ui-monospace, Consolas, monospace; font-size: 0.9em; background: var(--bg-elev, #161b22); padding: 0 4px; border-radius: 4px; }
  .formula { display: grid; grid-template-columns: max-content 1fr; gap: 4px 12px; margin: 6px 0; }
  .formula span { color: var(--text-muted, #9aa4b2); } .formula code { background: transparent; padding: 0; font-size: 0.95em; color: var(--accent-2, #f9c74f); white-space: pre-wrap; }
  kbd { font-family: inherit; font-size: 0.85em; background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 5px; padding: 0 6px; color: var(--accent, #5a8af0); margin-inline-end: 4px; }
  .myth { color: var(--text-muted, #9aa4b2); } .truth { }
  .missing { color: var(--accent-3, #f3722c); font-family: ui-monospace, Consolas, monospace; font-size: 0.85em; }
  .guide { list-style: none; padding: 0; margin: 8px 0; display: grid; gap: 10px; } .guide > li { margin: 0; padding: 10px 12px; background: var(--bg-elev, #161b22); border: 1px solid var(--border, #2a323d); border-radius: 8px; }
  .guide h4, .bar h4 { margin: 0 0 6px; font-size: 0.92rem; color: var(--accent-2, #f9c74f); }
  .row3 { display: grid; grid-template-columns: max-content 1fr; gap: 4px 12px; margin: 0; } .row3 dt { color: var(--text-muted, #9aa4b2); } .row3 dd { margin: 0; }
  .m { direction: ltr; text-align: start; margin: 8px 0 0; font: 500 0.88rem ui-monospace, Consolas, monospace; color: var(--accent-2, #f9c74f); white-space: pre-wrap; } [dir="rtl"] .m { text-align: end; }
  button { font: inherit; color: var(--accent, #5a8af0); background: transparent; border: 1px solid var(--accent, #5a8af0); border-radius: 8px; padding: 4px 14px; cursor: pointer; } button:disabled { opacity: 0.4; cursor: default; } button:focus-visible { outline: 2px solid var(--accent-2, #f9c74f); outline-offset: 2px; }
  .guide button { margin-block-start: 8px; }
  .bar { position: fixed; inset-inline: 0; inset-block-end: 0; z-index: 50; max-block-size: 46vh; overflow: auto; box-sizing: border-box; padding: 10px 16px 12px; background: var(--bg-card, #1b2129); border-block-start: 2px solid var(--accent, #5a8af0); box-shadow: 0 -8px 24px rgba(0,0,0,.35); }
  .bar > div { max-inline-size: 900px; margin: auto; } .bar .btns { display: flex; gap: 8px; margin-block-start: 8px; } .bar .btns button:last-child { margin-inline-start: auto; color: var(--text-muted, #9aa4b2); border-color: var(--border, #2a323d); }
  .links li code { color: var(--accent, #5a8af0); }
`;

class OfExplain extends HTMLElement {
  static get observedAttributes() { return ['for', 'lang', 'open']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._onRegister = (e) => { if (e.detail === this.getAttribute('for')) this._render(); }; }
  connectedCallback() { document.addEventListener('of-explain:register', this._onRegister); this._render(); }
  disconnectedCallback() { document.removeEventListener('of-explain:register', this._onRegister); }
  attributeChangedCallback(n, o, v) { if (o !== v && this.shadowRoot) this._render(); }
  // True when the data may still be on its way (a later <script> or the provider): renders a placeholder,
  // re-renders once on window load (or on the next tick if load already fired while the gate ran).
  _deferToLoad() {
    if (this._waited) return false;
    this._waited = true;
    const again = () => { this._asked = false; this._render(); };
    if (document.readyState === 'complete') { setTimeout(again, 0); }
    else window.addEventListener('load', again, { once: true });
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><p class="summary">…</p>`;
    return true;
  }
  get _lang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return L[l] ? l : 'en'; }
  // Content comes through the provider (lib/of-source.js, seam S1) when it is on the page; a page
  // without it (an --inline lecture copy, an old embed) still reads the registered window.OF_EXPLAIN.
  get data() { const id = this.getAttribute('for'); const s = window.OF && window.OF.source; return s ? s.explainSync(id) : ((window.OF_EXPLAIN || {})[id] || null); }
  _render() {
    const id = this.getAttribute('for') || '', lang = this._lang, lab = L[lang], d = this.data;
    const t = d && (d[lang] || d.en);
    if (!t) {
      // The panel usually sits in the body ABOVE the <script> tags that load explain.js (every generated
      // demo page and lesson), so the first render runs before the data exists. Nothing re-rendered it
      // (2026-10-26): wait for the page's load event once, then try again with the scripts in place.
      if (this._deferToLoad()) return;
      const s = window.OF && window.OF.source;
      if (s && !this._asked) {
        // Seam S3: the gate runs once per page before any content is pulled; local = no-op.
        this._asked = true;
        s.gate().then((g) => (g.ok ? s.explain(id, lang) : Promise.reject(new Error(s.notice(lang)))))
          .then((got) => { if (got) this._render(); else if (!this._deferToLoad()) this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="missing">${esc(lab.missing(id))}</div>`; })
          .catch((e) => { this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="missing">${esc(String(e && e.message || e))}</div>`; });
        this.shadowRoot.innerHTML = `<style>${STYLE}</style><p class="summary">…</p>`;
        return;
      }
      this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="missing">${esc(lab.missing(id))}</div>`; return;
    }
    const open = new Set((this.getAttribute('open') || 'concept,how').split(',').map((s) => s.trim()));
    const dir = this._glang === 'ar' && !d.ar ? 'dir="ltr"' : ''; // no Arabic text yet: the English fallback reads left to right
    const sec = (key, body) => body ? `<details ${dir} ${open.has(key) ? 'open' : ''}><summary>${esc(lab[key])}</summary>${body}</details>` : '';
    const formulas = (t.formulas && t.formulas.length) ? `<div class="formula">${t.formulas.map((f) => `<span>${inline(f.label)}</span><code>${esc(f.expr)}</code>`).join('')}</div>` : '';
    const how = (t.how_to_use && t.how_to_use.length) ? `<ol>${t.how_to_use.map((s) => `<li>${s.control ? `<kbd>${esc(s.control)}</kbd>` : ''}${inline(s.text)}</li>`).join('')}</ol>` : '';
    const mis = (t.misconceptions && t.misconceptions.length) ? `<ul>${t.misconceptions.map((m) => `<li><span class="myth">${esc(lab.myth)}: «${inline(m.myth)}»</span><br><span class="truth">${esc(lab.truth)}: ${inline(m.truth)}</span></li>`).join('')}</ul>` : '';
    const links = (t.links && t.links.length) ? `<ul class="links">${t.links.map((l) => `<li><code>${esc(l.id)}</code> — ${inline(l.text)}</li>`).join('')}</ul>` : '';
    const steps3 = d.guide || [], gl = this._glang, g = G[gl]; this._step = null;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <p class="summary" ${dir}>${inline(t.summary || '')}</p>
      ${steps3.length ? `<details open dir="${gl === 'ar' ? 'rtl' : 'ltr'}"><summary>${g.title}</summary><button type="button" class="go" data-step="0">${g.start}</button><ol class="guide">${steps3.map((s, i) => `<li>${this._stepHtml(s, i, steps3.length)}<button type="button" data-step="${i}">${g.set}</button></li>`).join('')}</ol></details>` : ''}
      ${sec('concept', paras(t.concept))}
      ${sec('formulas', formulas)}
      ${sec('computation', (t.computation && t.computation.length) ? steps(t.computation) : '')}
      ${sec('how', how)}
      ${sec('notice', (t.notice && t.notice.length) ? `<ul>${t.notice.map((p) => `<li>${inline(p)}</li>`).join('')}</ul>` : '')}
      ${sec('misconceptions', mis)}
      ${sec('links', links)}`;
    this.shadowRoot.querySelectorAll('button[data-step]').forEach((b) => b.addEventListener('click', () => this._goStep(Number(b.dataset.step))));
  }
  get _glang() { const l = (this.getAttribute('lang') || 'en').toLowerCase(); return G[l] ? l : 'en'; }
  _stepHtml(s, i, n) { const g = G[this._glang], x = s[this._glang] || s.en; return `<h4>${g.step(i + 1, n)}</h4><dl class="row3">${['do', 'see', 'why'].map((k) => `<dt>${g[k]}</dt><dd>${inline(x[k])}</dd>`).join('')}</dl>${s.math ? `<p class="m">${esc(s.math)}</p>` : ''}`; }
  // The widget this panel explains: the last one before the panel in the page, else the first one.
  _widget() { const id = this.getAttribute('for'), all = id ? [...this.getRootNode().querySelectorAll(id)] : []; return all.filter((e) => e.compareDocumentPosition(this) & Node.DOCUMENT_POSITION_FOLLOWING).pop() || all[0] || null; }
  _goStep(i) {
    const list = (this.data && this.data.guide) || [], w = this._widget(), s = list[i], g = G[this._glang]; if (!s) return;
    if (w) { w.removeAttribute('config'); w.setAttribute('config', JSON.stringify(s.set || {})); if (this._step === null) w.scrollIntoView({ block: 'start' }); }
    this._step = i; let bar = this.shadowRoot.querySelector('.bar');
    if (!bar) { bar = document.createElement('div'); bar.className = 'bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', g.title); bar.setAttribute('aria-live', 'polite'); bar.addEventListener('keydown', (e) => { if (e.key === 'Escape') this._endGuide(); }); this.shadowRoot.append(bar); }
    bar.dir = this._glang === 'ar' ? 'rtl' : 'ltr';
    bar.innerHTML = `<div>${this._stepHtml(s, i, list.length)}<div class="btns"><button type="button" class="prev" ${i ? '' : 'disabled'}>${g.prev}</button><button type="button" class="next" ${i < list.length - 1 ? '' : 'disabled'}>${g.next}</button><button type="button" class="close">${g.close}</button></div></div>`;
    const on = (c, f) => bar.querySelector(c).addEventListener('click', f); on('.prev', () => this._goStep(i - 1)); on('.next', () => this._goStep(i + 1)); on('.close', () => this._endGuide()); bar.scrollTop = 0;
    (bar.querySelector('.next:not(:disabled)') || bar.querySelector('.close')).focus({ preventScroll: true });
  }
  _endGuide() { const bar = this.shadowRoot.querySelector('.bar'); if (bar) bar.remove(); this._step = null; }
}
if (!customElements.get(TAG)) customElements.define(TAG, OfExplain);
})();
