/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-pooling>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-pooling"] = /* JSON-START */ {
  "id": "of-pooling",
  "concept": "cnn",
  "version": "0.1.0",
  "en": {
    "summary": "Pooling shrinks a feature map. A small window slides over it in steps and keeps one number per position — the largest value in the window (max pooling) or their mean (average pooling). The result is smaller, cheaper to process, and less sensitive to exactly where a feature was found.",
    "concept": [
      "**Why shrink.** After a convolution layer a feature map says, for every position, how strongly a pattern (an edge, a corner) was found there. Keeping every position is expensive and brittle: moving the object by one pixel changes every value. Pooling summarises each neighbourhood into one number.",
      "**Max pooling** keeps the strongest response in the window: 'was the pattern found anywhere here?' It is the usual choice inside convolutional networks because strong detections survive and weak background is dropped.",
      "**Average pooling** keeps the mean: 'how much of the pattern is here on average?' It smooths rather than selects; it is common as the very last layer (global average pooling) before the classifier.",
      "**Window and stride.** The window is k × k cells; the stride s is how far it moves between positions. With s = k the windows tile the map without overlap (the common 2 × 2, stride 2 halves each side). With s < k they overlap; with s > k some cells are skipped.",
      "**No parameters.** Pooling has nothing to learn — the operation is fixed. It only reduces size and adds a little translation invariance; the convolution layers around it do the learning."
    ],
    "formulas": [
      { "label": "output size", "expr": "m = ⌊(n − k) / s⌋ + 1" },
      { "label": "max pooling", "expr": "y[i, j] = max over the window of x[i·s + a, j·s + b],  a, b ∈ 0..k−1" },
      { "label": "average pooling", "expr": "y[i, j] = (1 / k²) · Σ over the window of x[i·s + a, j·s + b]" }
    ],
    "computation": [
      "Default: a 6 × 6 input map with an 'edge response' (two bright columns in the middle), window k = 2, stride s = 2, max pooling. Output size m = ⌊(6 − 2) / 2⌋ + 1 = 3, so 36 cells become 9.",
      "Window 1 is the top-left 2 × 2 block (rows 1–2, columns 1–2). Its four values are listed in the readout; the largest is highlighted in gold in the input and written into the output's top-left cell.",
      "Switching to **Average** replaces max(...) by the sum divided by 4; the output cells now hold fractional values and the gold winner disappears, since no single cell 'wins'.",
      "Stride 1 with k = 2 gives m = ⌊(6 − 2) / 1⌋ + 1 = 5 overlapping windows per row (25 outputs); k = 3, s = 3 gives m = 2 (4 outputs)."
    ],
    "how_to_use": [
      { "control": "Window #", "text": "step through the windows one by one; the gold frame moves over the input and over the matching output cell. Or click an output cell directly." },
      { "control": "Play", "text": "walks all windows in order — the sliding motion a pooling layer performs." },
      { "control": "Pooling", "text": "compare Max and Average on the same input: which keeps the edge sharper?" },
      { "control": "Window k / Stride s", "text": "change them and read the size formula; try s < k (overlap) and s > k (skipped cells)." },
      { "control": "Input", "text": "Edge response, Blob or Random; click any input cell to raise its value by one and watch which outputs change." }
    ],
    "notice": [
      "Max pooling keeps the bright edge columns; average pooling dims them by mixing in the dark neighbours.",
      "With stride 2 and window 2 a value can influence exactly one output; with stride 1 one value feeds up to four outputs.",
      "Changing a cell that is not the maximum of its window changes nothing under max pooling — that is the invariance, and also why gradients flow only to the winner.",
      "Each output cell summarises a k × k patch of the input: its 'receptive field'. Stacking conv + pool layers makes that field grow."
    ],
    "misconceptions": [
      { "myth": "Pooling learns which features matter.", "truth": "it has no weights; it only summarises. The filters before it do the learning." },
      { "myth": "Pooling always halves the image.", "truth": "only with k = 2 and s = 2; the size formula gives any other combination." }
    ],
    "links": [
      { "id": "of-conv-filter", "text": "the convolution that produces the feature map pooled here (planned)." },
      { "id": "of-cnn-layers", "text": "conv → pool → conv → pool on a drawn image, layer by layer." },
      { "id": "of-quantization", "text": "another way networks are made cheaper — fewer bits instead of fewer cells." }
    ]
  },
  "ru": {
    "summary": "Пулинг уменьшает карту признаков. Маленькое окно скользит по ней с шагом и оставляет по одному числу на позицию — наибольшее значение в окне (max pooling) или их среднее (average pooling). Результат меньше, дешевле в обработке и менее чувствителен к тому, где именно найден признак.",
    "concept": [
      "**Зачем сжимать.** После свёрточного слоя карта признаков говорит для каждой позиции, насколько сильно там найден шаблон (край, угол). Хранить все позиции дорого и ненадёжно: сдвиг объекта на один пиксель меняет каждое значение. Пулинг сводит каждую окрестность к одному числу.",
      "**Max pooling** сохраняет самый сильный отклик в окне: «найден ли шаблон где-нибудь здесь?». Это обычный выбор внутри свёрточных сетей: сильные обнаружения выживают, слабый фон отбрасывается.",
      "**Average pooling** сохраняет среднее: «сколько шаблона здесь в среднем?». Он сглаживает, а не выбирает; часто стоит самым последним слоем (глобальное усреднение) перед классификатором.",
      "**Окно и шаг.** Окно — k × k ячеек; шаг s — насколько оно сдвигается между позициями. При s = k окна покрывают карту без перекрытия (обычные 2 × 2 с шагом 2 уменьшают каждую сторону вдвое). При s < k они перекрываются; при s > k часть ячеек пропускается.",
      "**Без параметров.** Пулингу нечему учиться — операция фиксирована. Он лишь уменьшает размер и добавляет немного инвариантности к сдвигу; учатся свёрточные слои вокруг него."
    ],
    "formulas": [
      { "label": "размер выхода", "expr": "m = ⌊(n − k) / s⌋ + 1" },
      { "label": "max pooling", "expr": "y[i, j] = max по окну x[i·s + a, j·s + b],  a, b ∈ 0..k−1" },
      { "label": "average pooling", "expr": "y[i, j] = (1 / k²) · Σ по окну x[i·s + a, j·s + b]" }
    ],
    "computation": [
      "По умолчанию: входная карта 6 × 6 с «откликом на край» (два ярких столбца посередине), окно k = 2, шаг s = 2, максимум. Размер выхода m = ⌊(6 − 2) / 2⌋ + 1 = 3, то есть 36 ячеек становятся 9.",
      "Окно № 1 — верхний левый блок 2 × 2 (строки 1–2, столбцы 1–2). Его четыре значения перечислены в строке чтения; наибольшее подсвечено золотом во входе и записано в верхнюю левую ячейку выхода.",
      "Переключение на **Среднее** заменяет max(...) на сумму, делённую на 4; в ячейках выхода появляются дробные значения, а золотой победитель исчезает — ни одна ячейка не «выигрывает».",
      "Шаг 1 при k = 2 даёт m = ⌊(6 − 2) / 1⌋ + 1 = 5 перекрывающихся окон в строке (25 выходов); k = 3, s = 3 даёт m = 2 (4 выхода)."
    ],
    "how_to_use": [
      { "control": "Окно №", "text": "проходите окна по одному; золотая рамка движется по входу и по соответствующей ячейке выхода. Или щёлкните ячейку выхода напрямую." },
      { "control": "Запуск", "text": "обходит все окна по порядку — то самое скольжение, которое выполняет слой пулинга." },
      { "control": "Пулинг", "text": "сравните Максимум и Среднее на одном входе: что сохраняет край резче?" },
      { "control": "Окно k / Шаг s", "text": "меняйте их и читайте формулу размера; попробуйте s < k (перекрытие) и s > k (пропуск ячеек)." },
      { "control": "Вход", "text": "Отклик на край, Пятно или Случайный; щёлкните любую входную ячейку, чтобы увеличить её значение на единицу, и смотрите, какие выходы меняются." }
    ],
    "notice": [
      "Максимум сохраняет яркие столбцы края; среднее гасит их, подмешивая тёмных соседей.",
      "При шаге 2 и окне 2 значение влияет ровно на один выход; при шаге 1 одно значение питает до четырёх выходов.",
      "Изменение ячейки, не являющейся максимумом своего окна, при max pooling ничего не меняет — это и есть инвариантность, и поэтому градиенты идут только к победителю.",
      "Каждая ячейка выхода обобщает участок k × k входа — своё «рецептивное поле». Стопка слоёв conv + pool заставляет это поле расти."
    ],
    "misconceptions": [
      { "myth": "Пулинг учится, какие признаки важны.", "truth": "у него нет весов; он только обобщает. Учатся фильтры перед ним." },
      { "myth": "Пулинг всегда уменьшает изображение вдвое.", "truth": "только при k = 2 и s = 2; формула размера даёт любую другую комбинацию." }
    ],
    "links": [
      { "id": "of-conv-filter", "text": "свёртка, которая создаёт карту признаков, сжимаемую здесь (в планах)." },
      { "id": "of-cnn-layers", "text": "conv → pool → conv → pool на нарисованном изображении, слой за слоем." },
      { "id": "of-quantization", "text": "другой способ удешевить сеть — меньше бит вместо меньшего числа ячеек." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-pooling" }));
