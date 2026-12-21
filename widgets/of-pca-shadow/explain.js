/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-pca-shadow>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-pca-shadow"] = /* JSON-START */ {
  "id": "of-pca-shadow",
  "concept": "dimensionality-reduction",
  "version": "0.1.0",
  "en": {
    "summary": "PCA describes every point with fewer numbers and loses as little as possible. It finds the direction in which the points are spread the most, the direction of the longest shadow, and keeps only the shadow. Here you look for that direction by hand first, and then compare it with the calculation.",
    "concept": [
      "**A shadow is one number instead of two.** Hold a pencil under a lamp. From one side its shadow is long and shows the shape; from the end it is only a dot. In the same way every point (x, y) drops a shadow on the line, and the position of the shadow on the line is a single number.",
      "**A good shadow keeps the points apart.** If the shadows are far from each other, we can still tell the points apart. If they fall together, the difference between the points is lost. We measure this by the spread: the average squared distance of the shadows from the centre.",
      "**The total never changes.** The spread along the line plus the spread across the line is always the same number, 7.20 for the five points. So a longer shadow always means a smaller loss.",
      "**The best direction can be calculated.** It is the eigenvector of the covariance matrix with the largest eigenvalue λ₁, and λ₁ is exactly the spread along that direction. This is why the exam method and the search by hand end in the same place."
    ],
    "formulas": [
      { "label": "centre the data", "expr": "x − mean(x),  y − mean(y)" },
      { "label": "covariance matrix", "expr": "cxx = Σ(x − mean x)² / n,  cyy = Σ(y − mean y)² / n,  cxy = Σ(x − mean x)(y − mean y) / n" },
      { "label": "shadow of a point", "expr": "z = (x − mean x)·cos α + (y − mean y)·sin α" },
      { "label": "eigenvalues", "expr": "λ² − (cxx + cyy)·λ + (cxx·cyy − cxy²) = 0" },
      { "label": "share kept", "expr": "λ₁ / (λ₁ + λ₂)" }
    ],
    "computation": [
      "The points are A(0, 0), B(1, 2), C(3, 1), D(5, 4), E(6, 3). Their mean is (3, 2), so the centred points are (−3, −2), (−2, 0), (0, −1), (2, 2), (3, 1).",
      "The covariance matrix is cxx = 26/5 = 5.20, cyy = 10/5 = 2.00, cxy = 13/5 = 2.60. The total spread is 5.20 + 2.00 = 7.20. We divide by n = 5; some books divide by n − 1, which changes the numbers but not the direction.",
      "At the start the line is horizontal, α = 0°. The shadow of each point is just its centred x: −3, −2, 0, 2, 3. The spread is (9 + 4 + 0 + 4 + 9)/5 = 5.20, and the share kept is 5.20/7.20 = 72.2%.",
      "**Show the longest shadow** turns the line to 29.2°. There the direction is (0.87, 0.49), the shadows are −3.59, −1.75, −0.49, 2.72, 3.11, the spread is λ₁ = 6.65 and the share kept is 92.4%. The other eigenvalue is λ₂ = 0.55."
    ],
    "how_to_use": [
      { "control": "Angle of the line", "text": "turn the line with the slider, or drag it on the picture, and watch the number for the spread. Try to beat your best result before you press anything." },
      { "control": "Show the longest shadow", "text": "turns the line slowly to the best direction, so you can see how close you were." },
      { "control": "Points", "text": "choose another set. For the points falling to the right, first guess the angle: will it be smaller or larger than 90°?" },
      { "control": "Show the calculation", "text": "shows the exam steps with the numbers of the current line." },
      { "control": "Start again", "text": "returns the line to 0° and clears the curve." }
    ],
    "notice": [
      "The curve on the right has one highest and one lowest place, and they are exactly 90° apart.",
      "Near the top the curve is flat: a small mistake in the angle costs almost nothing.",
      "At the best angle the dashed lines are the shortest. A long shadow and a small loss are the same thing.",
      "When cxy is negative, the best line falls to the right."
    ],
    "misconceptions": [
      { "myth": "PCA chooses the better of the two columns, x or y.", "truth": "it builds a new direction from both. Here x alone keeps 72.2%, and the new direction keeps 92.4%." },
      { "myth": "PCA puts the points into groups.", "truth": "that is k-means. PCA only makes the description of each point shorter." },
      { "myth": "The line of PCA is the line of linear regression.", "truth": "regression measures the error vertically, PCA measures it at a right angle to the line, so the two lines are usually different." }
    ],
    "links": [
      { "id": "of-silhouette", "text": "the same five points, with the question whether the groups are good." },
      { "id": "of-kmeans-steps", "text": "makes groups of points instead of shortening their description." },
      { "id": "of-word-embeddings", "text": "its map of words is drawn with PCA." },
      { "id": "of-linear-fit", "text": "a line with a different purpose: to predict y from x." }
    ]
  },
  "ru": {
    "summary": "PCA описывает каждую точку меньшим количеством чисел и теряет при этом как можно меньше. Метод находит направление, в котором точки разбросаны сильнее всего, то есть направление самой длинной тени, и оставляет только тень. Здесь вы сначала ищете это направление руками, а потом сравниваете его с вычислением.",
    "concept": [
      "**Тень — это одно число вместо двух.** Подержите карандаш под лампой. С одной стороны его тень длинная и показывает форму, с торца это просто точка. Точно так же каждая точка (x, y) отбрасывает тень на прямую, а положение тени на прямой задаётся одним числом.",
      "**Хорошая тень не смешивает точки.** Если тени далеко друг от друга, точки по-прежнему можно различить. Если тени упали рядом, разница между точками потеряна. Мы измеряем это разбросом, то есть средним квадратом расстояния теней до центра.",
      "**Общая сумма не меняется.** Разброс вдоль прямой плюс разброс поперёк неё всегда дают одно и то же число, для пяти точек это 7.20. Поэтому более длинная тень всегда означает меньшую потерю.",
      "**Лучшее направление можно вычислить.** Это собственный вектор ковариационной матрицы с наибольшим собственным значением λ₁, а λ₁ как раз равно разбросу вдоль этого направления. Поэтому расчёт на контрольной и поиск руками приводят в одно и то же место."
    ],
    "formulas": [
      { "label": "центрирование", "expr": "x − mean(x),  y − mean(y)" },
      { "label": "ковариационная матрица", "expr": "cxx = Σ(x − mean x)² / n,  cyy = Σ(y − mean y)² / n,  cxy = Σ(x − mean x)(y − mean y) / n" },
      { "label": "тень точки", "expr": "z = (x − mean x)·cos α + (y − mean y)·sin α" },
      { "label": "собственные значения", "expr": "λ² − (cxx + cyy)·λ + (cxx·cyy − cxy²) = 0" },
      { "label": "сохранённая доля", "expr": "λ₁ / (λ₁ + λ₂)" }
    ],
    "computation": [
      "Точки: A(0, 0), B(1, 2), C(3, 1), D(5, 4), E(6, 3). Их среднее (3, 2), поэтому центрированные точки: (−3, −2), (−2, 0), (0, −1), (2, 2), (3, 1).",
      "Ковариационная матрица: cxx = 26/5 = 5.20, cyy = 10/5 = 2.00, cxy = 13/5 = 2.60. Общий разброс 5.20 + 2.00 = 7.20. Мы делим на n = 5; в некоторых книгах делят на n − 1, тогда числа другие, а направление то же.",
      "В начале прямая горизонтальна, α = 0°. Тень каждой точки равна её центрированному x: −3, −2, 0, 2, 3. Разброс (9 + 4 + 0 + 4 + 9)/5 = 5.20, сохранённая доля 5.20/7.20 = 72.2%.",
      "Кнопка **Показать самую длинную тень** поворачивает прямую до 29.2°. Там направление (0.87, 0.49), тени −3.59, −1.75, −0.49, 2.72, 3.11, разброс λ₁ = 6.65, сохранённая доля 92.4%. Второе собственное значение λ₂ = 0.55."
    ],
    "how_to_use": [
      { "control": "Угол прямой", "text": "поворачивайте прямую ползунком или тяните её на рисунке и следите за разбросом. Попробуйте улучшить свой результат, прежде чем нажимать кнопку." },
      { "control": "Показать самую длинную тень", "text": "медленно поворачивает прямую к лучшему направлению: видно, насколько близко вы были." },
      { "control": "Точки", "text": "выберите другой набор. Для точек, убывающих вправо, сначала угадайте: угол будет меньше или больше 90°?" },
      { "control": "Показать вычисление", "text": "показывает шаги решения с числами для текущей прямой." },
      { "control": "Начать заново", "text": "возвращает прямую в 0° и стирает кривую." }
    ],
    "notice": [
      "У кривой справа одна высшая и одна низшая точка, и между ними ровно 90°.",
      "Около вершины кривая пологая: небольшая ошибка в угле почти ничего не стоит.",
      "При лучшем угле пунктирные отрезки самые короткие. Длинная тень и малая потеря — это одно и то же.",
      "Если cxy отрицательно, лучшая прямая убывает вправо."
    ],
    "misconceptions": [
      { "myth": "PCA выбирает лучший из двух столбцов, x или y.", "truth": "метод строит новое направление из обоих. Здесь один x сохраняет 72.2%, а новое направление 92.4%." },
      { "myth": "PCA делит точки на группы.", "truth": "это делает k-средних. PCA только укорачивает описание каждой точки." },
      { "myth": "Прямая PCA и прямая линейной регрессии — одно и то же.", "truth": "регрессия измеряет ошибку по вертикали, PCA — под прямым углом к прямой, поэтому прямые обычно разные." }
    ],
    "links": [
      { "id": "of-silhouette", "text": "те же пять точек и вопрос, хороши ли группы." },
      { "id": "of-kmeans-steps", "text": "собирает точки в группы, а не укорачивает их описание." },
      { "id": "of-word-embeddings", "text": "карта слов в нём нарисована с помощью PCA." },
      { "id": "of-linear-fit", "text": "прямая с другой целью: предсказать y по x." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-pca-shadow" }));
