/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-word-embeddings>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-word-embeddings"] = /* JSON-START */ {
  "id": "of-word-embeddings",
  "concept": "text-representation",
  "version": "0.1.0",
  "en": {
    "summary": "Counting (`of-bag-of-words`) and weighting (`of-tfidf`) treat every word as its own axis, so «cat» and «kitten» are as unrelated as «cat» and «apple». An embedding gives each word a short vector instead, learned from the company it keeps — words used in similar contexts get similar vectors — and the vectors can be drawn as points. Mode A builds such vectors from your own text: each word's row says how often every other word stood within ±window of it, and PCA projects the rows to the plane. Mode B shows a shipped teaching table of 77 words × 8 dimensions: nearest neighbours by cosine, and the analogy king − man + woman → queen drawn as a vector sum on the map.",
    "concept": [
      "**Distributional hypothesis.** Words that occur in similar contexts have similar meanings («you shall know a word by the company it keeps»). Nothing about the words themselves is used — only who stands next to whom.",
      "**Co-occurrence vector (mode A).** For a vocabulary of V words, word i gets a row of V counts: how many times word j appeared within ±window positions of i. «cat» and «dog» both sit next to «sat», «chased», «mat/rug», so their rows look alike even if the two never meet in one sentence.",
      "**Cosine similarity.** Two vectors are «similar» when they point the same way: cos = (u · v) / (‖u‖ ‖v‖), 1 for the same direction, 0 for unrelated, −1 for opposite. Length does not matter — a word used twice as often is not twice as similar.",
      "**PCA to 2-D.** V (or 8) dimensions cannot be drawn, so the map keeps the two directions along which the points spread most (the top two eigenvectors of the covariance, found here by power iteration). Distances on the map are approximate; the cosines in the list are exact.",
      "**Dense embeddings (mode B).** Real systems do not keep the raw V × V counts: they factorise them (or train word2vec / GloVe) into 50–300 numbers per word. The shipped table is a hand-built miniature of that idea — 8 named dimensions (royalty, gender, animal, human role, food, place, country/capital, action) plus small noise — small enough to read.",
      "**Analogy as vector arithmetic.** If the vector from «man» to «king» is «add royalty», then adding the same arrow to «woman» should land near «queen»: king − man + woman ≈ queen. The map draws the arrow b → a (dotted) and the same arrow copied onto c; the × is the computed point, the nearest word to it is the answer."
    ],
    "formulas": [
      { "label": "co-occurrence count", "expr": "M[i][j] = number of positions where word j stands within ±w of word i" },
      { "label": "cosine similarity", "expr": "cos(u, v) = (u · v) / (‖u‖ ‖v‖),  u · v = Σ u_k v_k,  ‖u‖ = √(u · u)" },
      { "label": "PCA projection", "expr": "x̃ = x − mean;  p = (x̃ · e₁, x̃ · e₂),  e₁, e₂ = top eigenvectors of Σ x̃ x̃ᵀ" },
      { "label": "analogy", "expr": "answer = argmax_w cos(a − b + c, w),  w ∉ {a, b, c}" }
    ],
    "computation": [
      "Default: mode B, chosen word «king», k = 5, analogy king − man + woman. king = (1.02, −1.05, −0.04, 1.01, −0.02, 0.05, 0.03, 0.04): royalty 1, gender −1 (male), human 1, the rest ≈ 0.",
      "Nearest to king by cosine: prince 0.995, brother 0.836, uncle 0.818, son 0.814, man 0.808 — all male humans; prince first because it also carries royalty.",
      "cos(king, queen) = 0.968 / (1.780 × 1.773) = 0.307 — they disagree on the gender axis (−1.05 vs 1.04), which is a large part of both vectors, so the cosine is low even though they share royalty and humanity.",
      "Analogy: king − man + woman = (1.08, 1.03, 0.03, 1.12, 0.01, 0.02, 0.02, −0.01) — royalty kept, gender flipped to +1. Nearest word excluding the three: queen, cosine 0.999; then princess 0.992.",
      "Other analogies that hold in the table: paris − france + italy → rome (0.966); puppy − dog + cat → kitten (0.987); actor − man + woman → actress (0.995); berlin − germany + japan → tokyo (0.995).",
      "Mode A on the default 16 sentences, window ±2, stop-words removed: 30 words. Row of «cat»: sat 1 · mat 1 · dog 1 · chased 2 · mouse 1. Row of «dog»: cat 1 · sat 1 · rug 1 · chased 1. cos(cat, dog) = 3 / (2.828 × 2.000) = 0.530, the top neighbour of cat.",
      "«king» and «queen» in mode A: both rows are exactly ruled 1 · land 1 · wore 1 · crown 1, so cos = 1.000 — although the two words never occur in the same sentence. Their company is identical, so the model calls them identical.",
      "cos(cat, kitten) = 1 / (2.828 × 1.414) = 0.250: they share only «mat». With 16 sentences a single shared neighbour moves a word a long way — that is the noise a real corpus of millions of sentences averages out."
    ],
    "how_to_use": [
      { "control": "A · co-occurrence from your text / B · shipped table", "text": "switch between vectors built from the corpus you type and the fixed 77-word table. The map, the neighbour list and the readout follow the mode." },
      { "control": "Corpus", "text": "mode A — one sentence per line, 3–30 lines, any script. The 40 most frequent words are kept; everything recomputes as you type. Reset corpus brings the 16 default sentences back." },
      { "control": "Window ±", "text": "mode A — how many positions to each side count as context (1–5). A small window captures grammar neighbours, a large one topic neighbours." },
      { "control": "Remove stop-words", "text": "mode A — drop the 25 built-in English function words before counting; with them in, «the» becomes everyone's closest context." },
      { "control": "Neighbours k", "text": "how many nearest words to list (3–10); the first one's cosine is spelled out with the dot product and the two lengths." },
      { "control": "Analogy a − b + c", "text": "mode B — three words of the table (type, or pick from the drop-down); the result is the nearest word to a − b + c, excluding a, b and c, and is drawn on the map as the dotted arrow b → a copied onto c." },
      { "control": "any point, label or listed word", "text": "click to choose the word (highlighted, its neighbours in gold); hover any point to see that word's vector as bars." }
    ],
    "notice": [
      "In mode A «king» and «queen» get the same vector without ever sharing a sentence — similarity comes from shared company, not from co-occurring with each other.",
      "king and queen differ along one axis in the table and agree on the rest; that is exactly what lets one subtraction and one addition carry «king» to «queen».",
      "Cosine ignores length: a word that occurs twice as often has a row twice as long and the same direction, so the same neighbours.",
      "The 2-D map is a projection — two words can look close on the map and have a modest cosine. Trust the numbers in the list, use the map for the picture.",
      "A tiny corpus is noisy: one shared neighbour moves cos(cat, kitten) from 0 to 0.25. Embeddings are a statistical object and need a lot of text."
    ],
    "misconceptions": [
      { "myth": "The dimensions of an embedding mean something — one is «gender», one is «royalty».", "truth": "only in this hand-built teaching table. Learned embeddings have no labelled axes; directions that mean something (such as man → woman) are found after training, as differences between vectors." },
      { "myth": "Two words are similar when they often occur together.", "truth": "they are similar when they occur in the same contexts. «cat» and «dog» are neighbours because both follow «the» and precede «sat»; «cat» and «chased» co-occur constantly and are not neighbours." },
      { "myth": "Analogies always work.", "truth": "they hold for a few regular relations (gender, capital, young/adult) and fail for most others; even for these the answer is only «the nearest word that is not one of the three», which hides many near misses." },
      { "myth": "The shipped table is a real word2vec.", "truth": "it is a 77-word toy with 8 named features and small noise, built so that every cosine can be checked by hand; a real table has hundreds of thousands of words and 300 unnamed dimensions." }
    ],
    "links": [
      { "id": "of-bag-of-words", "text": "the one-axis-per-word representation that embeddings replace — there «cat» and «kitten» are orthogonal." },
      { "id": "of-tfidf", "text": "re-weighted counts; still a sparse vector per document, no notion of word similarity." },
      { "id": "of-tokenizer", "text": "the word tokenizer whose «words» mode cuts the corpus here." }
    ]
  },
  "ru": {
    "summary": "Подсчёт (`of-bag-of-words`) и взвешивание (`of-tfidf`) считают каждое слово отдельной осью, поэтому «cat» и «kitten» так же не связаны, как «cat» и «apple». Векторное представление вместо этого даёт каждому слову короткий вектор, выученный по его окружению — слова из похожих контекстов получают похожие векторы, — и векторы можно нарисовать точками. Режим A строит такие векторы по вашему тексту: строка слова говорит, сколько раз каждое другое слово стояло в окне ±w от него, а PCA проецирует строки на плоскость. Режим B показывает встроенную учебную таблицу 77 слов × 8 измерений: ближайшие соседи по косинусу и аналогия king − man + woman → queen, нарисованная как сумма векторов на карте.",
    "concept": [
      "**Дистрибутивная гипотеза.** Слова, встречающиеся в похожих контекстах, имеют похожие значения («о слове судят по его окружению»). Сами слова не используются — только то, кто стоит рядом с кем.",
      "**Вектор совместной встречаемости (режим A).** При словаре из V слов слово i получает строку из V счётчиков: сколько раз слово j встретилось в пределах ±w позиций от i. «cat» и «dog» оба стоят рядом с «sat», «chased», «mat/rug», поэтому их строки похожи, даже если эти два слова ни разу не встретились в одном предложении.",
      "**Косинусное сходство.** Два вектора «похожи», когда направлены одинаково: cos = (u · v) / (‖u‖ ‖v‖), 1 — одно направление, 0 — не связаны, −1 — противоположны. Длина не важна: слово, встречающееся вдвое чаще, не вдвое похоже.",
      "**PCA на плоскость.** V (или 8) измерений нарисовать нельзя, поэтому карта оставляет два направления, вдоль которых точки разбросаны сильнее всего (два главных собственных вектора ковариации, найденные здесь степенным методом). Расстояния на карте приблизительны; косинусы в списке точны.",
      "**Плотные векторы (режим B).** Настоящие системы не хранят сырые счётчики V × V: они разлагают их (или обучают word2vec / GloVe) в 50–300 чисел на слово. Встроенная таблица — ручная миниатюра этой идеи: 8 именованных измерений (royal, gender, animal, human, food, place, country/capital, action) плюс небольшой шум, — достаточно маленькая, чтобы читать её глазами.",
      "**Аналогия как арифметика векторов.** Если вектор от «man» к «king» — это «добавить королевское», то та же стрелка, приложенная к «woman», должна привести к «queen»: king − man + woman ≈ queen. Карта рисует стрелку b → a (пунктир) и ту же стрелку, перенесённую на c; × — вычисленная точка, ближайшее к ней слово — ответ."
    ],
    "formulas": [
      { "label": "счётчик совместной встречаемости", "expr": "M[i][j] = число позиций, где слово j стоит в пределах ±w от слова i" },
      { "label": "косинусное сходство", "expr": "cos(u, v) = (u · v) / (‖u‖ ‖v‖),  u · v = Σ u_k v_k,  ‖u‖ = √(u · u)" },
      { "label": "проекция PCA", "expr": "x̃ = x − среднее;  p = (x̃ · e₁, x̃ · e₂),  e₁, e₂ — главные собственные векторы Σ x̃ x̃ᵀ" },
      { "label": "аналогия", "expr": "ответ = argmax_w cos(a − b + c, w),  w ∉ {a, b, c}" }
    ],
    "computation": [
      "По умолчанию: режим B, выбранное слово «king», k = 5, аналогия king − man + woman. king = (1.02, −1.05, −0.04, 1.01, −0.02, 0.05, 0.03, 0.04): royal 1, gender −1 (мужской), human 1, остальное ≈ 0.",
      "Ближайшие к king по косинусу: prince 0.995, brother 0.836, uncle 0.818, son 0.814, man 0.808 — все мужчины; prince первый, потому что тоже несёт королевское.",
      "cos(king, queen) = 0.968 / (1.780 × 1.773) = 0.307 — они расходятся по оси gender (−1.05 против 1.04), а это большая часть обоих векторов, поэтому косинус низок, хотя royal и human у них общие.",
      "Аналогия: king − man + woman = (1.08, 1.03, 0.03, 1.12, 0.01, 0.02, 0.02, −0.01) — королевское сохранено, пол перевёрнут на +1. Ближайшее слово без трёх исходных: queen, косинус 0.999; затем princess 0.992.",
      "Другие аналогии, которые держатся в таблице: paris − france + italy → rome (0.966); puppy − dog + cat → kitten (0.987); actor − man + woman → actress (0.995); berlin − germany + japan → tokyo (0.995).",
      "Режим A на 16 предложениях по умолчанию, окно ±2, стоп-слова убраны: 30 слов. Строка «cat»: sat 1 · mat 1 · dog 1 · chased 2 · mouse 1. Строка «dog»: cat 1 · sat 1 · rug 1 · chased 1. cos(cat, dog) = 3 / (2.828 × 2.000) = 0.530 — ближайший сосед cat.",
      "«king» и «queen» в режиме A: обе строки ровно ruled 1 · land 1 · wore 1 · crown 1, поэтому cos = 1.000 — хотя эти слова ни разу не встречаются в одном предложении. Окружение одинаково — модель считает их одинаковыми.",
      "cos(cat, kitten) = 1 / (2.828 × 1.414) = 0.250: общее у них только «mat». При 16 предложениях один общий сосед сильно сдвигает слово — это тот шум, который настоящий корпус из миллионов предложений усредняет."
    ],
    "how_to_use": [
      { "control": "A · совместная встречаемость по вашему тексту / B · встроенная таблица", "text": "переключение между векторами, построенными по введённому корпусу, и фиксированной таблицей из 77 слов. Карта, список соседей и строка результата следуют режиму." },
      { "control": "Корпус", "text": "режим A — одно предложение в строке, 3–30 строк, любой алфавит. Остаются 40 самых частых слов; всё пересчитывается по мере ввода. «Вернуть корпус» возвращает 16 предложений по умолчанию." },
      { "control": "Окно ±", "text": "режим A — сколько позиций с каждой стороны считаются контекстом (1–5). Маленькое окно ловит грамматических соседей, большое — тематических." },
      { "control": "Убрать стоп-слова", "text": "режим A — выбросить 25 встроенных английских служебных слов до подсчёта; с ними «the» становится ближайшим контекстом для всех." },
      { "control": "Соседей k", "text": "сколько ближайших слов показать (3–10); косинус первого расписан через скалярное произведение и две длины." },
      { "control": "Аналогия a − b + c", "text": "режим B — три слова таблицы (ввести или выбрать из списка); результат — ближайшее к a − b + c слово без a, b и c; на карте он нарисован как пунктирная стрелка b → a, перенесённая на c." },
      { "control": "любая точка, подпись или слово в списке", "text": "нажмите, чтобы выбрать слово (подсвечено, соседи золотым); наведите курсор на точку — вектор этого слова показан столбиками." }
    ],
    "notice": [
      "В режиме A «king» и «queen» получают одинаковый вектор, ни разу не разделив предложение, — сходство берётся из общего окружения, а не из совместной встречаемости друг с другом.",
      "king и queen в таблице различаются по одной оси и совпадают по остальным; именно это позволяет одному вычитанию и одному сложению перенести «king» в «queen».",
      "Косинус не замечает длины: слово, встречающееся вдвое чаще, имеет вдвое более длинную строку того же направления — и тех же соседей.",
      "Карта — проекция: два слова могут выглядеть близко на карте при скромном косинусе. Доверяйте числам в списке, карту используйте для картинки.",
      "Крошечный корпус шумит: один общий сосед сдвигает cos(cat, kitten) с 0 до 0.25. Векторные представления — статистический объект, им нужно много текста."
    ],
    "misconceptions": [
      { "myth": "Измерения вектора что-то значат — одно «пол», другое «королевское».", "truth": "только в этой ручной учебной таблице. У выученных векторов осей с именами нет; осмысленные направления (как man → woman) находят после обучения как разности векторов." },
      { "myth": "Два слова похожи, когда они часто встречаются вместе.", "truth": "они похожи, когда встречаются в одних и тех же контекстах. «cat» и «dog» — соседи, потому что оба идут после «the» и перед «sat»; «cat» и «chased» встречаются вместе постоянно и соседями не являются." },
      { "myth": "Аналогии всегда работают.", "truth": "они держатся для нескольких регулярных отношений (пол, столица, детёныш/взрослый) и не работают для большинства других; и даже тут ответ — лишь «ближайшее слово, не входящее в тройку», что скрывает много промахов." },
      { "myth": "Встроенная таблица — настоящий word2vec.", "truth": "это игрушка из 77 слов с 8 именованными признаками и небольшим шумом, построенная так, чтобы каждый косинус можно было проверить вручную; настоящая таблица — сотни тысяч слов и 300 безымянных измерений." }
    ],
    "links": [
      { "id": "of-bag-of-words", "text": "представление «одна ось на слово», которое заменяют векторы, — там «cat» и «kitten» ортогональны." },
      { "id": "of-tfidf", "text": "перевзвешенные счётчики; по-прежнему разреженный вектор на документ, без понятия о сходстве слов." },
      { "id": "of-tokenizer", "text": "токенизатор, чей режим «words» режет корпус здесь." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: { id: "of-word-embeddings" } }));
