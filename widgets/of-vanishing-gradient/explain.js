/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-vanishing-gradient>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-vanishing-gradient"] = /* JSON-START */ {
  "id": "of-vanishing-gradient",
  "concept": "sequence-models",
  "version": "0.1.0",
  "en": {
    "summary": "`of-rnn-unrolled` showed that the hidden state h_t depends on every earlier input through the chain h_{t−1}, h_{t−2}, …. This widget asks how long that dependence survives. One pulse x₁ = 1 enters a one-unit cell h_t = f(x_t + W_h·h_{t−1}) and is followed by zeros, so the trace h₁ … h_T is the memory of that single event. Below it the gradient ∂h_T/∂h_t — how much the last state would change if state t were nudged — is drawn on a log scale, because it is a product of T − t per-step factors W_h·f′ and therefore exponential in the gap. With the default W_h = 0.5 the trace is below 1 % by step 8 and ∂h₂₀/∂h₁ ≈ 1.6 × 10⁻⁶; with W_h = 1.5 and a linear cell it reaches 2.2 × 10³. No single weight keeps a signal alive and bounded for long — that is the problem the gates of `of-lstm-gates` solve.",
    "concept": [
      "**One pulse, one trace.** With W_x = 1, b = 0, h₀ = 0 and the input 1, 0, 0, …, the cell computes h₁ = f(1) and then h_t = f(W_h·h_{t−1}): every later state is only the echo of the pulse, so the bars read directly as «what is left of step 1 after t steps».",
      "**The gradient is a product.** By the chain rule ∂h_T/∂h_t = ∂h_T/∂h_{T−1} · ∂h_{T−1}/∂h_{T−2} · … · ∂h_{t+1}/∂h_t, and each link is ∂h_{k}/∂h_{k−1} = W_h·f′(z_k). So the gradient from step T back to step t is a product of T − t factors — the same W_h at every link, because the weights are shared.",
      "**Exponential in the gap.** A product of n equal factors r is rⁿ. If r < 1 it vanishes (0.5¹⁹ ≈ 1.9 × 10⁻⁶); if r > 1 it explodes (1.5¹⁹ ≈ 2.2 × 10³). On a log axis rⁿ is the straight line n·log r — which is why the lower chart is a line, falling or rising, in the linear case.",
      "**Vanishing (|W_h| < 1).** The signal and the gradient both decay geometrically. The «memory horizon» marks the first step at which |h_t| < 1 % of the pulse: with W_h = 0.5 it is step 8 for tanh and for linear alike (|h₈| = 0.0056 and 0.0078). Training then cannot connect an output to an input more than a handful of steps back — the error signal that reaches it is numerically nothing.",
      "**Exploding (|W_h| > 1, linear).** Every step multiplies by W_h; the state leaves the plot, the gradient grows to 10³ by step 20 and 7 × 10⁶ by step 40. In a real network this shows up as the loss jumping to NaN; the usual patch is gradient clipping, which caps the norm but does not restore memory.",
      "**tanh saturates — and still vanishes.** With tanh the state cannot explode: for W_h = 1.5 it settles at h ≈ 0.859. But a saturated tanh is flat, f′ = 1 − h² ≈ 0.263, so the per-step factor W_h·f′ ≈ 0.394 < 1 and the gradient vanishes anyway (∂h₂₀/∂h₁ ≈ 3.2 × 10⁻⁸). Bigger W_h saturates harder: at W_h = 2.0 the factor is smaller still and ∂h₂₀/∂h₁ ≈ 4 × 10⁻¹⁵. Only the linear cell at exactly W_h = 1 keeps both the signal and the gradient at 1 — a knife edge, not a design."
    ],
    "formulas": [
      { "label": "cell", "expr": "h_t = f(W_x·x_t + W_h·h_{t−1} + b),  here W_x = 1, b = 0, h₀ = 0, x = (1, 0, 0, …)" },
      { "label": "one link", "expr": "∂h_k/∂h_{k−1} = W_h·f′(z_k),  f′ = 1 (linear),  f′ = 1 − h_k² (tanh)" },
      { "label": "gradient across the gap", "expr": "∂h_T/∂h_t = Π_{k=t+1..T} W_h·f′(z_k)  — T − t factors; linear: W_h^{T−t}" },
      { "label": "memory horizon", "expr": "the first t with |h_t| < 0.01·|x₁|;  linear: t ≈ 1 + log(0.01)/log|W_h|" }
    ],
    "computation": [
      "Default (T = 20, W_h = 0.5, tanh): h₁ = tanh(1) = 0.7616, h₂ = tanh(0.3808) = 0.3634, then 0.1797, 0.0896, 0.0448, 0.0224, 0.0112, 0.0056 — below 1 % at step 8, the memory horizon.",
      "Same with the linear cell: 1, 0.5, 0.25, 0.125, 0.0625, 0.0313, 0.0156, 0.0078 — also step 8 (0.5⁷ = 0.0078 < 0.01, 0.5⁶ = 0.0156 is not).",
      "Gradient at the default: ∂h₂₀/∂h₁ = 1.58 × 10⁻⁶ for tanh (19 factors, mean factor 0.495 — slightly below W_h because f′ < 1 at the first steps) and 0.5¹⁹ = 1.91 × 10⁻⁶ for linear. Ten steps back it is 9.77 × 10⁻⁴ for both, one step back exactly 0.5.",
      "W_h = 1.5, linear: h₂₀ = 1.5¹⁹ = 2.22 × 10³ and ∂h₂₀/∂h₁ is the same number; at T = 40 it is 7.37 × 10⁶ — off the top of the 10⁴ axis, which the chart says with «clipped».",
      "W_h = 1.5, tanh: h rises 0.7616, 0.8152, 0.8405, … and settles at 0.8586 (no horizon); f′ = 1 − 0.8586² = 0.263, factor per step 0.394, ∂h₂₀/∂h₁ = 3.22 × 10⁻⁸ and ∂h₄₀/∂h₁ = 2.66 × 10⁻¹⁶.",
      "W_h = 1.0: linear keeps h_t = 1 and every gradient = 1.00; tanh decays slowly (h₂₀ = 0.262, no horizon within 20 steps) with ∂h₂₀/∂h₁ = 3.84 × 10⁻² — still shrinking, because f′ < 1 everywhere.",
      "W_h = 0.9, linear: no horizon within T = 20 (h₂₀ = 0.135) — the horizon would be step 45; the gradient 0.9¹⁹ = 0.135 is still usable. The useful range of a plain RNN is this narrow band just under 1.",
      "W_h = 2.0, tanh: h saturates at 0.9575 by step 5 and ∂h₂₀/∂h₁ = 4.14 × 10⁻¹⁵ — the most saturated cell vanishes fastest, although its state looks the most «alive»."
    ],
    "how_to_use": [
      { "control": "Sequence length T", "text": "5–40 steps. Lengthening the sequence does not change the early trace; it adds more factors to ∂h_T/∂h₁, so the left end of the lower line drops (or rises) further." },
      { "control": "Recurrent weight W_h", "text": "0.1–2.0 in steps of 0.05. Cross 1.0 slowly: the lower line tilts from falling to flat to rising (linear), or from falling to a shallower fall (tanh) — it never rises with tanh." },
      { "control": "Activation", "text": "«linear» (f = identity, f′ = 1) makes both charts pure geometric sequences and the log plot an exact straight line; «tanh» adds the saturation factor f′ = 1 − h²." },
      { "control": "Inject pulse", "text": "puts x₁ = 1 (then zeros) and recomputes; on first load the pulse is already in. Without it the trace is all zeros and the gradient is computed at h = 0, where f′ = 1." },
      { "control": "Reset", "text": "back to T = 20, W_h = 0.5, tanh, pulse injected." },
      { "control": "bars and dots", "text": "hover a bar for the exact h_t, a dot for the exact ∂h_T/∂h_t; the dashed gold line is the memory horizon, bars beyond it are dimmed." },
      { "control": "readout", "text": "the three fixed constants, the horizon step with the value that crossed 1 %, ∂h_T/∂h₁ in scientific notation with the number of factors and their geometric mean, and a one-line verdict: vanishing, exploding, saturating or the W_h = 1 knife edge." }
    ],
    "notice": [
      "The lower chart is a straight line in the linear case: a product of equal factors is a power, and a power is a line on a log axis. Its slope is log₁₀ W_h per step.",
      "The horizon with W_h = 0.5 is step 8 for both activations — the pulse is already below 1 % after 7 multiplications, long before any sequence of interest ends.",
      "With tanh the state never explodes but the gradient always vanishes for large W_h: saturation (h → 0.86 at W_h = 1.5) is the same thing as a tiny f′.",
      "The only setting with a constant trace and constant gradient is linear with W_h = 1.00 — one tick to either side and it is 0.95¹⁹ = 0.38 or 1.05¹⁹ = 2.5 by step 20.",
      "Longer T never helps: it only adds factors. Whatever reaches step 20 from step 1 reaches step 40 squared."
    ],
    "misconceptions": [
      { "myth": "The gradient vanishes because the network is deep in layers.", "truth": "here there is one unit and one weight; it vanishes because the same factor W_h·f′ is applied once per time step and T − t such factors multiply. Depth in time is what does it." },
      { "myth": "Pick W_h = 1 and the memory problem is gone.", "truth": "only for a linear cell, and only exactly; a tanh cell at W_h = 1 still has f′ < 1 at every step (∂h₂₀/∂h₁ = 0.038), and in a real network W_h is a matrix that training keeps moving." },
      { "myth": "tanh prevents exploding gradients, so it fixes the problem.", "truth": "it bounds the state, not the gradient; a saturated unit has f′ ≈ 0, so W_h = 1.5 with tanh gives ∂h₂₀/∂h₁ ≈ 3 × 10⁻⁸ — vanishing faster than W_h = 0.5 does." },
      { "myth": "Gradient clipping restores long memory.", "truth": "clipping caps the exploding side only; it cannot make a 10⁻⁶ gradient larger. Keeping a signal alive across many steps needs a path whose factor is 1 by construction — the cell state of an LSTM." }
    ],
    "links": [
      { "id": "of-rnn-unrolled", "text": "the chain this widget takes apart: the same W_x, W_h at every step, the hidden state carried forward — there the pulse 1, 0, 0, 0, 0 gave h = 0.76, 0.36, 0.18, 0.09, 0.04." },
      { "id": "of-backprop-step", "text": "the chain rule in one layer, with the 1 − a² derivative of tanh — the single link that is multiplied T − t times here." },
      { "id": "of-lstm-gates", "text": "next part: a forget gate at 1 and an input gate at 0 copy the cell state unchanged for any number of steps — a per-step factor of exactly 1, learned instead of hoped for." }
    ]
  },
  "ru": {
    "summary": "`of-rnn-unrolled` показал, что скрытое состояние h_t зависит от каждого более раннего входа через цепочку h_{t−1}, h_{t−2}, …. Этот виджет спрашивает, как долго эта зависимость живёт. Один импульс x₁ = 1 входит в ячейку с одним нейроном h_t = f(x_t + W_h·h_{t−1}), за ним идут нули, поэтому след h₁ … h_T — это память об одном событии. Под ним на логарифмической шкале нарисован градиент ∂h_T/∂h_t — насколько изменилось бы последнее состояние, если слегка сдвинуть состояние t: это произведение T − t множителей W_h·f′ за шаг, то есть экспонента от разрыва. При W_h = 0.5 по умолчанию след опускается ниже 1 % к шагу 8, а ∂h₂₀/∂h₁ ≈ 1.6 × 10⁻⁶; при W_h = 1.5 с линейной ячейкой он достигает 2.2 × 10³. Ни один вес не держит сигнал живым и ограниченным надолго — эту задачу решают вентили `of-lstm-gates`.",
    "concept": [
      "**Один импульс — один след.** При W_x = 1, b = 0, h₀ = 0 и входе 1, 0, 0, … ячейка вычисляет h₁ = f(1), а затем h_t = f(W_h·h_{t−1}): каждое следующее состояние — лишь эхо импульса, поэтому столбики читаются напрямую как «что осталось от шага 1 через t шагов».",
      "**Градиент — произведение.** По правилу цепочки ∂h_T/∂h_t = ∂h_T/∂h_{T−1} · ∂h_{T−1}/∂h_{T−2} · … · ∂h_{t+1}/∂h_t, и каждое звено равно ∂h_k/∂h_{k−1} = W_h·f′(z_k). Значит градиент от шага T назад к шагу t — произведение T − t множителей с одним и тем же W_h в каждом звене, потому что веса общие.",
      "**Экспонента от разрыва.** Произведение n одинаковых множителей r равно rⁿ. Если r < 1, оно затухает (0.5¹⁹ ≈ 1.9 × 10⁻⁶); если r > 1 — взрывается (1.5¹⁹ ≈ 2.2 × 10³). На логарифмической оси rⁿ — прямая n·log r, поэтому нижний график в линейном случае — прямая, падающая или растущая.",
      "**Затухание (|W_h| < 1).** Сигнал и градиент убывают геометрически. «Горизонт памяти» отмечает первый шаг, где |h_t| < 1 % импульса: при W_h = 0.5 это шаг 8 и для tanh, и для линейной ячейки (|h₈| = 0.0056 и 0.0078). Обучение после этого не может связать выход со входом дальше нескольких шагов назад — сигнал ошибки, который до него доходит, численно равен нулю.",
      "**Взрыв (|W_h| > 1, линейная).** Каждый шаг умножает на W_h; состояние уходит за пределы графика, градиент растёт до 10³ к шагу 20 и до 7 × 10⁶ к шагу 40. В реальной сети это выглядит как скачок функции потерь в NaN; обычная заплатка — обрезка градиента, которая ограничивает норму, но не возвращает память.",
      "**tanh насыщается — и всё равно затухает.** С tanh состояние взорваться не может: при W_h = 1.5 оно останавливается на h ≈ 0.859. Но насыщенный tanh плоский, f′ = 1 − h² ≈ 0.263, так что множитель за шаг W_h·f′ ≈ 0.394 < 1 и градиент всё равно затухает (∂h₂₀/∂h₁ ≈ 3.2 × 10⁻⁸). Больший W_h насыщает сильнее: при W_h = 2.0 множитель ещё меньше и ∂h₂₀/∂h₁ ≈ 4 × 10⁻¹⁵. Только линейная ячейка ровно при W_h = 1 держит и сигнал, и градиент равными 1 — лезвие ножа, а не конструкция."
    ],
    "formulas": [
      { "label": "ячейка", "expr": "h_t = f(W_x·x_t + W_h·h_{t−1} + b),  здесь W_x = 1, b = 0, h₀ = 0, x = (1, 0, 0, …)" },
      { "label": "одно звено", "expr": "∂h_k/∂h_{k−1} = W_h·f′(z_k),  f′ = 1 (линейная),  f′ = 1 − h_k² (tanh)" },
      { "label": "градиент через разрыв", "expr": "∂h_T/∂h_t = Π_{k=t+1..T} W_h·f′(z_k)  — T − t множителей; линейная: W_h^{T−t}" },
      { "label": "горизонт памяти", "expr": "первый t, при котором |h_t| < 0.01·|x₁|;  линейная: t ≈ 1 + log(0.01)/log|W_h|" }
    ],
    "computation": [
      "По умолчанию (T = 20, W_h = 0.5, tanh): h₁ = tanh(1) = 0.7616, h₂ = tanh(0.3808) = 0.3634, далее 0.1797, 0.0896, 0.0448, 0.0224, 0.0112, 0.0056 — ниже 1 % на шаге 8, это горизонт памяти.",
      "То же с линейной ячейкой: 1, 0.5, 0.25, 0.125, 0.0625, 0.0313, 0.0156, 0.0078 — тоже шаг 8 (0.5⁷ = 0.0078 < 0.01, а 0.5⁶ = 0.0156 — нет).",
      "Градиент по умолчанию: ∂h₂₀/∂h₁ = 1.58 × 10⁻⁶ для tanh (19 множителей, средний множитель 0.495 — чуть меньше W_h, потому что f′ < 1 на первых шагах) и 0.5¹⁹ = 1.91 × 10⁻⁶ для линейной. На десять шагов назад — 9.77 × 10⁻⁴ в обоих случаях, на один шаг назад — ровно 0.5.",
      "W_h = 1.5, линейная: h₂₀ = 1.5¹⁹ = 2.22 × 10³, и ∂h₂₀/∂h₁ — то же число; при T = 40 это 7.37 × 10⁶ — выше верха оси 10⁴, о чём график говорит пометкой «обрезано».",
      "W_h = 1.5, tanh: h растёт 0.7616, 0.8152, 0.8405, … и останавливается на 0.8586 (горизонта нет); f′ = 1 − 0.8586² = 0.263, множитель за шаг 0.394, ∂h₂₀/∂h₁ = 3.22 × 10⁻⁸, а ∂h₄₀/∂h₁ = 2.66 × 10⁻¹⁶.",
      "W_h = 1.0: линейная ячейка держит h_t = 1 и каждый градиент = 1.00; tanh затухает медленно (h₂₀ = 0.262, горизонта в пределах 20 шагов нет) с ∂h₂₀/∂h₁ = 3.84 × 10⁻² — всё равно уменьшается, потому что f′ < 1 везде.",
      "W_h = 0.9, линейная: горизонта в пределах T = 20 нет (h₂₀ = 0.135) — он был бы на шаге 45; градиент 0.9¹⁹ = 0.135 ещё пригоден. Полезный диапазон простой RNN — вот эта узкая полоса чуть ниже 1.",
      "W_h = 2.0, tanh: h насыщается на 0.9575 к шагу 5, и ∂h₂₀/∂h₁ = 4.14 × 10⁻¹⁵ — самая насыщенная ячейка затухает быстрее всех, хотя её состояние выглядит самым «живым»."
    ],
    "how_to_use": [
      { "control": "Длина последовательности T", "text": "5–40 шагов. Удлинение не меняет начало следа; оно добавляет множители в ∂h_T/∂h₁, поэтому левый конец нижней линии опускается (или поднимается) дальше." },
      { "control": "Рекуррентный вес W_h", "text": "0.1–2.0 с шагом 0.05. Переходите через 1.0 медленно: нижняя линия наклоняется от падающей к плоской и к растущей (линейная) или от падающей к более пологому падению (tanh) — с tanh она никогда не растёт." },
      { "control": "Активация", "text": "«линейная» (f — тождественная, f′ = 1) делает оба графика чистыми геометрическими прогрессиями, а лог. график — точной прямой; «tanh» добавляет множитель насыщения f′ = 1 − h²." },
      { "control": "Подать импульс", "text": "ставит x₁ = 1 (дальше нули) и пересчитывает; при первой загрузке импульс уже подан. Без него след состоит из нулей, а градиент считается при h = 0, где f′ = 1." },
      { "control": "Сброс", "text": "обратно к T = 20, W_h = 0.5, tanh, импульс подан." },
      { "control": "столбики и точки", "text": "наведите на столбик — точное h_t, на точку — точное ∂h_T/∂h_t; пунктирная золотая линия — горизонт памяти, столбики за ним приглушены." },
      { "control": "сводка", "text": "три фиксированные константы, шаг горизонта со значением, пересёкшим 1 %, ∂h_T/∂h₁ в научной записи с числом множителей и их средним геометрическим и вердикт в одну строку: затухание, взрыв, насыщение или лезвие ножа W_h = 1." }
    ],
    "notice": [
      "Нижний график в линейном случае — прямая: произведение одинаковых множителей есть степень, а степень на лог. оси — прямая. Её наклон — log₁₀ W_h за шаг.",
      "Горизонт при W_h = 0.5 — шаг 8 для обеих активаций: импульс опускается ниже 1 % уже после 7 умножений, задолго до конца любой интересной последовательности.",
      "С tanh состояние никогда не взрывается, но при большом W_h градиент всегда затухает: насыщение (h → 0.86 при W_h = 1.5) — это и есть крошечное f′.",
      "Единственная настройка с постоянным следом и постоянным градиентом — линейная при W_h = 1.00; один шаг ползунка в любую сторону — и к шагу 20 это 0.95¹⁹ = 0.38 или 1.05¹⁹ = 2.5.",
      "Большее T никогда не помогает: оно лишь добавляет множители. То, что доходит от шага 1 до шага 20, до шага 40 доходит в квадрате."
    ],
    "misconceptions": [
      { "myth": "Градиент затухает потому, что сеть глубокая по слоям.", "truth": "здесь один нейрон и один вес; он затухает потому, что один и тот же множитель W_h·f′ применяется раз за шаг времени и T − t таких множителей перемножаются. Дело в глубине по времени." },
      { "myth": "Возьмите W_h = 1 — и проблема памяти исчезнет.", "truth": "только для линейной ячейки и только ровно; у tanh при W_h = 1 всё равно f′ < 1 на каждом шаге (∂h₂₀/∂h₁ = 0.038), а в реальной сети W_h — матрица, которую обучение всё время сдвигает." },
      { "myth": "tanh не даёт градиенту взорваться, значит, решает проблему.", "truth": "он ограничивает состояние, а не градиент; у насыщенного нейрона f′ ≈ 0, поэтому W_h = 1.5 с tanh даёт ∂h₂₀/∂h₁ ≈ 3 × 10⁻⁸ — затухает быстрее, чем при W_h = 0.5." },
      { "myth": "Обрезка градиента возвращает долгую память.", "truth": "обрезка ограничивает только взрывающуюся сторону; она не может сделать градиент 10⁻⁶ больше. Чтобы сигнал жил через много шагов, нужен путь с множителем 1 по построению — состояние ячейки LSTM." }
    ],
    "links": [
      { "id": "of-rnn-unrolled", "text": "цепочка, которую этот виджет разбирает: одни и те же W_x, W_h на каждом шаге, скрытое состояние, передаваемое дальше — там импульс 1, 0, 0, 0, 0 дал h = 0.76, 0.36, 0.18, 0.09, 0.04." },
      { "id": "of-backprop-step", "text": "правило цепочки в одном слое с производной tanh 1 − a² — то самое звено, которое здесь умножается T − t раз." },
      { "id": "of-lstm-gates", "text": "следующая часть: вентиль забывания на 1 и входной вентиль на 0 копируют состояние ячейки без изменений любое число шагов — множитель за шаг ровно 1, выученный, а не вымоленный." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-vanishing-gradient" }));
