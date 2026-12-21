/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-silhouette>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-silhouette"] = /* JSON-START */ {
  "id": "of-silhouette",
  "concept": "clustering",
  "version": "0.1.0",
  "en": {
    "summary": "k-means always returns groups, but nobody tells us whether they are good. The silhouette answers this for each point by comparing two average distances: to its friends in the same cluster and to its neighbours in the other cluster. Move a point and see when it stops belonging to its group.",
    "concept": [
      "**A person at a party.** If your friends stand close and the next group stands far away, you are in the right group. If the next group is closer than your friends, you are probably in the wrong one. The silhouette measures exactly this.",
      "**Two averages, one number.** a is the average distance to the other points of the same cluster, b is the average distance to the points of the nearest other cluster. The result s = (b − a)/max(a, b) always lies between −1 and 1.",
      "**How to read it.** Near 1 the point fits its cluster very well. Near 0 it stands on the border. Below 0 it is probably in the wrong cluster. The average over all points describes the whole clustering.",
      "**It judges, it does not repair.** The silhouette never moves a point to another cluster. It only tells you which points to doubt. Making the clusters is the work of k-means, and you can do one round of it here on the same points."
    ],
    "formulas": [
      { "label": "distance", "expr": "d = √((x₁ − x₂)² + (y₁ − y₂)²)" },
      { "label": "friends", "expr": "a = average distance to the OTHER points of the same cluster" },
      { "label": "neighbours", "expr": "b = average distance to the points of the nearest other cluster" },
      { "label": "silhouette", "expr": "s = (b − a) / max(a, b)" },
      { "label": "k-means total", "expr": "J = Σ (distance from the point to its own centre)²" }
    ],
    "computation": [
      "The points are A(0, 0), B(1, 2), C(3, 1) in cluster 1 and D(5, 4), E(6, 3) in cluster 2. Point B is chosen.",
      "Friends of B: d(B, A) = √5 = 2.236 and d(B, C) = √5 = 2.236, so a = (2.236 + 2.236)/2 = 2.236. We divide by 2, not by 3, because B is not its own friend.",
      "Neighbours of B: d(B, D) = √20 = 4.472 and d(B, E) = √26 = 5.099, so b = (4.472 + 5.099)/2 = 4.786.",
      "s(B) = (4.786 − 2.236)/4.786 = 0.533. The average of all five points is 0.561.",
      "In the k-means mode the centres start at C1 = (1, 1) and C2 = (5, 5). **Assign** gives {A, B, C} and {D, E} with J = 13.00. **Move the centres** puts them at (1.33, 1.00) and (5.50, 3.50), and J falls to 7.67. One more Assign changes nothing, so the algorithm stops."
    ],
    "how_to_use": [
      { "control": "Point", "text": "choose a point here or click it on the picture. Before you look at the bars, guess which point is most in doubt." },
      { "control": "its x / its y", "text": "move the point with the sliders, or drag it. Bring C slowly to D and E and find the place where s becomes 0." },
      { "control": "Move it to the other cluster", "text": "when s is negative, press this and see how the number changes." },
      { "control": "What to compute", "text": "switch to one round of k-means on the same points, with the table of distances." },
      { "control": "Assign / Move the centres", "text": "do the two steps one after the other and read J after each." },
      { "control": "Reset", "text": "returns the points and centres to the start." }
    ],
    "notice": [
      "C has the lowest silhouette, 0.251, because it stands between the two groups.",
      "When you move one point, the bars of the other points change too: their friends or neighbours have moved.",
      "The silhouette uses distances to points, while k-means uses distances to centres.",
      "s = 0 is not in the middle between the clusters on the picture. It is the place where the two average distances are equal."
    ],
    "misconceptions": [
      { "myth": "To get a, divide by the number of points in the cluster.", "truth": "divide by one less, because the point itself does not count." },
      { "myth": "A negative silhouette means the formula was used wrongly.", "truth": "it is a normal result, and it is the most useful one: this point is probably in the wrong cluster." },
      { "myth": "A high average proves that the groups are real.", "truth": "it says only that the groups are compact and far from each other for this choice of features and k." }
    ],
    "links": [
      { "id": "of-kmeans-steps", "text": "k-means on many random points; the silhouette helps to choose its k." },
      { "id": "of-pca-shadow", "text": "the same five points, described with one number instead of two." },
      { "id": "of-confusion-matrix", "text": "how to judge a model when the correct answers are known." }
    ]
  },
  "ru": {
    "summary": "k-средних всегда возвращает группы, но никто не говорит, хороши ли они. Силуэт отвечает на это для каждой точки, сравнивая два средних расстояния: до друзей из своего кластера и до соседей из другого. Двигайте точку и смотрите, когда она перестаёт принадлежать своей группе.",
    "concept": [
      "**Человек на вечеринке.** Если друзья стоят рядом, а соседняя компания далеко, вы в своей группе. Если соседняя компания ближе друзей, вы, вероятно, не в той группе. Именно это измеряет силуэт.",
      "**Два средних, одно число.** a — среднее расстояние до остальных точек своего кластера, b — среднее расстояние до точек ближайшего другого кластера. Результат s = (b − a)/max(a, b) всегда лежит между −1 и 1.",
      "**Как читать.** Около 1 точка очень хорошо подходит своему кластеру. Около 0 она стоит на границе. Ниже 0 она, вероятно, не в своём кластере. Среднее по всем точкам описывает всю кластеризацию.",
      "**Силуэт оценивает, а не исправляет.** Он никогда не переносит точку в другой кластер, а только показывает, в каких точках стоит сомневаться. Кластеры строит k-средних, и одну его итерацию можно выполнить здесь на тех же точках."
    ],
    "formulas": [
      { "label": "расстояние", "expr": "d = √((x₁ − x₂)² + (y₁ − y₂)²)" },
      { "label": "друзья", "expr": "a = среднее расстояние до ДРУГИХ точек своего кластера" },
      { "label": "соседи", "expr": "b = среднее расстояние до точек ближайшего другого кластера" },
      { "label": "силуэт", "expr": "s = (b − a) / max(a, b)" },
      { "label": "сумма k-средних", "expr": "J = Σ (расстояние от точки до её центра)²" }
    ],
    "computation": [
      "Точки A(0, 0), B(1, 2), C(3, 1) в кластере 1 и D(5, 4), E(6, 3) в кластере 2. Выбрана точка B.",
      "Друзья B: d(B, A) = √5 = 2.236 и d(B, C) = √5 = 2.236, поэтому a = (2.236 + 2.236)/2 = 2.236. Делим на 2, а не на 3, потому что B не друг самой себе.",
      "Соседи B: d(B, D) = √20 = 4.472 и d(B, E) = √26 = 5.099, поэтому b = (4.472 + 5.099)/2 = 4.786.",
      "s(B) = (4.786 − 2.236)/4.786 = 0.533. Среднее по пяти точкам равно 0.561.",
      "В режиме k-средних центры начинают в C1 = (1, 1) и C2 = (5, 5). **Назначить** даёт {A, B, C} и {D, E}, J = 13.00. **Сдвинуть центры** ставит их в (1.33, 1.00) и (5.50, 3.50), и J падает до 7.67. Ещё одно назначение ничего не меняет, и алгоритм останавливается."
    ],
    "how_to_use": [
      { "control": "Точка", "text": "выберите точку здесь или щёлкните по ней на рисунке. Прежде чем смотреть на столбцы, угадайте, какая точка самая сомнительная." },
      { "control": "её x / её y", "text": "двигайте точку ползунками или перетаскивайте её. Медленно подведите C к D и E и найдите место, где s становится равным 0." },
      { "control": "Перенести в другой кластер", "text": "когда s отрицательно, нажмите и посмотрите, как изменится число." },
      { "control": "Что вычислить", "text": "переключите на одну итерацию k-средних на тех же точках с таблицей расстояний." },
      { "control": "Назначить / Сдвинуть центры", "text": "выполните два шага по очереди и читайте J после каждого." },
      { "control": "Сброс", "text": "возвращает точки и центры в начало." }
    ],
    "notice": [
      "У C самый низкий силуэт, 0.251, потому что она стоит между двумя группами.",
      "Когда вы двигаете одну точку, меняются столбцы и других точек: сдвинулись их друзья или соседи.",
      "Силуэт использует расстояния до точек, а k-средних — расстояния до центров.",
      "s = 0 — это не середина между кластерами на рисунке, а место, где два средних расстояния равны."
    ],
    "misconceptions": [
      { "myth": "Чтобы найти a, делим на число точек в кластере.", "truth": "делим на число, меньшее на единицу: сама точка не считается." },
      { "myth": "Отрицательный силуэт означает ошибку в расчёте.", "truth": "это обычный и самый полезный результат: точка, вероятно, не в своём кластере." },
      { "myth": "Высокое среднее доказывает, что группы настоящие.", "truth": "оно говорит только, что при выбранных признаках и k группы компактны и далеки друг от друга." }
    ],
    "links": [
      { "id": "of-kmeans-steps", "text": "k-средних на многих случайных точках; силуэт помогает выбрать k." },
      { "id": "of-pca-shadow", "text": "те же пять точек, описанные одним числом вместо двух." },
      { "id": "of-confusion-matrix", "text": "как оценить модель, когда правильные ответы известны." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-silhouette" }));
