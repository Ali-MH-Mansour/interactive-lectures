/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-mlp-forward>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-mlp-forward"] = /* JSON-START */ {
  "id": "of-mlp-forward",
  "concept": "neural-network",
  "version": "0.1.0",
  "en": {
    "summary": "A network is neurons arranged in layers: every neuron of a layer takes all outputs of the previous layer, computes a weighted sum plus bias and applies an activation. The widget lets you choose how many hidden layers and how many neurons per layer, shows the numbers flowing through the diagram for one probe input, counts the parameters, and trains the network on a toy dataset so you can see what depth and width buy.",
    "concept": [
      "**A layer is a bundle of neurons that share an input.** Hidden layer 1 has `units` neurons; each one is the single neuron from the previous widget with the two inputs x1, x2. Their outputs, stacked into a vector a¹, become the input of layer 2, and so on. The output neuron reads the last hidden vector and produces one number p through a sigmoid — the probability of class 1.",
      "**The forward pass is the same arithmetic repeated.** z^l = W^l·a^(l−1) + b^l, then a^l = tanh(z^l). W^l is a matrix with one row per neuron of layer l and one column per neuron of layer l−1. The calculation panel prints exactly these vectors for the probe point x.",
      "**Parameters are counted per layer.** A layer with n_out neurons fed by n_in values has n_out × n_in weights and n_out biases. Depth and width multiply quickly: 2 → 6 → 6 → 6 → 1 is 12 + 6, 36 + 6, 36 + 6, 6 + 1 = 109 numbers. That count is what training has to find.",
      "**Why hidden layers help.** The output neuron still draws one straight line — but in the space of hidden activations, not in the (x1, x2) plane. Each hidden layer bends that space; seen from the original plane, one line becomes a curve. With no hidden neuron only a straight boundary is possible (the XOR problem); with a few, circles, moons and spirals become reachable.",
      "**Training adjusts every weight by gradient descent.** The Train button runs full-batch gradient descent with momentum on the cross-entropy loss: all 120 points are pushed through, the error is propagated back layer by layer (backpropagation), and every W and b moves a little against its gradient. Watch the shaded regions bend as the epochs tick."
    ],
    "formulas": [
      { "label": "one layer", "expr": "z^l = W^l · a^(l−1) + b^l,   a^l = tanh(z^l)" },
      { "label": "output", "expr": "p = σ(w^L · a^(L−1) + b^L),   class = [p ≥ 0.5]" },
      { "label": "parameters of a layer", "expr": "n_out · n_in + n_out" },
      { "label": "loss", "expr": "L = −(1/N) Σ [ t·ln p + (1 − t)·ln(1 − p) ]" }
    ],
    "computation": [
      "Default: 1 hidden layer of 3 tanh neurons, XOR blobs, probe x = (0.5, −0.5), seed 1. The network has 2·3 + 3 = 9 hidden parameters and 3·1 + 1 = 4 output parameters — 13 in total. Untrained, the random weights give one of the two classes to roughly half the plane and the accuracy sits near 50%.",
      "Press Train: the loss falls from about 0.7 (chance) and the four blobs are separated within a few hundred epochs — 3 neurons draw 3 lines, and the output neuron combines them into the two diagonal quadrants.",
      "Switch to the spiral with 1 layer of 3 units and train: the loss stalls well above zero — three bent lines cannot follow two arms. Choose 3 layers of 6 units and train again: the regions wind around the arms and the accuracy reaches 100% within a few hundred epochs (measured: 1 × 3 stalls at loss 0.31 / 86% after 3000 epochs; 3 × 6 reaches loss 0.03 / 100% by epoch 600).",
      "Move the probe point x while reading the diagram: every node shows its activation for that x, the edge colour is the weight's sign (blue positive, orange negative) and its thickness the weight's size; the output node turns blue above 0.5."
    ],
    "how_to_use": [
      { "control": "Hidden layers / Units per layer", "text": "re-shape the network (weights are re-drawn from the seed). Read the parameter line below the diagram as you add capacity." },
      { "control": "Dataset", "text": "XOR blobs and the circle need few neurons; the moons a few more; the spiral needs depth and width — compare what a 1 × 2 network and a 3 × 6 network manage." },
      { "control": "Probe x1 / x2", "text": "drag the gold point across the plane and watch the activations and the calculation panel update for that one input." },
      { "control": "Train / Stop", "text": "gradient descent in the browser; the status line reports epoch, loss and accuracy on the dataset. Training stops at loss 0.03 or 3000 epochs." },
      { "control": "Reset weights", "text": "a new random start (seed + 1). Train again and compare: different weights, often a different-looking boundary with the same accuracy." },
      { "control": "Shade the output / Show the calculation", "text": "toggle the decision regions and the per-layer vectors." }
    ],
    "notice": [
      "Before training the regions are already there — random weights draw a random boundary; training only moves it.",
      "Two hidden neurons can solve XOR; the circle needs about three; the spiral is where a single layer gives up.",
      "Adding a layer multiplies parameters, not just adds to them: width × width per layer.",
      "The probe activations are what the network 'sees' internally — a point's description in the hidden space, not its coordinates."
    ],
    "misconceptions": [
      { "myth": "More layers always learn better.", "truth": "on the XOR blobs 1 × 3 already reaches 98%; a 3 × 6 network reaches the same with 109 parameters instead of 13 — more to store and, on real data, more to overfit; capacity should match the shape of the data." },
      { "myth": "The network draws curves because its neurons are curved.", "truth": "every neuron is still a line plus a squashing; the curve is the composition of lines seen through the previous layers' bends." },
      { "myth": "Training fails, so the architecture is wrong.", "truth": "gradient descent from a bad start can stall; Reset weights and Train again before adding neurons." }
    ],
    "links": [
      { "id": "of-single-neuron", "text": "what each node in this diagram computes." },
      { "id": "of-xor-problem", "text": "the smallest case — one neuron fails on XOR, two hidden neurons succeed." },
      { "id": "of-gd-linear-regression", "text": "gradient descent on a simpler model, step by step." }
    ]
  },
  "ru": {
    "summary": "Сеть — это нейроны, уложенные в слои: каждый нейрон слоя берёт все выходы предыдущего слоя, считает взвешенную сумму со смещением и применяет активацию. Виджет позволяет выбрать число скрытых слоёв и нейронов в каждом, показывает числа, текущие по схеме для одной пробной точки, считает параметры и обучает сеть на игрушечных данных — видно, что дают глубина и ширина.",
    "concept": [
      "**Слой — это связка нейронов с общим входом.** В скрытом слое 1 `units` нейронов; каждый — тот самый нейрон из предыдущего виджета с двумя входами x1, x2. Их выходы, собранные в вектор a¹, становятся входом слоя 2, и так далее. Выходной нейрон читает последний скрытый вектор и выдаёт одно число p через сигмоиду — вероятность класса 1.",
      "**Прямой проход — одна и та же арифметика, повторённая.** z^l = W^l·a^(l−1) + b^l, затем a^l = tanh(z^l). W^l — матрица: строка на нейрон слоя l, столбец на нейрон слоя l−1. Панель вычисления печатает ровно эти векторы для пробной точки x.",
      "**Параметры считаются по слоям.** Слой из n_out нейронов, принимающий n_in значений, имеет n_out × n_in весов и n_out смещений. Глубина и ширина перемножаются: 2 → 6 → 6 → 6 → 1 — это 12 + 6, 36 + 6, 36 + 6, 6 + 1 = 109 чисел. Их и должно найти обучение.",
      "**Зачем скрытые слои.** Выходной нейрон по-прежнему проводит одну прямую — но в пространстве скрытых активаций, а не в плоскости (x1, x2). Каждый скрытый слой изгибает это пространство; в исходной плоскости прямая становится кривой. Без скрытых нейронов возможна только прямая граница (проблема XOR); с несколькими — кольцо, луны и спираль становятся достижимы.",
      "**Обучение подправляет каждый вес градиентным спуском.** Кнопка «Обучить» запускает полнопакетный градиентный спуск с моментом по перекрёстной энтропии: все 120 точек проходят через сеть, ошибка распространяется назад слой за слоем (обратное распространение), и каждый W и b чуть сдвигается против градиента. Смотрите, как области изгибаются с каждой эпохой."
    ],
    "formulas": [
      { "label": "один слой", "expr": "z^l = W^l · a^(l−1) + b^l,   a^l = tanh(z^l)" },
      { "label": "выход", "expr": "p = σ(w^L · a^(L−1) + b^L),   класс = [p ≥ 0.5]" },
      { "label": "параметры слоя", "expr": "n_out · n_in + n_out" },
      { "label": "потери", "expr": "L = −(1/N) Σ [ t·ln p + (1 − t)·ln(1 − p) ]" }
    ],
    "computation": [
      "По умолчанию: 1 скрытый слой из 3 tanh-нейронов, XOR-кластеры, пробная точка x = (0.5, −0.5), seed 1. В сети 2·3 + 3 = 9 скрытых параметров и 3·1 + 1 = 4 выходных — всего 13. Необученные случайные веса отдают одному из классов примерно половину плоскости, точность около 50%.",
      "Нажмите «Обучить»: потери падают примерно с 0.7 (уровень случайного угадывания), и четыре кластера разделяются за несколько сотен эпох — 3 нейрона проводят 3 прямые, выходной нейрон складывает их в два диагональных квадранта.",
      "Переключитесь на спираль при 1 слое из 3 нейронов и обучите: потери застревают заметно выше нуля — три изогнутые прямые не могут обойти два рукава. Выберите 3 слоя по 6 нейронов и обучите снова: области наматываются на рукава, и точность достигает 100% за несколько сотен эпох (измерено: 1 × 3 застревает на потерях 0.31 / 86% после 3000 эпох; 3 × 6 доходит до потерь 0.03 / 100% к эпохе 600).",
      "Двигайте пробную точку x, глядя на схему: каждый узел показывает свою активацию для этого x, цвет ребра — знак веса (синий плюс, оранжевый минус), толщина — его величина; выходной узел становится синим выше 0.5."
    ],
    "how_to_use": [
      { "control": "Скрытых слоёв / Нейронов в слое", "text": "меняют форму сети (веса заново берутся из seed). Следите за строкой параметров под схемой, добавляя ёмкость." },
      { "control": "Данные", "text": "XOR-кластерам и кольцу хватает нескольких нейронов; лунам — чуть больше; спирали нужны глубина и ширина — сравните, что осилят сеть 1 × 2 и сеть 3 × 6." },
      { "control": "Пробная точка x1 / x2", "text": "тяните золотую точку по плоскости и смотрите, как обновляются активации и панель вычисления для этого входа." },
      { "control": "Обучить / Стоп", "text": "градиентный спуск в браузере; строка статуса показывает эпоху, потери и точность на данных. Обучение останавливается при потерях 0.03 или на 3000-й эпохе." },
      { "control": "Сбросить веса", "text": "новый случайный старт (seed + 1). Обучите снова и сравните: другие веса, часто другая на вид граница при той же точности." },
      { "control": "Закрасить выход / Показать вычисление", "text": "включают области решения и повекторную выкладку по слоям." }
    ],
    "notice": [
      "Области есть и до обучения — случайные веса рисуют случайную границу; обучение лишь двигает её.",
      "Два скрытых нейрона решают XOR; кольцу нужно около трёх; на спирали один слой сдаётся.",
      "Новый слой умножает число параметров, а не прибавляет: ширина × ширина на слой.",
      "Активации пробной точки — то, что сеть «видит» внутри: описание точки в скрытом пространстве, а не её координаты."
    ],
    "misconceptions": [
      { "myth": "Чем больше слоёв, тем лучше учится.", "truth": "на XOR-кластерах сеть 1 × 3 уже даёт 98%; сеть 3 × 6 даёт то же при 109 параметрах вместо 13 — больше хранить и, на настоящих данных, больше переобучаться; ёмкость должна соответствовать форме данных." },
      { "myth": "Сеть рисует кривые, потому что её нейроны «кривые».", "truth": "каждый нейрон — по-прежнему прямая плюс сжатие; кривая — композиция прямых, увиденная сквозь изгибы предыдущих слоёв." },
      { "myth": "Обучение не удалось — значит, архитектура не та.", "truth": "градиентный спуск с неудачного старта может застрять; сначала «Сбросить веса» и обучить снова, потом добавлять нейроны." }
    ],
    "links": [
      { "id": "of-single-neuron", "text": "что считает каждый узел этой схемы." },
      { "id": "of-xor-problem", "text": "самый маленький случай — один нейрон не справляется с XOR, два скрытых справляются." },
      { "id": "of-gd-linear-regression", "text": "градиентный спуск на модели попроще, шаг за шагом." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-mlp-forward" }));
