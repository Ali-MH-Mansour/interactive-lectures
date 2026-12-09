/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-backprop-step>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-backprop-step"] = /* JSON-START */ {
  "id": "of-backprop-step",
  "concept": "neural-network",
  "version": "0.1.0",
  "en": {
    "summary": "Gradient descent needs ∂L/∂w for every weight. Backpropagation is the bookkeeping that produces all of them in one backward sweep: the error at the output becomes an error signal δ, each weight's gradient is «δ of the neuron it feeds × the value on its input», and δ travels back through the same weights that carried the signal forward, scaled by each neuron's own slope.",
    "concept": [
      "**Forward pass first.** Every neuron computes a weighted sum z = Σ w·input + b and an activation a = f(z). Nothing about learning happens yet — but every z and a is kept, because the backward pass will need them.",
      "**The error signal δ.** For a neuron, δ = ∂L/∂z: how much the loss would change if that neuron's weighted sum changed a little. At the output it is direct: δ_out = (ŷ − t)·σ′(z_out). It is signed — negative when the output is too low and should rise.",
      "**A weight's gradient is a product of two things it already has.** ∂L/∂w = δ_(neuron fed) × (value on the input of that weight). No new quantity is needed: the δ was just computed and the input value is left over from the forward pass. That is why the gradients of the output weights are available the moment δ_out is known.",
      "**δ flows backwards through the weights (the chain rule).** A hidden neuron influences the loss only through the output it feeds, so its δ_j = δ_out·v_j·f′(z_j): the output's error, carried back along the same weight v_j, times the hidden neuron's own slope f′(z_j). With more layers this repeats layer by layer — which is the whole algorithm.",
      "**Then one gradient-descent update.** θ ← θ − η·∂L/∂θ for every weight and bias at once, and the loss for this example drops (for a sane η). Backpropagation does not decide the step; it only supplies the gradient that gradient descent needs.",
      "**Why the slopes matter.** Every δ carries a factor f′(z). A sigmoid's slope is at most 0.25 and near 0 when the neuron saturates, so δ shrinks on each layer it crosses — the vanishing gradient. Switch the hidden activation to tanh (slope up to 1) and watch the hidden gradients grow."
    ],
    "formulas": [
      { "label": "forward", "expr": "z_j = Σ_i w_ji·x_i + b_j,   h_j = f(z_j);   z_out = Σ_j v_j·h_j + c,   ŷ = σ(z_out)" },
      { "label": "loss (one example)", "expr": "L = ½ (ŷ − t)²" },
      { "label": "output error signal", "expr": "δ_out = ∂L/∂z_out = (ŷ − t)·ŷ(1 − ŷ)" },
      { "label": "output weights", "expr": "∂L/∂v_j = δ_out·h_j,   ∂L/∂c = δ_out" },
      { "label": "hidden error signals", "expr": "δ_j = δ_out·v_j·f′(z_j)      (sigmoid: f′ = h(1 − h);  tanh: f′ = 1 − h²)" },
      { "label": "hidden weights", "expr": "∂L/∂w_ji = δ_j·x_i,   ∂L/∂b_j = δ_j" },
      { "label": "update", "expr": "θ ← θ − η·∂L/∂θ   for every θ ∈ {w, b, v, c}" }
    ],
    "computation": [
      "Default state: x = (0.8, −0.4), target t = 1, η = 1.5, sigmoid hidden units, seeded weights w11 = −0.10, w12 = 0.34, b₁ = −0.85, w21 = 0.39, w22 = 0.91, b₂ = 0.40, v1 = 0.64, v2 = −0.48, c = 0.40.",
      "Stage 1 (forward): z₁ = −1.066 → h₁ = 0.256; z₂ = 0.348 → h₂ = 0.586; z_out = 0.283 → ŷ = 0.570. Stage 2: L = ½ (0.570 − 1)² = 0.0924.",
      "Stage 3: δ_out = (0.570 − 1)·0.570·0.430 = −0.105 — negative, the output must rise. Stage 4: ∂L/∂v1 = −0.105·0.256 = −0.027, ∂L/∂v2 = −0.105·0.586 = −0.062, ∂L/∂c = −0.105.",
      "Stage 5: δ₁ = −0.105·0.64·0.191 = −0.0128, δ₂ = −0.105·(−0.48)·0.243 = +0.0123 — the sign flips through the negative weight v2: raising h₂ would lower ŷ, so h₂ should fall. Stage 6: ∂L/∂w11 = δ₁·x₁ = −0.0103, ∂L/∂w12 = δ₁·x₂ = +0.0051, ∂L/∂b₁ = −0.0128, and likewise for the second neuron.",
      "Stage 7: v1 ← 0.64 − 1.5·(−0.027) = 0.680, c ← 0.40 + 0.158 = 0.558, …; with the new weights ŷ = 0.625 and L = 0.0701 — lower, as the gradient promised. The loss chart records every applied step; after 200 steps on this one example ŷ ≈ 0.97.",
      "The analytic gradients are exact: a finite-difference check (perturbing each weight by 10⁻⁶) agrees with every ∂L/∂θ to 10⁻¹⁰."
    ],
    "how_to_use": [
      { "control": "Next stage", "text": "walk the seven stages reading the calculation panel; the diagram lights the neurons and edges the stage is about, and red numbers are gradients appearing from the output backwards. At stage 7 it applies the update and starts a new step." },
      { "control": "Whole step", "text": "forward, backward and update in one press; use it to watch the loss chart fall over many steps." },
      { "control": "Target t", "text": "set t below the current ŷ — δ_out turns positive and every gradient flips sign: the same wiring, now pushing the output down." },
      { "control": "Hidden activation", "text": "switch to tanh: the hidden slopes f′(z) grow and so do δ₁, δ₂ and the hidden gradients; sigmoid's 0.25 ceiling is why deep sigmoid networks learned slowly." },
      { "control": "Learning rate η", "text": "the gradients do not change with η (stages 1–6 are identical); only stage 7 does. Try 5: the loss after can be higher than before." },
      { "control": "Inputs x₁, x₂", "text": "set x₂ = 0 — both ∂L/∂w12 and ∂L/∂w22 become exactly 0: a weight whose input is zero cannot be blamed for the error and does not move." },
      { "control": "Reset weights", "text": "back to the seeded start, step 0." }
    ],
    "notice": [
      "The backward pass never needs anything the forward pass did not already compute: every δ and gradient is a product of stored values.",
      "A weight's gradient has the sign of δ × input; a negative input or a negative weight flips the direction the error travels.",
      "Changing η changes none of the gradients — it only scales the final move.",
      "Each layer crossed multiplies δ by a slope f′(z) ≤ 0.25 for the sigmoid; that is where vanishing gradients come from."
    ],
    "misconceptions": [
      { "myth": "Backpropagation is the learning algorithm.", "truth": "it only computes the gradient; gradient descent (stage 7) does the learning. Other optimisers use the same gradients differently." },
      { "myth": "The error is sent back as a single number.", "truth": "each neuron gets its own δ, and each weight its own gradient; they differ in size and sign." },
      { "myth": "The gradient of a hidden weight needs a second forward pass.", "truth": "it is δ_j·x_i — both already in hand after one forward and one backward sweep." }
    ],
    "links": [
      { "id": "of-gradient-descent-1d", "text": "what stage 7 does with the gradient, in one dimension: x ← x − η·f′(x)." },
      { "id": "of-single-neuron", "text": "the forward computation of one neuron, z = Σ w·x + b and a = f(z), in detail." },
      { "id": "of-mlp-forward", "text": "the same network with more layers and units; the Train button runs this widget's step many times." },
      { "id": "of-gd-linear-regression", "text": "gradient descent on a model with no hidden layer — the gradient there is one formula, no backward sweep needed." }
    ]
  },
  "ru": {
    "summary": "Градиентному спуску нужно ∂L/∂w для каждого веса. Обратное распространение — это учёт, который даёт их все за один обратный проход: ошибка на выходе превращается в сигнал ошибки δ, градиент каждого веса равен «δ нейрона, который он питает × значение на его входе», а δ идёт назад по тем же весам, что несли сигнал вперёд, умножаясь на собственный наклон каждого нейрона.",
    "concept": [
      "**Сначала прямой проход.** Каждый нейрон считает взвешенную сумму z = Σ w·вход + b и активацию a = f(z). Обучения ещё нет — но каждое z и a сохраняется, потому что обратному проходу они понадобятся.",
      "**Сигнал ошибки δ.** Для нейрона δ = ∂L/∂z: насколько изменились бы потери, если чуть изменить его взвешенную сумму. На выходе он считается прямо: δ_out = (ŷ − t)·σ′(z_out). Он со знаком — отрицательный, когда выход слишком мал и должен вырасти.",
      "**Градиент веса — произведение двух уже известных величин.** ∂L/∂w = δ_(питаемого нейрона) × (значение на входе этого веса). Ничего нового считать не нужно: δ только что вычислен, а входное значение осталось от прямого прохода. Поэтому градиенты выходных весов доступны сразу, как только известен δ_out.",
      "**δ течёт назад по весам (цепное правило).** Скрытый нейрон влияет на потери только через выход, который он питает, поэтому его δ_j = δ_out·v_j·f′(z_j): ошибка выхода, перенесённая назад по тому же весу v_j, умноженная на собственный наклон скрытого нейрона f′(z_j). При большем числе слоёв это повторяется слой за слоем — в этом весь алгоритм.",
      "**Затем одно обновление градиентного спуска.** θ ← θ − η·∂L/∂θ для всех весов и смещений сразу, и потери на этом примере падают (при разумной η). Обратное распространение не решает, каким будет шаг; оно лишь поставляет градиент, нужный градиентному спуску.",
      "**Почему важны наклоны.** Каждый δ несёт множитель f′(z). Наклон сигмоиды не больше 0.25 и близок к 0 при насыщении нейрона, так что δ уменьшается на каждом пройденном слое — затухающий градиент. Переключите скрытую активацию на tanh (наклон до 1) и посмотрите, как растут градиенты скрытого слоя."
    ],
    "formulas": [
      { "label": "прямой проход", "expr": "z_j = Σ_i w_ji·x_i + b_j,   h_j = f(z_j);   z_out = Σ_j v_j·h_j + c,   ŷ = σ(z_out)" },
      { "label": "потери (один пример)", "expr": "L = ½ (ŷ − t)²" },
      { "label": "сигнал ошибки на выходе", "expr": "δ_out = ∂L/∂z_out = (ŷ − t)·ŷ(1 − ŷ)" },
      { "label": "выходные веса", "expr": "∂L/∂v_j = δ_out·h_j,   ∂L/∂c = δ_out" },
      { "label": "сигналы ошибки скрытых нейронов", "expr": "δ_j = δ_out·v_j·f′(z_j)      (сигмоида: f′ = h(1 − h);  tanh: f′ = 1 − h²)" },
      { "label": "скрытые веса", "expr": "∂L/∂w_ji = δ_j·x_i,   ∂L/∂b_j = δ_j" },
      { "label": "обновление", "expr": "θ ← θ − η·∂L/∂θ   для каждого θ ∈ {w, b, v, c}" }
    ],
    "computation": [
      "Состояние по умолчанию: x = (0.8, −0.4), цель t = 1, η = 1.5, сигмоидные скрытые нейроны, заданные веса w11 = −0.10, w12 = 0.34, b₁ = −0.85, w21 = 0.39, w22 = 0.91, b₂ = 0.40, v1 = 0.64, v2 = −0.48, c = 0.40.",
      "Стадия 1 (прямой проход): z₁ = −1.066 → h₁ = 0.256; z₂ = 0.348 → h₂ = 0.586; z_out = 0.283 → ŷ = 0.570. Стадия 2: L = ½ (0.570 − 1)² = 0.0924.",
      "Стадия 3: δ_out = (0.570 − 1)·0.570·0.430 = −0.105 — отрицательный, выход должен вырасти. Стадия 4: ∂L/∂v1 = −0.105·0.256 = −0.027, ∂L/∂v2 = −0.105·0.586 = −0.062, ∂L/∂c = −0.105.",
      "Стадия 5: δ₁ = −0.105·0.64·0.191 = −0.0128, δ₂ = −0.105·(−0.48)·0.243 = +0.0123 — знак меняется из-за отрицательного веса v2: рост h₂ уменьшил бы ŷ, значит h₂ должен упасть. Стадия 6: ∂L/∂w11 = δ₁·x₁ = −0.0103, ∂L/∂w12 = δ₁·x₂ = +0.0051, ∂L/∂b₁ = −0.0128, и так же для второго нейрона.",
      "Стадия 7: v1 ← 0.64 − 1.5·(−0.027) = 0.680, c ← 0.40 + 0.158 = 0.558, …; с новыми весами ŷ = 0.625 и L = 0.0701 — ниже, как и обещал градиент. График потерь записывает каждый применённый шаг; через 200 шагов на этом одном примере ŷ ≈ 0.97.",
      "Аналитические градиенты точны: проверка конечными разностями (сдвиг каждого веса на 10⁻⁶) совпадает с каждым ∂L/∂θ до 10⁻¹⁰."
    ],
    "how_to_use": [
      { "control": "Следующая стадия", "text": "пройдите семь стадий, читая панель вычислений; схема подсвечивает нейроны и рёбра текущей стадии, красные числа — градиенты, появляющиеся от выхода назад. На стадии 7 кнопка применяет обновление и начинает новый шаг." },
      { "control": "Весь шаг", "text": "прямой проход, обратный и обновление одним нажатием; используйте, чтобы наблюдать падение графика потерь за много шагов." },
      { "control": "Цель t", "text": "задайте t ниже текущего ŷ — δ_out станет положительным, и все градиенты сменят знак: та же схема, теперь толкающая выход вниз." },
      { "control": "Активация скрытого слоя", "text": "переключитесь на tanh: наклоны f′(z) скрытых нейронов растут, а с ними δ₁, δ₂ и градиенты скрытого слоя; потолок 0.25 у сигмоиды — причина, по которой глубокие сигмоидные сети учились медленно." },
      { "control": "Скорость обучения η", "text": "градиенты от η не зависят (стадии 1–6 одинаковы); меняется только стадия 7. Попробуйте 5: потери после могут оказаться выше, чем до." },
      { "control": "Входы x₁, x₂", "text": "поставьте x₂ = 0 — ∂L/∂w12 и ∂L/∂w22 станут ровно 0: вес с нулевым входом нельзя винить в ошибке, и он не сдвигается." },
      { "control": "Сбросить веса", "text": "назад к заданному старту, шаг 0." }
    ],
    "notice": [
      "Обратному проходу не нужно ничего, чего не вычислил прямой: каждый δ и каждый градиент — произведение сохранённых значений.",
      "Знак градиента веса — это знак δ × вход; отрицательный вход или отрицательный вес меняют направление, в котором идёт ошибка.",
      "Изменение η не меняет ни одного градиента — оно лишь масштабирует итоговый сдвиг.",
      "Каждый пройденный слой умножает δ на наклон f′(z) ≤ 0.25 у сигмоиды; отсюда и берётся затухающий градиент."
    ],
    "misconceptions": [
      { "myth": "Обратное распространение — это алгоритм обучения.", "truth": "оно лишь вычисляет градиент; учится градиентный спуск (стадия 7). Другие оптимизаторы используют те же градиенты иначе." },
      { "myth": "Ошибка отправляется назад одним числом.", "truth": "у каждого нейрона свой δ, у каждого веса свой градиент; они различаются по величине и знаку." },
      { "myth": "Для градиента скрытого веса нужен второй прямой проход.", "truth": "это δ_j·x_i — оба уже известны после одного прямого и одного обратного прохода." }
    ],
    "links": [
      { "id": "of-gradient-descent-1d", "text": "что стадия 7 делает с градиентом, в одном измерении: x ← x − η·f′(x)." },
      { "id": "of-single-neuron", "text": "прямое вычисление одного нейрона, z = Σ w·x + b и a = f(z), подробно." },
      { "id": "of-mlp-forward", "text": "та же сеть с большим числом слоёв и нейронов; кнопка «Обучить» выполняет шаг этого виджета много раз." },
      { "id": "of-gd-linear-regression", "text": "градиентный спуск для модели без скрытого слоя — там градиент задаётся одной формулой, обратный проход не нужен." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-backprop-step" }));
