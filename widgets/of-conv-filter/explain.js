/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-conv-filter>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-conv-filter"] = /* JSON-START */ {
  "id": "of-conv-filter",
  "concept": "cnn",
  "version": "0.1.0",
  "en": {
    "summary": "A convolution filter is a tiny grid of weights — here 3 × 3 — that slides over an image. At every position it multiplies the patch under it by the weights, element by element, and adds the products up: one number. All those numbers together form the feature map, which lights up where the image looks like the filter.",
    "concept": [
      "**One small pattern, everywhere.** A fully connected neuron would need one weight per pixel. A filter has only nine weights and reuses them at every position — *weight sharing*. That is why a convolutional layer has so few parameters and why it finds an edge wherever the edge is.",
      "**The multiply-add.** For the output cell at (i, j) take the 3 × 3 patch of the input starting there, multiply each pixel by the matching kernel weight, and sum. A positive weight 'likes' bright pixels at that spot, a negative weight 'dislikes' them; the sum is large when the patch matches the kernel's shape.",
      "**What the presets detect.** *Vertical edge* has −1 on the left and +1 on the right: it is large where brightness jumps from dark to bright moving right, negative where it falls, zero on flat areas. *Horizontal edge* is the same rotated. *Sharpen* exaggerates a pixel against its neighbours; *Blur* averages them; *Identity* copies the centre pixel.",
      "**Stride** is how far the window moves between positions — stride 2 skips every other position and the feature map shrinks twice as fast. **Zero padding** adds a ring of zeros around the image so the window can be centred on the border pixels too; with p = 1 and stride 1 the output is the same size as the input.",
      "**ReLU** after the sum keeps positive responses and sets negative ones to zero: the map then says only 'how much of the pattern is here', not 'how much of the opposite pattern'. Pooling (the next widget) then shrinks that map."
    ],
    "formulas": [
      { "label": "one output cell", "expr": "y[i, j] = b + Σ_a Σ_b  w[a, b] · x[i·s + a − p, j·s + b − p],  a, b ∈ 0..2" },
      { "label": "output size", "expr": "m = ⌊(n + 2p − 3) / s⌋ + 1" },
      { "label": "parameters", "expr": "9 weights + 1 bias = 10, for every position (bias fixed at 0 here)" },
      { "label": "ReLU", "expr": "ReLU(y) = max(0, y)" }
    ],
    "computation": [
      "Default: a 6 × 6 'bright bar' image (two columns of 8–9 in the middle, 0–1 elsewhere), the Vertical-edge kernel, stride 1, no padding. Output size m = ⌊(6 + 0 − 3) / 1⌋ + 1 = 4.",
      "Position 1 is the top-left patch (rows 1–3, columns 1–3). The gold readout writes all nine products in kernel order, e.g. −1·0 + 0·1 + 1·8 … and their sum. Columns 1–2 are dark and column 3 is bright, so the left weights contribute ≈ 0 and the right weights add the bright values: a large positive response — an edge from dark to bright.",
      "Two positions further right the window straddles the bar's right side: bright on the left (× −1), dark on the right (× +1) — a large negative number, drawn red. On the flat dark region the sum is ≈ 0.",
      "Padding 1 makes m = ⌊(6 + 2 − 3) / 1⌋ + 1 = 6 — the dashed ring of zeros lets the window start one pixel outside the image. Stride 2 with padding 0 gives m = ⌊3 / 2⌋ + 1 = 2."
    ],
    "how_to_use": [
      { "control": "Position #", "text": "step the window through the image; the gold frame on the input and the gold cell on the feature map move together, and the readout shows that cell's multiply-add. Or click an output cell directly." },
      { "control": "Play", "text": "walks all positions in order — the sliding motion that gives convolution its name." },
      { "control": "Kernel", "text": "pick a preset, or type your own weights in the 3 × 3 box; the preset name switches to Custom. Try swapping the vertical kernel's signs and watch every response flip." },
      { "control": "Stride s / Padding p", "text": "read the size formula change; with p = 1, s = 1 the feature map is as large as the image." },
      { "control": "Image", "text": "Bright bar, Cross, Corner or Random; click any input pixel to raise it by one (wraps at 9) and watch which output cells react — only the ones whose window covers it." },
      { "control": "ReLU after", "text": "clips the negative responses to zero — compare the map with and without it." }
    ],
    "notice": [
      "The vertical-edge kernel ignores the horizontal bar of the Cross: the feature map is flat where brightness does not change left-to-right.",
      "Editing one pixel changes at most 9 output cells (stride 1, no padding) — the cells whose 3 × 3 window contains it.",
      "Sharpen on a flat region returns the pixel itself (weights sum to 1); Blur returns 9 × the mean, which is why real blur kernels divide by 9.",
      "Stride 2 keeps every second position only: fewer outputs, same ten parameters."
    ],
    "misconceptions": [
      { "myth": "A convolution layer looks at the whole image at once.", "truth": "each output cell sees only its 3 × 3 patch; wider context comes from stacking layers and pooling (see the CNN widget)." },
      { "myth": "The filter weights are chosen by hand.", "truth": "in a trained network they are learned by gradient descent; the presets here are classic hand-made kernels so the effect is readable." },
      { "myth": "A bigger image needs more filter parameters.", "truth": "the same 10 numbers slide over any image size; only the output size changes." }
    ],
    "links": [
      { "id": "of-pooling", "text": "what happens to the feature map next — max or average pooling." },
      { "id": "of-cnn-layers", "text": "several filters stacked: conv → ReLU → pool → conv → pool → scores on a drawn image." },
      { "id": "of-single-neuron", "text": "one output cell of a convolution is exactly one neuron with nine inputs." }
    ]
  },
  "ru": {
    "summary": "Свёрточный фильтр — маленькая сетка весов, здесь 3 × 3, которая скользит по изображению. В каждой позиции она поэлементно умножает участок под собой на веса и складывает произведения: одно число. Все эти числа вместе образуют карту признаков, которая «загорается» там, где изображение похоже на фильтр.",
    "concept": [
      "**Один маленький шаблон — везде.** Полносвязному нейрону нужен вес на каждый пиксель. У фильтра всего девять весов, и он использует их заново в каждой позиции — *разделение весов*. Поэтому у свёрточного слоя так мало параметров и поэтому он находит край, где бы тот ни был.",
      "**Умножение-сложение.** Для ячейки выхода (i, j) берём участок 3 × 3 входа, начинающийся там, умножаем каждый пиксель на соответствующий вес ядра и суммируем. Положительный вес «любит» яркие пиксели в этом месте, отрицательный — «не любит»; сумма велика, когда участок совпадает с формой ядра.",
      "**Что находят заготовки.** *Вертикальный край*: −1 слева и +1 справа — большой отклик там, где яркость при движении вправо растёт, отрицательный там, где падает, ноль на ровных участках. *Горизонтальный край* — то же, повёрнутое. *Резкость* усиливает пиксель относительно соседей; *Размытие* усредняет их; *Тождество* копирует центральный пиксель.",
      "**Шаг** — насколько окно сдвигается между позициями; при шаге 2 пропускается каждая вторая позиция, и карта сжимается вдвое быстрее. **Дополнение нулями** добавляет кольцо нулей вокруг изображения, чтобы окно могло встать и на граничные пиксели; при p = 1 и шаге 1 выход такого же размера, как вход.",
      "**ReLU** после суммы оставляет положительные отклики и обнуляет отрицательные: карта тогда говорит лишь «сколько здесь шаблона», а не «сколько противоположного шаблона». Пулинг (следующий виджет) затем сжимает эту карту."
    ],
    "formulas": [
      { "label": "одна ячейка выхода", "expr": "y[i, j] = b + Σ_a Σ_b  w[a, b] · x[i·s + a − p, j·s + b − p],  a, b ∈ 0..2" },
      { "label": "размер выхода", "expr": "m = ⌊(n + 2p − 3) / s⌋ + 1" },
      { "label": "параметры", "expr": "9 весов + 1 смещение = 10 на все позиции (смещение здесь равно 0)" },
      { "label": "ReLU", "expr": "ReLU(y) = max(0, y)" }
    ],
    "computation": [
      "По умолчанию: изображение 6 × 6 «яркая полоса» (два столбца из 8–9 в середине, 0–1 вокруг), ядро «вертикальный край», шаг 1, без дополнения. Размер выхода m = ⌊(6 + 0 − 3) / 1⌋ + 1 = 4.",
      "Позиция 1 — левый верхний участок (строки 1–3, столбцы 1–3). Золотая строка выписывает все девять произведений в порядке ядра, например −1·0 + 0·1 + 1·8 …, и их сумму. Столбцы 1–2 тёмные, столбец 3 яркий, поэтому левые веса дают ≈ 0, а правые добавляют яркие значения: большой положительный отклик — край от тёмного к яркому.",
      "Через две позиции вправо окно стоит на правой стороне полосы: слева ярко (× −1), справа темно (× +1) — большое отрицательное число, нарисовано красным. На ровной тёмной области сумма ≈ 0.",
      "Дополнение 1 даёт m = ⌊(6 + 2 − 3) / 1⌋ + 1 = 6 — пунктирное кольцо нулей позволяет окну начать на пиксель за краем. Шаг 2 без дополнения даёт m = ⌊3 / 2⌋ + 1 = 2."
    ],
    "how_to_use": [
      { "control": "Позиция №", "text": "шагайте окном по изображению; золотая рамка на входе и золотая ячейка карты движутся вместе, а в строке показано умножение-сложение этой ячейки. Или щёлкните ячейку выхода." },
      { "control": "Запуск", "text": "проходит все позиции по порядку — то скользящее движение, от которого свёртка получила имя." },
      { "control": "Ядро", "text": "выберите заготовку или введите свои веса в поле 3 × 3; имя переключится на «Своё». Поменяйте знаки вертикального ядра — все отклики перевернутся." },
      { "control": "Шаг s / Дополнение p", "text": "следите за формулой размера; при p = 1, s = 1 карта признаков того же размера, что изображение." },
      { "control": "Изображение", "text": "«Яркая полоса», «Крест», «Угол» или «Случайное»; щёлкните любой пиксель, чтобы увеличить его на единицу (после 9 — 0), и смотрите, какие ячейки выхода откликнутся — только те, чьё окно его накрывает." },
      { "control": "ReLU после", "text": "обнуляет отрицательные отклики — сравните карту с ним и без него." }
    ],
    "notice": [
      "Ядро вертикального края не замечает горизонтальную перекладину «Креста»: карта ровная там, где яркость слева направо не меняется.",
      "Правка одного пикселя меняет не больше 9 ячеек выхода (шаг 1, без дополнения) — тех, чьё окно 3 × 3 его содержит.",
      "«Резкость» на ровной области возвращает сам пиксель (веса в сумме дают 1); «Размытие» возвращает 9 × среднее — поэтому настоящие ядра размытия делят на 9.",
      "Шаг 2 оставляет только каждую вторую позицию: меньше выходов, те же десять параметров."
    ],
    "misconceptions": [
      { "myth": "Свёрточный слой смотрит на всё изображение сразу.", "truth": "каждая ячейка выхода видит только свой участок 3 × 3; широкий контекст появляется от наложения слоёв и пулинга (см. виджет о CNN)." },
      { "myth": "Веса фильтра подбирают вручную.", "truth": "в обученной сети их находит градиентный спуск; заготовки здесь — классические ручные ядра, чтобы эффект был читаем." },
      { "myth": "Большему изображению нужно больше параметров фильтра.", "truth": "те же 10 чисел скользят по изображению любого размера; меняется только размер выхода." }
    ],
    "links": [
      { "id": "of-pooling", "text": "что происходит с картой признаков дальше — max или average pooling." },
      { "id": "of-cnn-layers", "text": "несколько фильтров в стопке: conv → ReLU → pool → conv → pool → оценки на нарисованном изображении." },
      { "id": "of-single-neuron", "text": "одна ячейка выхода свёртки — ровно один нейрон с девятью входами." }
    ]
  }
} /* JSON-END */;
