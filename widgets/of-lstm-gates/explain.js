/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-lstm-gates>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-lstm-gates"] = /* JSON-START */ {
  "id": "of-lstm-gates",
  "concept": "sequence-models",
  "version": "0.1.0",
  "en": {
    "summary": "`of-vanishing-gradient` showed that a plain recurrent cell multiplies whatever it carries by W_h·f′ at every step, so a single pulse is below 1 % after 7 steps and no fixed weight can keep it alive and bounded. This widget shows the fix. One LSTM cell with a single unit is drawn large: the cell state c_t runs across the top as a conveyor, and three sigmoid valves — the forget gate f_t, the input gate i_t and the output gate o_t — decide how much of the old state passes, how much of the candidate c̃_t = tanh(·) is written, and how much of tanh(c_t) is shown as h_t. The gates are themselves tiny neurons reading x_t and h_{t−1} with fixed weights; the learner moves only their biases b_f, b_i, b_o, types a sequence and steps through it. With the default pulse 1, 0, 0, 0, 0, 0 and b_f = 2, b_i = −2, b_o = 1 the cell state goes 0.849, 0.812, 0.774, 0.737, 0.702, 0.668 — still 79 % of its first value after five empty steps — while the plain RNN with W_h = 0.5 on the same sequence goes 0.762, 0.363, 0.180, 0.090, 0.045, 0.022 and keeps 3 %. Push b_f to 4 and b_i to −4 and the state is copied almost unchanged (0.482 → 0.464, 96 %): the per-step factor is now f_t ≈ 0.985, learned, not a weight the network has to hit exactly.",
    "concept": [
      "**A second state, carried on a conveyor.** A plain RNN has one state h_t that is both its memory and its output, and every step pushes it through tanh(W_h·…). The LSTM adds a cell state c_t that is never squashed: along the top line the only operations are a multiplication by f_t and an addition of i_t·c̃_t. Nothing on that path has to go through tanh, so nothing on that path has to shrink.",
      "**Gates are small neurons.** Each gate is σ(W·x_t + U·h_{t−1} + b) — exactly the `of-single-neuron` with a sigmoid, reading the current input and the previous output. Its value in (0, 1) is a valve setting: 0 closed, 1 open. Here the weights are fixed (W_f = −1, W_i = 4, W_o = 0.5, W_c = 2; every U = 0.5; b_c = 0) so that the three bias sliders alone open and close the valves, and so that every number stays readable.",
      "**Forget gate: how much of the old state survives.** c_t = f_t·c_{t−1} + …. With b_f = 2 and x_t = 0 the gate reads σ(2 + 0.5·h_{t−1}) ≈ 0.905, so 90 % of the state survives each step — the default decay you see. With b_f = 4 it is 0.985; with b_f = −4 it is 0.018 and the state is wiped, which is exactly what the plain RNN does to its own h_t.",
      "**Input gate: when to write.** c_t = … + i_t·c̃_t. The candidate c̃_t = tanh(2·x_t + 0.5·h_{t−1}) is what the cell would like to store; the input gate says how much of it gets in. With W_i = 4 and b_i = −2 the gate is 0.881 at the pulse (x = 1) but only ≈ 0.15 on the zeros that follow: the pulse is written, the silence is mostly not. At b_i = −4 the pulse still gets in at 0.500 while the zeros are shut out at 0.021.",
      "**Output gate: show or hide.** h_t = o_t·tanh(c_t). The output gate decides how much of the stored value the rest of the network sees, without touching the store. With b_o = −4, o_t ≈ 0.018 and h_t ≈ 0.01 for the whole sequence while c_t still goes 0.849 → 0.455 — the memory is hidden, not destroyed; push b_o to 4 and o_t = 0.985 reveals it again.",
      "**Why the gradient survives.** Through the conveyor ∂c_t/∂c_{t−1} = f_t: a factor the network sets per step by a gate, not W_h·f′ fixed by the weights. A gate near 1 gives a factor near 1 for as many steps as the gate stays open — the «constant error carousel». GRU does the same trick with two gates instead of three and no separate cell state. Both do not make long memory free; they make it learnable."
    ],
    "formulas": [
      { "label": "forget gate", "expr": "f_t = σ(W_f·x_t + U_f·h_{t−1} + b_f),  W_f = −1, U_f = 0.5" },
      { "label": "input gate", "expr": "i_t = σ(W_i·x_t + U_i·h_{t−1} + b_i),  W_i = 4, U_i = 0.5" },
      { "label": "output gate", "expr": "o_t = σ(W_o·x_t + U_o·h_{t−1} + b_o),  W_o = 0.5, U_o = 0.5" },
      { "label": "candidate", "expr": "c̃_t = tanh(W_c·x_t + U_c·h_{t−1} + b_c),  W_c = 2, U_c = 0.5, b_c = 0" },
      { "label": "cell state", "expr": "c_t = f_t·c_{t−1} + i_t·c̃_t,  c_0 = 0  — the conveyor: one multiply, one add, no squashing" },
      { "label": "output", "expr": "h_t = o_t·tanh(c_t),  h_0 = 0;  plain RNN for comparison: h_t = tanh(x_t + 0.5·h_{t−1})" }
    ],
    "computation": [
      "Default (pulse 1, 0, 0, 0, 0, 0; b_f = 2, b_i = −2, b_o = 1), step 1: f₁ = σ(−1·1 + 0 + 2) = σ(1.00) = 0.731, i₁ = σ(4·1 + 0 − 2) = σ(2.00) = 0.881, o₁ = σ(0.5 + 1) = σ(1.50) = 0.818, c̃₁ = tanh(2.00) = 0.964; c₁ = 0.731·0 + 0.881·0.964 = 0.849, h₁ = 0.818·tanh(0.849) = 0.818·0.691 = 0.565.",
      "Step 2 (x₂ = 0, h₁ = 0.565): f₂ = σ(0.5·0.565 + 2) = σ(2.28) = 0.907, i₂ = σ(0.28 − 2) = σ(−1.72) = 0.152, c̃₂ = tanh(0.28) = 0.275; c₂ = 0.907·0.849 + 0.152·0.275 = 0.812, o₂ = σ(1.28) = 0.783, h₂ = 0.783·tanh(0.812) = 0.525.",
      "Cell state over the six steps: 0.849, 0.812, 0.774, 0.737, 0.702, 0.668 (79 % left); h_t: 0.565, 0.525, 0.506, 0.488, 0.470, 0.452. Plain RNN (W_x = 1, W_h = 0.5, b = 0) on the same input: 0.762, 0.363, 0.180, 0.090, 0.045, 0.022 (3 % left). Same pulse, same six steps.",
      "At rest (t = 0, x = 0, h₀ = 0) the valves show their bias alone: f = σ(2) = 0.881, i = σ(−2) = 0.119, o = σ(1) = 0.731 — move a slider before stepping and the fill changes live.",
      "«The cell remembers» — b_f = 4, b_i = −4, b_o = 1: at the pulse i₁ = σ(4 − 4) = 0.500, c₁ = 0.500·0.964 = 0.482; afterwards f = 0.985 and i = 0.021–0.022, so c goes 0.482, 0.479, 0.475, 0.471, 0.468, 0.464 — 96 % after five steps, 95 % (0.457) after seven on an 8-step sequence. h_t ≈ 0.37 → 0.33.",
      "«Wiped like the RNN» — b_f = −4: f₂ = σ(−3.72) = 0.024, f₃ … = 0.018; c goes 0.849, 0.062, 0.004, 0.000 — gone in three steps, faster than the plain RNN's 0.5 per step.",
      "«Hidden, not destroyed» — b_o = −4 (b_f = 2, b_i = −2): o₁ = σ(−3.50) = 0.029, then 0.018; h_t = 0.020, 0.012, 0.011, 0.010, 0.009, 0.008 — but c_t = 0.849, 0.750, 0.662, 0.584, 0.515, 0.455 is still there (54 %). The decay is a little faster than the default because h ≈ 0 no longer feeds the forget gate through U_f.",
      "«Always write» — b_i = 2 (b_f = 2): i_t = 0.998 at the pulse and ≈ 0.91 on the zeros, so the candidate c̃_t = tanh(0.5·h_{t−1}) ≈ 0.3 is added every step and c grows 0.962, 1.143, 1.323, 1.508, 1.693, 1.873 — the state is being rewritten, not remembered. A negative pulse later in the sequence (1, 0, 0, −1, 0, 0 at the defaults) gives c̃₄ = tanh(−1.75) = −0.941 but i₄ = σ(−5.75) = 0.003, so c₄ = 0.742 barely moves: with W_i = 4 the input gate opens only for positive inputs."
    ],
    "how_to_use": [
      { "control": "Sequence x_1 … x_T", "text": "4–8 numbers in [−1, 1], comma or space separated; the default is one pulse followed by five zeros. Every taken step is recomputed live when the text changes." },
      { "control": "b_f (forget-gate bias)", "text": "−4 … 4. Around 2 the state leaks about 10 % per step; at 4 it is copied (f ≈ 0.985); at −4 it is wiped (f ≈ 0.018) and the cell behaves like the plain RNN on the right." },
      { "control": "b_i (input-gate bias)", "text": "−4 … 4. With W_i = 4 a pulse x = 1 always opens the gate more than a zero does: at −2 it is 0.881 vs ≈ 0.15, at −4 it is 0.500 vs 0.021. Positive values keep the gate open on zeros too and the state is overwritten every step." },
      { "control": "b_o (output-gate bias)", "text": "−4 … 4. Scales h_t = o_t·tanh(c_t) without touching c_t: at −4 the blue h_t bars vanish while the gold c_t bars stay; at 4 nearly the whole tanh(c_t) is shown." },
      { "control": "Step", "text": "feeds the next x_t through the cell; the diagram shows that step's gate values, the readout its six equations with the numbers substituted, and the trace below gains one more pair of bars." },
      { "control": "Play", "text": "steps automatically about every 0.7 s until the end of the sequence (becomes «Pause» while running); pressing it at the end restarts from step 0." },
      { "control": "Reset", "text": "back to the default sequence and biases, step 0 — the resting valves f = 0.881, i = 0.119, o = 0.731." },
      { "control": "diagram and trace", "text": "hover a gate for its exact σ(z), a bar for the exact c_t, h_t or plain-RNN h_t; bars for steps not yet taken are dimmed. The left trace is the LSTM (gold c_t, blue h_t), the right one the plain RNN h_t on the same sequence." }
    ],
    "notice": [
      "Same pulse, same six steps: the LSTM cell state keeps 79 % of it at the default biases and the plain RNN keeps 3 %. The difference is not a bigger weight — it is a path (the conveyor) with no tanh on it and a per-step factor set by a gate.",
      "With b_f = 4 and b_i = −4 the state goes 0.482 → 0.464 over five steps: the forget gate at 0.985 is the «per-step factor of exactly 1» that `of-vanishing-gradient` could only reach on the knife edge W_h = 1, linear — here it is one bias away and stable.",
      "With b_f = −4 the LSTM forgets faster than the plain RNN (0.849, 0.062, 0.004, …). Gates do not force memory; they make it a choice.",
      "The output gate never changes c_t: at b_o = −4 the gold bars are unchanged while the blue ones disappear. Memory and output are two different things in an LSTM — in a plain RNN they are the same number h_t.",
      "The gates read x_t: at the default b_i = −2 the input gate is 0.881 for the pulse and ≈ 0.15 for a zero — the same cell writes on signal and holds on silence, with no change of weights between the two."
    ],
    "misconceptions": [
      { "myth": "An LSTM remembers everything forever.", "truth": "it remembers what its gates let through: at b_f = −4 the state is gone in three steps, and even at the default b_f = 2 it leaks 10 % per step. Long memory is available, not automatic." },
      { "myth": "The forget gate at 1 means «forget everything».", "truth": "the opposite — f_t multiplies the OLD state, so f_t = 1 keeps all of it and f_t = 0 erases it. The name says what the gate controls, not what the value 1 does." },
      { "myth": "The hidden state h_t is the memory.", "truth": "in an LSTM the memory is c_t; h_t = o_t·tanh(c_t) is a gated, squashed view of it. At b_o = −4 the cell holds c_t ≈ 0.85 → 0.45 while h_t ≈ 0.01 — the memory is intact and invisible." },
      { "myth": "The gates are extra switches set by hand.", "truth": "each gate is a neuron σ(W·x_t + U·h_{t−1} + b) whose weights are learned like any other; here only the biases are exposed so you can see what a learned setting would do. Pushing b_f up is what training does when a task needs long memory." }
    ],
    "links": [
      { "id": "of-vanishing-gradient", "text": "previous part: why the plain cell cannot hold the pulse — the per-step factor W_h·f′ multiplies T − t times; with W_h = 0.5 the pulse is below 1 % at step 8, where the LSTM here keeps 79 % at step 6." },
      { "id": "of-rnn-unrolled", "text": "the plain RNN cell drawn on the right of the trace, h_t = tanh(x_t + 0.5·h_{t−1}) — one state that is both memory and output." },
      { "id": "of-single-neuron", "text": "each gate is this neuron with a sigmoid: weighted inputs x_t and h_{t−1}, a bias, a squashing to (0, 1)." }
    ]
  },
  "ru": {
    "summary": "`of-vanishing-gradient` показал, что простая рекуррентная ячейка умножает всё, что несёт, на W_h·f′ на каждом шаге, поэтому одиночный импульс опускается ниже 1 % через 7 шагов, и никакой фиксированный вес не удержит его живым и ограниченным. Этот виджет показывает решение. Одна ячейка LSTM с одним нейроном нарисована крупно: состояние ячейки c_t идёт поверху как конвейер, а три сигмоидных вентиля — забывания f_t, входа i_t и выхода o_t — решают, сколько старого состояния пройдёт, сколько кандидата c̃_t = tanh(·) будет записано и сколько от tanh(c_t) будет показано как h_t. Вентили сами по себе — крошечные нейроны, читающие x_t и h_{t−1} с фиксированными весами; ученик двигает только их смещения b_f, b_i, b_o, вводит последовательность и идёт по ней шагами. При импульсе 1, 0, 0, 0, 0, 0 по умолчанию и b_f = 2, b_i = −2, b_o = 1 состояние ячейки идёт 0.849, 0.812, 0.774, 0.737, 0.702, 0.668 — после пяти пустых шагов остаётся 79 % первого значения, — тогда как простая RNN с W_h = 0.5 на той же последовательности даёт 0.762, 0.363, 0.180, 0.090, 0.045, 0.022 и сохраняет 3 %. Поставьте b_f = 4 и b_i = −4 — и состояние копируется почти без изменений (0.482 → 0.464, 96 %): множитель за шаг теперь f_t ≈ 0.985, выученный, а не вес, в который сети нужно попасть точно.",
    "concept": [
      "**Второе состояние на конвейере.** У простой RNN одно состояние h_t — одновременно память и выход, и каждый шаг прогоняет его через tanh(W_h·…). LSTM добавляет состояние ячейки c_t, которое никогда не сжимается: на верхней линии только умножение на f_t и прибавление i_t·c̃_t. Ничто на этом пути не проходит через tanh, значит ничто на этом пути не обязано уменьшаться.",
      "**Вентили — маленькие нейроны.** Каждый вентиль — это σ(W·x_t + U·h_{t−1} + b): ровно `of-single-neuron` с сигмоидой, читающий текущий вход и предыдущий выход. Его значение в (0, 1) — положение крана: 0 закрыт, 1 открыт. Здесь веса фиксированы (W_f = −1, W_i = 4, W_o = 0.5, W_c = 2; все U = 0.5; b_c = 0), чтобы одни лишь три ползунка смещений открывали и закрывали краны и чтобы каждое число оставалось читаемым.",
      "**Вентиль забывания: сколько старого состояния выживает.** c_t = f_t·c_{t−1} + …. При b_f = 2 и x_t = 0 вентиль равен σ(2 + 0.5·h_{t−1}) ≈ 0.905, так что 90 % состояния переживают каждый шаг — то самое затухание по умолчанию. При b_f = 4 это 0.985; при b_f = −4 — 0.018, и состояние стирается, ровно как простая RNN поступает со своим h_t.",
      "**Входной вентиль: когда записывать.** c_t = … + i_t·c̃_t. Кандидат c̃_t = tanh(2·x_t + 0.5·h_{t−1}) — то, что ячейка хотела бы сохранить; входной вентиль решает, сколько из этого попадёт внутрь. При W_i = 4 и b_i = −2 вентиль равен 0.881 на импульсе (x = 1), но лишь ≈ 0.15 на последующих нулях: импульс записывается, тишина — почти нет. При b_i = −4 импульс всё ещё проходит на 0.500, а нули отсекаются на 0.021.",
      "**Выходной вентиль: показать или спрятать.** h_t = o_t·tanh(c_t). Выходной вентиль решает, какую долю сохранённого значения увидит остальная сеть, не трогая само хранилище. При b_o = −4 o_t ≈ 0.018 и h_t ≈ 0.01 на всей последовательности, а c_t по-прежнему идёт 0.849 → 0.455 — память спрятана, а не уничтожена; поставьте b_o = 4, и o_t = 0.985 снова её откроет.",
      "**Почему градиент выживает.** Через конвейер ∂c_t/∂c_{t−1} = f_t: множитель, который сеть задаёт на каждом шаге вентилем, а не W_h·f′, зашитый в веса. Вентиль около 1 даёт множитель около 1 столько шагов, сколько он открыт — «карусель постоянной ошибки». GRU делает тот же трюк с двумя вентилями вместо трёх и без отдельного состояния ячейки. Ни тот, ни другой не делают долгую память бесплатной — они делают её обучаемой."
    ],
    "formulas": [
      { "label": "вентиль забывания", "expr": "f_t = σ(W_f·x_t + U_f·h_{t−1} + b_f),  W_f = −1, U_f = 0.5" },
      { "label": "входной вентиль", "expr": "i_t = σ(W_i·x_t + U_i·h_{t−1} + b_i),  W_i = 4, U_i = 0.5" },
      { "label": "выходной вентиль", "expr": "o_t = σ(W_o·x_t + U_o·h_{t−1} + b_o),  W_o = 0.5, U_o = 0.5" },
      { "label": "кандидат", "expr": "c̃_t = tanh(W_c·x_t + U_c·h_{t−1} + b_c),  W_c = 2, U_c = 0.5, b_c = 0" },
      { "label": "состояние ячейки", "expr": "c_t = f_t·c_{t−1} + i_t·c̃_t,  c_0 = 0  — конвейер: одно умножение, одно сложение, без сжатия" },
      { "label": "выход", "expr": "h_t = o_t·tanh(c_t),  h_0 = 0;  простая RNN для сравнения: h_t = tanh(x_t + 0.5·h_{t−1})" }
    ],
    "computation": [
      "По умолчанию (импульс 1, 0, 0, 0, 0, 0; b_f = 2, b_i = −2, b_o = 1), шаг 1: f₁ = σ(−1·1 + 0 + 2) = σ(1.00) = 0.731, i₁ = σ(4·1 + 0 − 2) = σ(2.00) = 0.881, o₁ = σ(0.5 + 1) = σ(1.50) = 0.818, c̃₁ = tanh(2.00) = 0.964; c₁ = 0.731·0 + 0.881·0.964 = 0.849, h₁ = 0.818·tanh(0.849) = 0.818·0.691 = 0.565.",
      "Шаг 2 (x₂ = 0, h₁ = 0.565): f₂ = σ(0.5·0.565 + 2) = σ(2.28) = 0.907, i₂ = σ(0.28 − 2) = σ(−1.72) = 0.152, c̃₂ = tanh(0.28) = 0.275; c₂ = 0.907·0.849 + 0.152·0.275 = 0.812, o₂ = σ(1.28) = 0.783, h₂ = 0.783·tanh(0.812) = 0.525.",
      "Состояние ячейки за шесть шагов: 0.849, 0.812, 0.774, 0.737, 0.702, 0.668 (осталось 79 %); h_t: 0.565, 0.525, 0.506, 0.488, 0.470, 0.452. Простая RNN (W_x = 1, W_h = 0.5, b = 0) на том же входе: 0.762, 0.363, 0.180, 0.090, 0.045, 0.022 (осталось 3 %). Тот же импульс, те же шесть шагов.",
      "В покое (t = 0, x = 0, h₀ = 0) краны показывают одно лишь смещение: f = σ(2) = 0.881, i = σ(−2) = 0.119, o = σ(1) = 0.731 — сдвиньте ползунок до первого шага, и заливка меняется сразу.",
      "«Ячейка помнит» — b_f = 4, b_i = −4, b_o = 1: на импульсе i₁ = σ(4 − 4) = 0.500, c₁ = 0.500·0.964 = 0.482; дальше f = 0.985 и i = 0.021–0.022, так что c идёт 0.482, 0.479, 0.475, 0.471, 0.468, 0.464 — 96 % через пять шагов, 95 % (0.457) через семь на последовательности из 8 шагов. h_t ≈ 0.37 → 0.33.",
      "«Стёрто, как в RNN» — b_f = −4: f₂ = σ(−3.72) = 0.024, f₃ … = 0.018; c идёт 0.849, 0.062, 0.004, 0.000 — исчезает за три шага, быстрее, чем 0.5 за шаг у простой RNN.",
      "«Спрятано, а не уничтожено» — b_o = −4 (b_f = 2, b_i = −2): o₁ = σ(−3.50) = 0.029, затем 0.018; h_t = 0.020, 0.012, 0.011, 0.010, 0.009, 0.008 — но c_t = 0.849, 0.750, 0.662, 0.584, 0.515, 0.455 всё ещё на месте (54 %). Затухание чуть быстрее, чем по умолчанию, потому что h ≈ 0 больше не подпитывает вентиль забывания через U_f.",
      "«Писать всегда» — b_i = 2 (b_f = 2): i_t = 0.998 на импульсе и ≈ 0.91 на нулях, так что кандидат c̃_t = tanh(0.5·h_{t−1}) ≈ 0.3 прибавляется каждый шаг и c растёт 0.962, 1.143, 1.323, 1.508, 1.693, 1.873 — состояние переписывается, а не запоминается. Отрицательный импульс позже в последовательности (1, 0, 0, −1, 0, 0 при настройках по умолчанию) даёт c̃₄ = tanh(−1.75) = −0.941, но i₄ = σ(−5.75) = 0.003, поэтому c₄ = 0.742 почти не сдвигается: при W_i = 4 входной вентиль открывается только на положительные входы."
    ],
    "how_to_use": [
      { "control": "Последовательность x_1 … x_T", "text": "4–8 чисел в [−1, 1] через запятую или пробел; по умолчанию — один импульс и пять нулей. Все сделанные шаги пересчитываются сразу при изменении текста." },
      { "control": "b_f (смещение вентиля забывания)", "text": "−4 … 4. Около 2 состояние теряет примерно 10 % за шаг; при 4 оно копируется (f ≈ 0.985); при −4 стирается (f ≈ 0.018), и ячейка ведёт себя как простая RNN справа." },
      { "control": "b_i (смещение входного вентиля)", "text": "−4 … 4. При W_i = 4 импульс x = 1 всегда открывает вентиль сильнее, чем ноль: при −2 это 0.881 против ≈ 0.15, при −4 — 0.500 против 0.021. Положительные значения держат вентиль открытым и на нулях, и состояние переписывается каждый шаг." },
      { "control": "b_o (смещение выходного вентиля)", "text": "−4 … 4. Масштабирует h_t = o_t·tanh(c_t), не трогая c_t: при −4 синие столбики h_t исчезают, а золотые c_t остаются; при 4 показывается почти весь tanh(c_t)." },
      { "control": "Шаг", "text": "пропускает следующий x_t через ячейку; схема показывает значения вентилей этого шага, сводка — его шесть уравнений с подставленными числами, а след внизу получает ещё одну пару столбиков." },
      { "control": "Пуск", "text": "шагает автоматически примерно каждые 0.7 с до конца последовательности (во время работы кнопка становится «Пауза»); нажатие в конце запускает заново с шага 0." },
      { "control": "Сброс", "text": "обратно к последовательности и смещениям по умолчанию, шаг 0 — краны в покое f = 0.881, i = 0.119, o = 0.731." },
      { "control": "схема и след", "text": "наведите на вентиль — точное σ(z), на столбик — точное c_t, h_t или h_t простой RNN; столбики ещё не сделанных шагов приглушены. Левый след — LSTM (золотой c_t, синий h_t), правый — h_t простой RNN на той же последовательности." }
    ],
    "notice": [
      "Тот же импульс, те же шесть шагов: состояние ячейки LSTM сохраняет 79 % при смещениях по умолчанию, простая RNN — 3 %. Разница не в большем весе — в пути (конвейере) без tanh и с множителем за шаг, который задаёт вентиль.",
      "При b_f = 4 и b_i = −4 состояние идёт 0.482 → 0.464 за пять шагов: вентиль забывания на 0.985 — это тот «множитель за шаг ровно 1», которого `of-vanishing-gradient` достигал лишь на лезвии ножа W_h = 1, линейная — здесь он в одном смещении и устойчив.",
      "При b_f = −4 LSTM забывает быстрее простой RNN (0.849, 0.062, 0.004, …). Вентили не навязывают память — они делают её выбором.",
      "Выходной вентиль никогда не меняет c_t: при b_o = −4 золотые столбики те же, а синие исчезают. Память и выход в LSTM — разные вещи; в простой RNN это одно и то же число h_t.",
      "Вентили читают x_t: при b_i = −2 по умолчанию входной вентиль равен 0.881 на импульсе и ≈ 0.15 на нуле — одна и та же ячейка записывает на сигнале и держит на тишине без всякой смены весов."
    ],
    "misconceptions": [
      { "myth": "LSTM помнит всё и навсегда.", "truth": "она помнит то, что пропускают вентили: при b_f = −4 состояние исчезает за три шага, и даже при b_f = 2 по умолчанию оно теряет 10 % за шаг. Долгая память доступна, но не автоматична." },
      { "myth": "Вентиль забывания на 1 означает «забыть всё».", "truth": "наоборот — f_t умножает СТАРОЕ состояние, так что f_t = 1 сохраняет его целиком, а f_t = 0 стирает. Название говорит, чем вентиль управляет, а не что делает значение 1." },
      { "myth": "Скрытое состояние h_t — это и есть память.", "truth": "в LSTM память — это c_t; h_t = o_t·tanh(c_t) — её сжатый и отфильтрованный вентилем вид. При b_o = −4 ячейка держит c_t ≈ 0.85 → 0.45, а h_t ≈ 0.01 — память цела и невидима." },
      { "myth": "Вентили — дополнительные переключатели, выставляемые вручную.", "truth": "каждый вентиль — нейрон σ(W·x_t + U·h_{t−1} + b), веса которого обучаются, как и любые другие; здесь наружу выведены только смещения, чтобы было видно, что сделала бы выученная настройка. Поднять b_f — это то, что делает обучение, когда задаче нужна долгая память." }
    ],
    "links": [
      { "id": "of-vanishing-gradient", "text": "предыдущая часть: почему простая ячейка не удерживает импульс — множитель за шаг W_h·f′ умножается T − t раз; при W_h = 0.5 импульс ниже 1 % на шаге 8, тогда как LSTM здесь хранит 79 % на шаге 6." },
      { "id": "of-rnn-unrolled", "text": "простая ячейка RNN, нарисованная справа на следе, h_t = tanh(x_t + 0.5·h_{t−1}) — одно состояние, которое одновременно память и выход." },
      { "id": "of-single-neuron", "text": "каждый вентиль — этот нейрон с сигмоидой: взвешенные входы x_t и h_{t−1}, смещение, сжатие в (0, 1)." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-lstm-gates" }));
