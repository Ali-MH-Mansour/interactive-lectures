/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-feature-hierarchy>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-feature-hierarchy"] = /* JSON-START */ {
  "id": "of-feature-hierarchy",
  "concept": "cnn",
  "version": "0.1.0",
  "en": {
    "summary": "Why are deep networks deep? Because each layer builds its features out of the layer below: edges become junctions and lines, those become parts, parts become objects. This widget runs four such layers on an 18 × 18 image you can draw, shows every feature map, and lets you cut the network short with a Depth slider — at depth 1 a house and a tent are the same four edges; only at depth 4 do they get different names. Pick any unit to see the tree of lower features it is built from and the patch of the input that drives it most.",
    "concept": [
      "**Layer 1 — edges.** Four fixed 3 × 3 detectors (vertical, horizontal, the two diagonals; centre +2, sides −1) read the pixels. Each sees a 3 × 3 patch and answers one question: is there a stroke of my orientation here? Its map is the image rewritten as 'where are the vertical strokes', 'where are the horizontal ones', …",
      "**Layer 2 — junctions and lines.** After max-pooling the edge maps to 8 × 8, each layer-2 unit looks at a 3 × 3 window of *all four* edge maps and fires where its ingredients are present together: a **junction** needs a vertical and a horizontal stroke (and vetoes diagonals), a **peak** needs both diagonals, a **bar** needs a horizontal stroke with nothing else, a **post** a vertical one. Through the pooling, each of these units already sees 8 × 8 pixels.",
      "**Layer 3 — parts.** Pool again, repeat: a **roof** is a peak, a **frame** is junctions together with bars and posts, a **long bar** / **long post** is a line with no junction near it. Each unit now sees the whole image.",
      "**Layer 4 — objects.** One number per object, a weighted sum of the parts and a ReLU: house = roof + frame, arrow = roof + long post − frame, tent = roof + ½ long bar − frame − long post, box = frame − roof. The object layer never sees pixels, edges or junctions — only parts.",
      "**Depth is the hierarchy.** Every layer sees only the layer below, yet the fourth 'sees' a house. That is what depth buys: features of features, each level more abstract and wider than the last. A shallow network would have to detect 'house' straight from pixels — one template per house position and size.",
      "**What is hand-set here.** All the weights of all four layers are written by hand so the hierarchy can be read; a real network *learns* them from labelled images, and its layer-1 units still come out as edge detectors, its deep units as part and object detectors. Presence in a window is taken as the window maximum — a plain max-pool before each weighted sum — where a real network uses a learned convolution."
    ],
    "formulas": [
      { "label": "layer 1", "expr": "e_k(i, j) = ReLU((Σ K_k ⊙ patch) / 6 − 0.3) / 0.7,  k ∈ {|, —, /, \\}" },
      { "label": "layers 2–3", "expr": "u(i, j) = ReLU(b + Σ_c w_c · max₃ₓ₃ m_c(i, j))   — presence of ingredient c in the window, weighted" },
      { "label": "layer 4", "expr": "house = ReLU(roof + frame − 0.8) · arrow = ReLU(roof − frame − 0.3·bar + post − 0.5) · tent = ReLU(roof − frame + 0.5·bar − post − 0.5) · box = ReLU(frame − roof + 0.2·(bar + post) − 0.4)" },
      { "label": "sizes", "expr": "18×18 → 16×16×4 → pool 8×8×4 → 8×8×4 → pool 4×4×4 → 4×4×4 → 4" },
      { "label": "receptive field", "expr": "layer 1: 3 × 3 → layer 2: 8 × 8 → layers 3–4: the whole image" }
    ],
    "computation": [
      "Default: the house, depth 4, the roof unit picked. Layer 1: all four edge maps light up (walls, floor and ceiling, two roof slopes). Layer 2: junctions at the four corners of the box (0.97), one peak at the apex (1.0), bars along the floor (0.9), posts along the walls (0.58 — the walls are short, so the horizontal lines nearby partly veto them). Layer 3: roof 0.83, frame 0.71. Layer 4: house 0.74, everything else 0.",
      "Set Depth to 1 and switch between house and tent: both show the same four edge maps, all at 1.0 — at this depth they are indistinguishable. Depth 2 separates them a little (the tent has no junctions, 0.23), depth 3 clearly (frame 0.71 vs 0), depth 4 names them (house 0.74 / tent 0.69).",
      "Arrow: the apex sits on a vertical post, so the post partly vetoes the peak (0.8 instead of 1.0); roof 0.65 and long post 0.7 give arrow 0.84, house 0 — there is no frame.",
      "Pick 'frame' (layer 3): gold curves run to junction, bar and post in layer 2, and from there to the edge maps — the tree of features it is made of; the gold patch on the input is the window of the strongest frame cell. Press Shift →: the image moves one pixel; the edge maps shift with it, the parts and objects barely change."
    ],
    "how_to_use": [
      { "control": "Image", "text": "house, arrow, tent, box or blank; draw with the pointer on the input (press to toggle a pixel, drag to paint) — the preset becomes 'drawn'." },
      { "control": "Depth (layers)", "text": "1–4: layers beyond the depth are greyed and a gold bar marks where the network stops; the readout names the deepest features and what they can and cannot tell apart." },
      { "control": "click a unit", "text": "a gold frame marks the unit; gold curves draw the lower features it is built from (thicker = larger weight), down to the edges; the gold patch on the input is the window of its strongest cell; the readout lists ingredients and vetoes." },
      { "control": "Shift → / Clear", "text": "move the drawing one pixel right, or start from an empty canvas and draw your own shape." }
    ],
    "notice": [
      "At depth 1 the house, the tent and the arrow are the same list of edges; the names appear only at depth 4.",
      "Each layer's units are made only of the previous layer's units — follow the gold curves: object → parts → junctions and lines → edges.",
      "The receptive field grows with depth: 3 × 3, then 8 × 8, then the whole image — while every unit still uses a 3 × 3 window.",
      "Draw a house with no roof: the frame still fires, the roof does not, and the box score wins — parts are reused across objects."
    ],
    "misconceptions": [
      { "myth": "Deep layers look at the image in more detail.", "truth": "they look at the previous layer's maps, never at pixels; depth adds abstraction and width of view, not resolution." },
      { "myth": "A deep network needs big filters to see big things.", "truth": "every window here is 3 × 3; stacking over pooled maps makes the fourth layer see the whole image." },
      { "myth": "The widget learned these features.", "truth": "every weight is hand-set so the hierarchy is legible; a trained CNN learns similar edge → part → object detectors from data, and they are far less tidy." }
    ],
    "links": [
      { "id": "of-cnn-layers", "text": "the same growth of the receptive field, with real convolutions and a template-matching output." },
      { "id": "of-conv-filter", "text": "one 3 × 3 kernel sliding over an image — what each layer-1 unit here does." },
      { "id": "of-pooling", "text": "max pooling — the step between the layers that doubles each unit's view." },
      { "id": "of-mlp-forward", "text": "depth in a plain network: layers of neurons stacked on neurons." }
    ]
  },
  "ru": {
    "summary": "Почему глубокие сети глубокие? Потому что каждый слой строит свои признаки из признаков слоя ниже: края становятся стыками и линиями, те — частями, части — объектами. Виджет прогоняет четыре таких слоя по изображению 18 × 18, которое можно нарисовать, показывает каждую карту признаков и позволяет оборвать сеть ползунком «Глубина»: на глубине 1 дом и шалаш — одни и те же четыре края, и только на глубине 4 они получают разные имена. Щёлкните любой нейрон — увидите дерево признаков, из которых он собран, и участок входа, который сильнее всего его возбуждает.",
    "concept": [
      "**Слой 1 — края.** Четыре фиксированных детектора 3 × 3 (вертикаль, горизонталь, две диагонали; центр +2, бока −1) читают пиксели. Каждый видит участок 3 × 3 и отвечает на один вопрос: есть ли здесь штрих моего направления? Его карта — это изображение, переписанное как «где вертикальные штрихи», «где горизонтальные», …",
      "**Слой 2 — стыки и линии.** После max-пулинга карт краёв до 8 × 8 каждый нейрон второго слоя смотрит на окно 3 × 3 *всех четырёх* карт и срабатывает там, где его ингредиенты присутствуют вместе: **стыку** нужны вертикальный и горизонтальный штрихи (диагонали гасят его), **вершине** — обе диагонали, **перекладине** — горизонтальный штрих и ничего больше, **стойке** — вертикальный. Благодаря пулингу каждый из них уже видит 8 × 8 пикселей.",
      "**Слой 3 — части.** Снова пулинг, снова то же: **крыша** — это вершина, **рамка** — стыки вместе с перекладинами и стойками, **длинная перекладина** / **длинная стойка** — линия без стыка рядом. Каждый нейрон теперь видит всё изображение.",
      "**Слой 4 — объекты.** По одному числу на объект: взвешенная сумма частей и ReLU: дом = крыша + рамка, стрелка = крыша + длинная стойка − рамка, шалаш = крыша + ½ длинной перекладины − рамка − длинная стойка, коробка = рамка − крыша. Слой объектов никогда не видит ни пикселей, ни краёв, ни стыков — только части.",
      "**Глубина и есть иерархия.** Каждый слой видит лишь слой под собой, и всё же четвёртый «видит» дом. Это и покупает глубина: признаки признаков, с каждым уровнем абстрактнее и шире. Мелкой сети пришлось бы находить «дом» прямо из пикселей — по шаблону на каждое положение и размер.",
      "**Что здесь задано вручную.** Все веса всех четырёх слоёв написаны руками, чтобы иерархию можно было прочитать; настоящая сеть *выучивает* их по размеченным изображениям — и её нейроны первого слоя всё равно оказываются детекторами краёв, а глубокие — детекторами частей и объектов. Присутствие в окне взято как максимум по окну — обычный max-пулинг перед взвешенной суммой — там, где настоящая сеть использует выученную свёртку."
    ],
    "formulas": [
      { "label": "слой 1", "expr": "e_k(i, j) = ReLU((Σ K_k ⊙ участок) / 6 − 0.3) / 0.7,  k ∈ {|, —, /, \\}" },
      { "label": "слои 2–3", "expr": "u(i, j) = ReLU(b + Σ_c w_c · max₃ₓ₃ m_c(i, j))   — присутствие ингредиента c в окне, с весом" },
      { "label": "слой 4", "expr": "дом = ReLU(крыша + рамка − 0.8) · стрелка = ReLU(крыша − рамка − 0.3·перекладина + стойка − 0.5) · шалаш = ReLU(крыша − рамка + 0.5·перекладина − стойка − 0.5) · коробка = ReLU(рамка − крыша + 0.2·(перекладина + стойка) − 0.4)" },
      { "label": "размеры", "expr": "18×18 → 16×16×4 → пулинг 8×8×4 → 8×8×4 → пулинг 4×4×4 → 4×4×4 → 4" },
      { "label": "рецептивное поле", "expr": "слой 1: 3 × 3 → слой 2: 8 × 8 → слои 3–4: всё изображение" }
    ],
    "computation": [
      "По умолчанию: дом, глубина 4, выбран нейрон «крыша». Слой 1: светятся все четыре карты краёв (стены, пол и потолок, два ската крыши). Слой 2: стыки в четырёх углах коробки (0.97), одна вершина на коньке (1.0), перекладины вдоль пола (0.9), стойки вдоль стен (0.58 — стены короткие, и горизонтальные линии рядом частично гасят их). Слой 3: крыша 0.83, рамка 0.71. Слой 4: дом 0.74, остальное 0.",
      "Поставьте «Глубина» на 1 и переключайтесь между домом и шалашом: у обоих одни и те же четыре карты краёв, все по 1.0 — на этой глубине они неразличимы. Глубина 2 разделяет их слегка (у шалаша нет стыков, 0.23), глубина 3 — ясно (рамка 0.71 против 0), глубина 4 даёт имена (дом 0.74 / шалаш 0.69).",
      "Стрелка: конёк сидит на вертикальной стойке, и стойка частично гасит вершину (0.8 вместо 1.0); крыша 0.65 и длинная стойка 0.7 дают стрелку 0.84, дом 0 — рамки нет.",
      "Выберите «рамку» (слой 3): золотые кривые идут к стыку, перекладине и стойке во втором слое, а оттуда — к картам краёв; это дерево признаков, из которых она сделана. Золотой участок на входе — окно самой сильной ячейки рамки. Нажмите «Сдвиг →»: изображение сместится на пиксель; карты краёв сдвинутся вместе с ним, части и объекты почти не изменятся."
    ],
    "how_to_use": [
      { "control": "Изображение", "text": "дом, стрелка, шалаш, коробка или пусто; рисуйте указателем на входе (нажатие переключает пиксель, протягивание закрашивает) — заготовка станет «нарисовано»." },
      { "control": "Глубина (слоёв)", "text": "1–4: слои глубже выбранной глубины гаснут, золотая черта отмечает, где сеть обрывается; в строке — самые глубокие признаки и что они различают, а что нет." },
      { "control": "щелчок по нейрону", "text": "золотая рамка отмечает нейрон; золотые кривые рисуют признаки ниже, из которых он собран (толще — больше вес), вплоть до краёв; золотой участок на входе — окно его самой сильной ячейки; в строке — ингредиенты и то, что его гасит." },
      { "control": "Сдвиг → / Очистить", "text": "сдвинуть рисунок на пиксель вправо или начать с пустого холста и нарисовать свою фигуру." }
    ],
    "notice": [
      "На глубине 1 дом, шалаш и стрелка — один и тот же список краёв; имена появляются только на глубине 4.",
      "Нейроны каждого слоя сделаны только из нейронов предыдущего — проследите золотые кривые: объект → части → стыки и линии → края.",
      "Рецептивное поле растёт с глубиной: 3 × 3, затем 8 × 8, затем всё изображение — хотя каждый нейрон по-прежнему смотрит в окно 3 × 3.",
      "Нарисуйте дом без крыши: рамка по-прежнему срабатывает, крыша — нет, и побеждает «коробка»: части переиспользуются между объектами."
    ],
    "misconceptions": [
      { "myth": "Глубокие слои рассматривают изображение подробнее.", "truth": "они смотрят на карты предыдущего слоя, а не на пиксели; глубина добавляет абстракцию и ширину обзора, а не разрешение." },
      { "myth": "Чтобы видеть большое, глубокой сети нужны большие фильтры.", "truth": "каждое окно здесь 3 × 3; стопка над сжатыми картами даёт четвёртому слою всё изображение." },
      { "myth": "Виджет выучил эти признаки.", "truth": "каждый вес задан вручную, чтобы иерархия читалась; обученная CNN выучивает похожие детекторы «край → часть → объект» по данным, и они куда менее аккуратны." }
    ],
    "links": [
      { "id": "of-cnn-layers", "text": "тот же рост рецептивного поля, но с настоящими свёртками и сопоставлением с шаблоном на выходе." },
      { "id": "of-conv-filter", "text": "одно ядро 3 × 3, скользящее по изображению, — то, что делает каждый нейрон первого слоя здесь." },
      { "id": "of-pooling", "text": "max-пулинг — шаг между слоями, удваивающий обзор каждого нейрона." },
      { "id": "of-mlp-forward", "text": "глубина в обычной сети: слои нейронов над нейронами." }
    ]
  }
} /* JSON-END */;
