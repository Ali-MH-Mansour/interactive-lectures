/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-manifold>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-manifold"] = /* JSON-START */ {
  "id": "of-manifold",
  "concept": "manifold",
  "version": "0.1.0",
  "guide": [
    {
      "set": {},
      "en": {
        "do": "Look at the point on the coloured surface and at the picture beside it.",
        "see": "The picture is a proper face, and the distance to the nearest face is 0.000.",
        "why": "Each picture is 3072 numbers, that is, one point in a huge space. Faces occupy only a thin surface in it, and this point lies on that surface."
      },
      "ru": {
        "do": "Посмотрите на точку на цветной поверхности и на картинку рядом.",
        "see": "На картинке нормальное лицо, расстояние до ближайшего лица 0.000.",
        "why": "Каждое изображение – это 3072 числа, то есть одна точка огромного пространства. Лица занимают в нём лишь тонкую поверхность, и эта точка лежит на ней."
      },
      "ar": {
        "do": "انظر إلى النقطة على السطح الملوّن وإلى الصورة بجانبها.",
        "see": "الصورة وجه سليم، والمسافة إلى أقرب وجه 0.000.",
        "why": "كل صورة هي 3072 رقمًا، أي نقطة واحدة في فضاء هائل. والوجوه لا تشغل منه إلا سطحًا رقيقًا، وهذه النقطة تقع عليه."
      }
    },
    {
      "set": {
        "u": -0.8
      },
      "en": {
        "do": "Move **Along the surface: head turn** to −0.8.",
        "see": "The head turns to the other side, but the picture is still a face. The distance stays 0.000.",
        "why": "You moved along the surface. Its directions are the meaningful changes: turn, mood, and so on."
      },
      "ru": {
        "do": "Сдвиньте **По поверхности: поворот головы** к −0.8.",
        "see": "Голова поворачивается в другую сторону, но это по-прежнему лицо. Расстояние остаётся 0.000.",
        "why": "Вы двигались по поверхности. Её направления – это осмысленные изменения: поворот, настроение и другие."
      },
      "ar": {
        "do": "حرّك **على السطح: التفات الرأس** إلى السالب 0.8.",
        "see": "يلتفت الرأس إلى الجهة الأخرى، لكن الصورة تبقى وجهًا، والمسافة تبقى 0.000.",
        "why": "لأنك تحركت على السطح نفسه. واتجاهات السطح هي التغيّرات التي لها معنى: الالتفات والمزاج وغيرهما."
      }
    },
    {
      "set": {
        "u": 1.4
      },
      "en": {
        "do": "Continue the same slider past the edge, to 1.4.",
        "see": "The face falls apart, and the distance grows to 0.121.",
        "why": "The surface has a boundary. Behind it there are no faces, even if you keep the same direction."
      },
      "ru": {
        "do": "Ведите тот же ползунок дальше, за границу, до 1.4.",
        "see": "Лицо распадается, расстояние растёт до 0.121.",
        "why": "У поверхности есть граница. За ней лиц нет, даже если двигаться в том же направлении."
      },
      "ar": {
        "do": "تابع بالمزلاج نفسه حتى تتجاوز الحافة، إلى 1.4.",
        "see": "يتفكك الوجه، وتكبر المسافة إلى 0.121.",
        "why": "للسطح حدود، ولا توجد وجوه خلفها حتى لو بقيت في الاتجاه نفسه."
      }
    },
    {
      "set": {
        "off": 0.3
      },
      "en": {
        "do": "Return the head turn to 0.4 and move **Away from the surface** to 0.30.",
        "see": "Noise covers the face, and the distance is 0.118.",
        "why": "You left the surface. In almost every direction of the big space there is only noise."
      },
      "ru": {
        "do": "Верните поворот к 0.4 и сдвиньте **Прочь от поверхности** до 0.30.",
        "see": "Лицо покрывается шумом, расстояние 0.118.",
        "why": "Вы сошли с поверхности. Почти в любом направлении большого пространства есть только шум."
      },
      "ar": {
        "do": "أعد الالتفات إلى 0.4، وحرّك **الابتعاد عن السطح** إلى 0.30.",
        "see": "يغطي الضجيج الوجه، وتصبح المسافة 0.118.",
        "why": "لأنك غادرت السطح. وفي أغلب اتجاهات الفضاء الكبير لا يوجد إلا الضجيج."
      }
    },
    {
      "set": {
        "view": "path"
      },
      "en": {
        "do": "Open **From face to face** and compare the two rows in the middle.",
        "see": "The straight line gives a double picture, 0.117 away from any face. The path along the surface gives a proper face, 0.000.",
        "why": "The surface is curved, so a straight line between two faces leaves it. This is why models learn to move along the surface."
      },
      "ru": {
        "do": "Откройте **От лица к лицу** и сравните два ряда посередине.",
        "see": "Прямая даёт двойное изображение, в 0.117 от любого лица. Путь вдоль поверхности даёт нормальное лицо, 0.000.",
        "why": "Поверхность изогнута, и прямая между двумя лицами с неё сходит. Поэтому модели учатся двигаться вдоль поверхности."
      },
      "ar": {
        "do": "افتح **من وجه إلى وجه** وقارن بين الصفين في المنتصف.",
        "see": "الخط المستقيم يعطي صورة مزدوجة تبعد 0.117 عن أي وجه، والطريق على السطح يعطي وجهًا سليمًا مسافته 0.000.",
        "why": "السطح منحنٍ، فالخط المستقيم بين وجهين يخرج منه. ولهذا تتعلم النماذج أن تتحرك على السطح."
      }
    },
    {
      "set": {
        "view": "random"
      },
      "en": {
        "do": "Open **Random pictures** and press **20 more pictures** several times.",
        "see": "Not one face appears, only noise.",
        "why": "Faces take up almost no room in the space of all pictures. A generative model has to find this tiny region."
      },
      "ru": {
        "do": "Откройте **Случайные изображения** и несколько раз нажмите **Ещё 20 изображений**.",
        "see": "Не появляется ни одного лица, только шум.",
        "why": "Лица почти не занимают места среди всех изображений. Генеративная модель должна найти эту крошечную область."
      },
      "ar": {
        "do": "افتح **صور عشوائية** واضغط **20 صورة أخرى** عدة مرات.",
        "see": "لا يظهر أي وجه، بل ضجيج فقط.",
        "why": "الوجوه لا تشغل تقريبًا أي مكان بين كل الصور الممكنة. وعلى النموذج التوليدي أن يجد هذه المنطقة الصغيرة جدًا."
      }
    }
  ],
  "en": {
    "summary": "A colour picture is a point in a space with thousands of axes. Nearly every point of that space is noise. The pictures we care about, such as faces, lie on a thin curved surface inside it: a manifold. Generative models learn where this surface is and how to move to it and along it.",
    "concept": [
      "**A picture is a point.** A picture of 32 × 32 pixels with three colours is a list of 3072 numbers, so it is one point in a space with 3072 axes. Changing one pixel moves the point a little.",
      "**Meaningful pictures are rare.** Choose the 3072 numbers at random and you get noise, every time. Pictures of faces are possible points too, but they fill almost none of the space.",
      "**The manifold.** The faces are not scattered. Turn the head a little and you get a neighbouring face; the points join into a surface. Here it has only two directions, the turn of the head and the mood, although it lies in a space with 3072.",
      "**It has places and an edge.** Each place on the surface is a certain kind of face. Go past the edge and the face falls apart. Step off the surface and the picture turns into noise.",
      "**What generative models do with it.** They learn from examples where the surface lies. An autoencoder and a VAE learn a map to it and back: picture → a few numbers → picture. In a GAN the discriminator learns to tell points of the surface from the others, and that pushes the generator towards it."
    ],
    "formulas": [
      {
        "label": "a picture as a point",
        "expr": "x ∈ [0, 1]³⁰⁷²      32 · 32 · 3 = 3072"
      },
      {
        "label": "number of different pictures with 256 levels per value",
        "expr": "256³⁰⁷² ≈ 10⁷³⁹⁸"
      },
      {
        "label": "the surface of faces in this widget",
        "expr": "x = face(u, v),      −1 ≤ u, v ≤ 1"
      },
      {
        "label": "distance to the nearest face",
        "expr": "d(x) = min over (u, v) of √( Σ (x_i − face(u, v)_i)² / 3072 )"
      },
      {
        "label": "maps to the surface and back",
        "expr": "encoder: x → (u, v)      decoder: (u, v) → x"
      }
    ],
    "computation": [
      "The faces are drawn from two numbers, u (head turn) and v (mood). For u = 0.4 and v = 0.6 the picture is exactly on the surface, so the distance is 0.000.",
      "**Away from the surface** mixes the face with a fixed noise picture: 0.30 means 70% face and 30% noise. The nearest face is found by comparing all 3072 numbers with 441 faces of the surface.",
      "**From face to face** with the default ends: the middle of the straight line is the average of two faces, 0.117 away from any face. The middle of the path along the surface is a face, distance 0.000.",
      "The random pictures stay near 0.38 from the nearest face, and none of them is a face.",
      "The pictures and the distances are computed on all 3072 numbers. The 3-D scene is a drawing: three axes stand in for 3072."
    ],
    "how_to_use": [
      {
        "control": "Along the surface: head turn",
        "text": "move between −1 and 1 and the face stays a face; go past ±1 and it crosses the edge."
      },
      {
        "control": "Along the surface: mood",
        "text": "the second direction of the same surface. You can also drag the point in the scene."
      },
      {
        "control": "Away from the surface",
        "text": "step off the surface and watch the dashed line back to the nearest face."
      },
      {
        "control": "From face to face",
        "text": "compare the two rows: the straight line gives a double exposure, the path along the surface gives faces."
      },
      {
        "control": "Start face",
        "text": "bring the two ends close together: for near faces the straight line is almost as good."
      },
      {
        "control": "Random pictures",
        "text": "look at what points chosen at random look like."
      },
      {
        "control": "20 more pictures",
        "text": "keep trying and see whether a face ever appears."
      }
    ],
    "notice": [
      "A small step along the surface gives another face; a small step in a random direction gives a spoiled one.",
      "The average of two faces is usually not a face.",
      "For two close faces the straight line and the surface almost coincide: a curved surface looks flat up close.",
      "Two numbers are enough to describe a point on the surface, although the picture has 3072."
    ],
    "misconceptions": [
      {
        "myth": "The space of pictures is mostly filled with real pictures.",
        "truth": "almost all of it is noise; meaningful pictures are a tiny part."
      },
      {
        "myth": "A generative model stores the training pictures and puts them together.",
        "truth": "it learns the region where such pictures lie and takes new points from it."
      },
      {
        "myth": "Real faces lie on a surface with two directions.",
        "truth": "two is the choice of this widget. Real photos need many more directions, but still far fewer than pixels."
      },
      {
        "myth": "A manifold is always a flat sheet.",
        "truth": "it is curved; only a small piece of it looks flat."
      }
    ],
    "links": [
      {
        "id": "of-pca-shadow",
        "text": "finding a few directions that describe the data, when the surface is flat."
      },
      {
        "id": "of-word-embeddings",
        "text": "meaning as position in a space, for words."
      },
      {
        "id": "of-eigen-direction",
        "text": "directions that matter more than others."
      }
    ]
  },
  "ru": {
    "summary": "Цветное изображение – это точка в пространстве с тысячами осей. Почти каждая точка этого пространства – шум. Нужные нам изображения, например лица, лежат внутри него на тонкой изогнутой поверхности – многообразии. Генеративные модели узнают, где эта поверхность и как двигаться к ней и вдоль неё.",
    "concept": [
      "**Изображение – это точка.** Изображение 32 × 32 пикселя с тремя цветами – список из 3072 чисел, то есть одна точка в пространстве с 3072 осями. Измените один пиксель, и точка немного сдвинется.",
      "**Осмысленные изображения редки.** Выберите 3072 числа случайно, и каждый раз получится шум. Лица – тоже возможные точки, но они почти не занимают места в этом пространстве.",
      "**Многообразие.** Лица не разбросаны. Чуть поверните голову, и получится соседнее лицо; точки складываются в поверхность. Здесь у неё всего два направления, поворот головы и настроение, хотя лежит она в пространстве с 3072.",
      "**У него есть места и граница.** Каждому месту на поверхности соответствует свой вид лица. За границей лицо распадается. В стороне от поверхности изображение превращается в шум.",
      "**Что с ним делают генеративные модели.** По примерам они узнают, где лежит поверхность. Автоэнкодер и VAE учат отображение туда и обратно: изображение → несколько чисел → изображение. В GAN дискриминатор учится отличать точки поверхности от остальных и этим подталкивает к ней генератор."
    ],
    "formulas": [
      {
        "label": "изображение как точка",
        "expr": "x ∈ [0, 1]³⁰⁷²      32 · 32 · 3 = 3072"
      },
      {
        "label": "число разных изображений при 256 уровнях",
        "expr": "256³⁰⁷² ≈ 10⁷³⁹⁸"
      },
      {
        "label": "поверхность лиц в этом виджете",
        "expr": "x = face(u, v),      −1 ≤ u, v ≤ 1"
      },
      {
        "label": "расстояние до ближайшего лица",
        "expr": "d(x) = min over (u, v) of √( Σ (x_i − face(u, v)_i)² / 3072 )"
      },
      {
        "label": "отображения на поверхность и обратно",
        "expr": "encoder: x → (u, v)      decoder: (u, v) → x"
      }
    ],
    "computation": [
      "Лица строятся по двум числам: u (поворот головы) и v (настроение). При u = 0.4 и v = 0.6 изображение лежит точно на поверхности, расстояние 0.000.",
      "**Прочь от поверхности** смешивает лицо с постоянным шумом: 0.30 означает 70% лица и 30% шума. Ближайшее лицо находится сравнением всех 3072 чисел с 441 лицом поверхности.",
      "**От лица к лицу** при начальных концах: середина прямой – это среднее двух лиц, до любого лица 0.117. Середина пути вдоль поверхности – лицо, расстояние 0.000.",
      "Случайные изображения остаются примерно в 0.38 от ближайшего лица, и лиц среди них нет.",
      "Изображения и расстояния вычислены по всем 3072 числам. Трёхмерная сцена – рисунок: три оси вместо 3072."
    ],
    "how_to_use": [
      {
        "control": "По поверхности: поворот головы",
        "text": "между −1 и 1 лицо остаётся лицом; за ±1 вы пересекаете границу."
      },
      {
        "control": "По поверхности: настроение",
        "text": "второе направление той же поверхности. Точку можно перетаскивать и прямо на рисунке."
      },
      {
        "control": "Прочь от поверхности",
        "text": "сойдите с поверхности и посмотрите на пунктир к ближайшему лицу."
      },
      {
        "control": "От лица к лицу",
        "text": "сравните два ряда: прямая даёт наложение двух лиц, путь вдоль поверхности даёт лица."
      },
      {
        "control": "Первое лицо",
        "text": "сблизьте концы: для близких лиц прямая почти не хуже."
      },
      {
        "control": "Случайные изображения",
        "text": "посмотрите, как выглядят случайно выбранные точки."
      },
      {
        "control": "Ещё 20 изображений",
        "text": "пробуйте дальше и проверьте, появится ли хоть одно лицо."
      }
    ],
    "notice": [
      "Малый шаг вдоль поверхности даёт другое лицо, малый шаг в случайном направлении портит его.",
      "Среднее двух лиц обычно не лицо.",
      "Для двух близких лиц прямая и поверхность почти совпадают: вблизи изогнутая поверхность выглядит плоской.",
      "Точку на поверхности описывают два числа, хотя в изображении их 3072."
    ],
    "misconceptions": [
      {
        "myth": "Пространство изображений в основном заполнено настоящими изображениями.",
        "truth": "почти всё оно – шум; осмысленные изображения занимают ничтожную часть."
      },
      {
        "myth": "Генеративная модель хранит обучающие изображения и склеивает их.",
        "truth": "она узнаёт область, где лежат такие изображения, и берёт из неё новые точки."
      },
      {
        "myth": "Настоящие лица лежат на поверхности с двумя направлениями.",
        "truth": "два – это выбор виджета. Реальным фотографиям нужно намного больше направлений, но всё же гораздо меньше, чем пикселей."
      },
      {
        "myth": "Многообразие – это всегда плоский лист.",
        "truth": "оно изогнуто; плоским выглядит только малый его кусок."
      }
    ],
    "links": [
      {
        "id": "of-pca-shadow",
        "text": "как найти несколько направлений, описывающих данные, если поверхность плоская."
      },
      {
        "id": "of-word-embeddings",
        "text": "смысл как положение в пространстве, для слов."
      },
      {
        "id": "of-eigen-direction",
        "text": "направления, которые важнее других."
      }
    ]
  }
} /* JSON-END */;
