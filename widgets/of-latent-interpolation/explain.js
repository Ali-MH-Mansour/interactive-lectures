/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-latent-interpolation>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-latent-interpolation"] = /* JSON-START */ {
  "id": "of-latent-interpolation",
  "concept": "manifold",
  "version": "0.1.0",
  "guide": [
    {
      "set": {},
      "math": "z = (0.50, 1.00)      p(z) = 0.1272",
      "en": {
        "do": "Stay in **One point** and read only the line “Density”.",
        "see": "The photo is clear, and the density is 0.1272.",
        "why": "The point is near the centre of the natural faces. Density tells how familiar a point is in its world."
      },
      "ru": {
        "do": "Останьтесь в режиме **Одна точка** и читайте только строку «Плотность».",
        "see": "Фотография чёткая, плотность 0.1272.",
        "why": "Точка близко к центру естественных лиц. Плотность показывает, насколько точка привычна для своего мира."
      },
      "ar": {
        "do": "ابقَ في **نقطة واحدة**، واقرأ سطر «الكثافة» فقط.",
        "see": "الصورة واضحة، والكثافة 0.1272.",
        "why": "النقطة قريبة من مركز الوجوه الطبيعية. والكثافة تقيس كم هذه النقطة مألوفة في عالمها."
      }
    },
    {
      "set": {
        "x": 2,
        "y": -2.8
      },
      "math": "z = (2.00, −2.80)      p(z) = 0.000049",
      "en": {
        "do": "Drag the point down into the empty place between two clouds.",
        "see": "Noise enters the picture, and the density is almost zero.",
        "why": "No real pictures live here. The model has nothing to rely on, so its picture is poor."
      },
      "ru": {
        "do": "Перетащите точку вниз, в пустое место между двумя облаками.",
        "see": "В изображение входит шум, плотность почти нулевая.",
        "why": "Настоящих изображений здесь нет. Модели не на что опереться, и картинка получается плохой."
      },
      "ar": {
        "do": "اسحب النقطة إلى الأسفل، إلى المكان الفارغ بين سحابتين.",
        "see": "يدخل الضجيج إلى الصورة، وتقترب الكثافة من الصفر.",
        "why": "لا توجد صور حقيقية في هذا المكان، فليس لدى النموذج ما يستند إليه، وتخرج الصورة رديئة."
      }
    },
    {
      "set": {
        "view": "path",
        "bx": -0.3,
        "by": -0.8
      },
      "math": "z(0.5) = 0.5·A + 0.5·B      p = 0.0619",
      "en": {
        "do": "Open **Between two points** and put A and B in the same cloud.",
        "see": "The head tilts gradually, and every picture on the way is a clear photo.",
        "why": "Interpolation means going part of the way from A to B; the slider says which part. Inside one cloud the whole way is populated."
      },
      "ru": {
        "do": "Откройте **Между двумя точками** и поставьте A и B в одно облако.",
        "see": "Голова постепенно наклоняется, и каждая картинка на пути – чёткая фотография.",
        "why": "Интерполяция – это пройти часть пути от A к B; ползунок задаёт, какую. Внутри одного облака весь путь заселён."
      },
      "ar": {
        "do": "افتح **بين نقطتين**، وضع النقطتين في السحابة نفسها.",
        "see": "يميل الرأس تدريجيًا، وكل صورة على الطريق واضحة.",
        "why": "الاستيفاء يعني أن تقطع جزءًا من الطريق بين النقطتين، والمزلاج يحدد هذا الجزء. وداخل السحابة الواحدة الطريق كله مأهول."
      }
    },
    {
      "set": {
        "view": "path"
      },
      "math": "z(0.5) = 0.5·A + 0.5·B      p = 0.0192",
      "en": {
        "do": "Drag B into the cloud of cartoons and compare the two rows of pictures.",
        "see": "The photo turns into a cartoon. The upper row shows one person; the lower row shows two pictures at once.",
        "why": "In the upper row we mix coordinates, in the lower row pixels. The density in the middle is about three times lower than before, because the way leaves one cloud and enters another."
      },
      "ru": {
        "do": "Перетащите B в облако мультфильма и сравните два ряда картинок.",
        "see": "Фотография превращается в мультфильм. В верхнем ряду один человек, в нижнем – две картинки сразу.",
        "why": "Вверху мы смешиваем координаты, внизу – пиксели. Плотность в середине примерно втрое ниже прежней: путь выходит из одного облака и входит в другое."
      },
      "ar": {
        "do": "اسحب النقطة الثانية إلى سحابة الكرتون، وقارن بين صفَّي الصور.",
        "see": "تتحول الصورة إلى كرتون. في الصف الأعلى شخص واحد، وفي الأسفل صورتان متداخلتان.",
        "why": "في الأعلى نمزج الإحداثيات، وفي الأسفل نمزج البكسلات. والكثافة في المنتصف أقل بنحو ثلاث مرات من الخطوة السابقة، لأن الطريق يخرج من سحابة ويدخل أخرى."
      }
    },
    {
      "set": {
        "view": "path",
        "gap": 5
      },
      "math": "p = 0.0023",
      "en": {
        "do": "Move **Distance between worlds** to 5.",
        "see": "The density in the middle falls again, from 0.0192 to 0.0023.",
        "why": "The worlds moved apart, and the way between them became emptier. The further two distributions are, the harder the transfer."
      },
      "ru": {
        "do": "Сдвиньте **Расстояние между мирами** до 5.",
        "see": "Плотность в середине снова падает: с 0.0192 до 0.0023.",
        "why": "Миры разошлись, и путь между ними опустел. Чем дальше два распределения, тем труднее переход."
      },
      "ar": {
        "do": "حرّك **المسافة بين العوالم** إلى 5.",
        "see": "تهبط الكثافة في المنتصف مرة أخرى، من 0.0192 إلى 0.0023.",
        "why": "ابتعد العالمان وصار الطريق بينهما أفرغ. وكلما ابتعد التوزيعان، صار الانتقال أصعب."
      }
    },
    {
      "set": {
        "view": "dist",
        "t": 1
      },
      "math": "T(z) = μ₂ + S₂·S₁⁻¹·(z − μ₁)      d² = 0.80 → 0.80",
      "en": {
        "do": "Open **Between two distributions** and press **Play**.",
        "see": "The whole gold cloud travels to the cartoons and covers their cloud. The number d² is 0.80 at the start and at the end.",
        "why": "The map keeps the place of every point inside its world: a familiar face becomes a familiar cartoon. A GAN learns such a map from examples."
      },
      "ru": {
        "do": "Откройте **Между двумя распределениями** и нажмите **Пуск**.",
        "see": "Всё золотое облако переходит к мультфильму и накрывает его облако. Число d² равно 0.80 в начале и в конце.",
        "why": "Отображение сохраняет место каждой точки внутри её мира: привычное лицо становится привычным мультфильмом. GAN учит такое отображение на примерах."
      },
      "ar": {
        "do": "افتح **بين توزيعين** واضغط **تشغيل**.",
        "see": "تنتقل السحابة الذهبية كلها إلى الكرتون وتغطي سحابته، ويبقى البعد عن المركز كما كان.",
        "why": "يحفظ التحويل مكان كل نقطة داخل عالمها، فالوجه المألوف يصبح كرتونًا مألوفًا. وشبكة GAN تتعلم تحويلًا كهذا من الأمثلة."
      }
    }
  ],
  "en": {
    "summary": "Moving from photos to cartoons can be written in formulas. Each world of pictures is a probability distribution. A point has coordinates and a density, two points are joined by interpolation, and one whole distribution is carried onto another by a map.",
    "concept": [
      "**A point and its coordinates.** Every picture is described by two hidden numbers, z₁ and z₂. The decoder turns them into a picture. Real models use hundreds of such numbers; two can be drawn.",
      "**A world is a distribution.** The points of one world form a cloud with a centre μ and a shape Σ. The density p(z) says how typical a point is. The three ovals of a world lie at distances d = 1, 2 and 3 from its centre.",
      "**Which world.** Far inside one cloud the answer is certain. Between two clouds the probability is shared, and the picture is a mixture of both.",
      "**Interpolation between two points.** z(t) = (1 − t)·A + t·B walks along a straight line from A to B. Every step is a new point, and the decoder shows its picture. The same formula applied to pixels only fades one picture into the other.",
      "**Interpolation between two distributions.** First write the point in the coordinates of its own world, u = S₁⁻¹·(z − μ₁). Then place the same u in the target world. Every point gets its partner T(z), and the cloud of photos becomes exactly the cloud of cartoons.",
      "**Where this is used.** In a GAN for image translation the generator plays the part of T, but it is learned from examples. Diffusion and flow models learn the velocity v that moves the points step by step."
    ],
    "formulas": [
      {
        "label": "the distribution of a world",
        "expr": "z ~ N(μ, Σ),   p(z) = e^(−d²/2) / (2π·√|Σ|)"
      },
      {
        "label": "distance from the centre, measured in the shape of the cloud",
        "expr": "d² = (z − μ)ᵀ·Σ⁻¹·(z − μ)"
      },
      {
        "label": "probability of a world, all three equally likely beforehand",
        "expr": "P(k | z) = p_k(z) / Σ p_j(z)"
      },
      {
        "label": "interpolation between two points",
        "expr": "z(t) = (1 − t)·A + t·B,   0 ≤ t ≤ 1"
      },
      {
        "label": "map between two worlds",
        "expr": "T(z) = μ₂ + S₂·S₁⁻¹·(z − μ₁),   Σ = S·Sᵀ"
      },
      {
        "label": "interpolation between two distributions",
        "expr": "z(t) = (1 − t)·z + t·T(z),   v = T(z) − z"
      }
    ],
    "computation": [
      "The first point z = (0.50, 1.00) belongs to the natural faces: μ = (0.00, 0.25), d² = 0.80, density 0.1272.",
      "Between A = (0.50, 1.00) and B = (4.40, −0.90) the middle is z(0.5) = (2.45, 0.05). The probability of the cartoons there is 0.97, and the density falls to 0.0192.",
      "In the middle, the picture of z(0.5) and the average of the two pictures differ by 0.177 (root mean square, colours from 0 to 1).",
      "The map to the cartoons sends (0.50, 1.00) to (4.26, 0.47). The distance d² is 0.80 before and after: a typical face stays equally typical.",
      "**The decoder is a simple rule, not a trained network.** It mixes the three worlds by their probabilities. u₁ sets the light; u₂ tilts the head of the photo, or changes man–woman in the drawn face. Where d² is above 9 for every cloud, noise is added.",
      "The cartoon and the pencil picture were made from one photo by image processing."
    ],
    "how_to_use": [
      {
        "control": "One point",
        "text": "click anywhere and read the formulas; then try the empty places."
      },
      {
        "control": "Between two points",
        "text": "drag A and B. Put both in one cloud first, then in different clouds."
      },
      {
        "control": "Between two distributions",
        "text": "follow one point and the whole gold cloud to the other world."
      },
      {
        "control": "Position t",
        "text": "stop at any place on the way."
      },
      {
        "control": "Play",
        "text": "run t from 0 to 1."
      },
      {
        "control": "Target world",
        "text": "choose cartoons or sketches: the two opposite directions."
      },
      {
        "control": "Distance between worlds",
        "text": "move the worlds apart: an empty region appears on the way."
      },
      {
        "control": "Spread of the clouds",
        "text": "wide clouds overlap and the change becomes gradual."
      },
      {
        "control": "Face",
        "text": "the photo shows the change of world best; the drawn face also shows the change along the cloud."
      }
    ],
    "notice": [
      "Inside one cloud all pictures on the way belong to the same world.",
      "Between two clouds the density drops: the path crosses a region where few pictures live.",
      "Interpolating the coordinates keeps one clear person; interpolating the pixels shows two at once.",
      "At t = 1 the gold cloud covers the target cloud completely."
    ],
    "misconceptions": [
      {
        "myth": "Interpolation means fading one picture into another.",
        "truth": "that is interpolation of pixels. Interpolation of the hidden coordinates passes through new pictures."
      },
      {
        "myth": "Every point between two pictures is a good picture.",
        "truth": "only where the density is high; between distant worlds the path is nearly empty."
      },
      {
        "myth": "The map T is what a GAN computes.",
        "truth": "this T is an exact formula for normal distributions. Real distributions have no such formula, so a network learns the map."
      },
      {
        "myth": "Only one map leads from one distribution to the other.",
        "truth": "there are many; this one keeps the coordinates u of each point."
      }
    ],
    "links": [
      {
        "id": "of-manifold",
        "text": "why the pictures lie on a surface at all."
      },
      {
        "id": "of-manifold-transfer",
        "text": "the same journey without formulas."
      },
      {
        "id": "of-gradient-descent-1d",
        "text": "how a network finds the numbers of its map."
      }
    ]
  },
  "ru": {
    "summary": "Переход от фотографий к мультфильму можно записать формулами. Каждый мир изображений – распределение вероятностей. У точки есть координаты и плотность, две точки соединяет интерполяция, а одно распределение целиком переносит на другое отображение.",
    "concept": [
      "**Точка и её координаты.** Каждое изображение описывают два скрытых числа, z₁ и z₂. Декодер превращает их в картинку. В реальных моделях таких чисел сотни, а два можно нарисовать.",
      "**Мир – это распределение.** Точки одного мира образуют облако с центром μ и формой Σ. Плотность p(z) говорит, насколько точка типична. Три овала каждого мира лежат на расстояниях d = 1, 2 и 3 от центра.",
      "**Какой это мир.** Глубоко внутри облака ответ однозначен. Между двумя облаками вероятность делится, и изображение становится смесью.",
      "**Интерполяция между двумя точками.** z(t) = (1 − t)·A + t·B идёт по прямой от A к B. Каждый шаг – новая точка, и декодер показывает её изображение. Та же формула для пикселей лишь растворяет одну картинку в другой.",
      "**Интерполяция между двумя распределениями.** Сначала запишите точку в координатах её мира: u = S₁⁻¹·(z − μ₁). Затем поставьте то же u в целевой мир. Каждая точка получает пару T(z), и облако фотографий становится в точности облаком мультфильма.",
      "**Где это применяется.** В GAN для перевода изображений роль T играет генератор, но он учится на примерах. Диффузионные и потоковые модели учат скорость v, которая шаг за шагом двигает точки."
    ],
    "formulas": [
      {
        "label": "распределение мира",
        "expr": "z ~ N(μ, Σ),   p(z) = e^(−d²/2) / (2π·√|Σ|)"
      },
      {
        "label": "расстояние от центра с учётом формы облака",
        "expr": "d² = (z − μ)ᵀ·Σ⁻¹·(z − μ)"
      },
      {
        "label": "вероятность мира, если заранее все три равновероятны",
        "expr": "P(k | z) = p_k(z) / Σ p_j(z)"
      },
      {
        "label": "интерполяция между двумя точками",
        "expr": "z(t) = (1 − t)·A + t·B,   0 ≤ t ≤ 1"
      },
      {
        "label": "отображение между двумя мирами",
        "expr": "T(z) = μ₂ + S₂·S₁⁻¹·(z − μ₁),   Σ = S·Sᵀ"
      },
      {
        "label": "интерполяция между двумя распределениями",
        "expr": "z(t) = (1 − t)·z + t·T(z),   v = T(z) − z"
      }
    ],
    "computation": [
      "Начальная точка z = (0.50, 1.00) принадлежит естественным лицам: μ = (0.00, 0.25), d² = 0.80, плотность 0.1272.",
      "Между A = (0.50, 1.00) и B = (4.40, −0.90) середина z(0.5) = (2.45, 0.05). Вероятность мультфильма там 0.97, а плотность падает до 0.0192.",
      "В середине изображение точки z(0.5) и среднее двух картинок отличаются на 0.177 (среднеквадратично, цвета от 0 до 1).",
      "Отображение в мультфильм переводит (0.50, 1.00) в (4.26, 0.47). Расстояние d² равно 0.80 до и после: типичное лицо остаётся таким же типичным.",
      "**Декодер – простое правило, а не обученная сеть.** Он смешивает три мира по их вероятностям. u₁ задаёт свет; u₂ наклоняет голову на фото или меняет мужчина–женщина у рисованного лица. Где d² больше 9 для всех облаков, добавляется шум.",
      "Мультяшная и карандашная картинки получены из одной фотографии обработкой изображения."
    ],
    "how_to_use": [
      {
        "control": "Одна точка",
        "text": "щёлкните в любом месте и прочитайте формулы; затем попробуйте пустые места."
      },
      {
        "control": "Между двумя точками",
        "text": "перетаскивайте A и B. Сначала поставьте обе в одно облако, потом в разные."
      },
      {
        "control": "Между двумя распределениями",
        "text": "проследите за одной точкой и за всем золотым облаком на пути в другой мир."
      },
      {
        "control": "Положение t",
        "text": "остановитесь в любом месте пути."
      },
      {
        "control": "Пуск",
        "text": "запустите t от 0 до 1."
      },
      {
        "control": "Целевой мир",
        "text": "выберите мультфильм или эскизы – два противоположных направления."
      },
      {
        "control": "Расстояние между мирами",
        "text": "раздвиньте миры: на пути появится пустая область."
      },
      {
        "control": "Разброс облаков",
        "text": "широкие облака перекрываются, и переход становится плавным."
      },
      {
        "control": "Лицо",
        "text": "на фото лучше видна смена мира, на рисованном лице – ещё и изменения вдоль облака."
      }
    ],
    "notice": [
      "Внутри одного облака все изображения на пути принадлежат одному миру.",
      "Между облаками плотность падает: путь проходит там, где изображений почти нет.",
      "Интерполяция координат сохраняет одного чёткого человека, интерполяция пикселей показывает двух сразу.",
      "При t = 1 золотое облако полностью совпадает с целевым."
    ],
    "misconceptions": [
      {
        "myth": "Интерполяция – это растворение одной картинки в другой.",
        "truth": "это интерполяция пикселей. Интерполяция скрытых координат проходит через новые изображения."
      },
      {
        "myth": "Любая точка между двумя изображениями – хорошее изображение.",
        "truth": "только там, где плотность высока; между далёкими мирами путь почти пуст."
      },
      {
        "myth": "GAN вычисляет именно это T.",
        "truth": "это T – точная формула для нормальных распределений. Для реальных распределений её нет, поэтому отображение учит сеть."
      },
      {
        "myth": "Из одного распределения в другое ведёт только одно отображение.",
        "truth": "их много; это сохраняет координаты u каждой точки."
      }
    ],
    "links": [
      {
        "id": "of-manifold",
        "text": "почему изображения вообще лежат на поверхности."
      },
      {
        "id": "of-manifold-transfer",
        "text": "то же путешествие без формул."
      },
      {
        "id": "of-gradient-descent-1d",
        "text": "как сеть находит числа своего отображения."
      }
    ]
  }
} /* JSON-END */;
