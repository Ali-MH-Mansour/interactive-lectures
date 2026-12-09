/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-tokenizer>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-tokenizer"] = /* JSON-START */ {
  "id": "of-tokenizer",
  "concept": "text-representation",
  "version": "0.1.0",
  "en": {
    "summary": "A model never reads text — it reads tokens, the pieces a tokenizer cuts the text into. This widget runs four tokenizers on a sentence you type: whitespace, words + punctuation, characters, and subword BPE trained live on a tiny corpus with 0–30 merges. The text is coloured by token, the vocabulary is listed with its size, the BPE merge table fills step by step, and a bar chart compares vocabulary size with token count — the trade-off every tokenizer makes.",
    "concept": [
      "**Whitespace.** Split on spaces: fast, but `unhelpful.` and `unhelpful` are different tokens, and every new word is a new vocabulary entry.",
      "**Words + punctuation.** Letters/digits runs and each punctuation mark separately: the full stop becomes its own token, so `unhelpful` is one entry wherever it appears.",
      "**Characters.** Every character (including space, shown as `␣`) is a token: a tiny vocabulary that never meets an unknown symbol, but sequences are long and a character means almost nothing alone.",
      "**Subword — BPE (byte-pair encoding).** Start from characters (the last one carrying an end-of-word marker, shown as `·`); count adjacent pairs over the corpus; merge the most frequent pair into a new symbol; repeat. Each merge adds one vocabulary entry and shortens the texts it applies to. To tokenize new text, apply the merges in the same order.",
      "**Why subwords win.** An unseen word is not a dead end: `unhappiness` is absent from the corpus but comes out as `un` `happi` `ness·` — pieces the model has seen in `unhappy`, `happiness`, `kindness`. Vocabulary size is chosen (the number of merges), not dictated by the data.",
      "**Normalization happens before anything else.** Lowercasing and stripping punctuation change what the tokenizer sees — and therefore what the model sees. `Apple` and `apple` are two tokens until you lowercase."
    ],
    "formulas": [
      { "label": "BPE step", "expr": "(a, b) = argmax over adjacent symbol pairs of count(a, b) in the corpus;  new symbol ab;  vocabulary += 1" },
      { "label": "BPE vocabulary", "expr": "|V| = number of distinct characters in the corpus + number of merges" },
      { "label": "trade-off", "expr": "more merges → fewer tokens per text, larger vocabulary" }
    ],
    "computation": [
      "Default: «The unhappiness of the unhappy cat was unhelpful.», whitespace, lowercase on, 10 merges. Whitespace: 8 tokens, vocabulary 7 (`the` twice). Words + punctuation: 9 tokens (the `.` is split off), vocabulary 8. Characters: 49 tokens, vocabulary 17.",
      "BPE on the corpus: merges 1–3 build `ha` → `hap` → `happ` (×6), 4 `es` (×6), 5 `un` (×5), 6–7 `nes` → `ness·` (×5), 8 `happi` (×4), 9 `el` (×4), 10 `th` (×3). Vocabulary 34 characters + 10 merges = 44.",
      "Switch to BPE: the sentence becomes 26 tokens — `th` `e·` `un` `happi` `ness·` `o` `f·` `th` `e·` `un` `happ` `y·` `c` `a` `t·` `w` `a` `s·` `un` `h` `el` `p` `f` `u` `l·` `.·`. The readout says «unhappiness» is not in the corpus, yet splits into `un` · `happi` · `ness·`.",
      "Move Merges: 0 → 42 tokens, vocabulary 34 (pure characters + end marker); 5 → 32 / 39 and «unhappiness» is still `un` `happ` `i` `n` `es` `s·`; 8 → 29 / 42 and the split is `un` `happi` `ness·`; 20 → 17 / 54; 30 → 14 / 62 — only 28 merges are possible, the corpus is exhausted.",
      "Lowercase off: whitespace vocabulary 7 → 8, because `The` and `the` are now two tokens."
    ],
    "how_to_use": [
      { "control": "Text", "text": "type or paste a sentence or paragraph; every panel updates as you type. Try a word no corpus could contain, like «unhappinessless»." },
      { "control": "Tokenizer", "text": "whitespace · words + punctuation · characters · subword (BPE) — the tokens panel, the vocabulary and the readout follow; the bar chart keeps all four and marks the current one in gold." },
      { "control": "lowercase / strip punctuation", "text": "normalization applied before tokenizing, to the text and to the BPE corpus alike; the gold readout says what lowercasing merges." },
      { "control": "Merges / Step +1", "text": "how many BPE merges to learn (0–30); Step applies one more, so you can watch the merge table grow one row at a time. The slider also moves the BPE bars when another tokenizer is selected." },
      { "control": "BPE corpus", "text": "edit the lines the merges are learned from (visible with the BPE tokenizer); Reset corpus restores the built-in eight sentences." }
    ],
    "notice": [
      "More merges = fewer tokens but a bigger vocabulary — the two bars move in opposite directions.",
      "An unseen word never breaks a subword or character tokenizer; it breaks a word-level vocabulary.",
      "«Apple» and «apple» are two tokens unless lowercased — the model only ever sees what the tokenizer gives it.",
      "With 0 merges BPE is the character tokenizer plus an end-of-word marker; with enough merges, frequent whole words (`the·`, `cat·`) become single tokens."
    ],
    "misconceptions": [
      { "myth": "Tokens are words.", "truth": "they are whatever the tokenizer produces — characters, subwords, or words with punctuation glued on; modern models use subwords." },
      { "myth": "A bigger vocabulary is always better.", "truth": "every entry is a row the model must learn; too many entries means rare tokens seen a handful of times, too few means long sequences." },
      { "myth": "BPE knows about morphology.", "truth": "it only counts pair frequencies; `un` and `ness·` fall out because they are frequent in the corpus, not because they are prefixes and suffixes." }
    ],
    "links": [
      { "id": "of-bag-of-words", "text": "what happens next: the tokens of a document counted into a vector." },
      { "id": "of-ngram-lm", "text": "a language model built on token sequences — the counts depend on how you tokenized." }
    ]
  },
  "ru": {
    "summary": "Модель никогда не читает текст — она читает токены, куски, на которые токенизатор разрезает текст. Виджет прогоняет четыре токенизатора по введённому предложению: по пробелам, слова + пунктуация, символы и подслова BPE, обучаемые на лету на крошечном корпусе с 0–30 слияниями. Текст раскрашен по токенам, словарь выведен с его размером, таблица слияний BPE заполняется шаг за шагом, а столбчатая диаграмма сравнивает размер словаря с числом токенов — компромисс, который делает каждый токенизатор.",
    "concept": [
      "**По пробелам.** Разрезать по пробелам: быстро, но `unhelpful.` и `unhelpful` — разные токены, и каждое новое слово — новая запись словаря.",
      "**Слова + пунктуация.** Последовательности букв/цифр и каждый знак препинания отдельно: точка становится своим токеном, и `unhelpful` — одна запись, где бы оно ни стояло.",
      "**Символы.** Каждый символ (включая пробел, показан как `␣`) — токен: крошечный словарь, который никогда не встретит незнакомого символа, но последовательности длинные, и символ сам по себе почти ничего не значит.",
      "**Подслова — BPE (byte-pair encoding).** Начать с символов (последний несёт маркер конца слова, показан как `·`); посчитать соседние пары по корпусу; слить самую частую пару в новый символ; повторить. Каждое слияние добавляет одну запись словаря и укорачивает тексты, к которым применяется. Чтобы токенизировать новый текст, слияния применяют в том же порядке.",
      "**Почему подслова выигрывают.** Незнакомое слово — не тупик: `unhappiness` нет в корпусе, но оно выходит как `un` `happi` `ness·` — куски, которые модель видела в `unhappy`, `happiness`, `kindness`. Размер словаря выбирают (числом слияний), а не получают от данных.",
      "**Нормализация идёт раньше всего.** Приведение к нижнему регистру и удаление пунктуации меняют то, что видит токенизатор — а значит, и модель. `Apple` и `apple` — два токена, пока вы не приведёте регистр."
    ],
    "formulas": [
      { "label": "шаг BPE", "expr": "(a, b) = argmax по соседним парам символов count(a, b) в корпусе;  новый символ ab;  словарь += 1" },
      { "label": "словарь BPE", "expr": "|V| = число различных символов корпуса + число слияний" },
      { "label": "компромисс", "expr": "больше слияний → меньше токенов на текст, больше словарь" }
    ],
    "computation": [
      "По умолчанию: «The unhappiness of the unhappy cat was unhelpful.», по пробелам, нижний регистр включён, 10 слияний. По пробелам: 8 токенов, словарь 7 (`the` дважды). Слова + пунктуация: 9 токенов (точка отделена), словарь 8. Символы: 49 токенов, словарь 17.",
      "BPE на корпусе: слияния 1–3 строят `ha` → `hap` → `happ` (×6), 4 `es` (×6), 5 `un` (×5), 6–7 `nes` → `ness·` (×5), 8 `happi` (×4), 9 `el` (×4), 10 `th` (×3). Словарь 34 символа + 10 слияний = 44.",
      "Переключитесь на BPE: предложение становится 26 токенами — `th` `e·` `un` `happi` `ness·` `o` `f·` `th` `e·` `un` `happ` `y·` `c` `a` `t·` `w` `a` `s·` `un` `h` `el` `p` `f` `u` `l·` `.·`. Строка внизу говорит: «unhappiness» нет в корпусе, но оно делится на `un` · `happi` · `ness·`.",
      "Двигайте «Слияния»: 0 → 42 токена, словарь 34 (чистые символы + маркер конца); 5 → 32 / 39, и «unhappiness» пока `un` `happ` `i` `n` `es` `s·`; 8 → 29 / 42, разбиение уже `un` `happi` `ness·`; 20 → 17 / 54; 30 → 14 / 62 — возможны лишь 28 слияний, корпус исчерпан.",
      "Нижний регистр выключен: словарь по пробелам 7 → 8, потому что `The` и `the` теперь два токена."
    ],
    "how_to_use": [
      { "control": "Текст", "text": "введите или вставьте предложение или абзац; все панели обновляются по мере ввода. Попробуйте слово, которого нет ни в одном корпусе, например «unhappinessless»." },
      { "control": "Токенизатор", "text": "по пробелам · слова + пунктуация · символы · подслова (BPE) — панель токенов, словарь и строка внизу следуют за выбором; диаграмма показывает все четыре и отмечает текущий золотым." },
      { "control": "нижний регистр / убрать пунктуацию", "text": "нормализация перед токенизацией, одинаково для текста и для корпуса BPE; золотая строка говорит, что склеивает приведение регистра." },
      { "control": "Слияния / Шаг +1", "text": "сколько слияний BPE выучить (0–30); «Шаг» добавляет одно, так что таблицу слияний можно смотреть по строке. Ползунок двигает столбики BPE и при другом выбранном токенизаторе." },
      { "control": "Корпус для BPE", "text": "редактируйте строки, по которым учатся слияния (видно при токенизаторе BPE); «Сбросить корпус» возвращает встроенные восемь предложений." }
    ],
    "notice": [
      "Больше слияний = меньше токенов, но больше словарь — два столбика движутся в разные стороны.",
      "Незнакомое слово никогда не ломает подсловный или символьный токенизатор; оно ломает словарь слов.",
      "«Apple» и «apple» — два токена, пока не приведён регистр: модель видит только то, что даёт токенизатор.",
      "При 0 слияний BPE — это символьный токенизатор плюс маркер конца слова; при достаточном числе слияний частые целые слова (`the·`, `cat·`) становятся одним токеном."
    ],
    "misconceptions": [
      { "myth": "Токены — это слова.", "truth": "это то, что выдаёт токенизатор: символы, подслова или слова с приклеенной пунктуацией; современные модели используют подслова." },
      { "myth": "Чем больше словарь, тем лучше.", "truth": "каждая запись — строка, которую модели нужно выучить; слишком много записей — редкие токены, виденные пару раз, слишком мало — длинные последовательности." },
      { "myth": "BPE знает морфологию.", "truth": "он лишь считает частоты пар; `un` и `ness·` выпадают потому, что часты в корпусе, а не потому, что это приставка и суффикс." }
    ],
    "links": [
      { "id": "of-bag-of-words", "text": "что дальше: токены документа, подсчитанные в вектор." },
      { "id": "of-ngram-lm", "text": "языковая модель на последовательностях токенов — счётчики зависят от того, как вы токенизировали." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-tokenizer" }));
