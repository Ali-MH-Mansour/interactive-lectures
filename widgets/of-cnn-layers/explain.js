/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-cnn-layers>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-cnn-layers"] = /* JSON-START */ {
  "id": "of-cnn-layers",
  "concept": "cnn",
  "version": "0.1.0",
  "en": {
    "summary": "A convolutional network is a chain of the two operations you have seen — convolution (+ ReLU) and pooling — repeated, then flattened into a vector and scored. This widget runs a tiny one on a 12 × 12 image you can draw: every feature map is visible, and clicking any cell shows the patch of the input it depends on. That patch — the receptive field — grows with every layer, which is how a network that only ever looks at 3 × 3 patches ends up recognising a whole shape.",
    "concept": [
      "**Layer 1: several filters at once.** Instead of one kernel the first layer applies two to four — here hand-set edge detectors (vertical, horizontal, the two diagonals). Each produces its own 10 × 10 feature map (12 − 3 + 1); ReLU zeroes the negative responses. The maps are the image rewritten as 'where are the vertical edges', 'where are the horizontal edges', …",
      "**Pooling.** Max pooling 2 × 2 halves each map to 5 × 5, keeping the strongest response in each block. Position becomes coarser; detections survive.",
      "**Layer 2: filters over filters.** The second convolution reads all the layer-1 maps at once: each of its kernels has 3 × 3 weights *per input map* (9 · F₁ + 1 parameters), so it can combine 'vertical edge here' and 'horizontal edge there' into something higher-level — a corner, a crossing. Padding 1 keeps the 5 × 5 size; pooling halves it to 2 × 2.",
      "**Flatten and score.** The last maps are laid out as one vector of 4 · F₂ numbers and a dense layer turns it into one score per class. In a trained network those weights are learned; here the dense layer is a *template matcher* — the score is the cosine similarity between your image's vector and the vector of each clean preset, passed through a softmax. That is stated so you know what is and is not learned in this widget.",
      "**The receptive field.** A conv-1 cell depends on a 3 × 3 patch. A pool-1 cell depends on 2 × 2 conv-1 cells, i.e. 4 × 4 input pixels. A conv-2 cell reads 3 × 3 pool-1 cells → 8 × 8 pixels; a pool-2 cell covers 10 × 10 or more — almost the whole image. Depth, not kernel size, is what gives the network a wide view."
    ],
    "formulas": [
      { "label": "sizes", "expr": "12×12×1 → 10×10×F₁ → 5×5×F₁ → 5×5×F₂ → 2×2×F₂ → 4·F₂ → 4" },
      { "label": "conv size", "expr": "m = ⌊(n + 2p − 3) / s⌋ + 1   (layer 1: p = 0; layer 2: p = 1; s = 1)" },
      { "label": "parameters", "expr": "conv 1: F₁·(9 + 1) · conv 2: F₂·(9·F₁ + 1) · dense: 4·(4·F₂ + 1) · pooling: 0" },
      { "label": "receptive field", "expr": "conv 1: 3 × 3 → pool 1: 4 × 4 → conv 2: 8 × 8 → pool 2: 10 × 10 (clipped at the border)" },
      { "label": "scores", "expr": "sᵢ = cos(f, tᵢ),  pᵢ = exp(8·sᵢ) / Σⱼ exp(8·sⱼ)" }
    ],
    "computation": [
      "Default: the X preset, 3 filters in layer 1, 3 in layer 2. The vertical and horizontal maps of conv 1 are weak (an X has few vertical or horizontal edges); the diagonal map lights up along both strokes. Pool 1 keeps those stripes at 5 × 5.",
      "Parameters: conv 1 = 3·10 = 30, conv 2 = 3·(27 + 1) = 84, dense = 4·(12 + 1) = 52 — 166 in all, 0 of them in pooling.",
      "The default pick is conv-2 map 1, cell (3, 3): its receptive field is input rows 3–10, columns 3–10 — an 8 × 8 patch from one 3 × 3 kernel, because it reads pooled, already-convolved cells.",
      "Press **Shift →**: the X moves one pixel right. The maps shift with it, pooling absorbs part of the shift, and the scores barely move — the translation tolerance pooling buys. Press **Noise** a few times: the X still wins until the strokes are badly broken."
    ],
    "how_to_use": [
      { "control": "Image", "text": "X, O, plus, minus or blank; draw with the pointer on the input (press to toggle a pixel, drag to paint) — the preset becomes 'drawn'." },
      { "control": "click a map cell", "text": "the gold frame marks the cell and the gold patch on the input is its receptive field; the readout gives the cell's value and the patch size. Click a flatten cell to see which pool-2 cell it is." },
      { "control": "Filters, conv 1 / conv 2", "text": "add or remove filters and watch the maps, the flatten length and the parameter count change." },
      { "control": "Shift → / Noise / Clear", "text": "move the drawing one pixel right, flip six random pixels, or start from an empty canvas." }
    ],
    "notice": [
      "Receptive fields: 3 × 3 in conv 1, 4 × 4 in pool 1, 8 × 8 in conv 2, 10 × 10 in pool 2 — each layer multiplies the view.",
      "Most parameters sit in conv 2 and the dense layer, none in pooling; conv 1 is tiny because it has one input channel.",
      "A one-pixel shift changes the conv-1 maps everywhere but the pool-2 maps and the scores hardly at all.",
      "The minus is a plus with the vertical bar missing: compare their conv-1 horizontal and vertical maps — they differ only in the vertical one."
    ],
    "misconceptions": [
      { "myth": "The second conv layer looks at the image.", "truth": "it looks at the first layer's feature maps — all of them at once — and never sees pixels directly." },
      { "myth": "A 3 × 3 kernel can only ever detect 3 × 3 patterns.", "truth": "stacked on pooled maps the same kernel size covers 8 × 8, then 10 × 10 pixels of the input." },
      { "myth": "This widget's network was trained.", "truth": "conv-1 filters are hand-set, conv-2 filters are fixed random weights, and the scores are template similarities; a real CNN learns all three by gradient descent." }
    ],
    "links": [
      { "id": "of-conv-filter", "text": "one kernel sliding over an image — the operation each conv layer here repeats." },
      { "id": "of-pooling", "text": "max pooling on one feature map, the shrinking step between the conv layers." },
      { "id": "of-mlp-forward", "text": "the dense layers that end a CNN — here replaced by a template matcher." }
    ]
  },
  "ru": {
    "summary": "Свёрточная сеть — это цепочка двух уже знакомых операций, свёртки (+ ReLU) и пулинга, повторённых несколько раз, затем развёрнутых в вектор и переведённых в оценки. Этот виджет прогоняет крошечную сеть по изображению 12 × 12, которое можно нарисовать: видна каждая карта признаков, а щелчок по любой ячейке показывает участок входа, от которого она зависит. Этот участок — рецептивное поле — растёт с каждым слоем; так сеть, смотрящая лишь на участки 3 × 3, узнаёт целую фигуру.",
    "concept": [
      "**Слой 1: несколько фильтров сразу.** Вместо одного ядра первый слой применяет два–четыре — здесь ручные детекторы краёв (вертикаль, горизонталь, две диагонали). Каждый даёт свою карту 10 × 10 (12 − 3 + 1); ReLU обнуляет отрицательные отклики. Карты — это изображение, переписанное как «где вертикальные края», «где горизонтальные», …",
      "**Пулинг.** Max-пулинг 2 × 2 уменьшает каждую карту вдвое, до 5 × 5, сохраняя самый сильный отклик в каждом блоке. Позиция становится грубее; обнаружения выживают.",
      "**Слой 2: фильтры над фильтрами.** Вторая свёртка читает все карты первого слоя разом: у каждого её ядра 3 × 3 веса *на каждую входную карту* (9 · F₁ + 1 параметров), поэтому оно может сложить «вертикальный край здесь» и «горизонтальный там» во что-то более высокого уровня — угол, пересечение. Дополнение 1 сохраняет размер 5 × 5; пулинг уменьшает до 2 × 2.",
      "**Развёртка и оценки.** Последние карты выкладываются в один вектор из 4 · F₂ чисел, и полносвязный слой превращает его в оценку для каждого класса. В обученной сети эти веса учатся; здесь полносвязный слой — *сопоставление с шаблоном*: оценка — косинусная близость вектора вашего изображения к вектору каждой чистой заготовки, пропущенная через softmax. Это сказано прямо, чтобы было ясно, что в виджете учится, а что нет.",
      "**Рецептивное поле.** Ячейка conv 1 зависит от участка 3 × 3. Ячейка pool 1 — от 2 × 2 ячеек conv 1, то есть от 4 × 4 пикселей. Ячейка conv 2 читает 3 × 3 ячейки pool 1 → 8 × 8 пикселей; ячейка pool 2 покрывает 10 × 10 и больше — почти всё изображение. Широкий взгляд сети даёт глубина, а не размер ядра."
    ],
    "formulas": [
      { "label": "размеры", "expr": "12×12×1 → 10×10×F₁ → 5×5×F₁ → 5×5×F₂ → 2×2×F₂ → 4·F₂ → 4" },
      { "label": "размер свёртки", "expr": "m = ⌊(n + 2p − 3) / s⌋ + 1   (слой 1: p = 0; слой 2: p = 1; s = 1)" },
      { "label": "параметры", "expr": "conv 1: F₁·(9 + 1) · conv 2: F₂·(9·F₁ + 1) · полносвязный: 4·(4·F₂ + 1) · пулинг: 0" },
      { "label": "рецептивное поле", "expr": "r₁ = 3 → после pool 1: 4 × 4 → после conv 2: 8 × 8 → после pool 2: 10 × 10 (обрезано у границы)" },
      { "label": "оценки", "expr": "sᵢ = cos(f, tᵢ),  pᵢ = exp(8·sᵢ) / Σⱼ exp(8·sⱼ)" }
    ],
    "computation": [
      "По умолчанию: заготовка X, 3 фильтра в слое 1, 3 в слое 2. Вертикальная и горизонтальная карты conv 1 слабые (у X мало вертикальных и горизонтальных краёв); диагональная карта загорается вдоль обоих штрихов. Pool 1 сохраняет эти полосы при 5 × 5.",
      "Параметры: conv 1 = 3·10 = 30, conv 2 = 3·(27 + 1) = 84, полносвязный = 4·(12 + 1) = 52 — всего 166, из них 0 в пулинге.",
      "Выбор по умолчанию — карта 1 слоя conv 2, ячейка (3, 3): её рецептивное поле — строки входа 3–10, столбцы 3–10 — участок 8 × 8 от одного ядра 3 × 3, потому что оно читает уже свёрнутые и сжатые ячейки.",
      "Нажмите **Сдвиг →**: X сдвигается на пиксель вправо. Карты сдвигаются вместе с ним, пулинг поглощает часть сдвига, и оценки почти не меняются — та терпимость к сдвигу, которую даёт пулинг. Нажмите **Шум** несколько раз: X всё ещё побеждает, пока штрихи не разрушены всерьёз."
    ],
    "how_to_use": [
      { "control": "Изображение", "text": "X, O, плюс, минус или пусто; рисуйте указателем на входе (нажатие переключает пиксель, протягивание закрашивает) — заготовка станет «нарисовано»." },
      { "control": "щелчок по ячейке карты", "text": "золотая рамка отмечает ячейку, золотой участок на входе — её рецептивное поле; в строке — значение ячейки и размер участка. Щёлкните ячейку развёртки, чтобы увидеть, какая это ячейка pool 2." },
      { "control": "Фильтров, conv 1 / conv 2", "text": "добавляйте и убирайте фильтры и смотрите, как меняются карты, длина развёртки и число параметров." },
      { "control": "Сдвиг → / Шум / Очистить", "text": "сдвинуть рисунок на пиксель вправо, перевернуть шесть случайных пикселей или начать с пустого холста." }
    ],
    "notice": [
      "Рецептивные поля: 3 × 3 в conv 1, 4 × 4 в pool 1, 8 × 8 в conv 2, 10 × 10 в pool 2 — каждый слой умножает обзор.",
      "Большинство параметров — в conv 2 и полносвязном слое, в пулинге их нет; conv 1 крошечный, потому что у него один входной канал.",
      "Сдвиг на один пиксель меняет карты conv 1 целиком, а карты pool 2 и оценки — почти нет.",
      "Минус — это плюс без вертикальной перекладины: сравните их горизонтальную и вертикальную карты conv 1 — они различаются только вертикальной."
    ],
    "misconceptions": [
      { "myth": "Второй свёрточный слой смотрит на изображение.", "truth": "он смотрит на карты признаков первого слоя — на все сразу — и никогда не видит пиксели напрямую." },
      { "myth": "Ядро 3 × 3 находит только узоры 3 × 3.", "truth": "поставленное над сжатыми картами, то же ядро покрывает 8 × 8, затем 10 × 10 пикселей входа." },
      { "myth": "Сеть в этом виджете обучена.", "truth": "фильтры conv 1 заданы вручную, фильтры conv 2 — фиксированные случайные веса, а оценки — близость к шаблонам; настоящая CNN учит все три градиентным спуском." }
    ],
    "links": [
      { "id": "of-conv-filter", "text": "одно ядро, скользящее по изображению — операция, которую здесь повторяет каждый свёрточный слой." },
      { "id": "of-pooling", "text": "max-пулинг на одной карте признаков — шаг сжатия между свёрточными слоями." },
      { "id": "of-mlp-forward", "text": "полносвязные слои, которыми заканчивается CNN — здесь заменены сопоставлением с шаблоном." }
    ]
  }
} /* JSON-END */;
