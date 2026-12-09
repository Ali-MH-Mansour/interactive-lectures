/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-bag-of-words>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-bag-of-words"] = /* JSON-START */ {
  "id": "of-bag-of-words",
  "concept": "text-representation",
  "version": "0.1.0",
  "en": {
    "summary": "A bag of words turns a document into numbers in the simplest way possible: cut it into words, list every distinct word across all documents as the vocabulary, and write down how many times each word occurs — one count per vocabulary term, one vector per document. Edit 2–5 short documents and watch the vocabulary (columns), the document × term matrix, each row as a bar vector, and the cosine similarity of two chosen documents with the dot product and the norms filled in. Switch stop-words off and on, swap the words of a sentence, and see what the bag keeps and what it throws away.",
    "concept": [
      "**Tokens first.** Each document is cut into words with the simple «words» tokenizer of `of-tokenizer`: runs of letters and digits, punctuation dropped, lowercased unless you switch that off. «The dog bites the man.» → `the dog bites the man`.",
      "**The vocabulary** is the set of distinct terms over all documents, in order of first appearance. Every document is described over the *same* columns — that is what makes the rows comparable.",
      "**The document × term matrix.** Row i, column j holds how many times term j occurs in document i. A row is the document's **count vector**; in **binary** mode it only records presence (0/1). The bars draw exactly these rows.",
      "**Stop-words** are function words («the», «a», «on», «is», …) that occur everywhere and say nothing about the topic. Removing them deletes those columns before counting; the widget uses a short built-in English list of 25 words.",
      "**Cosine similarity** compares two vectors by the angle between them, not by their length: the dot product divided by the product of the norms. 1 means the same direction (same proportions of words), 0 means no term in common. Length does not matter: a document repeated twice has the same cosine to everything as the original.",
      "**What is lost.** The bag keeps counts only. Word order, grammar, which word modified which — all gone. And two words that mean the same thing («cat» / «kitten») are two unrelated columns, so documents about the same thing with different words look as unrelated as any two random sentences."
    ],
    "formulas": [
      { "label": "count vector", "expr": "d_i = (n_i1, n_i2, …, n_iV),  n_ij = number of times term j occurs in document i  (binary: min(1, n_ij))" },
      { "label": "dot product", "expr": "a·b = Σ_j a_j · b_j   — only terms present in both documents contribute" },
      { "label": "norm", "expr": "‖a‖ = √(Σ_j a_j²)" },
      { "label": "cosine", "expr": "cos(a, b) = a·b / (‖a‖ ‖b‖),  0 ≤ cos ≤ 1 for count vectors" }
    ],
    "computation": [
      "Default: four documents, lowercase on, stop-words kept, counts; compare Doc 1 «The dog bites the man.» with Doc 2 «The man bites the dog.». Vocabulary: 12 terms — the dog bites man a cat sleeps on mat kitten naps rug.",
      "Doc 1 = (the 2, dog 1, bites 1, man 1, the rest 0); Doc 2 = exactly the same row — the same words, the same counts, a different sentence.",
      "A·B = the 2×2 + dog 1×1 + bites 1×1 + man 1×1 = 7.  ‖A‖ = √(2²+1²+1²+1²) = √7 = 2.646, ‖B‖ = 2.646.  cos(Doc 1, Doc 2) = 7 / (2.646 × 2.646) = 1.000 — the bag cannot tell who bit whom.",
      "Switch on Remove stop-words: «the» and «a» and «on» disappear, the vocabulary drops to 9 terms, Doc 1 = Doc 2 = (dog 1, bites 1, man 1): A·B = 3, ‖A‖ = ‖B‖ = √3 = 1.732, cos = 3 / (1.732 × 1.732) = 1.000 — still identical.",
      "Compare Doc 3 «A cat sleeps on the mat.» with Doc 4 «The kitten naps on the rug.» with stop-words kept: shared terms are only on 1×1 and the 1×2, so A·B = 3; ‖A‖ = √6 = 2.449, ‖B‖ = √(1²+1²+1²+2²+1²) = √8 = 2.828; cos = 3 / (2.449 × 2.828) = 0.433 — almost half, and all of it comes from «on» and «the».",
      "Remove stop-words again: Doc 3 = (cat, sleeps, mat), Doc 4 = (kitten, naps, rug), no column in common, A·B = 0, cos = 0.000 — although both sentences describe a small cat asleep on something. That gap is what `of-word-embeddings` closes.",
      "Doc 1 against Doc 3 with stop-words kept: only «the» is shared (2×1 = 2), ‖A‖ = 2.646, ‖B‖ = 2.449, cos = 2 / 6.481 = 0.309 — a dog-bites-man story and a sleeping cat look 31 % similar because both use «the». With stop-words removed the cosine is 0."
    ],
    "how_to_use": [
      { "control": "Doc 1 … Doc 5", "text": "type any short text into a box; the vocabulary, the matrix, the bars and the cosine recompute as you type. + Add document / Remove keep the count between 2 and 5." },
      { "control": "Remove stop-words", "text": "drop the 25 built-in English function words before counting; the subtitle says how many tokens were removed." },
      { "control": "Lowercase", "text": "off: «The» and «the» become two different terms — watch the vocabulary grow and the cosines fall." },
      { "control": "Binary (presence only)", "text": "every count becomes 0 or 1 — a word used five times counts no more than a word used once." },
      { "control": "Document A / Document B", "text": "the pair to compare; their rows are coloured blue and gold in the table and the bars, shared columns are tinted, and the readout shows A·B, the norms and the cosine with the numbers." }
    ],
    "notice": [
      "«The dog bites the man» and «The man bites the dog» have identical rows and cosine 1: word order is gone.",
      "With stop-words kept, almost every pair has a positive cosine, and often all of it comes from «the», «a», «on»; remove them and the real overlap shows.",
      "Two documents about the same thing written with different words («cat sleeps» / «kitten naps») score exactly 0 — the bag has no idea that «cat» and «kitten» are related.",
      "Repeating a document's words does not change its cosine to anything: cosine measures direction, not length."
    ],
    "misconceptions": [
      { "myth": "Cosine 1 means the two documents are the same text.", "truth": "it means the same proportions of the same words — any reordering, and any repetition of the whole text, also gives 1." },
      { "myth": "A higher dot product means more similar.", "truth": "the dot product grows with document length; cosine divides it by the two norms so that only the angle remains." },
      { "myth": "Cosine 0 means the documents are about different things.", "truth": "it means no shared term — synonyms and paraphrases score 0 here; embeddings and TF-IDF-weighted overlap are the next steps." },
      { "myth": "Stop-words are harmless because they are in every document.", "truth": "being in every document is exactly the problem: they add a shared component to every pair and inflate every cosine." }
    ],
    "links": [
      { "id": "of-tokenizer", "text": "the step before this one — how a text is cut into the words that become the columns." },
      { "id": "of-tfidf", "text": "the same documents with each count re-weighted so that words common to every document stop dominating." },
      { "id": "of-word-embeddings", "text": "words as points, where «cat» and «kitten» are close — the fix for the cosine-0 gap." }
    ]
  },
  "ru": {
    "summary": "Мешок слов превращает документ в числа самым простым способом: разрезать его на слова, выписать все различные слова по всем документам как словарь и записать, сколько раз встречается каждое — по одному счётчику на термин словаря, по одному вектору на документ. Редактируйте 2–5 коротких документов и смотрите на словарь (столбцы), матрицу документ × термин, каждую строку как вектор-столбики и косинусное сходство двух выбранных документов со скалярным произведением и нормами, подставленными в формулу. Включайте и выключайте стоп-слова, переставляйте слова в предложении — и увидите, что мешок хранит, а что выбрасывает.",
    "concept": [
      "**Сначала токены.** Каждый документ режется на слова простым токенизатором «слова» из `of-tokenizer`: последовательности букв и цифр, пунктуация отбрасывается, регистр понижается, если это не выключить. «The dog bites the man.» → `the dog bites the man`.",
      "**Словарь** — множество различных терминов по всем документам в порядке первого появления. Каждый документ описан над *одними и теми же* столбцами — именно это делает строки сравнимыми.",
      "**Матрица документ × термин.** В строке i и столбце j стоит, сколько раз термин j встречается в документе i. Строка — это **вектор счётчиков** документа; в **бинарном** режиме она хранит только наличие (0/1). Столбики рисуют ровно эти строки.",
      "**Стоп-слова** — служебные слова («the», «a», «on», «is», …), которые есть везде и ничего не говорят о теме. Их удаление вычёркивает соответствующие столбцы до подсчёта; виджет использует короткий встроенный английский список из 25 слов.",
      "**Косинусное сходство** сравнивает два вектора по углу между ними, а не по длине: скалярное произведение, делённое на произведение норм. 1 — одно направление (одинаковые пропорции слов), 0 — ни одного общего термина. Длина не важна: документ, повторённый дважды, имеет тот же косинус со всем, что и оригинал.",
      "**Что теряется.** Мешок хранит только счётчики. Порядок слов, грамматика, что к чему относилось — всё исчезает. А два слова с одним значением («cat» / «kitten») — два никак не связанных столбца, поэтому документы об одном и том же, написанные разными словами, выглядят такими же чужими, как любые два случайных предложения."
    ],
    "formulas": [
      { "label": "вектор счётчиков", "expr": "d_i = (n_i1, n_i2, …, n_iV),  n_ij = сколько раз термин j встречается в документе i  (бинарно: min(1, n_ij))" },
      { "label": "скалярное произведение", "expr": "a·b = Σ_j a_j · b_j   — вклад дают только термины, присутствующие в обоих документах" },
      { "label": "норма", "expr": "‖a‖ = √(Σ_j a_j²)" },
      { "label": "косинус", "expr": "cos(a, b) = a·b / (‖a‖ ‖b‖),  0 ≤ cos ≤ 1 для векторов счётчиков" }
    ],
    "computation": [
      "По умолчанию: четыре документа, нижний регистр включён, стоп-слова оставлены, счётчики; сравниваются Док 1 «The dog bites the man.» и Док 2 «The man bites the dog.». Словарь: 12 терминов — the dog bites man a cat sleeps on mat kitten naps rug.",
      "Док 1 = (the 2, dog 1, bites 1, man 1, остальное 0); Док 2 — в точности та же строка: те же слова, те же счётчики, другое предложение.",
      "A·B = the 2×2 + dog 1×1 + bites 1×1 + man 1×1 = 7.  ‖A‖ = √(2²+1²+1²+1²) = √7 = 2.646, ‖B‖ = 2.646.  cos(Док 1, Док 2) = 7 / (2.646 × 2.646) = 1.000 — мешок не знает, кто кого укусил.",
      "Включите «Убрать стоп-слова»: «the», «a» и «on» исчезают, словарь сжимается до 9 терминов, Док 1 = Док 2 = (dog 1, bites 1, man 1): A·B = 3, ‖A‖ = ‖B‖ = √3 = 1.732, cos = 3 / (1.732 × 1.732) = 1.000 — по-прежнему одинаковы.",
      "Сравните Док 3 «A cat sleeps on the mat.» и Док 4 «The kitten naps on the rug.» со стоп-словами: общие термины — только on 1×1 и the 1×2, так что A·B = 3; ‖A‖ = √6 = 2.449, ‖B‖ = √(1²+1²+1²+2²+1²) = √8 = 2.828; cos = 3 / (2.449 × 2.828) = 0.433 — почти половина, и вся она от «on» и «the».",
      "Снова уберите стоп-слова: Док 3 = (cat, sleeps, mat), Док 4 = (kitten, naps, rug), ни одного общего столбца, A·B = 0, cos = 0.000 — хотя оба предложения описывают маленькую кошку, спящую на чём-то. Этот разрыв и закрывает `of-word-embeddings`.",
      "Док 1 против Док 3 со стоп-словами: общее только «the» (2×1 = 2), ‖A‖ = 2.646, ‖B‖ = 2.449, cos = 2 / 6.481 = 0.309 — история про собаку и спящая кошка «похожи» на 31 %, потому что обе используют «the». Без стоп-слов косинус равен 0."
    ],
    "how_to_use": [
      { "control": "Док 1 … Док 5", "text": "введите любой короткий текст в поле; словарь, матрица, столбики и косинус пересчитываются по мере ввода. «+ Добавить документ» / «Убрать» держат число документов от 2 до 5." },
      { "control": "Убрать стоп-слова", "text": "выбросить 25 встроенных английских служебных слов до подсчёта; подпись показывает, сколько токенов убрано." },
      { "control": "В нижний регистр", "text": "выключено: «The» и «the» становятся двумя разными терминами — словарь растёт, косинусы падают." },
      { "control": "Бинарно (только наличие)", "text": "каждый счётчик становится 0 или 1 — слово, употреблённое пять раз, весит не больше употреблённого один раз." },
      { "control": "Документ A / Документ B", "text": "сравниваемая пара; их строки окрашены синим и золотым в таблице и на столбиках, общие столбцы подсвечены, а в строке результата — A·B, нормы и косинус с числами." }
    ],
    "notice": [
      "У «The dog bites the man» и «The man bites the dog» одинаковые строки и косинус 1: порядок слов исчез.",
      "Со стоп-словами почти у каждой пары косинус положителен, и часто весь он от «the», «a», «on»; уберите их — и проявится настоящее пересечение.",
      "Два документа об одном и том же, написанные разными словами («cat sleeps» / «kitten naps»), получают ровно 0 — мешок не знает, что «cat» и «kitten» связаны.",
      "Повторение слов документа не меняет его косинус ни с чем: косинус измеряет направление, а не длину."
    ],
    "misconceptions": [
      { "myth": "Косинус 1 означает, что это один и тот же текст.", "truth": "он означает одинаковые пропорции одних и тех же слов — любая перестановка и любое повторение всего текста тоже дают 1." },
      { "myth": "Чем больше скалярное произведение, тем документы похожее.", "truth": "скалярное произведение растёт с длиной документа; косинус делит его на две нормы, чтобы остался только угол." },
      { "myth": "Косинус 0 означает, что документы о разном.", "truth": "он означает отсутствие общих терминов — синонимы и перифразы здесь получают 0; следующие шаги — векторные представления и взвешивание TF-IDF." },
      { "myth": "Стоп-слова безвредны, раз они есть в каждом документе.", "truth": "то, что они есть в каждом, и есть проблема: они добавляют общую составляющую каждой паре и завышают каждый косинус." }
    ],
    "links": [
      { "id": "of-tokenizer", "text": "предыдущий шаг — как текст режется на слова, которые становятся столбцами." },
      { "id": "of-tfidf", "text": "те же документы, где каждый счётчик перевзвешен так, чтобы слова, общие для всех документов, перестали доминировать." },
      { "id": "of-word-embeddings", "text": "слова как точки, где «cat» и «kitten» рядом, — лекарство от разрыва с косинусом 0." }
    ]
  }
} /* JSON-END */;
