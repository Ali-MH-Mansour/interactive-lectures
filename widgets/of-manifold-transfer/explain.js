/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-manifold-transfer>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-manifold-transfer"] = /* JSON-START */ {
  "id": "of-manifold-transfer",
  "concept": "manifold",
  "version": "0.1.0",
  "guide": [
    {
      "set": {
        "style": 1
      },
      "en": {
        "do": "Move **Between worlds** slowly from 0 to 1.",
        "see": "The natural face becomes a cartoon of the same person.",
        "why": "Natural faces and cartoons are two surfaces in one space. This slider moves the point from one surface to the other."
      },
      "ru": {
        "do": "Медленно ведите **Между мирами** от 0 до 1.",
        "see": "Естественное лицо становится мультяшным, но человек тот же.",
        "why": "Естественные лица и мультфильм – две поверхности в одном пространстве. Этот ползунок переводит точку с одной на другую."
      },
      "ar": {
        "do": "حرّك **بين العوالم** ببطء من 0 إلى 1.",
        "see": "يتحول الوجه الطبيعي إلى كرتون، ويبقى الشخص نفسه.",
        "why": "الوجوه الطبيعية والكرتون سطحان في فضاء واحد، وهذا المزلاج ينقل النقطة من سطح إلى آخر."
      }
    },
    {
      "set": {
        "style": 0.5
      },
      "en": {
        "do": "Stop the same slider in the middle, at 0.50.",
        "see": "You see a mixture of two drawings that belongs to neither world.",
        "why": "Between the two surfaces there is almost nothing real. The value of the journey is in its end, not in its middle."
      },
      "ru": {
        "do": "Остановите тот же ползунок посередине, на 0.50.",
        "see": "Видна смесь двух рисунков, которая не принадлежит ни одному миру.",
        "why": "Между двумя поверхностями почти нет настоящих изображений. Ценен конец пути, а не его середина."
      },
      "ar": {
        "do": "أوقف المزلاج نفسه في المنتصف، عند 0.50.",
        "see": "ترى خليطًا من رسمين لا ينتمي إلى أي من العالمين.",
        "why": "بين السطحين لا يوجد تقريبًا أي صور حقيقية. فالمهم هو نهاية الطريق لا منتصفه."
      }
    },
    {
      "set": {
        "style": -1
      },
      "en": {
        "do": "Now go the opposite way, to −1.",
        "see": "The same person appears as a pencil sketch.",
        "why": "The opposite direction leads to a third world. The direction of movement decides which world you reach."
      },
      "ru": {
        "do": "Теперь идите в обратную сторону, до −1.",
        "see": "Тот же человек появляется карандашным эскизом.",
        "why": "Противоположное направление ведёт в третий мир. Направление решает, куда вы попадёте."
      },
      "ar": {
        "do": "اذهب الآن في الاتجاه المعاكس حتى السالب 1.",
        "see": "يظهر الشخص نفسه رسمًا بالقلم.",
        "why": "الاتجاه المعاكس يقود إلى عالم ثالث. فاتجاه الحركة هو الذي يحدد العالم الذي تصل إليه."
      }
    },
    {
      "set": {
        "style": 1,
        "g": 0.8
      },
      "en": {
        "do": "Put **Between worlds** at 1 and move **Man – woman** to 0.8.",
        "see": "The person changes, but the picture is still a cartoon.",
        "why": "This is movement inside one surface. It changes meaning, such as sex, age or power, and keeps the world."
      },
      "ru": {
        "do": "Поставьте **Между мирами** на 1 и сдвиньте **Мужчина – женщина** до 0.8.",
        "see": "Меняется человек, но картинка остаётся мультяшной.",
        "why": "Это движение внутри одной поверхности. Оно меняет смысл – пол, возраст, власть – и сохраняет мир."
      },
      "ar": {
        "do": "ضع **بين العوالم** عند 1، وحرّك **رجل – امرأة** إلى 0.8.",
        "see": "يتغير الشخص، لكن الصورة تبقى كرتونًا.",
        "why": "هذه حركة داخل السطح نفسه. تغيّر المعنى، مثل الجنس والعمر والسلطة، وتحافظ على العالم."
      }
    },
    {
      "set": {
        "view": "same"
      },
      "math": "king − man + woman = ?",
      "en": {
        "do": "Open **Same direction, other face** and compare the last two pictures in each row.",
        "see": "For the crown they are almost equal. For the cartoon, the pixel arithmetic leaves a ghost of the first face.",
        "why": "The crown is one simple step for everyone. The change of world is different for every face, so a network has to learn it."
      },
      "ru": {
        "do": "Откройте **То же направление, другое лицо** и сравните две последние картинки в каждом ряду.",
        "see": "Для короны они почти одинаковы. Для мультфильма арифметика пикселей оставляет призрак первого лица.",
        "why": "Корона – один простой шаг для всех. Смена мира у каждого лица своя, поэтому её должна выучить сеть."
      },
      "ar": {
        "do": "افتح **الاتجاه نفسه لوجه آخر** وقارن بين آخر صورتين في كل صف.",
        "see": "في صف التاج هما متطابقتان تقريبًا، وفي صف الكرتون يترك حساب البكسلات شبحًا للوجه الأول.",
        "why": "التاج خطوة بسيطة واحدة للجميع. أما تغيير العالم فيختلف من وجه إلى آخر، ولذلك يجب أن تتعلمه شبكة."
      }
    },
    {
      "set": {
        "view": "many",
        "style": 1
      },
      "en": {
        "do": "Open **A whole distribution** and put **Between worlds** at 1.",
        "see": "The whole group moves to the cartoon surface. Everyone keeps their own age and hair.",
        "why": "The transfer is a movement of one distribution onto another. A GAN for image translation learns exactly this from examples, and there is no magic in it."
      },
      "ru": {
        "do": "Откройте **Целое распределение** и поставьте **Между мирами** на 1.",
        "see": "Вся группа переходит на поверхность мультфильма. Каждый сохраняет свой возраст и причёску.",
        "why": "Перенос – это движение одного распределения на другое. GAN для перевода изображений учит именно это на примерах, и никакой магии здесь нет."
      },
      "ar": {
        "do": "افتح **توزيع كامل** وضع **بين العوالم** عند 1.",
        "see": "تنتقل المجموعة كلها إلى سطح الكرتون، ويحتفظ كل شخص بعمره وشعره.",
        "why": "التحويل هو انتقال توزيع كامل إلى توزيع آخر. وهذا ما تتعلمه شبكات GAN لتحويل الصور من الأمثلة، فليس في الأمر سحر."
      }
    }
  ],
  "en": {
    "summary": "Natural faces, cartoons and pencil sketches are different regions of one space of pictures. Moving in one direction changes the world and keeps the person; moving in other directions changes the person and keeps the world. Turning photos into cartoons is a learned move from one distribution to another, not magic.",
    "concept": [
      "**One space, several surfaces.** Every picture is a point in the same space. Natural-looking faces form one surface, cartoons another, sketches a third. Between them lie pictures that belong to none.",
      "**A direction between worlds.** Go one way from the natural faces and you arrive at the cartoons; go the opposite way and you arrive at the sketches. The place on the surface stays the same, so it is still the same person.",
      "**Directions inside a world.** Along the surface other properties change: man–woman, age, power. The same is known from words, where king − man + woman lands near queen.",
      "**Easy and hard directions.** Adding a crown changes almost the same pixels on every head, so subtracting and adding pictures works. Changing the world redraws everything in a way that depends on the face, and one fixed difference of pixels leaves ghosts of the other person.",
      "**Two distributions.** A set of natural faces is a cloud of points on one surface, a set of cartoons is a cloud on another. A generator learns a map that carries the first cloud onto the second. The discriminator checks whether the result lies on the cartoon surface.",
      "**Keeping the person.** Landing on the right surface is not enough: every photo could turn into the same cartoon. CycleGAN therefore also requires that the way back returns the original picture."
    ],
    "formulas": [
      {
        "label": "what a picture depends on in this widget",
        "expr": "person = (man–woman, age, crown)      picture = draw(world, person)"
      },
      {
        "label": "arithmetic of directions",
        "expr": "queen ≈ king − man + woman"
      },
      {
        "label": "the straight way between two worlds",
        "expr": "x_t = (1 − t)·natural(person) + t·cartoon(person)"
      },
      {
        "label": "two learned maps",
        "expr": "G: natural → cartoon      F: cartoon → natural"
      },
      {
        "label": "the way there and back",
        "expr": "F(G(x)) ≈ x"
      }
    ],
    "computation": [
      "Every face is drawn in code from three numbers and the chosen world, on 96 × 96 pixels with three colours. No photo of a real person is used.",
      "**Between worlds** at 0.50 mixes the pixels of the two drawings half and half. At 1.00 and −1.00 the picture is the drawing of that world.",
      "In **Same direction, other face** the fourth picture is computed from the pixels of the first three. The fifth is what lies on the surface.",
      "For the crown the two differ by 0.003 on average (root mean square, colours from 0 to 1); for the cartoon by 0.16.",
      "The scene is a drawing: height stands for the world, width for man–woman, depth for age, and the crown shifts the point a little."
    ],
    "how_to_use": [
      {
        "control": "Between worlds",
        "text": "go slowly from 0 to 1 and see where the picture belongs to neither world; then try the negative side."
      },
      {
        "control": "Man – woman",
        "text": "move along the surface; the world does not change."
      },
      {
        "control": "Age",
        "text": "the second direction on the same surface."
      },
      {
        "control": "Power (crown)",
        "text": "raise it to turn a man into a king and a woman into a queen."
      },
      {
        "control": "Same direction, other face",
        "text": "compare the fourth and the fifth picture in each row, and choose another face B with the sliders."
      },
      {
        "control": "A whole distribution",
        "text": "move twelve faces at once and check that each keeps its age, hair and crown."
      }
    ],
    "notice": [
      "The same step means the same change for different people.",
      "The dashed line joins one person in three worlds.",
      "The half-way picture is a double image, not a half-cartoon person.",
      "A good translation changes the surface and keeps the place on it."
    ],
    "misconceptions": [
      {
        "myth": "A GAN paints a cartoon over the photo.",
        "truth": "it learns a map from one region of the space to another and produces a new point there."
      },
      {
        "myth": "The direction from photos to cartoons is one fixed vector of pixels.",
        "truth": "in pixels it depends on the face; networks learn a map, or inner coordinates where the direction becomes simple."
      },
      {
        "myth": "Training needs a photo and a cartoon of the same person.",
        "truth": "CycleGAN learns from two separate collections, one of each kind."
      },
      {
        "myth": "Real worlds are as tidy as these sheets.",
        "truth": "real surfaces have many directions, are uneven, and the properties are often entangled."
      }
    ],
    "links": [
      {
        "id": "of-manifold",
        "text": "start here: one surface of faces in the space of all pictures."
      },
      {
        "id": "of-word-embeddings",
        "text": "the same arithmetic of directions with words."
      }
    ]
  },
  "ru": {
    "summary": "Естественные лица, мультфильм и эскизы – разные области одного пространства изображений. Движение в одном направлении меняет мир и сохраняет человека, движение в других меняет человека и сохраняет мир. Превращение фото в мультфильм – это выученный переход от одного распределения к другому, а не магия.",
    "concept": [
      "**Одно пространство, несколько поверхностей.** Каждое изображение – точка одного и того же пространства. Естественные лица образуют одну поверхность, мультяшные – другую, эскизы – третью. Между ними лежат изображения, которые не принадлежат ни одной.",
      "**Направление между мирами.** Идите от естественных лиц в одну сторону – придёте к мультфильму, в обратную – к эскизам. Место на поверхности не меняется, поэтому человек остаётся тем же.",
      "**Направления внутри мира.** Вдоль поверхности меняются другие свойства: мужчина–женщина, возраст, власть. То же известно для слов: король − мужчина + женщина оказывается рядом со словом «королева».",
      "**Лёгкие и трудные направления.** Корона меняет почти одни и те же пиксели на любой голове, поэтому вычитание и сложение картинок работает. Смена мира перерисовывает всё, и по-разному для разных лиц: одна постоянная разность пикселей оставляет «призраков» другого человека.",
      "**Два распределения.** Набор естественных лиц – облако точек на одной поверхности, набор мультяшных – облако на другой. Генератор учится отображению, которое переносит первое облако на второе. Дискриминатор проверяет, лежит ли результат на поверхности мультфильма.",
      "**Как сохранить человека.** Попасть на нужную поверхность мало: все фото могли бы превратиться в один и тот же рисунок. Поэтому CycleGAN требует ещё, чтобы обратный путь возвращал исходное изображение."
    ],
    "formulas": [
      {
        "label": "от чего зависит изображение в этом виджете",
        "expr": "person = (man–woman, age, crown)      picture = draw(world, person)"
      },
      {
        "label": "арифметика направлений",
        "expr": "queen ≈ king − man + woman"
      },
      {
        "label": "прямой путь между двумя мирами",
        "expr": "x_t = (1 − t)·natural(person) + t·cartoon(person)"
      },
      {
        "label": "два выученных отображения",
        "expr": "G: natural → cartoon      F: cartoon → natural"
      },
      {
        "label": "путь туда и обратно",
        "expr": "F(G(x)) ≈ x"
      }
    ],
    "computation": [
      "Каждое лицо рисуется программой по трём числам и выбранному миру: 96 × 96 пикселей, три цвета. Фотографии реальных людей не используются.",
      "**Между мирами** при 0.50 смешивает пиксели двух рисунков пополам. При 1.00 и −1.00 изображение – рисунок соответствующего мира.",
      "В режиме **То же направление, другое лицо** четвёртая картинка вычислена из пикселей первых трёх. Пятая – то, что лежит на поверхности.",
      "Для короны они отличаются в среднем на 0.003 (среднеквадратично, цвета от 0 до 1), для мультфильма – на 0.16.",
      "Сцена – рисунок: высота означает мир, ширина – мужчина–женщина, глубина – возраст, а корона немного сдвигает точку."
    ],
    "how_to_use": [
      {
        "control": "Между мирами",
        "text": "медленно двигайтесь от 0 к 1 и заметьте, где изображение не принадлежит ни одному миру; затем попробуйте отрицательную сторону."
      },
      {
        "control": "Мужчина – женщина",
        "text": "двигайтесь вдоль поверхности; мир не меняется."
      },
      {
        "control": "Возраст",
        "text": "второе направление на той же поверхности."
      },
      {
        "control": "Власть (корона)",
        "text": "увеличьте, и мужчина станет королём, а женщина – королевой."
      },
      {
        "control": "То же направление, другое лицо",
        "text": "сравните четвёртую и пятую картинки в каждом ряду и выберите ползунками другое лицо B."
      },
      {
        "control": "Целое распределение",
        "text": "переместите двенадцать лиц сразу и проверьте, что у каждого остались возраст, волосы и корона."
      }
    ],
    "notice": [
      "Один и тот же шаг означает одно и то же изменение для разных людей.",
      "Пунктир соединяет одного человека в трёх мирах.",
      "Изображение на полпути – двойной снимок, а не наполовину мультяшный человек.",
      "Хороший перевод меняет поверхность и сохраняет место на ней."
    ],
    "misconceptions": [
      {
        "myth": "GAN рисует мультфильм поверх фотографии.",
        "truth": "она учит отображение из одной области пространства в другую и создаёт там новую точку."
      },
      {
        "myth": "Направление от фото к мультфильму – один постоянный вектор пикселей.",
        "truth": "в пикселях оно зависит от лица; сети учат отображение или внутренние координаты, где направление становится простым."
      },
      {
        "myth": "Для обучения нужны фото и рисунок одного и того же человека.",
        "truth": "CycleGAN учится на двух отдельных наборах изображений."
      },
      {
        "myth": "Настоящие миры так же аккуратны, как эти листы.",
        "truth": "у реальных поверхностей много направлений, они неровные, а свойства часто переплетены."
      }
    ],
    "links": [
      {
        "id": "of-manifold",
        "text": "начните отсюда: одна поверхность лиц в пространстве всех изображений."
      },
      {
        "id": "of-word-embeddings",
        "text": "та же арифметика направлений для слов."
      }
    ]
  }
} /* JSON-END */;
