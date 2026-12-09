/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-confusion-matrix>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-confusion-matrix"] = /* JSON-START */ {
  "id": "of-confusion-matrix",
  "concept": "evaluation",
  "version": "0.1.0",
  "en": {
    "summary": "A classifier's mistakes come in two kinds, and one number cannot show both. The confusion matrix keeps them apart: rows are what actually happened, columns are what the model said, and the four cells — TP, FP, FN, TN — are all the evaluation metrics need. Edit the cells by hand, or generate them from a score distribution and a decision threshold, and watch accuracy, precision, recall, specificity, F1, balanced accuracy and MCC recompute with their formulas and numbers. Swap the positive class to see which metrics depend on it and which do not.",
    "concept": [
      "**The four cells.** For a two-class problem with a chosen *positive* class, every example lands in one cell: **TP** (predicted positive, actually positive), **FP** (predicted positive, actually negative — a false alarm, Type I error), **FN** (predicted negative, actually positive — a miss, Type II error), **TN** (predicted negative, actually negative). The diagonal is correct, the off-diagonal is wrong. Rows sum to the actual class sizes, columns to the predicted class sizes.",
      "**Accuracy** is the share of correct cells, (TP + TN) / N. It is honest only when the classes are balanced and both mistakes cost the same: with 1 % positives, a model that always says 'negative' scores 99 %.",
      "**Precision** asks: of the examples the model *called* positive, how many were? TP / (TP + FP). It punishes false alarms. **Recall** (sensitivity, true-positive rate) asks: of the examples that *are* positive, how many did the model catch? TP / (TP + FN). It punishes misses. The two pull against each other — a stricter model gains precision and loses recall.",
      "**Specificity** (true-negative rate) is recall of the negative class, TN / (TN + FP); the **false-positive rate** is its complement, FP / (FP + TN). **Balanced accuracy** averages recall and specificity, so it does not reward guessing the majority class. **F1** is the harmonic mean of precision and recall — 2·TP / (2·TP + FP + FN) — low when either one is low. **MCC** (Matthews correlation) uses all four cells and stays between −1 and 1; 0 means no better than chance.",
      "**The positive class is a choice.** Swap it and the matrix rotates: TP ↔ TN, FP ↔ FN. Accuracy, balanced accuracy and MCC do not change; precision, recall, specificity and F1 do, because each of them looks at one class. 'Precision 0.9' means nothing until you say for which class.",
      "**The threshold.** Most classifiers output a score; the matrix appears only after a threshold turns scores into labels. In the threshold mode, two toy score histograms (positives and negatives overlap) and a slider show the trade: slide right and FP falls while FN grows; slide left and the opposite. The matrix is a property of the model *and* the threshold, not of the model alone.",
      "**0 / 0.** When a denominator is zero — no predicted positives, no actual positives — the metric is undefined, shown as —. Libraries silently return 0 there; this widget does not."
    ],
    "formulas": [
      { "label": "accuracy", "expr": "(TP + TN) / N,  N = TP + FP + FN + TN" },
      { "label": "precision (PPV)", "expr": "TP / (TP + FP)" },
      { "label": "recall (TPR)", "expr": "TP / (TP + FN)" },
      { "label": "specificity (TNR)", "expr": "TN / (TN + FP);  FPR = FP / (FP + TN) = 1 − TNR" },
      { "label": "F1", "expr": "2·P·R / (P + R) = 2·TP / (2·TP + FP + FN)" },
      { "label": "balanced accuracy", "expr": "(TPR + TNR) / 2" },
      { "label": "MCC", "expr": "(TP·TN − FP·FN) / √((TP+FP)(TP+FN)(TN+FP)(TN+FN))" }
    ],
    "computation": [
      "Default: TP 45, FP 5, FN 15, TN 35, N = 100. Accuracy (45 + 35) / 100 = 0.800; precision 45 / (45 + 5) = 0.900; recall 45 / (45 + 15) = 0.750; specificity 35 / (35 + 5) = 0.875; FPR 0.125; F1 2·45 / (90 + 5 + 15) = 0.818; balanced accuracy (0.750 + 0.875) / 2 = 0.813; MCC 0.612.",
      "Swap the positive class: the cells become TP 35, FP 15, FN 5, TN 45. Accuracy stays 0.800, balanced accuracy 0.813 and MCC 0.612; precision drops to 0.700, recall rises to 0.875, F1 becomes 0.778.",
      "Preset 'Imbalanced (rare positives)': TP 8, FP 12, FN 2, TN 978. Accuracy 0.986 — but a model that never says 'positive' would score 0.990. Precision 0.400, recall 0.800, F1 0.533, balanced accuracy 0.894 tell the real story.",
      "Preset 'Medical screening': TP 95, FP 400, FN 5, TN 9500 — recall 0.950 and precision 0.192: the screen catches almost every case at the price of four false alarms per true one; F1 0.319.",
      "Threshold mode, default seed, 50 % positives, 200 scores: threshold 0.50 gives TP 89, FP 9, FN 11, TN 91 (precision 0.908, recall 0.890). At 0.30: TP 99, FP 55, FN 1, TN 45 — recall 0.990, precision 0.643. At 0.70: TP 54, FP 0 — precision 1.000, recall 0.540."
    ],
    "how_to_use": [
      { "control": "Mode", "text": "'Edit the matrix' — type any non-negative integers into the four cells; 'Threshold on scores' — the cells are filled from the toy scores and the threshold and cannot be typed into." },
      { "control": "Preset", "text": "Balanced, Imbalanced (rare positives), Spam filter, Medical screening — ready-made matrices to compare; editing a cell switches the preset to Custom." },
      { "control": "Threshold / Share of positives / Seed", "text": "threshold-mode sliders: where the decision is cut, how many of the 200 toy examples are positive, and which random draw of scores is used." },
      { "control": "Swap positive class", "text": "make class B the positive class; the matrix rotates and the metrics that depend on the choice change." },
      { "control": "hover a metric", "text": "the cells the metric is computed from light up; the row shows name = formula = numbers = value." },
      { "control": "Show MCC", "text": "add the Matthews correlation coefficient to the table." }
    ],
    "notice": [
      "Accuracy, balanced accuracy and MCC survive a class swap; precision, recall, specificity and F1 do not.",
      "In the rare-positives preset accuracy is 0.986 while precision is 0.400 — the majority class hides the mistakes.",
      "Moving the threshold trades FP for FN; precision and recall move in opposite directions while the model never changes.",
      "Put 0 in both TP and FP: precision is undefined, not zero."
    ],
    "misconceptions": [
      { "myth": "High accuracy means a good classifier.", "truth": "only if the classes are balanced and the two errors cost the same; otherwise look at precision, recall or balanced accuracy." },
      { "myth": "Precision and recall are properties of the model.", "truth": "they are properties of the model *and* the threshold *and* the chosen positive class; change any of the three and they change." },
      { "myth": "F1 is the average of precision and recall.", "truth": "it is the harmonic mean — 0.9 and 0.1 give 0.18, not 0.5; it is low whenever either one is low." },
      { "myth": "Specificity is just 1 − precision.", "truth": "specificity is the recall of the negative class, TN / (TN + FP); 1 − precision is the share of false alarms among predicted positives — different denominators." }
    ],
    "links": [
      { "id": "of-logistic-regression", "text": "where the scores come from: a sigmoid probability that becomes a label only after a threshold." },
      { "id": "of-naive-bayes", "text": "another classifier whose posterior probabilities feed this matrix." }
    ]
  },
  "ru": {
    "summary": "Ошибки классификатора бывают двух видов, и одно число не покажет оба. Матрица ошибок разводит их: строки — что было на самом деле, столбцы — что сказала модель, а четыре ячейки — TP, FP, FN, TN — всё, что нужно метрикам качества. Правьте ячейки руками или получайте их из распределения оценок и порога решения и смотрите, как пересчитываются accuracy, точность, полнота, специфичность, F1, сбалансированная accuracy и MCC — с формулами и числами. Поменяйте положительный класс и увидите, какие метрики от него зависят, а какие нет.",
    "concept": [
      "**Четыре ячейки.** В задаче с двумя классами и выбранным *положительным* классом каждый пример попадает в одну ячейку: **TP** (предсказан положительный, на самом деле положительный), **FP** (предсказан положительный, на самом деле отрицательный — ложная тревога, ошибка I рода), **FN** (предсказан отрицательный, на самом деле положительный — пропуск, ошибка II рода), **TN** (предсказан отрицательный, на самом деле отрицательный). Диагональ — верно, вне диагонали — ошибки. Суммы строк — размеры настоящих классов, суммы столбцов — предсказанных.",
      "**Accuracy** — доля верных ячеек, (TP + TN) / N. Она честна только при сбалансированных классах и одинаковой цене ошибок: при 1 % положительных модель, всегда отвечающая «отрицательный», набирает 99 %.",
      "**Точность (precision)** спрашивает: из тех, кого модель *назвала* положительными, сколько были ими? TP / (TP + FP). Наказывает ложные тревоги. **Полнота (recall, чувствительность, TPR)** спрашивает: из тех, кто *есть* положительный, скольких модель поймала? TP / (TP + FN). Наказывает пропуски. Они тянут в разные стороны: более строгая модель выигрывает в точности и теряет в полноте.",
      "**Специфичность** (TNR) — полнота отрицательного класса, TN / (TN + FP); **доля ложных срабатываний** (FPR) — её дополнение, FP / (FP + TN). **Сбалансированная accuracy** усредняет полноту и специфичность и не вознаграждает угадывание большинства. **F1** — гармоническое среднее точности и полноты, 2·TP / (2·TP + FP + FN); мала, если мала хотя бы одна из них. **MCC** (корреляция Мэтьюса) использует все четыре ячейки и лежит между −1 и 1; 0 — не лучше случайного.",
      "**Положительный класс — это выбор.** Поменяйте его, и матрица повернётся: TP ↔ TN, FP ↔ FN. Accuracy, сбалансированная accuracy и MCC не изменятся; точность, полнота, специфичность и F1 изменятся, потому что каждая из них смотрит на один класс. «Точность 0.9» ничего не значит, пока не сказано, для какого класса.",
      "**Порог.** Большинство классификаторов выдают оценку; матрица появляется только после того, как порог превращает оценки в метки. В режиме порога две игрушечные гистограммы оценок (положительные и отрицательные перекрываются) и ползунок показывают размен: сдвиг вправо — FP падает, FN растёт; влево — наоборот. Матрица — свойство модели *и* порога, а не одной модели.",
      "**0 / 0.** Когда знаменатель равен нулю — нет предсказанных положительных, нет настоящих положительных — метрика не определена и показана как —. Библиотеки молча возвращают там 0; этот виджет — нет."
    ],
    "formulas": [
      { "label": "accuracy", "expr": "(TP + TN) / N,  N = TP + FP + FN + TN" },
      { "label": "точность (PPV)", "expr": "TP / (TP + FP)" },
      { "label": "полнота (TPR)", "expr": "TP / (TP + FN)" },
      { "label": "специфичность (TNR)", "expr": "TN / (TN + FP);  FPR = FP / (FP + TN) = 1 − TNR" },
      { "label": "F1", "expr": "2·P·R / (P + R) = 2·TP / (2·TP + FP + FN)" },
      { "label": "сбалансированная accuracy", "expr": "(TPR + TNR) / 2" },
      { "label": "MCC", "expr": "(TP·TN − FP·FN) / √((TP+FP)(TP+FN)(TN+FP)(TN+FN))" }
    ],
    "computation": [
      "По умолчанию: TP 45, FP 5, FN 15, TN 35, N = 100. Accuracy (45 + 35) / 100 = 0.800; точность 45 / (45 + 5) = 0.900; полнота 45 / (45 + 15) = 0.750; специфичность 35 / (35 + 5) = 0.875; FPR 0.125; F1 2·45 / (90 + 5 + 15) = 0.818; сбалансированная accuracy (0.750 + 0.875) / 2 = 0.813; MCC 0.612.",
      "Поменяйте положительный класс: ячейки становятся TP 35, FP 15, FN 5, TN 45. Accuracy остаётся 0.800, сбалансированная accuracy 0.813 и MCC 0.612; точность падает до 0.700, полнота растёт до 0.875, F1 становится 0.778.",
      "Заготовка «Несбалансированная (редкие положительные)»: TP 8, FP 12, FN 2, TN 978. Accuracy 0.986 — но модель, никогда не говорящая «положительный», набрала бы 0.990. Точность 0.400, полнота 0.800, F1 0.533, сбалансированная accuracy 0.894 говорят правду.",
      "Заготовка «Медицинский скрининг»: TP 95, FP 400, FN 5, TN 9500 — полнота 0.950 и точность 0.192: скрининг ловит почти каждый случай ценой четырёх ложных тревог на одну настоящую; F1 0.319.",
      "Режим порога, зерно по умолчанию, 50 % положительных, 200 оценок: порог 0.50 даёт TP 89, FP 9, FN 11, TN 91 (точность 0.908, полнота 0.890). При 0.30: TP 99, FP 55, FN 1, TN 45 — полнота 0.990, точность 0.643. При 0.70: TP 54, FP 0 — точность 1.000, полнота 0.540."
    ],
    "how_to_use": [
      { "control": "Режим", "text": "«Править матрицу» — вводите любые неотрицательные целые в четыре ячейки; «Порог по оценкам» — ячейки заполняются из игрушечных оценок и порога, вводить в них нельзя." },
      { "control": "Заготовка", "text": "Сбалансированная, Несбалансированная (редкие положительные), Спам-фильтр, Медицинский скрининг — готовые матрицы для сравнения; правка ячейки переключает заготовку на «Своя»." },
      { "control": "Порог / Доля положительных / Зерно", "text": "ползунки режима порога: где проходит решение, сколько из 200 игрушечных примеров положительные и какой случайный розыгрыш оценок использован." },
      { "control": "Поменять положительный класс", "text": "сделать класс B положительным; матрица поворачивается, и метрики, зависящие от выбора, меняются." },
      { "control": "наведение на метрику", "text": "подсвечиваются ячейки, из которых метрика считается; строка показывает имя = формула = числа = значение." },
      { "control": "Показать MCC", "text": "добавить в таблицу коэффициент корреляции Мэтьюса." }
    ],
    "notice": [
      "Accuracy, сбалансированная accuracy и MCC переживают смену класса; точность, полнота, специфичность и F1 — нет.",
      "В заготовке с редкими положительными accuracy 0.986, а точность 0.400 — класс большинства прячет ошибки.",
      "Сдвиг порога меняет FP на FN; точность и полнота движутся в противоположные стороны, хотя модель не меняется.",
      "Поставьте 0 в TP и FP: точность не определена, а не равна нулю."
    ],
    "misconceptions": [
      { "myth": "Высокая accuracy — значит хороший классификатор.", "truth": "только если классы сбалансированы и обе ошибки стоят одинаково; иначе смотрите на точность, полноту или сбалансированную accuracy." },
      { "myth": "Точность и полнота — свойства модели.", "truth": "это свойства модели *и* порога *и* выбранного положительного класса; измените любое из трёх — и они изменятся." },
      { "myth": "F1 — среднее точности и полноты.", "truth": "это гармоническое среднее: 0.9 и 0.1 дают 0.18, а не 0.5; оно мало, когда мала хотя бы одна из них." },
      { "myth": "Специфичность — это просто 1 − точность.", "truth": "специфичность — полнота отрицательного класса, TN / (TN + FP); 1 − точность — доля ложных тревог среди предсказанных положительных: разные знаменатели." }
    ],
    "links": [
      { "id": "of-logistic-regression", "text": "откуда берутся оценки: сигмоидная вероятность, которая становится меткой только после порога." },
      { "id": "of-naive-bayes", "text": "ещё один классификатор, чьи апостериорные вероятности питают эту матрицу." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-confusion-matrix" }));
