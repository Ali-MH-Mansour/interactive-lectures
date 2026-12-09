/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-xor-problem>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-xor-problem"] = /* JSON-START */ {
  "id": "of-xor-problem",
  "concept": "neural-network",
  "version": "0.1.0",
  "en": {
    "summary": "One neuron with two inputs draws one straight line in the (x1, x2) plane and answers 1 on one side of it. AND and OR can be separated by a line, so one neuron learns them. XOR cannot — its two 1-points sit on a diagonal — and this is where a hidden layer becomes necessary: two neurons draw two lines, a third combines them.",
    "concept": [
      "**A neuron is a line.** For inputs x1, x2 the step neuron outputs 1 when w1·x1 + w2·x2 + b ≥ 0. The equation w1·x1 + w2·x2 + b = 0 is a straight line; the weights set its direction, the bias its position. Classifying with one neuron means choosing that line.",
      "**AND and OR are linearly separable.** For AND only (1,1) must be on the positive side — a line just below that corner (w = (1, 1), b = −1.5). For OR only (0,0) must be negative — the same line moved toward the origin (b = −0.5).",
      "**XOR is not.** Its 1-points (0,1) and (1,0) lie on one diagonal, its 0-points (0,0) and (1,1) on the other. Any line that has both 1-points on one side has at least one 0-point there too. This observation (Minsky and Papert, 1969) stalled neural-network research for a decade.",
      "**A hidden layer fixes it.** Two hidden neurons each draw a line: h1 fires for OR (at least one input on), h2 fires for NAND (not both on). The output neuron computes AND of h1 and h2 — on when at least one but not both inputs are on, which is XOR. The hidden layer re-describes the inputs so that the problem becomes linearly separable for the next neuron.",
      "**Training finds such weights automatically.** With sigmoid units and gradient descent the network starts from random weights and lowers its error step by step; it may land on a different pair of lines than the preset, which is fine — many solutions exist."
    ],
    "formulas": [
      { "label": "one neuron", "expr": "y = step(w1·x1 + w2·x2 + b)" },
      { "label": "hidden layer", "expr": "h_j = σ(w_j1·x1 + w_j2·x2 + b_j),  y = σ(v1·h1 + v2·h2 + c)" },
      { "label": "XOR as logic", "expr": "XOR(x1, x2) = AND( OR(x1, x2), NAND(x1, x2) )" }
    ],
    "computation": [
      "Default: gate AND, one neuron, w = (1, 1), b = −1.5. The four sums are z = −1.5, −0.5, −0.5, 0.5 for (0,0), (0,1), (1,0), (1,1); only the last is ≥ 0, so the outputs are 0, 0, 0, 1 — 4 / 4 correct. The line x1 + x2 = 1.5 passes between (1,1) and the other three points.",
      "**Solve OR** sets b = −0.5: the sums become −0.5, 0.5, 0.5, 1.5 and the outputs 0, 1, 1, 1.",
      "**Try XOR** keeps your weights and changes the targets to 0, 1, 1, 0. Whatever w1, w2, b you set, at most 3 of 4 rows are correct; the table rings the wrong points.",
      "**Add hidden layer** loads the preset: h1 = σ(8·x1 + 8·x2 − 4) ≈ OR, h2 = σ(−8·x1 − 8·x2 + 12) ≈ NAND, y = σ(8·h1 + 8·h2 − 12) ≈ AND(h1, h2). For (0,1): h1 = σ(4) = 0.98, h2 = σ(4) = 0.98, z = 8·0.98 + 8·0.98 − 12 = 3.7, y = 0.98 → 1. For (1,1): h1 = σ(12) ≈ 1, h2 = σ(−4) = 0.02, z ≈ 8 + 0.14 − 12 = −3.9, y = 0.02 → 0.",
      "**Train** starts from random weights in [−1, 1] and runs gradient descent on the cross-entropy loss (40 updates per frame, learning rate 1.5) until the loss is below 0.02 or 4000 epochs have passed; the lines move while it runs."
    ],
    "how_to_use": [
      { "control": "w1 / w2 / b", "text": "move the line by hand; the ringed points are the ones on the wrong side. Find your own weights for AND, then for OR." },
      { "control": "Try XOR", "text": "now try to get 4 / 4. Convince yourself it is impossible with one line." },
      { "control": "Add hidden layer", "text": "two gold lines appear (solid h1, dashed h2) and the shaded region becomes a diagonal band — XOR solved with the preset weights." },
      { "control": "Train", "text": "random start, watch the lines wander into place; run it several times and compare the solutions." },
      { "control": "Gate", "text": "with the hidden layer on, train AND or OR too: a network that can do XOR can do the easier gates." }
    ],
    "notice": [
      "One neuron = one line = one linear boundary, whatever the weights.",
      "XOR needs a boundary that is not a single line; two lines and a combining neuron suffice.",
      "The hidden neurons are themselves simple gates (OR and NAND here); depth composes simple decisions into complex ones.",
      "Training sometimes gets stuck at 3 / 4 for a while — a flat region of the loss — and then escapes; occasionally it needs a restart."
    ],
    "misconceptions": [
      { "myth": "More training would let one neuron learn XOR.", "truth": "no setting of w1, w2, b exists; it is a geometric impossibility, not a lack of training." },
      { "myth": "The hidden layer adds more lines of the same kind, so nothing new.", "truth": "the output neuron sees the hidden activations, not x1 and x2 — in that new space XOR is linearly separable." }
    ],
    "links": [
      { "id": "of-single-neuron", "text": "the weighted sum and activation inside each node here." },
      { "id": "of-logistic-regression", "text": "the same single linear boundary on a real dataset." },
      { "id": "of-mlp-forward", "text": "wider and deeper networks on harder shapes (planned)." }
    ]
  },
  "ru": {
    "summary": "Один нейрон с двумя входами проводит одну прямую на плоскости (x1, x2) и отвечает 1 по одну её сторону. AND и OR отделяются прямой, поэтому один нейрон их выучивает. XOR — нет: его две единицы лежат на диагонали. Здесь и становится необходим скрытый слой: два нейрона проводят две прямые, третий их объединяет.",
    "concept": [
      "**Нейрон — это прямая.** Для входов x1, x2 ступенчатый нейрон выдаёт 1, когда w1·x1 + w2·x2 + b ≥ 0. Уравнение w1·x1 + w2·x2 + b = 0 — прямая; веса задают её направление, смещение — положение. Классифицировать одним нейроном — значит выбрать эту прямую.",
      "**AND и OR линейно разделимы.** Для AND на положительной стороне должна оказаться только (1,1) — прямая чуть ниже этого угла (w = (1, 1), b = −1.5). Для OR отрицательной должна быть только (0,0) — та же прямая, сдвинутая к началу координат (b = −0.5).",
      "**XOR — нет.** Его единицы (0,1) и (1,0) лежат на одной диагонали, нули (0,0) и (1,1) — на другой. Любая прямая, у которой обе единицы по одну сторону, имеет там же хотя бы один ноль. Это наблюдение (Минский и Пейперт, 1969) остановило исследования нейросетей на десятилетие.",
      "**Скрытый слой решает задачу.** Каждый из двух скрытых нейронов проводит прямую: h1 срабатывает как OR (включён хотя бы один вход), h2 — как NAND (не оба сразу). Выходной нейрон вычисляет AND от h1 и h2 — включён, когда включён хотя бы один вход, но не оба, то есть XOR. Скрытый слой переописывает входы так, что для следующего нейрона задача становится линейно разделимой.",
      "**Обучение находит такие веса само.** С сигмоидными нейронами и градиентным спуском сеть стартует со случайных весов и шаг за шагом снижает ошибку; она может прийти к другой паре прямых, чем предустановка, — это нормально, решений много."
    ],
    "formulas": [
      { "label": "один нейрон", "expr": "y = step(w1·x1 + w2·x2 + b)" },
      { "label": "скрытый слой", "expr": "h_j = σ(w_j1·x1 + w_j2·x2 + b_j),  y = σ(v1·h1 + v2·h2 + c)" },
      { "label": "XOR через логику", "expr": "XOR(x1, x2) = AND( OR(x1, x2), NAND(x1, x2) )" }
    ],
    "computation": [
      "По умолчанию: функция AND, один нейрон, w = (1, 1), b = −1.5. Четыре суммы: z = −1.5, −0.5, −0.5, 0.5 для (0,0), (0,1), (1,0), (1,1); только последняя ≥ 0, поэтому выходы 0, 0, 0, 1 — 4 / 4 верно. Прямая x1 + x2 = 1.5 проходит между (1,1) и остальными тремя точками.",
      "**Решить OR** ставит b = −0.5: суммы становятся −0.5, 0.5, 0.5, 1.5, выходы — 0, 1, 1, 1.",
      "**Попробовать XOR** сохраняет ваши веса и меняет цели на 0, 1, 1, 0. Какие бы w1, w2, b вы ни задали, верны не более 3 строк из 4; таблица обводит неверные точки.",
      "**Добавить скрытый слой** загружает предустановку: h1 = σ(8·x1 + 8·x2 − 4) ≈ OR, h2 = σ(−8·x1 − 8·x2 + 12) ≈ NAND, y = σ(8·h1 + 8·h2 − 12) ≈ AND(h1, h2). Для (0,1): h1 = σ(4) = 0.98, h2 = σ(4) = 0.98, z = 8·0.98 + 8·0.98 − 12 = 3.7, y = 0.98 → 1. Для (1,1): h1 = σ(12) ≈ 1, h2 = σ(−4) = 0.02, z ≈ 8 + 0.14 − 12 = −3.9, y = 0.02 → 0.",
      "**Обучить** стартует со случайных весов в [−1, 1] и ведёт градиентный спуск по перекрёстной энтропии (40 обновлений за кадр, скорость 1.5), пока потери не упадут ниже 0.02 или не пройдёт 4000 эпох; прямые движутся во время обучения."
    ],
    "how_to_use": [
      { "control": "w1 / w2 / b", "text": "двигайте прямую вручную; обведённые точки — по неверную сторону. Подберите свои веса для AND, затем для OR." },
      { "control": "Попробовать XOR", "text": "теперь попытайтесь получить 4 / 4. Убедитесь, что одной прямой это невозможно." },
      { "control": "Добавить скрытый слой", "text": "появляются две золотые прямые (сплошная h1, пунктирная h2), а закрашенная область становится диагональной полосой — XOR решён предустановленными весами." },
      { "control": "Обучить", "text": "случайный старт, смотрите, как прямые находят место; запустите несколько раз и сравните решения." },
      { "control": "Функция", "text": "со скрытым слоем обучите также AND или OR: сеть, умеющая XOR, умеет и более простые функции." }
    ],
    "notice": [
      "Один нейрон = одна прямая = одна линейная граница при любых весах.",
      "XOR требует границы, не являющейся одной прямой; двух прямых и объединяющего нейрона достаточно.",
      "Скрытые нейроны сами являются простыми вентилями (здесь OR и NAND); глубина складывает простые решения в сложные.",
      "Обучение иногда надолго застревает на 3 / 4 — плоский участок функции потерь — а затем выбирается; изредка нужен перезапуск."
    ],
    "misconceptions": [
      { "myth": "Если обучать дольше, один нейрон выучит XOR.", "truth": "подходящих w1, w2, b не существует; это геометрическая невозможность, а не нехватка обучения." },
      { "myth": "Скрытый слой добавляет ещё такие же прямые, ничего нового.", "truth": "выходной нейрон видит скрытые активации, а не x1 и x2 — в этом новом пространстве XOR линейно разделим." }
    ],
    "links": [
      { "id": "of-single-neuron", "text": "взвешенная сумма и активация внутри каждого узла здесь." },
      { "id": "of-logistic-regression", "text": "та же одна линейная граница на настоящих данных." },
      { "id": "of-mlp-forward", "text": "более широкие и глубокие сети на сложных формах (в планах)." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-xor-problem" }));
