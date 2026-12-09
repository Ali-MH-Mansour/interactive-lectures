/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-gradient-descent-1d>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-gradient-descent-1d"] = /* JSON-START */ {
  "id": "of-gradient-descent-1d",
  "concept": "gradient-descent",
  "version": "0.1.0",
  "en": {
    "summary": "Gradient descent is a way to find a low point of a function without seeing the whole curve: stand somewhere, read the slope under your feet, take a small step downhill, repeat. The slope is the derivative f′(x), the step size is the learning rate η, and the whole algorithm is one line: x ← x − η·f′(x).",
    "concept": [
      "**One number tells you which way is down.** The derivative f′(x) is the slope of the tangent at x. Positive slope means the curve rises to the right, so down is to the left; negative slope means down is to the right. Moving against the sign of f′(x) always goes downhill — locally.",
      "**The step is proportional to the slope.** The move is −η·f′(x). Where the curve is steep the move is long; near a minimum the slope flattens, the moves shrink by themselves and the point settles. Nobody tells the algorithm to slow down; the derivative does it.",
      "**The learning rate η scales every move.** Too small: the point crawls and needs hundreds of steps. Too large: it jumps over the minimum, lands on the other side where the slope points back, and bounces with growing amplitude — divergence. For f(x) = x² the limit is η = 1; for 2.5·x² it is 0.4. The limit depends on how curved the function is, not on the user.",
      "**Descent is local.** The point only ever sees the slope where it stands. On the «two wells» function it slides into whichever well it started above and stops there because the slope is zero — a local minimum, even though a lower well exists. Gradient descent has no way to know that.",
      "**The same idea trains every model.** Replace x by the weights of a model and f by its loss; the update w ← w − η·∂L/∂w is exactly this widget with more dimensions. What you see here in one dimension is what happens to each weight of a neural network."
    ],
    "formulas": [
      { "label": "update", "expr": "x_{k+1} = x_k − η·f′(x_k)" },
      { "label": "tangent at x", "expr": "y = f(x) + f′(x)·(t − x)" },
      { "label": "stability on a parabola", "expr": "f(x) = a·x²:  converges when 0 < η < 1/a, oscillates for ever at η = 1/a, diverges above" }
    ],
    "computation": [
      "Default state: parabola f(x) = x², start x₀ = 2.6, η = 0.3. The slope there is f′(2.6) = 5.2, so the first move is −0.3·5.2 = −1.56 and the new x is 1.04.",
      "Step 2 starts at 1.04 with slope 2.08; the move is −0.624 and x becomes 0.416. Each step multiplies x by (1 − 2η) = 0.4, so the point converges geometrically to 0.",
      "At η = 1 on the parabola x becomes −x every step: the point bounces between 2.6 and −2.6 for ever (the status says «bouncing»). Above 1 the amplitude grows — «diverged».",
      "On the smooth V the slope is ±1 almost everywhere, so the move is always ±η: the point reaches the bottom quickly but then hops across it with a constant stride, never settling unless η is tiny.",
      "The status line classifies what happened: converged (|f′| < 0.001 at the lowest point of the plot), stuck (same test, but a lower point exists elsewhere), bouncing (slopes alternate in sign without shrinking), diverged (|x| > 60)."
    ],
    "how_to_use": [
      { "control": "Step", "text": "press it one step at a time and read the row the table adds: x, f(x), the slope, the move −η·f′(x), the new x. Check that the arrow under the point agrees with the sign of the slope." },
      { "control": "Play", "text": "runs steps until the status settles; watch the trail of fading dots shorten as the slope flattens." },
      { "control": "Learning rate η", "text": "on the parabola try 0.1 (slow), 0.5 (one jump then straight down), 0.9 (bouncing but converging), 1.0 (bouncing for ever), 1.1 (diverging)." },
      { "control": "Function f(x)", "text": "switch to «steep bowl» at the same η = 0.3 — it still converges — then at 0.5 it diverges: the same η can be safe on one function and fatal on another." },
      { "control": "Start x₀", "text": "on «two wells» set η = 0.1 and start at 1.0, then at −1.0: the point ends in different wells (at η = 0.3 from 2.6 it even jumps over the ridge into the other well). On «wavy bowl» small changes of the start land in different dips." },
      { "control": "Show tangent", "text": "hide it once you can predict the step direction from the curve alone." }
    ],
    "notice": [
      "The point moves against the slope, not along the curve: the move is in x, and the new height follows from f.",
      "Steps shrink on their own near a minimum because the slope shrinks — unless the slope does not shrink, as on the V.",
      "The safe range of η depends on the curvature of f, so a learning rate chosen on one problem is not automatically right on another.",
      "A flat slope means «a minimum nearby», not «the minimum»."
    ],
    "misconceptions": [
      { "myth": "Gradient descent finds the lowest point of the function.", "truth": "it finds a point where the slope is zero near where it started; on a function with several dips, which one depends on x₀." },
      { "myth": "A bigger learning rate always gets there faster.", "truth": "only up to the stability limit; beyond it every step overshoots more than the last." },
      { "myth": "The algorithm looks at the whole curve.", "truth": "it only ever evaluates f′ at the current point — one number per step." }
    ],
    "links": [
      { "id": "of-gd-linear-regression", "text": "the same update rule on two parameters (w, b) of a line, driven by real data." },
      { "id": "of-backprop-step", "text": "where the gradient comes from in a neural network — backpropagation computes the f′ that this widget takes for granted." }
    ]
  },
  "ru": {
    "summary": "Градиентный спуск — способ найти низкую точку функции, не видя всей кривой: встать где-то, прочитать наклон под ногами, сделать небольшой шаг вниз, повторить. Наклон — это производная f′(x), размер шага — скорость обучения η, а весь алгоритм умещается в одну строку: x ← x − η·f′(x).",
    "concept": [
      "**Одно число говорит, где «вниз».** Производная f′(x) — наклон касательной в точке x. Положительный наклон значит, что кривая растёт вправо, и «вниз» — влево; отрицательный — «вниз» вправо. Движение против знака f′(x) всегда ведёт вниз — локально.",
      "**Шаг пропорционален наклону.** Сдвиг равен −η·f′(x). Где кривая крутая, сдвиг большой; у минимума наклон выравнивается, сдвиги уменьшаются сами, и точка останавливается. Никто не велит алгоритму замедляться — это делает производная.",
      "**Скорость обучения η масштабирует каждый сдвиг.** Слишком мала — точка ползёт и нуждается в сотнях шагов. Слишком велика — перепрыгивает минимум, попадает на другой склон, где наклон смотрит назад, и прыгает с растущей амплитудой — расходимость. Для f(x) = x² предел η = 1; для 2.5·x² — 0.4. Предел зависит от кривизны функции, а не от пользователя.",
      "**Спуск локален.** Точка видит только наклон там, где стоит. На функции «две ямы» она скатывается в ту яму, над которой начала, и останавливается, потому что наклон равен нулю — локальный минимум, хотя есть яма ниже. Узнать об этом градиентный спуск не может.",
      "**Та же идея обучает любую модель.** Замените x весами модели, а f — её функцией потерь; обновление w ← w − η·∂L/∂w — это тот же виджет, только в большем числе измерений. То, что вы видите здесь в одном измерении, происходит с каждым весом нейронной сети."
    ],
    "formulas": [
      { "label": "обновление", "expr": "x_{k+1} = x_k − η·f′(x_k)" },
      { "label": "касательная в x", "expr": "y = f(x) + f′(x)·(t − x)" },
      { "label": "устойчивость на параболе", "expr": "f(x) = a·x²:  сходится при 0 < η < 1/a, вечно колеблется при η = 1/a, расходится выше" }
    ],
    "computation": [
      "Состояние по умолчанию: парабола f(x) = x², старт x₀ = 2.6, η = 0.3. Наклон там f′(2.6) = 5.2, поэтому первый сдвиг −0.3·5.2 = −1.56, и новый x равен 1.04.",
      "Шаг 2 начинается в 1.04 с наклоном 2.08; сдвиг −0.624, x становится 0.416. Каждый шаг умножает x на (1 − 2η) = 0.4, так что точка сходится к 0 геометрически.",
      "При η = 1 на параболе x каждый шаг превращается в −x: точка вечно прыгает между 2.6 и −2.6 (состояние «прыгает»). Выше 1 амплитуда растёт — «расходится».",
      "На гладкой V наклон почти всюду равен ±1, поэтому сдвиг всегда ±η: точка быстро доходит до дна, но потом перескакивает его с постоянным шагом и не останавливается, пока η не станет крошечной.",
      "Строка состояния классифицирует результат: сошлось (|f′| < 0.001 в самой низкой точке графика), застряли (та же проверка, но есть точка ниже), прыгает (наклоны чередуют знак и не уменьшаются), расходится (|x| > 60)."
    ],
    "how_to_use": [
      { "control": "Шаг", "text": "нажимайте по одному шагу и читайте строку, которую добавляет таблица: x, f(x), наклон, сдвиг −η·f′(x), новый x. Проверьте, что стрелка под точкой согласуется со знаком наклона." },
      { "control": "Пуск", "text": "выполняет шаги, пока состояние не определится; смотрите, как след из бледнеющих точек укорачивается по мере выравнивания наклона." },
      { "control": "Скорость обучения η", "text": "на параболе попробуйте 0.1 (медленно), 0.5 (один прыжок и прямо вниз), 0.9 (прыгает, но сходится), 1.0 (прыгает вечно), 1.1 (расходится)." },
      { "control": "Функция f(x)", "text": "переключитесь на «крутую чашу» при том же η = 0.3 — всё ещё сходится — а при 0.5 расходится: одна и та же η безопасна на одной функции и губительна на другой." },
      { "control": "Старт x₀", "text": "на «двух ямах» поставьте η = 0.1 и начните с 1.0, затем с −1.0: точка оказывается в разных ямах (при η = 0.3 из 2.6 она даже перескакивает через гребень в другую яму). На «волнистой чаше» небольшие изменения старта приводят в разные впадины." },
      { "control": "Показывать касательную", "text": "скройте её, когда сможете предсказывать направление шага по одной кривой." }
    ],
    "notice": [
      "Точка движется против наклона, а не вдоль кривой: сдвиг происходит по x, а новая высота следует из f.",
      "Шаги сами уменьшаются у минимума, потому что уменьшается наклон — если только наклон не остаётся прежним, как на V.",
      "Безопасный диапазон η зависит от кривизны f, поэтому скорость обучения, подобранная на одной задаче, не обязательно подходит для другой.",
      "Нулевой наклон означает «минимум рядом», а не «тот самый минимум»."
    ],
    "misconceptions": [
      { "myth": "Градиентный спуск находит самую низкую точку функции.", "truth": "он находит точку с нулевым наклоном рядом с тем местом, где начал; на функции с несколькими впадинами — какую именно, зависит от x₀." },
      { "myth": "Чем больше скорость обучения, тем быстрее придём.", "truth": "только до предела устойчивости; за ним каждый шаг перелетает дальше предыдущего." },
      { "myth": "Алгоритм смотрит на всю кривую.", "truth": "он вычисляет f′ только в текущей точке — одно число за шаг." }
    ],
    "links": [
      { "id": "of-gd-linear-regression", "text": "то же правило обновления на двух параметрах (w, b) прямой, по настоящим данным." },
      { "id": "of-backprop-step", "text": "откуда берётся градиент в нейронной сети — обратное распространение вычисляет ту f′, которую этот виджет берёт готовой." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-gradient-descent-1d" }));
