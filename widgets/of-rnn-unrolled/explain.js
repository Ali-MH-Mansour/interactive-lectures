/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-rnn-unrolled>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-rnn-unrolled"] = /* JSON-START */ {
  "id": "of-rnn-unrolled",
  "concept": "sequence-models",
  "version": "0.1.0",
  "en": {
    "summary": "A recurrent network reads a sequence one step at a time. At every step the same cell takes the current input x_t and its own previous output h_{t−1}, and computes h_t = tanh(W_x·x_t + W_h·h_{t−1} + b). That one cell is drawn twice: as a loop (the arrow back into itself is the memory) and unrolled as a chain of identical cells, one per step — the picture every RNN diagram is built on. Type a sequence, press Step, and watch the hidden state travel along the chain: with the default pulse 1, 0, 0, 0, 0 and W_h = 0.5 it goes 0.76 → 0.36 → 0.18 → 0.09 → 0.04 — the memory fades.",
    "concept": [
      "**One step at a time.** The network never sees the whole sequence; at step t it sees x_t and the summary h_{t−1} of everything before it. That is what makes it work on sequences of any length — the cell is the same whether T = 4 or 4 000.",
      "**The cell is a neuron with one extra input.** Compare `of-single-neuron`: inputs × weights, plus bias, through an activation. Here the extra input is the cell's own previous output h_{t−1}, with its own weight W_h — nothing else is new.",
      "**Weight sharing.** W_x, W_h and b are the same numbers in every cell of the chain (the labels repeat in the same colour). Unrolling does not create new parameters; a chain of 8 cells still has three numbers to learn.",
      "**Hidden state = memory.** h_t is the only thing carried from step to step, so h_t depends on every earlier input x_1 … x_t — through h_{t−1}, which depends on h_{t−2}, and so on back to h_0 = 0. Change x_1 and every later h changes.",
      "**Output per step.** This cell emits y_t = h_t at every step (the simplest choice; real models put a second layer on top). A sequence of T inputs gives T outputs.",
      "**Why the pulse fades.** Once the inputs are zero, each step is h_t = tanh(W_h·h_{t−1}): the state is multiplied by W_h and squashed. With |W_h| < 1 it shrinks towards 0 every step; with |W_h| > 1 it grows until tanh holds it near ±1. How fast the memory goes is the subject of `of-vanishing-gradient`."
    ],
    "formulas": [
      { "label": "hidden state", "expr": "h_t = tanh(W_x·x_t + W_h·h_{t−1} + b),  h_0 = 0" },
      { "label": "output", "expr": "y_t = h_t" },
      { "label": "pulse with zero inputs after it", "expr": "h_t = tanh(W_h·h_{t−1}) ≈ W_h·h_{t−1}  (for small h)" },
      { "label": "letters as numbers", "expr": "a → −1, b → −0.92, …, z → 1:  x = −1 + 2·(letter − a)/25" }
    ],
    "computation": [
      "Default: sequence 1, 0, 0, 0, 0; W_x = 1, W_h = 0.5, b = 0. Step 1: h_1 = tanh(1·1 + 0.5·0 + 0) = tanh(1) = 0.76.",
      "Step 2: h_2 = tanh(1·0 + 0.5·0.76 + 0) = tanh(0.38) = 0.36. The input is zero — the only thing feeding the cell is its own previous output.",
      "Steps 3–5: h_3 = tanh(0.5·0.36) = 0.18, h_4 = tanh(0.5·0.18) = 0.09, h_5 = tanh(0.5·0.09) = 0.04. Each step roughly halves the state: 0.76, 0.36, 0.18, 0.09, 0.04 — the pulse from x_1 has faded to 6 % by step 5.",
      "W_h = 1.5, same pulse: 0.76, 0.82, 0.84, 0.85, 0.86 — the state does not fade; it climbs towards the fixed point of h = tanh(1.5·h) and tanh keeps it below 1.",
      "W_h = 1.0: 0.76, 0.64, 0.57, 0.51, 0.47 — still fading, only because tanh(z) < z; without the squashing a weight of exactly 1 would copy the state forever.",
      "W_h = −0.5: 0.76, −0.36, 0.18, −0.09, 0.04 — the same sizes as the default, the sign flipping at every step (the bars alternate colour).",
      "Halve the first input, x_1 = 0.5: 0.46, 0.23, 0.11, 0.06, 0.03 — every later state changed, although only x_1 did. b = 0.5 instead: 0.91, 0.74, 0.70, 0.69, 0.69 — the bias feeds the cell at every step, so the state settles at a non-zero level.",
      "Letters: «hello» → −0.44, −0.68, −0.12, −0.12, 0.12 (h is the 8th letter: −1 + 2·7/25); with the default weights h = −0.41, −0.71, −0.44, −0.33, −0.04."
    ],
    "how_to_use": [
      { "control": "Sequence x_1 … x_T", "text": "4–8 numbers in [−1, 1], comma or space separated; letters a–z are mapped to [−1, 1]. Numbers outside the range are clamped. Editing the sequence recomputes every step already taken." },
      { "control": "W_x", "text": "the input weight, −2…2: how strongly the current input x_t enters the cell. Shown with the same label on every cell's input arrow." },
      { "control": "W_h", "text": "the recurrent weight, −2…2: how much of the previous state h_{t−1} is kept. Below 1 in size the memory fades, above 1 it does not, negative flips the sign each step." },
      { "control": "b", "text": "the bias, −1…1: added at every step, so it sets the level the state settles at when the inputs are zero." },
      { "control": "Step / Play / Reset", "text": "Step feeds the next x_t through the cell and lights that cell; Play runs the remaining steps; Reset returns to h_0 = 0 with every cell dimmed. Sliders act live on all taken steps." },
      { "control": "the loop (left)", "text": "the single cell, showing the last taken step: x_t below, h_t above, the W_h arrow back into itself." },
      { "control": "the chain (right)", "text": "the same cell unrolled, one per step. The bar inside each cell is h_t: length = size, colour = sign. Dimmed cells have not been reached yet; the gold ring is the current step." }
    ],
    "notice": [
      "The W_x and W_h labels are identical on every cell — unrolling the loop repeats the picture, not the parameters.",
      "From step 2 on the input is 0, yet the state is not 0: 0.36, 0.18, 0.09, 0.04 is the memory of x_1 = 1, shrinking by about W_h = 0.5 per step.",
      "Change x_1 (or W_x) and every cell to the right changes; change x_5 and only h_5 changes. Information flows forward only, through h.",
      "Move W_h past 1 and the pulse stops fading (0.76, 0.82, 0.84, 0.85, 0.86 at W_h = 1.5); move it to −0.5 and the bars alternate colour.",
      "The loop and the chain show the same computation — the loop is how the network is stored, the chain is how it runs on one particular sequence."
    ],
    "misconceptions": [
      { "myth": "Each cell of the unrolled chain is a separate layer with its own weights.", "truth": "the chain is one cell drawn T times; W_x, W_h and b are shared. An RNN over 1 000 steps has the same three parameters as over 5." },
      { "myth": "The hidden state h_t only depends on the current input x_t.", "truth": "it depends on every input so far — x_1 reaches h_5 through h_1, h_2, h_3, h_4. With the default weights that influence is 0.76 → 0.04 after five steps: present, but faded." },
      { "myth": "An RNN remembers the whole sequence.", "truth": "it carries one number here (one vector in general), overwritten at every step. What survives is what the weights let through — with |W_h| < 1 it decays geometrically; that is why later models added gates (`of-lstm-gates`)." },
      { "myth": "The output is something different from the hidden state.", "truth": "in this cell y_t = h_t; real models add an output layer, but the state itself is already the network's answer at step t." }
    ],
    "links": [
      { "id": "of-single-neuron", "text": "the same cell without the W_h arrow — inputs × weights + bias through an activation; the RNN cell adds one input, its own previous output." },
      { "id": "of-vanishing-gradient", "text": "how far back the memory reaches: the fading seen here measured per step on a log scale, for any length and any W_h." },
      { "id": "of-lstm-gates", "text": "the cell that fixes the fading: gates decide what to keep in the state instead of a fixed W_h." }
    ]
  },
  "ru": {
    "summary": "Рекуррентная сеть читает последовательность по одному шагу за раз. На каждом шаге одна и та же ячейка берёт текущий вход x_t и свой собственный предыдущий выход h_{t−1} и вычисляет h_t = tanh(W_x·x_t + W_h·h_{t−1} + b). Эта ячейка нарисована дважды: как цикл (стрелка обратно в себя — это память) и развёрнуто — как цепочка одинаковых ячеек, по одной на шаг; из этой картинки строится любая схема RNN. Введите последовательность, нажмите «Шаг» и смотрите, как скрытое состояние идёт по цепочке: при импульсе 1, 0, 0, 0, 0 и W_h = 0.5 по умолчанию оно идёт 0.76 → 0.36 → 0.18 → 0.09 → 0.04 — память затухает.",
    "concept": [
      "**По одному шагу.** Сеть никогда не видит всю последовательность; на шаге t она видит x_t и сводку h_{t−1} всего, что было раньше. Именно поэтому она работает на последовательностях любой длины — ячейка одна и та же при T = 4 и при T = 4 000.",
      "**Ячейка — это нейрон с одним лишним входом.** Сравните с `of-single-neuron`: входы × веса, плюс смещение, через активацию. Здесь лишний вход — собственный предыдущий выход ячейки h_{t−1} со своим весом W_h; больше ничего нового нет.",
      "**Общие веса.** W_x, W_h и b — одни и те же числа в каждой ячейке цепочки (подписи повторяются одним цветом). Развёртка не создаёт новых параметров; у цепочки из 8 ячеек по-прежнему три числа для обучения.",
      "**Скрытое состояние = память.** h_t — единственное, что переносится от шага к шагу, поэтому h_t зависит от всех ранних входов x_1 … x_t — через h_{t−1}, который зависит от h_{t−2}, и так до h_0 = 0. Измените x_1 — изменятся все последующие h.",
      "**Выход на каждом шаге.** Эта ячейка выдаёт y_t = h_t на каждом шаге (простейший вариант; настоящие модели ставят сверху ещё один слой). Последовательность из T входов даёт T выходов.",
      "**Почему импульс затухает.** Когда входы стали нулями, каждый шаг — это h_t = tanh(W_h·h_{t−1}): состояние умножается на W_h и сжимается. При |W_h| < 1 оно с каждым шагом уменьшается к 0; при |W_h| > 1 растёт, пока tanh не удержит его около ±1. Как быстро уходит память — тема `of-vanishing-gradient`."
    ],
    "formulas": [
      { "label": "скрытое состояние", "expr": "h_t = tanh(W_x·x_t + W_h·h_{t−1} + b),  h_0 = 0" },
      { "label": "выход", "expr": "y_t = h_t" },
      { "label": "импульс с нулевыми входами после него", "expr": "h_t = tanh(W_h·h_{t−1}) ≈ W_h·h_{t−1}  (при малых h)" },
      { "label": "буквы как числа", "expr": "a → −1, b → −0.92, …, z → 1:  x = −1 + 2·(буква − a)/25" }
    ],
    "computation": [
      "По умолчанию: последовательность 1, 0, 0, 0, 0; W_x = 1, W_h = 0.5, b = 0. Шаг 1: h_1 = tanh(1·1 + 0.5·0 + 0) = tanh(1) = 0.76.",
      "Шаг 2: h_2 = tanh(1·0 + 0.5·0.76 + 0) = tanh(0.38) = 0.36. Вход нулевой — ячейку питает только её собственный предыдущий выход.",
      "Шаги 3–5: h_3 = tanh(0.5·0.36) = 0.18, h_4 = tanh(0.5·0.18) = 0.09, h_5 = tanh(0.5·0.09) = 0.04. Каждый шаг примерно делит состояние пополам: 0.76, 0.36, 0.18, 0.09, 0.04 — импульс от x_1 к шагу 5 затух до 6 %.",
      "W_h = 1.5, тот же импульс: 0.76, 0.82, 0.84, 0.85, 0.86 — состояние не затухает; оно поднимается к неподвижной точке h = tanh(1.5·h), а tanh держит его ниже 1.",
      "W_h = 1.0: 0.76, 0.64, 0.57, 0.51, 0.47 — всё ещё затухает, только потому что tanh(z) < z; без сжатия вес ровно 1 копировал бы состояние вечно.",
      "W_h = −0.5: 0.76, −0.36, 0.18, −0.09, 0.04 — те же величины, что по умолчанию, но знак меняется на каждом шаге (столбики чередуют цвет).",
      "Уменьшите первый вход вдвое, x_1 = 0.5: 0.46, 0.23, 0.11, 0.06, 0.03 — изменились все последующие состояния, хотя менялся только x_1. b = 0.5 вместо этого: 0.91, 0.74, 0.70, 0.69, 0.69 — смещение питает ячейку на каждом шаге, и состояние оседает на ненулевом уровне.",
      "Буквы: «hello» → −0.44, −0.68, −0.12, −0.12, 0.12 (h — 8-я буква: −1 + 2·7/25); с весами по умолчанию h = −0.41, −0.71, −0.44, −0.33, −0.04."
    ],
    "how_to_use": [
      { "control": "Последовательность x_1 … x_T", "text": "4–8 чисел в [−1, 1] через запятую или пробел; буквы a–z отображаются в [−1, 1]. Числа вне диапазона обрезаются. Правка последовательности пересчитывает все уже сделанные шаги." },
      { "control": "W_x", "text": "вес входа, −2…2: насколько сильно текущий вход x_t входит в ячейку. Подписан одинаково на входной стрелке каждой ячейки." },
      { "control": "W_h", "text": "рекуррентный вес, −2…2: какая часть предыдущего состояния h_{t−1} сохраняется. По модулю меньше 1 — память затухает, больше 1 — нет, отрицательный — знак меняется на каждом шаге." },
      { "control": "b", "text": "смещение, −1…1: прибавляется на каждом шаге и задаёт уровень, на котором оседает состояние при нулевых входах." },
      { "control": "Шаг / Пуск / Сброс", "text": "«Шаг» пропускает следующий x_t через ячейку и подсвечивает её; «Пуск» проходит оставшиеся шаги; «Сброс» возвращает h_0 = 0, все ячейки погашены. Ползунки действуют сразу на все сделанные шаги." },
      { "control": "цикл (слева)", "text": "одна ячейка, показывающая последний сделанный шаг: x_t снизу, h_t сверху, стрелка W_h обратно в себя." },
      { "control": "цепочка (справа)", "text": "та же ячейка развёрнута, по одной на шаг. Столбик внутри ячейки — h_t: длина = величина, цвет = знак. Погашенные ячейки ещё не достигнуты; золотое кольцо — текущий шаг." }
    ],
    "notice": [
      "Подписи W_x и W_h одинаковы на каждой ячейке — развёртка цикла повторяет картинку, а не параметры.",
      "Начиная с шага 2 вход равен 0, но состояние не 0: 0.36, 0.18, 0.09, 0.04 — это память о x_1 = 1, уменьшающаяся примерно на W_h = 0.5 за шаг.",
      "Измените x_1 (или W_x) — изменится каждая ячейка справа; измените x_5 — изменится только h_5. Информация идёт только вперёд, через h.",
      "Переведите W_h за 1 — импульс перестаёт затухать (0.76, 0.82, 0.84, 0.85, 0.86 при W_h = 1.5); поставьте −0.5 — столбики чередуют цвет.",
      "Цикл и цепочка показывают одно и то же вычисление: цикл — как сеть хранится, цепочка — как она работает на одной конкретной последовательности."
    ],
    "misconceptions": [
      { "myth": "Каждая ячейка развёрнутой цепочки — отдельный слой со своими весами.", "truth": "цепочка — это одна ячейка, нарисованная T раз; W_x, W_h и b общие. У RNN на 1 000 шагов те же три параметра, что и на 5." },
      { "myth": "Скрытое состояние h_t зависит только от текущего входа x_t.", "truth": "оно зависит от всех входов до сих пор — x_1 доходит до h_5 через h_1, h_2, h_3, h_4. С весами по умолчанию это влияние — 0.76 → 0.04 за пять шагов: есть, но затухло." },
      { "myth": "RNN помнит всю последовательность.", "truth": "она несёт одно число здесь (в общем случае один вектор), перезаписываемое на каждом шаге. Выживает то, что пропускают веса — при |W_h| < 1 оно убывает геометрически; поэтому позже добавили вентили (`of-lstm-gates`)." },
      { "myth": "Выход — это что-то отличное от скрытого состояния.", "truth": "в этой ячейке y_t = h_t; настоящие модели добавляют выходной слой, но само состояние — уже ответ сети на шаге t." }
    ],
    "links": [
      { "id": "of-single-neuron", "text": "та же ячейка без стрелки W_h — входы × веса + смещение через активацию; ячейка RNN добавляет один вход — свой предыдущий выход." },
      { "id": "of-vanishing-gradient", "text": "как далеко назад достаёт память: затухание, увиденное здесь, измеренное по шагам в логарифмическом масштабе для любой длины и любого W_h." },
      { "id": "of-lstm-gates", "text": "ячейка, которая лечит затухание: вентили решают, что оставить в состоянии, вместо фиксированного W_h." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-rnn-unrolled" }));
