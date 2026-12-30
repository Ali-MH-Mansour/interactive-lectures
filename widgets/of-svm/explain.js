/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-svm>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-svm"] = /* JSON-START */ {
  "id": "of-svm",
  "concept": "support-vector-machine",
  "version": "0.1.0",
  "en": {
    "summary": "A support vector machine separates two classes with the widest possible street. Only the points on the edges of the street, the support vectors, decide where it goes. C sets the price of a point inside the street or on the wrong side, and a kernel lets the border bend.",
    "concept": [
      "**The widest street.** Many lines can separate two groups. The SVM takes the one whose distance to the nearest point is the largest, so a new point that lies a little to the side still falls on the right side.",
      "**Support vectors.** The nearest points touch the edges of the street and hold it. Remove every other point and the answer stays the same.",
      "**Soft margin.** One stray point can force a very narrow street, or leave no separating line at all. The SVM therefore allows violations and charges C for them. A large C gives a narrow street with few violations; a small C gives a wide street with more of them.",
      "**Kernel.** The solution uses the points only through products of pairs. Replacing the product with a kernel K(a, b) acts as if the points were moved to a space with more dimensions, where a flat border is enough. Back in the plane the border is curved."
    ],
    "formulas": [
      {
        "label": "score",
        "expr": "f(x) = w·x + b"
      },
      {
        "label": "street width",
        "expr": "2 / ‖w‖"
      },
      {
        "label": "hard margin",
        "expr": "minimise ½‖w‖²   with   y_i·f(x_i) ≥ 1"
      },
      {
        "label": "soft margin",
        "expr": "minimise ½‖w‖² + C Σ max(0, 1 − y_i·f(x_i))"
      },
      {
        "label": "RBF kernel",
        "expr": "K(a, b) = exp(−γ‖a − b‖²)"
      },
      {
        "label": "answer from support vectors",
        "expr": "f(x) = Σ α_i y_i K(x_i, x) + b"
      }
    ],
    "computation": [
      "By hand, the widget measures the distance from each point to the line. The street reaches the nearest point on both sides, so its width is twice the smallest distance. The first position (0°, shift 0) gives 1.20.",
      "**Best street** solves the soft-margin problem: it repeatedly corrects the pair of points that breaks the conditions most (the SMO method). For the two groups the width is 2.68 and three points of 20 hold the street.",
      "With the stray point and C = 100 the width falls to 0.30 with no mistakes. With C = 1 it is 2.68 again and the stray point is the only mistake.",
      "For the ring no straight line helps: the linear kernel gives every point the same answer and makes 8 mistakes. The RBF kernel makes none."
    ],
    "how_to_use": [
      {
        "control": "Direction of the line",
        "text": "turn the line and try to beat your own street width before you ask the solver."
      },
      {
        "control": "Shift",
        "text": "slide the line without turning it."
      },
      {
        "control": "Best street",
        "text": "find the widest street; the ringed points are the support vectors."
      },
      {
        "control": "Price of a violation C",
        "text": "with the stray point, compare a large C and a small one."
      },
      {
        "control": "Kernel",
        "text": "choose the data with one group around the other, then switch from linear to RBF."
      },
      {
        "control": "Kernel width γ",
        "text": "a large γ keeps the influence of each point close to it, and the border follows single points."
      },
      {
        "control": "Keep only the support vectors",
        "text": "the other points fade and are left out of the calculation; the street stays."
      }
    ],
    "notice": [
      "The street is held by a few points; the rest could move freely outside it.",
      "A wider street is worth more than one correct stray point when C is small.",
      "With the RBF kernel the number of support vectors grows with γ."
    ],
    "misconceptions": [
      {
        "myth": "An SVM uses all points to place the border.",
        "truth": "only the support vectors enter the answer; the others have weight zero."
      },
      {
        "myth": "A larger C is always better.",
        "truth": "it forces the border to obey every point, stray ones included."
      },
      {
        "myth": "The output of an SVM is a probability.",
        "truth": "it is a signed score; probabilities need an extra calibration step."
      }
    ],
    "links": [
      {
        "id": "of-logistic-regression",
        "text": "also a straight border, but every point pulls it and the output is a probability."
      },
      {
        "id": "of-tree-split",
        "text": "another way to separate classes: questions instead of a line."
      }
    ]
  },
  "ru": {
    "summary": "Метод опорных векторов разделяет два класса самой широкой полосой из возможных. Её положение определяют только точки на краях полосы, опорные векторы. C задаёт цену точки внутри полосы или не на своей стороне, а ядро позволяет границе изгибаться.",
    "concept": [
      "**Самая широкая полоса.** Две группы можно разделить многими прямыми. Метод берёт ту, у которой расстояние до ближайшей точки наибольшее, поэтому новая точка, лежащая чуть в стороне, всё равно попадёт на свою сторону.",
      "**Опорные векторы.** Ближайшие точки касаются краёв полосы и держат её. Уберите все остальные точки, и ответ не изменится.",
      "**Мягкий зазор.** Одна чужая точка может сделать полосу очень узкой или вообще не оставить разделяющей прямой. Поэтому метод допускает нарушения и берёт за них цену C. Большое C даёт узкую полосу и мало нарушений, малое C – широкую полосу и больше нарушений.",
      "**Ядро.** Решение использует точки только через произведения пар. Если заменить произведение ядром K(a, b), точки как будто переносятся в пространство с большим числом измерений, где хватает плоской границы. На плоскости эта граница изогнута."
    ],
    "formulas": [
      {
        "label": "оценка",
        "expr": "f(x) = w·x + b"
      },
      {
        "label": "ширина полосы",
        "expr": "2 / ‖w‖"
      },
      {
        "label": "жёсткий зазор",
        "expr": "min ½‖w‖²   при   y_i·f(x_i) ≥ 1"
      },
      {
        "label": "мягкий зазор",
        "expr": "min ½‖w‖² + C Σ max(0, 1 − y_i·f(x_i))"
      },
      {
        "label": "ядро RBF",
        "expr": "K(a, b) = exp(−γ‖a − b‖²)"
      },
      {
        "label": "ответ через опорные векторы",
        "expr": "f(x) = Σ α_i y_i K(x_i, x) + b"
      }
    ],
    "computation": [
      "Вручную виджет измеряет расстояние от каждой точки до прямой. Полоса доходит до ближайшей точки в обе стороны, поэтому её ширина равна удвоенному наименьшему расстоянию. Начальное положение (0°, сдвиг 0) даёт 1.20.",
      "**Лучшая полоса** решает задачу с мягким зазором: алгоритм раз за разом исправляет пару точек, которая сильнее всего нарушает условия (метод SMO). Для двух групп ширина равна 2.68, и полосу держат три точки из 20.",
      "С чужой точкой и C = 100 ширина падает до 0.30, ошибок нет. При C = 1 она снова 2.68, а чужая точка остаётся единственной ошибкой.",
      "Для кольца прямая не помогает: линейное ядро даёт всем точкам один ответ и делает 8 ошибок. Ядро RBF не делает ни одной."
    ],
    "how_to_use": [
      {
        "control": "Направление прямой",
        "text": "поворачивайте прямую и попробуйте улучшить свою ширину полосы, прежде чем спрашивать алгоритм."
      },
      {
        "control": "Сдвиг",
        "text": "сдвигает прямую без поворота."
      },
      {
        "control": "Лучшая полоса",
        "text": "находит самую широкую полосу; обведённые точки – опорные векторы."
      },
      {
        "control": "Цена нарушения C",
        "text": "с чужой точкой сравните большое и малое C."
      },
      {
        "control": "Ядро",
        "text": "выберите данные, где одна группа вокруг другой, и переключите ядро с линейного на RBF."
      },
      {
        "control": "Ширина ядра γ",
        "text": "при большом γ влияние каждой точки остаётся рядом с ней, и граница следует за отдельными точками."
      },
      {
        "control": "Оставить только опорные векторы",
        "text": "остальные точки бледнеют и не участвуют в расчёте; полоса остаётся на месте."
      }
    ],
    "notice": [
      "Полосу держат несколько точек; остальные могли бы свободно двигаться вне её.",
      "При малом C широкая полоса ценнее одной правильно отнесённой чужой точки.",
      "С ядром RBF число опорных векторов растёт вместе с γ."
    ],
    "misconceptions": [
      {
        "myth": "Метод использует все точки, чтобы поставить границу.",
        "truth": "в ответ входят только опорные векторы; вес остальных равен нулю."
      },
      {
        "myth": "Чем больше C, тем лучше.",
        "truth": "большое C заставляет границу подчиняться каждой точке, в том числе чужой."
      },
      {
        "myth": "На выходе получается вероятность.",
        "truth": "это оценка со знаком; для вероятности нужна отдельная калибровка."
      }
    ],
    "links": [
      {
        "id": "of-logistic-regression",
        "text": "тоже прямая граница, но её тянет каждая точка, а на выходе вероятность."
      },
      {
        "id": "of-tree-split",
        "text": "другой способ разделить классы: вопросы вместо прямой."
      }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-svm" }));
