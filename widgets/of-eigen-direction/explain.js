/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-eigen-direction>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-eigen-direction"] = /* JSON-START */ {
  "id": "of-eigen-direction",
  "concept": "eigen-decomposition",
  "version": "0.1.0",
  "en": {
    "summary": "A matrix moves every vector: it turns it and changes its length. An eigenvector is a direction that the matrix does not turn; it only stretches or shrinks it. The eigenvalue λ says by how much: A·v = λ·v. Here you look for these directions by hand, and then compare them with the calculation.",
    "concept": [
      "**A matrix moves the whole plane.** The light grid shows where the squares of the plane go after A. Most vectors change both their length and their direction.",
      "**Some directions are not turned.** For them A·v lies on the same line as v. Such a v is an eigenvector, and the number λ with A·v = λ·v is its eigenvalue.",
      "**λ says what happens on that line.** λ > 1 stretches, 0 < λ < 1 shrinks, λ < 0 turns the vector round but keeps it on its line, and λ = 0 flattens the whole direction to one point.",
      "**The equation finds them.** A·v = λ·v means (A − λI)·v = 0. A non-zero v exists only when det(A − λI) = 0. For a 2×2 matrix this is the quadratic λ² − (a + d)·λ + (ad − bc) = 0.",
      "**Not every matrix has them.** A rotation turns every direction, so its eigenvalues are complex. A zoom keeps every direction, so every vector is an eigenvector. A shear keeps only one direction."
    ],
    "formulas": [
      { "label": "definition", "expr": "A·v = λ·v,  v ≠ 0" },
      { "label": "characteristic equation", "expr": "det(A − λI) = (a − λ)(d − λ) − b·c = 0" },
      { "label": "for a 2×2 matrix", "expr": "λ² − (a + d)·λ + (ad − bc) = 0" },
      { "label": "roots", "expr": "λ = ((a + d) ± √D) / 2,  D = (a + d)² − 4(ad − bc)" },
      { "label": "eigenvector", "expr": "(A − λI)·v = 0,  for example v = (b, λ − a)" }
    ],
    "computation": [
      "The symmetric matrix [[2, 1], [1, 2]]: λ² − 4λ + 3 = 0, so λ₁ = 3 along (1, 1) and λ₂ = 1 along (1, −1).",
      "The matrix of the lecture slide [[3, 1], [0, 2]]: (3 − λ)(2 − λ) − 0 = 0, so λ₁ = 3 along (1, 0) and λ₂ = 2 along (−1, 1).",
      "The shear [[1, 1], [0, 1]]: λ² − 2λ + 1 = 0, a double root λ = 1, and only ONE direction, (1, 0).",
      "The flip [[1, 0], [0, −1]]: λ = 1 along x and λ = −1 along y. A·v on y points backwards, but stays on its line.",
      "Rotation by 30°: λ² − 1.73λ + 1 = 0, D = −1, so λ = 0.87 ± 0.50i. There is no real eigenvector.",
      "The covariance of the five course points [[5.2, 2.6], [2.6, 2.0]]: λ₁ = 6.65 along (0.87, 0.49), that is 29.2°, and λ₂ = 0.55. This is the main direction of PCA."
    ],
    "how_to_use": [
      { "control": "Direction of v", "text": "turn v with the slider, or drag it on the picture. Watch the angle between v and A·v. When v comes close to an eigen-direction, it stays on it." },
      { "control": "Matrix", "text": "choose a preset. Try the shear, the rotation and the zoom: they are the unusual cases." },
      { "control": "Edit A", "text": "type your own numbers into the four cells and look for the new directions." },
      { "control": "Show all eigen-directions", "text": "draws every eigen-direction with its λ, and shows the answer in the calculation." },
      { "control": "Start again", "text": "returns v to 20° and forgets the directions you found." }
    ],
    "notice": [
      "The dashed oval is where A sends the circle of unit vectors. The eigen-directions of a symmetric matrix point along its longest and shortest axes.",
      "For a symmetric matrix the two eigen-directions are always at a right angle.",
      "For λ < 0 the angle between v and A·v is 180°, not 0°: the vector is still on its line.",
      "The sum of the eigenvalues is a + d and their product is ad − bc. Check it on every preset."
    ],
    "misconceptions": [
      { "myth": "Every matrix has two real eigenvectors.", "truth": "a rotation has none, a shear has only one, a zoom has every direction." },
      { "myth": "An eigenvector is one fixed arrow.", "truth": "it is a whole direction: v, 2v and −v are eigenvectors with the same λ." },
      { "myth": "A negative eigenvalue means the direction is turned.", "truth": "the vector points the other way, but it stays on the same line." }
    ],
    "links": [
      { "id": "of-eigen-image", "text": "the same idea on a picture: what rotation, zoom, stretch and shear do to its eigenvalues." },
      { "id": "of-pca-shadow", "text": "the main direction of PCA is the eigenvector of the covariance matrix with the largest λ." }
    ]
  },
  "ru": {
    "summary": "Матрица перемещает каждый вектор: поворачивает его и меняет его длину. Собственный вектор — это направление, которое матрица не поворачивает, а только растягивает или сжимает. Собственное значение λ показывает, во сколько раз: A·v = λ·v. Здесь вы сначала ищете такие направления руками, а потом сравниваете их с вычислением.",
    "concept": [
      "**Матрица перемещает всю плоскость.** Светлая сетка показывает, куда переходят квадраты плоскости после A. Большинство векторов меняют и длину, и направление.",
      "**Некоторые направления не поворачиваются.** Для них A·v лежит на одной прямой с v. Такой v называется собственным вектором, а число λ, для которого A·v = λ·v, — его собственным значением.",
      "**λ показывает, что происходит на этой прямой.** При λ > 1 вектор растягивается, при 0 < λ < 1 сжимается, при λ < 0 разворачивается, но остаётся на своей прямой, а при λ = 0 всё направление сплющивается в одну точку.",
      "**Их находят из уравнения.** A·v = λ·v означает (A − λI)·v = 0. Ненулевой v существует только тогда, когда det(A − λI) = 0. Для матрицы 2×2 это квадратное уравнение λ² − (a + d)·λ + (ad − bc) = 0.",
      "**Они есть не у каждой матрицы.** Поворот поворачивает каждое направление, поэтому его собственные значения комплексные. Масштаб сохраняет каждое направление, поэтому любой вектор собственный. Сдвиг сохраняет только одно направление."
    ],
    "formulas": [
      { "label": "определение", "expr": "A·v = λ·v,  v ≠ 0" },
      { "label": "характеристическое уравнение", "expr": "det(A − λI) = (a − λ)(d − λ) − b·c = 0" },
      { "label": "для матрицы 2×2", "expr": "λ² − (a + d)·λ + (ad − bc) = 0" },
      { "label": "корни", "expr": "λ = ((a + d) ± √D) / 2,  D = (a + d)² − 4(ad − bc)" },
      { "label": "собственный вектор", "expr": "(A − λI)·v = 0,  например v = (b, λ − a)" }
    ],
    "computation": [
      "Симметричная матрица [[2, 1], [1, 2]]: λ² − 4λ + 3 = 0, поэтому λ₁ = 3 вдоль (1, 1) и λ₂ = 1 вдоль (1, −1).",
      "Матрица со слайда лекции [[3, 1], [0, 2]]: (3 − λ)(2 − λ) − 0 = 0, поэтому λ₁ = 3 вдоль (1, 0) и λ₂ = 2 вдоль (−1, 1).",
      "Сдвиг [[1, 1], [0, 1]]: λ² − 2λ + 1 = 0, двойной корень λ = 1 и только ОДНО направление, (1, 0).",
      "Отражение [[1, 0], [0, −1]]: λ = 1 вдоль x и λ = −1 вдоль y. A·v на оси y смотрит назад, но остаётся на своей прямой.",
      "Поворот на 30°: λ² − 1.73λ + 1 = 0, D = −1, поэтому λ = 0.87 ± 0.50i. Вещественного собственного вектора нет.",
      "Ковариация пяти точек курса [[5.2, 2.6], [2.6, 2.0]]: λ₁ = 6.65 вдоль (0.87, 0.49), то есть 29.2°, и λ₂ = 0.55. Это главное направление PCA."
    ],
    "how_to_use": [
      { "control": "Направление v", "text": "поворачивайте v ползунком или тяните его на рисунке. Следите за углом между v и A·v. Когда v подходит близко к собственному направлению, он на нём останавливается." },
      { "control": "Матрица", "text": "выберите готовую матрицу. Попробуйте сдвиг, поворот и масштаб: это необычные случаи." },
      { "control": "Измените A", "text": "введите свои числа в четыре клетки и найдите новые направления." },
      { "control": "Показать все собственные направления", "text": "рисует каждое собственное направление с его λ и показывает ответ в вычислении." },
      { "control": "Начать заново", "text": "возвращает v в 20° и забывает найденные направления." }
    ],
    "notice": [
      "Пунктирный овал — это место, куда A переводит окружность единичных векторов. У симметричной матрицы собственные направления идут вдоль его самой длинной и самой короткой оси.",
      "У симметричной матрицы два собственных направления всегда перпендикулярны.",
      "При λ < 0 угол между v и A·v равен 180°, а не 0°: вектор всё равно остаётся на своей прямой.",
      "Сумма собственных значений равна a + d, а их произведение равно ad − bc. Проверьте это на каждой матрице."
    ],
    "misconceptions": [
      { "myth": "У каждой матрицы два вещественных собственных вектора.", "truth": "у поворота их нет, у сдвига только один, у масштаба собственное каждое направление." },
      { "myth": "Собственный вектор — это одна определённая стрелка.", "truth": "это целое направление: v, 2v и −v — собственные векторы с тем же λ." },
      { "myth": "Отрицательное собственное значение означает, что направление повернулось.", "truth": "вектор смотрит в другую сторону, но остаётся на той же прямой." }
    ],
    "links": [
      { "id": "of-eigen-image", "text": "та же идея на картинке: что поворот, масштаб, растяжение и сдвиг делают с её собственными значениями." },
      { "id": "of-pca-shadow", "text": "главное направление PCA — это собственный вектор ковариационной матрицы с наибольшим λ." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-eigen-direction" }));
