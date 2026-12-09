/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-single-neuron>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-single-neuron"] = /* JSON-START */ {
  "id": "of-single-neuron",
  "concept": "neural-network",
  "version": "0.1.1",
  "en": {
    "summary": "An artificial neuron does two things: it adds up its inputs, each multiplied by a weight, plus a bias — and it passes that sum through an activation function. The weights say how much each input matters and in which direction; the activation decides what the neuron reports.",
    "concept": [
      "**Inputs and weights.** A neuron receives numbers x1, x2, x3 (pixel values, features, outputs of other neurons). Each input has its own weight w: a positive weight pushes the sum up when the input is positive, a negative weight pushes it down, a weight near 0 means the input is ignored.",
      "**Bias.** One extra number b added to the sum regardless of the inputs. It shifts the threshold: how large the weighted sum must be before the neuron responds.",
      "**Weighted sum.** z = w1·x1 + w2·x2 + w3·x3 + b — a dot product between the input vector and the weight vector, plus the bias. This is the only place where the inputs are combined; it is linear.",
      "**Activation.** a = f(z). The step function gives the 1958 perceptron (0 or 1). Sigmoid squashes into (0, 1), tanh into (−1, 1), ReLU keeps positive values and zeroes negative ones. Without a non-linear f a stack of neurons would still be one linear function — the activation is what lets networks bend.",
      "**Learning** means changing w and b (not the inputs) until the output matches the target; this widget lets you do that by hand to feel what each knob does."
    ],
    "formulas": [
      { "label": "weighted sum", "expr": "z = Σ_i w_i·x_i + b" },
      { "label": "output", "expr": "a = f(z)" },
      { "label": "sigmoid", "expr": "σ(z) = 1 / (1 + e^(−z))" },
      { "label": "ReLU", "expr": "ReLU(z) = max(0, z)" }
    ],
    "computation": [
      "Default inputs x = (1, 0.5, −1), weights w = (0.8, −0.5, 0.3), bias b = 0.1.",
      "Products: 0.8·1 = 0.80, −0.5·0.5 = −0.25, 0.3·(−1) = −0.30. Sum with the bias: z = 0.80 − 0.25 − 0.30 + 0.10 = 0.35.",
      "Sigmoid: a = 1 / (1 + e^(−0.35)) = 0.587. The dot on the activation plot sits at z = 0.35 on the curve; the diagram's output reads a = 0.59.",
      "Switch the activation to **Step (perceptron)**: z = 0.35 ≥ 0, so a = 1. Switch to **ReLU**: a = 0.35. Switch to **tanh**: a = 0.336."
    ],
    "how_to_use": [
      { "control": "Weight w1", "text": "drag it to 0: input x1 stops mattering and z drops to −0.45. Make it negative: the arrow turns orange and thicker as |w| grows." },
      { "control": "Input x3", "text": "x3 = −1 with w3 = 0.3 subtracts 0.3; flip the sign of x3 and the same weight now adds 0.3." },
      { "control": "Bias b", "text": "slide it and watch z move without any input changing — the dashed gold line is the bias entering the sum." },
      { "control": "Activation f", "text": "same z, four different outputs; look at where the dot sits on each curve." },
      { "control": "Random weights", "text": "a fresh untrained neuron; predict the sign of z before reading it." }
    ],
    "notice": [
      "The sum z is linear in the inputs: doubling every input doubles z − b.",
      "The step neuron only knows which side of z = 0 it is on; sigmoid and tanh also say how far.",
      "ReLU is flat at 0 for every negative z — a neuron there is 'dead' until its weights change.",
      "With three inputs the neuron computes one number; a layer is many such neurons sharing the same inputs."
    ],
    "misconceptions": [
      { "myth": "The neuron compares each input to a threshold.", "truth": "it compares the single weighted sum to one threshold set by the bias." },
      { "myth": "The activation is just rounding.", "truth": "it is a non-linear reshaping of z; sigmoid and tanh keep gradient information that a step throws away." }
    ],
    "links": [
      { "id": "of-xor-problem", "text": "what one such neuron can and cannot classify — and why a hidden layer helps." },
      { "id": "of-logistic-regression", "text": "a sigmoid neuron on two features is exactly logistic regression." },
      { "id": "of-mlp-forward", "text": "many neurons stacked into layers (planned)." }
    ]
  },
  "ru": {
    "summary": "Искусственный нейрон делает две вещи: складывает входы, каждый умноженный на свой вес, плюс смещение — и пропускает эту сумму через функцию активации. Веса говорят, насколько и в какую сторону важен каждый вход; активация решает, что нейрон сообщит дальше.",
    "concept": [
      "**Входы и веса.** Нейрон получает числа x1, x2, x3 (значения пикселей, признаки, выходы других нейронов). У каждого входа свой вес w: положительный вес поднимает сумму при положительном входе, отрицательный — опускает, вес около 0 означает, что вход игнорируется.",
      "**Смещение.** Одно дополнительное число b, прибавляемое к сумме независимо от входов. Оно сдвигает порог: насколько большой должна быть взвешенная сумма, чтобы нейрон откликнулся.",
      "**Взвешенная сумма.** z = w1·x1 + w2·x2 + w3·x3 + b — скалярное произведение вектора входов и вектора весов плюс смещение. Это единственное место, где входы объединяются; оно линейно.",
      "**Активация.** a = f(z). Ступенька даёт перцептрон 1958 года (0 или 1). Сигмоида сжимает в (0, 1), tanh — в (−1, 1), ReLU сохраняет положительные значения и обнуляет отрицательные. Без нелинейной f стопка нейронов осталась бы одной линейной функцией — именно активация позволяет сетям «изгибаться».",
      "**Обучение** — это изменение w и b (не входов), пока выход не совпадёт с целью; здесь вы делаете это вручную, чтобы почувствовать, за что отвечает каждая ручка."
    ],
    "formulas": [
      { "label": "взвешенная сумма", "expr": "z = Σ_i w_i·x_i + b" },
      { "label": "выход", "expr": "a = f(z)" },
      { "label": "сигмоида", "expr": "σ(z) = 1 / (1 + e^(−z))" },
      { "label": "ReLU", "expr": "ReLU(z) = max(0, z)" }
    ],
    "computation": [
      "Входы по умолчанию x = (1, 0.5, −1), веса w = (0.8, −0.5, 0.3), смещение b = 0.1.",
      "Произведения: 0.8·1 = 0.80, −0.5·0.5 = −0.25, 0.3·(−1) = −0.30. Сумма со смещением: z = 0.80 − 0.25 − 0.30 + 0.10 = 0.35.",
      "Сигмоида: a = 1 / (1 + e^(−0.35)) = 0.587. Точка на графике активации стоит при z = 0.35 на кривой; на схеме выход читается как a = 0.59.",
      "Переключите активацию на **Ступенька (перцептрон)**: z = 0.35 ≥ 0, поэтому a = 1. На **ReLU**: a = 0.35. На **tanh**: a = 0.336."
    ],
    "how_to_use": [
      { "control": "Вес w1", "text": "сдвиньте к 0: вход x1 перестаёт влиять, z падает до −0.45. Сделайте его отрицательным: стрелка становится оранжевой и толще с ростом |w|." },
      { "control": "Вход x3", "text": "x3 = −1 при w3 = 0.3 вычитает 0.3; смените знак x3 — тот же вес теперь прибавляет 0.3." },
      { "control": "Смещение b", "text": "двигайте и смотрите, как z меняется без изменения входов — пунктирная золотая линия и есть смещение, входящее в сумму." },
      { "control": "Активация f", "text": "одно и то же z, четыре разных выхода; смотрите, где точка стоит на каждой кривой." },
      { "control": "Случайные веса", "text": "новый необученный нейрон; предскажите знак z до того, как прочитаете его." }
    ],
    "notice": [
      "Сумма z линейна по входам: удвоение всех входов удваивает z − b.",
      "Ступенчатый нейрон знает только, по какую сторону z = 0 он находится; сигмоида и tanh говорят ещё и насколько далеко.",
      "ReLU равна 0 при любом отрицательном z — нейрон там «мёртв», пока не изменятся веса.",
      "С тремя входами нейрон вычисляет одно число; слой — это много таких нейронов с общими входами."
    ],
    "misconceptions": [
      { "myth": "Нейрон сравнивает каждый вход с порогом.", "truth": "он сравнивает одну взвешенную сумму с одним порогом, заданным смещением." },
      { "myth": "Активация — это просто округление.", "truth": "это нелинейное преобразование z; сигмоида и tanh сохраняют информацию о градиенте, которую ступенька выбрасывает." }
    ],
    "links": [
      { "id": "of-xor-problem", "text": "что один такой нейрон может и не может классифицировать — и почему помогает скрытый слой." },
      { "id": "of-logistic-regression", "text": "сигмоидный нейрон на двух признаках — это в точности логистическая регрессия." },
      { "id": "of-mlp-forward", "text": "много нейронов, собранных в слои (в планах)." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-single-neuron" }));
