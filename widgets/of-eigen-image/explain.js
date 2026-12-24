/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-eigen-image>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-eigen-image"] = /* JSON-START */ {
  "id": "of-eigen-image",
  "concept": "eigen-decomposition",
  "version": "0.1.0",
  "en": {
    "summary": "When we rotate, zoom, stretch or shear a picture, two different sets of eigenvalues are involved. The operation itself is a matrix M with its own eigenvalues. The picture, as a cloud of points, has a covariance matrix C with its own eigenvalues and main axes. Rotation turns the axes of the picture and leaves its eigenvalues alone; zoom changes the eigenvalues and leaves the axes; stretch and shear change both.",
    "concept": [
      "**Question 1: the eigenvalues of the operation.** The operation is a 2×2 matrix M. Its eigenvectors are the directions that M does not turn. A rotation by θ has none: λ = cos θ ± i·sin θ, and |λ| = 1. A zoom by k keeps every direction, λ = k twice.",
      "**Question 2: the eigenvalues of the picture.** We take the points of the picture, move their centre to zero and build the covariance matrix C, dividing by n. Its eigenvectors are the two main axes of the picture, and its eigenvalues are the spreads along them.",
      "**How C changes.** If every point p goes to M·p, the covariance goes to C′ = M·C·Mᵀ.",
      "**Rotation.** For a rotation R, C′ = R·C·Rᵀ has the same eigenvalues as C. The axes turn by the same angle θ as the picture. The share kept on the main axis does not change.",
      "**Zoom and stretch.** A zoom by k multiplies every eigenvalue by k², because spread is measured in squared units, and the axes stay. A stretch along x and a shear change both the eigenvalues and the axes."
    ],
    "formulas": [
      { "label": "covariance of the picture", "expr": "C = (1/n)·Σ (p − mean)(p − mean)ᵀ" },
      { "label": "after the operation", "expr": "C′ = M·C·Mᵀ" },
      { "label": "rotation by θ", "expr": "M = [[cos θ, −sin θ], [sin θ, cos θ]],  λ(M) = cos θ ± i·sin θ" },
      { "label": "zoom by k", "expr": "M = k·I,  λ(C′) = k²·λ(C)" },
      { "label": "share kept on the main axis", "expr": "λ₁ / (λ₁ + λ₂)" }
    ],
    "computation": [
      "The five course points A(0, 0), B(1, 2), C(3, 1), D(5, 4), E(6, 3), centred and divided by n = 5: C = [[5.2, 2.6], [2.6, 2.0]], λ = 6.65 and 0.55, main axis 29.2°, kept 92.4%.",
      "Rotate 30°: the operation has λ = 0.87 ± 0.50i, no real direction. The picture keeps λ = 6.65 and 0.55; its axis moves to 59.2°; kept 92.4%.",
      "Rotate 90°: the operation has λ = ± i. The picture: 6.65 and 0.55, axis 119.2°. Rotate 180°: the operation has λ = −1 twice, every direction keeps its line; the picture is unchanged, axis 29.2°.",
      "Zoom ×2: the operation has λ = 2 twice. The picture: 26.61 and 2.19 (×4), axis 29.2°, kept 92.4%.",
      "Flip y: the operation has λ = 1 and −1. The picture: 6.65 and 0.55, axis 150.8°.",
      "Stretch x ×2: the operation has λ = 2 and 1. The picture: 22.14 and 0.66, axis 14.5°, kept 97.1%. Shear 0.5: the operation has λ = 1 twice. The picture: 9.93 and 0.37, axis 24.4°, kept 96.4%."
    ],
    "how_to_use": [
      { "control": "Picture", "text": "the flag is a drawn shape, so you can see it turn and flip. The five points are the numbers of the course." },
      { "control": "Operation", "text": "choose rotate, zoom, stretch, shear or flip." },
      { "control": "Angle θ / Factor k", "text": "move the slider and watch the two boxes: the picture on the left, the operation on the right." },
      { "control": "Show the calculation", "text": "shows C, M, C′ = M·C·Mᵀ and the three characteristic equations with numbers." },
      { "control": "Start again", "text": "returns the operation to a rotation by 30°." }
    ],
    "notice": [
      "During a rotation the eigenvalues of the picture do not move at all, while the operation has no real eigenvalue except at 0° and 180°.",
      "At 180° every direction is an eigenvector of the operation, with λ = −1, and the picture keeps its axes.",
      "A zoom by 2 gives ×4 in the eigenvalues of the picture, not ×2.",
      "The trace and the determinant of C′ stay the same during a rotation; this is why the characteristic equation does not change."
    ],
    "misconceptions": [
      { "myth": "If the picture is rotated, its eigenvalues change.", "truth": "they stay the same; only the eigenvectors, the main axes, turn." },
      { "myth": "The eigenvalues of the rotation and of the picture are the same thing.", "truth": "the rotation has complex eigenvalues of size 1; the picture has real eigenvalues, its spreads." },
      { "myth": "A zoom by 2 doubles the eigenvalues of the picture.", "truth": "the covariance is squared, so they grow by 4." }
    ],
    "links": [
      { "id": "of-eigen-direction", "text": "the concept itself: find by hand the directions a matrix does not turn." },
      { "id": "of-pca-shadow", "text": "the main axis of the picture is the direction PCA keeps." }
    ]
  },
  "ru": {
    "summary": "Когда мы поворачиваем, масштабируем, растягиваем или сдвигаем картинку, в игре участвуют два разных набора собственных значений. Сама операция — это матрица M со своими собственными значениями. У картинки как у облака точек есть ковариационная матрица C со своими собственными значениями и главными осями. Поворот поворачивает оси картинки и не меняет её собственные значения; масштаб меняет собственные значения и не трогает оси; растяжение и сдвиг меняют и то и другое.",
    "concept": [
      "**Вопрос 1: собственные значения операции.** Операция — это матрица M размера 2×2. Её собственные векторы — направления, которые M не поворачивает. У поворота на θ их нет: λ = cos θ ± i·sin θ, и |λ| = 1. Масштаб в k раз сохраняет каждое направление, λ = k дважды.",
      "**Вопрос 2: собственные значения картинки.** Берём точки картинки, переносим их центр в ноль и строим ковариационную матрицу C, деля на n. Её собственные векторы — две главные оси картинки, а собственные значения — разброс вдоль них.",
      "**Как меняется C.** Если каждая точка p переходит в M·p, то ковариация переходит в C′ = M·C·Mᵀ.",
      "**Поворот.** Для поворота R матрица C′ = R·C·Rᵀ имеет те же собственные значения, что и C. Оси поворачиваются на тот же угол θ, что и картинка. Доля, сохранённая на главной оси, не меняется.",
      "**Масштаб и растяжение.** Масштаб в k раз умножает каждое собственное значение на k², потому что разброс измеряется в квадратных единицах, а оси остаются. Растяжение по x и сдвиг меняют и собственные значения, и оси."
    ],
    "formulas": [
      { "label": "ковариация картинки", "expr": "C = (1/n)·Σ (p − mean)(p − mean)ᵀ" },
      { "label": "после операции", "expr": "C′ = M·C·Mᵀ" },
      { "label": "поворот на θ", "expr": "M = [[cos θ, −sin θ], [sin θ, cos θ]],  λ(M) = cos θ ± i·sin θ" },
      { "label": "масштаб в k раз", "expr": "M = k·I,  λ(C′) = k²·λ(C)" },
      { "label": "доля на главной оси", "expr": "λ₁ / (λ₁ + λ₂)" }
    ],
    "computation": [
      "Пять точек курса A(0, 0), B(1, 2), C(3, 1), D(5, 4), E(6, 3), центрированные, деление на n = 5: C = [[5.2, 2.6], [2.6, 2.0]], λ = 6.65 и 0.55, главная ось 29.2°, сохранено 92.4%.",
      "Поворот на 30°: у операции λ = 0.87 ± 0.50i, вещественного направления нет. У картинки по-прежнему λ = 6.65 и 0.55, ось переходит в 59.2°, сохранено 92.4%.",
      "Поворот на 90°: у операции λ = ± i. Картинка: 6.65 и 0.55, ось 119.2°. Поворот на 180°: у операции λ = −1 дважды, каждое направление остаётся на своей прямой; картинка не меняется, ось 29.2°.",
      "Масштаб ×2: у операции λ = 2 дважды. Картинка: 26.61 и 2.19 (×4), ось 29.2°, сохранено 92.4%.",
      "Отражение по y: у операции λ = 1 и −1. Картинка: 6.65 и 0.55, ось 150.8°.",
      "Растяжение по x ×2: у операции λ = 2 и 1. Картинка: 22.14 и 0.66, ось 14.5°, сохранено 97.1%. Сдвиг 0.5: у операции λ = 1 дважды. Картинка: 9.93 и 0.37, ось 24.4°, сохранено 96.4%."
    ],
    "how_to_use": [
      { "control": "Картинка", "text": "флажок — нарисованная фигура, на ней видно, как она поворачивается и отражается. Пять точек — это числа курса." },
      { "control": "Операция", "text": "выберите поворот, масштаб, растяжение, сдвиг или отражение." },
      { "control": "Угол θ / Множитель k", "text": "двигайте ползунок и следите за двумя блоками: картинка слева, операция справа." },
      { "control": "Показать вычисление", "text": "показывает C, M, C′ = M·C·Mᵀ и три характеристических уравнения с числами." },
      { "control": "Начать заново", "text": "возвращает операцию к повороту на 30°." }
    ],
    "notice": [
      "Во время поворота собственные значения картинки совсем не меняются, а у операции вещественных собственных значений нет, кроме 0° и 180°.",
      "При 180° любое направление — собственное для операции, с λ = −1, и картинка сохраняет свои оси.",
      "Масштаб ×2 даёт ×4 в собственных значениях картинки, а не ×2.",
      "След и определитель C′ при повороте не меняются; поэтому не меняется и характеристическое уравнение."
    ],
    "misconceptions": [
      { "myth": "Если картинку повернуть, её собственные значения изменятся.", "truth": "они остаются теми же; поворачиваются только собственные векторы, то есть главные оси." },
      { "myth": "Собственные значения поворота и картинки — одно и то же.", "truth": "у поворота они комплексные и по модулю равны 1; у картинки они вещественные — это её разбросы." },
      { "myth": "Масштаб ×2 удваивает собственные значения картинки.", "truth": "ковариация возводится в квадрат, поэтому они растут в 4 раза." }
    ],
    "links": [
      { "id": "of-eigen-direction", "text": "само понятие: найдите руками направления, которые матрица не поворачивает." },
      { "id": "of-pca-shadow", "text": "главная ось картинки — это направление, которое сохраняет PCA." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-eigen-image" }));
