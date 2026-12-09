/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-tfidf>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-tfidf"] = /* JSON-START */ {
  "id": "of-tfidf",
  "concept": "text-representation",
  "version": "0.1.0",
  "en": {
    "summary": "A bag of words counts every term the same way, so «the» weighs as much as «kitten». TF-IDF keeps the count (term frequency, TF) but multiplies it by a factor that is large for terms found in few documents and zero for terms found in all of them (inverse document frequency, IDF). The widget takes the four documents of `of-bag-of-words`, shows the TF table, the df and idf of every term, and the TF-IDF table; click any cell to see tf, df, idf and their product with the live numbers; the chosen document is drawn with each word sized by its weight, and the cosine between documents is recomputed with the new weights.",
    "concept": [
      "**TF — term frequency.** How many times term t occurs in document d (raw count), or that count divided by the document's length so that long documents do not win by size alone.",
      "**df — document frequency.** In how many of the N documents the term occurs at least once. «the» is in all 4, «dog» in 2, «cat» in 1.",
      "**IDF — inverse document frequency.** idf(t) = log(N / df(t)). A term in every document gives log 1 = 0; a term in one document of four gives log 4 = 1.386. The rarer across documents, the larger — rarity is treated as informativeness.",
      "**TF-IDF** is the product: a word scores high when it is frequent *in this document* and rare *across documents*. A word that is everywhere scores 0 no matter how often it occurs.",
      "**Smoothed IDF** (log((1+N)/(1+df)) + 1, the scikit-learn default) pretends there is one extra document containing every term: no division by zero for unseen terms, and no weight ever reaches 0 — a term in every document keeps 1.",
      "**Same vectors, new weights.** Each document is still a vector over the same vocabulary, so cosine similarity works as before — but now the shared stop-words contribute nothing, and the similarity reflects the rare, telling words."
    ],
    "formulas": [
      { "label": "term frequency", "expr": "tf(t, d) = n_td   (raw)   or   n_td / |d|   (normalised by the document's token count)" },
      { "label": "inverse document frequency", "expr": "idf(t) = log(N / df(t)),  df(t) = number of documents containing t" },
      { "label": "smoothed idf", "expr": "idf(t) = log((1 + N) / (1 + df(t))) + 1" },
      { "label": "tf-idf", "expr": "tf-idf(t, d) = tf(t, d) × idf(t)" }
    ],
    "computation": [
      "Default: four documents, stop-words kept, raw TF, plain IDF, N = 4; vocabulary 12 terms — the dog bites man a cat sleeps on mat kitten naps rug. Picked cell: «dog» in Doc 1.",
      "tf(dog, Doc 1) = 1.  df(dog) = 2 (Doc 1 and Doc 2) → idf(dog) = log(4 / 2) = 0.693.  tf-idf(dog, Doc 1) = 1 × 0.693 = 0.693.",
      "Click «the» in Doc 1: tf = 2, df = 4 → idf = log(4 / 4) = 0.000, tf-idf = 2 × 0.000 = 0.000 — the most frequent word of the document weighs nothing, with no stop list involved.",
      "Click «cat» in Doc 3: tf = 1, df = 1 → idf = log(4 / 1) = 1.386, tf-idf = 1.386 — the largest weight in the row, shared with «a», «sleeps» and «mat»; «on» (in Doc 3 and Doc 4) gets 0.693, «the» 0.",
      "Cosines with TF-IDF weights (raw-count cosine in brackets): Doc 1 / Doc 2 = 1.000 (1.000) — identical bags stay identical; Doc 3 / Doc 4 = 0.067 (0.433) — the 0.433 was almost all «the» and «on», only «on» survives: 0.693 × 0.693 = 0.480 over ‖Doc 3‖ ‖Doc 4‖ = 2.858 × 2.499; Doc 1 / Doc 3 = 0.000 (0.309) — the only shared term «the» now weighs 0.",
      "Switch IDF to smoothed: idf(the) = log(5 / 5) + 1 = 1.000, idf(dog) = log(5 / 3) + 1 = 1.511, idf(cat) = log(5 / 2) + 1 = 1.916 — the order is the same, but nothing is zero any more.",
      "Switch TF to count / document length: Doc 1 has 5 tokens, so tf(dog, Doc 1) = 1 / 5 = 0.200 and tf-idf = 0.200 × 0.693 = 0.139; every weight in a row shrinks by the same factor, so the cosines do not change."
    ],
    "how_to_use": [
      { "control": "Doc 1 … Doc 5", "text": "type any short text; all three tables, the sized words and the cosines recompute as you type. + Add document / Remove keep the count between 2 and 5 — adding a document changes N and every idf." },
      { "control": "Remove stop-words", "text": "drop the 25 built-in English function words before counting. Compare with leaving them in: TF-IDF already sends «the» to 0 on its own." },
      { "control": "TF", "text": "raw count, or count divided by the document's token count." },
      { "control": "IDF", "text": "plain log(N / df) (0 for a term in every document) or the smoothed log((1+N) / (1+df)) + 1 (never 0)." },
      { "control": "Document", "text": "the document whose row is highlighted, drawn with sized words and used in the readout." },
      { "control": "any cell, term header or sized word", "text": "click to pick a term (and, for a cell, its document); the readout shows tf, df, idf and the product with the numbers filled in." }
    ],
    "notice": [
      "A word that occurs in every document gets idf = log(N / N) = 0 and vanishes from every vector — «the» is ignored without any stop list.",
      "A word that occurs in exactly one document gets the largest idf, log N, so it is the strongest clue to what that document is about.",
      "TF-IDF cannot distinguish «dog bites man» from «man bites dog»: it re-weights the bag, it does not restore the order.",
      "Similarities change once common words sink: Doc 3 and Doc 4 fall from 0.433 to 0.067, Doc 1 and Doc 3 from 0.309 to 0.",
      "With 4 documents a term in 2 of them already loses half its weight; in a real corpus of millions of documents the idf scale is much wider."
    ],
    "misconceptions": [
      { "myth": "TF-IDF measures how important a word is in general.", "truth": "it measures how characteristic a word is of one document relative to this particular collection — change the collection and every idf changes." },
      { "myth": "A frequent word in a document always gets a high weight.", "truth": "only if it is rare elsewhere; a word in every document gets 0 however often it is repeated." },
      { "myth": "IDF is a stop-word list.", "truth": "it is learned from the documents themselves — any term, not just function words, is down-weighted when it is everywhere, and a stop-word that happens to appear in one document only is up-weighted." },
      { "myth": "The log is cosmetic.", "truth": "without it a term in 1 of 1 000 000 documents would weigh a million times more than a term in every document; the log compresses that into a few units." }
    ],
    "links": [
      { "id": "of-bag-of-words", "text": "the count vectors this widget re-weights, on the same four documents." },
      { "id": "of-word-embeddings", "text": "words as points, where «cat» and «kitten» are close — the step after counting and weighting." }
    ]
  },
  "ru": {
    "summary": "Мешок слов считает каждый термин одинаково, поэтому «the» весит столько же, сколько «kitten». TF-IDF сохраняет счётчик (частота термина, TF), но умножает его на множитель, большой для терминов из немногих документов и нулевой для терминов из всех документов (обратная документная частота, IDF). Виджет берёт четыре документа из `of-bag-of-words`, показывает таблицу TF, df и idf каждого термина и таблицу TF-IDF; нажмите на любую ячейку — и tf, df, idf и их произведение покажутся с живыми числами; выбранный документ нарисован словами, размер которых равен весу, а косинус между документами пересчитан по новым весам.",
    "concept": [
      "**TF — частота термина.** Сколько раз термин t встречается в документе d (число вхождений) или это число, делённое на длину документа, чтобы длинные документы не выигрывали одним размером.",
      "**df — документная частота.** В скольких из N документов термин встречается хотя бы раз. «the» — во всех 4, «dog» — в 2, «cat» — в 1.",
      "**IDF — обратная документная частота.** idf(t) = log(N / df(t)). Термин из каждого документа даёт log 1 = 0; термин из одного документа из четырёх — log 4 = 1.386. Чем реже по документам, тем больше: редкость принимается за информативность.",
      "**TF-IDF** — произведение: слово получает большой вес, когда оно часто *в этом документе* и редко *по документам*. Слово, которое есть везде, получает 0, сколько бы раз оно ни повторялось.",
      "**Сглаженный IDF** (log((1+N)/(1+df)) + 1, значение по умолчанию в scikit-learn) как бы добавляет один документ, содержащий все термины: нет деления на ноль для невиданных терминов, и ни один вес не доходит до 0 — термин из каждого документа сохраняет 1.",
      "**Те же векторы, новые веса.** Каждый документ по-прежнему вектор над одним словарём, поэтому косинусное сходство работает как раньше — но общие стоп-слова больше ничего не вносят, и сходство отражает редкие, говорящие слова."
    ],
    "formulas": [
      { "label": "частота термина", "expr": "tf(t, d) = n_td   (число вхождений)   или   n_td / |d|   (нормировано на число токенов документа)" },
      { "label": "обратная документная частота", "expr": "idf(t) = log(N / df(t)),  df(t) = число документов, содержащих t" },
      { "label": "сглаженный idf", "expr": "idf(t) = log((1 + N) / (1 + df(t))) + 1" },
      { "label": "tf-idf", "expr": "tf-idf(t, d) = tf(t, d) × idf(t)" }
    ],
    "computation": [
      "По умолчанию: четыре документа, стоп-слова оставлены, TF — число вхождений, IDF обычный, N = 4; словарь 12 терминов — the dog bites man a cat sleeps on mat kitten naps rug. Выбранная ячейка: «dog» в Док 1.",
      "tf(dog, Док 1) = 1.  df(dog) = 2 (Док 1 и Док 2) → idf(dog) = log(4 / 2) = 0.693.  tf-idf(dog, Док 1) = 1 × 0.693 = 0.693.",
      "Нажмите «the» в Док 1: tf = 2, df = 4 → idf = log(4 / 4) = 0.000, tf-idf = 2 × 0.000 = 0.000 — самое частое слово документа не весит ничего, и никакой стоп-лист не понадобился.",
      "Нажмите «cat» в Док 3: tf = 1, df = 1 → idf = log(4 / 1) = 1.386, tf-idf = 1.386 — наибольший вес в строке, наравне с «a», «sleeps» и «mat»; «on» (в Док 3 и Док 4) получает 0.693, «the» — 0.",
      "Косинусы по весам TF-IDF (в скобках — по счётчикам): Док 1 / Док 2 = 1.000 (1.000) — одинаковые мешки остаются одинаковыми; Док 3 / Док 4 = 0.067 (0.433) — те 0.433 были почти целиком от «the» и «on», выживает только «on»: 0.693 × 0.693 = 0.480 на ‖Док 3‖ ‖Док 4‖ = 2.858 × 2.499; Док 1 / Док 3 = 0.000 (0.309) — единственный общий термин «the» теперь весит 0.",
      "Переключите IDF на сглаженный: idf(the) = log(5 / 5) + 1 = 1.000, idf(dog) = log(5 / 3) + 1 = 1.511, idf(cat) = log(5 / 2) + 1 = 1.916 — порядок тот же, но нулей больше нет.",
      "Переключите TF на «вхождения / длина документа»: в Док 1 5 токенов, поэтому tf(dog, Док 1) = 1 / 5 = 0.200 и tf-idf = 0.200 × 0.693 = 0.139; все веса строки уменьшаются в одно и то же число раз, так что косинусы не меняются."
    ],
    "how_to_use": [
      { "control": "Док 1 … Док 5", "text": "введите любой короткий текст; все три таблицы, слова с размерами и косинусы пересчитываются по мере ввода. «+ Добавить документ» / «Убрать» держат число документов от 2 до 5 — добавление документа меняет N и каждый idf." },
      { "control": "Убрать стоп-слова", "text": "выбросить 25 встроенных английских служебных слов до подсчёта. Сравните с вариантом без удаления: TF-IDF и сам отправляет «the» в 0." },
      { "control": "TF", "text": "число вхождений или число вхождений, делённое на число токенов документа." },
      { "control": "IDF", "text": "обычный log(N / df) (0 для термина из каждого документа) или сглаженный log((1+N) / (1+df)) + 1 (никогда не 0)." },
      { "control": "Документ", "text": "документ, чья строка подсвечена, который нарисован словами с размерами и используется в строке результата." },
      { "control": "любая ячейка, заголовок термина или слово", "text": "нажмите, чтобы выбрать термин (а для ячейки — и её документ); строка результата показывает tf, df, idf и произведение с подставленными числами." }
    ],
    "notice": [
      "Слово, которое есть в каждом документе, получает idf = log(N / N) = 0 и исчезает из всех векторов — «the» игнорируется без всякого стоп-листа.",
      "Слово ровно из одного документа получает наибольший idf, log N, — это самая сильная подсказка о том, о чём документ.",
      "TF-IDF не отличит «dog bites man» от «man bites dog»: он перевзвешивает мешок, а не возвращает порядок.",
      "Сходства меняются, когда общие слова тонут: Док 3 и Док 4 падают с 0.433 до 0.067, Док 1 и Док 3 — с 0.309 до 0.",
      "При 4 документах термин из 2 уже теряет половину веса; в реальном корпусе из миллионов документов шкала idf гораздо шире."
    ],
    "misconceptions": [
      { "myth": "TF-IDF измеряет, насколько слово важно вообще.", "truth": "он измеряет, насколько слово характерно для одного документа относительно именно этой коллекции — смените коллекцию, и каждый idf изменится." },
      { "myth": "Частое слово в документе всегда получает большой вес.", "truth": "только если оно редко в других; слово из каждого документа получает 0, сколько бы раз ни повторялось." },
      { "myth": "IDF — это список стоп-слов.", "truth": "он выучен из самих документов — любой термин, не только служебный, понижается, когда он везде, а стоп-слово, случайно попавшее лишь в один документ, повышается." },
      { "myth": "Логарифм — для красоты.", "truth": "без него термин из 1 документа из 1 000 000 весил бы в миллион раз больше термина из каждого документа; логарифм сжимает это в несколько единиц." }
    ],
    "links": [
      { "id": "of-bag-of-words", "text": "векторы счётчиков, которые этот виджет перевзвешивает, на тех же четырёх документах." },
      { "id": "of-word-embeddings", "text": "слова как точки, где «cat» и «kitten» рядом, — шаг после подсчёта и взвешивания." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: { id: "of-tfidf" } }));
