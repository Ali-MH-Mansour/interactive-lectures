/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-dimension-squeeze>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-dimension-squeeze"] = /* JSON-START */ {
  "id": "of-dimension-squeeze",
  "concept": "dimensionality-reduction",
  "version": "0.1.0",
  "guide": [
    {
      "set": {
        "row": 4
      },
      "en": {
        "do": "Move **Animal** to 4 and read the highlighted row.",
        "see": "One animal is six numbers.",
        "why": "Six numbers mean six axes. The animal is still one point, but in a space that nobody can draw."
      },
      "ru": {
        "do": "Сдвиньте **Животное** на 4 и прочитайте выделенную строку.",
        "see": "Одно животное – это шесть чисел.",
        "why": "Шесть чисел – шесть осей. Животное всё ещё одна точка, но в пространстве, которое нельзя нарисовать."
      },
      "ar": {
        "do": "حرّك **الحيوان** إلى 4 واقرأ الصف المظلل.",
        "see": "الحيوان الواحد هو ستة أرقام.",
        "why": "ستة أرقام تعني ستة محاور. ما زال الحيوان نقطة واحدة، لكن في فضاء لا يستطيع أحد رسمه."
      }
    },
    {
      "set": {
        "view": "pick",
        "row": 9
      },
      "en": {
        "do": "Open **Keep two** and look at animal 9.",
        "see": "Two numbers are left of six. With all six it is a cat; with these two the answer becomes “dog”. The classification is preserved for only 15 animals of 24.",
        "why": "Heavy animals are also tall, so body mass and height repeat each other. What the other four features knew is lost."
      },
      "ru": {
        "do": "Откройте **Оставить два** и посмотрите на животное 9.",
        "see": "От шести чисел осталось два. По всем шести это кошка, а по этим двум ответ – «собака». Классификация сохранена лишь у 15 животных из 24.",
        "why": "Тяжёлые животные ещё и высокие, поэтому масса и рост повторяют друг друга. То, что знали остальные четыре признака, потеряно."
      },
      "ar": {
        "do": "افتح **أبقِ اثنتين** وانظر إلى الحيوان 9.",
        "see": "بقي رقمان من ستة. بكل الميزات هو قط، وبهذين الرقمين يصبح الجواب «كلب». بقي التصنيف محفوظًا عند 15 حيوانًا فقط من 24.",
        "why": "الحيوانات الثقيلة طويلة أيضًا، فالكتلة والارتفاع يكرران المعلومة نفسها، وضاع ما كانت تعرفه الميزات الأربع الأخرى."
      }
    },
    {
      "set": {
        "view": "pick",
        "f1": 0,
        "f2": 2
      },
      "en": {
        "do": "Choose another pair: **First axis** – ear length, **Second axis** – snout length.",
        "see": "Still 33% of the spread, but only 1 mistake.",
        "why": "This was a lucky pair. Six features give 15 pairs; a picture has thousands of numbers, and nobody can try all pairs by hand."
      },
      "ru": {
        "do": "Выберите другую пару: **Первая ось** – длина уха, **Вторая ось** – длина морды.",
        "see": "Разброса по-прежнему 33%, но ошибка всего 1.",
        "why": "Нам повезло с парой. Шесть признаков дают 15 пар, а в изображении тысячи чисел, и вручную все пары не перебрать."
      },
      "ar": {
        "do": "اختر زوجًا آخر: **المحور الأول** طول الأذن، و**المحور الثاني** طول الخطم.",
        "see": "ما زال التباين 33%، لكن الأخطاء 1 فقط.",
        "why": "هذا زوج محظوظ. ست ميزات تعطي 15 زوجًا، أما الصورة ففيها آلاف الأرقام، ولا يمكن تجربة كل الأزواج يدويًا."
      }
    },
    {
      "set": {
        "view": "squeeze",
        "t": 1,
        "row": 9
      },
      "en": {
        "do": "Open **Compress six into two** and move **Turn the view** slowly from 0 to 1.",
        "see": "Streams from all six features flow into two new numbers. Animal 9 is a cat again, and the classification is preserved for 24 animals of 24.",
        "why": "No feature is thrown away. Each new axis is compressed from all six; a thick stream means a large share."
      },
      "ru": {
        "do": "Откройте **Сжать шесть в два** и медленно ведите **Повернуть взгляд** от 0 до 1.",
        "see": "Потоки от всех шести признаков стекаются в два новых числа. Животное 9 снова кошка, и классификация сохранена у 24 животных из 24.",
        "why": "Ни один признак не выброшен. Каждая новая ось собрана из всех шести; толстый поток значит большую долю."
      },
      "ar": {
        "do": "افتح **اضغط الست في محورين** وحرّك **أدِر زاوية النظر** ببطء من 0 إلى 1.",
        "see": "تنساب الميزات الست كلها إلى رقمين جديدين. يعود الحيوان 9 قطًا، ويبقى التصنيف محفوظًا عند 24 من 24.",
        "why": "لم نتخلص من أي ميزة. كل محور جديد مضغوط من الميزات الست، والخط الأعرض يعني حصة أكبر."
      }
    },
    {
      "set": {
        "view": "both"
      },
      "en": {
        "do": "Open **Compare**.",
        "see": "Both pictures give each animal 2 numbers. Throwing away preserves the classification of 15 animals, compressing preserves all 24.",
        "why": "These are the same animals. The compressed axes still carry what all six features knew: the spread kept is 79%, not 33%."
      },
      "ru": {
        "do": "Откройте **Сравнить**.",
        "see": "На обоих рисунках у животного по 2 числа. Если выбросить признаки, классификация сохраняется у 15, если сжать – у всех 24.",
        "why": "Животные те же. Сжатые оси всё ещё несут то, что знали все шесть признаков: сохранено 79% разброса, а не 33%."
      },
      "ar": {
        "do": "افتح **قارن**.",
        "see": "في الرسمين لكل حيوان رقمان فقط. التخلص من الميزات يحفظ تصنيف 15 حيوانًا، والضغط يحفظ تصنيف الـ24 كلها.",
        "why": "هي الحيوانات نفسها. لكن المحاور المضغوطة ما زالت تحمل ما عرفته الميزات الست: حُفظ 79% من التباين بدل 33%."
      }
    },
    {
      "set": {
        "view": "both",
        "collar": true
      },
      "en": {
        "do": "Tick **Add a useless feature: collar number**.",
        "see": "The compressed picture now keeps 69% instead of 79%, and the classification is no better than before.",
        "why": "A random number adds spread but no knowledge. PCA looks only at spread; it does not know which feature is useful."
      },
      "ru": {
        "do": "Отметьте **Добавить бесполезный признак: номер ошейника**.",
        "see": "Сжатый рисунок сохраняет уже 69% вместо 79% и разделяет не лучше.",
        "why": "Случайное число добавляет разброс, но не знание. PCA смотрит только на разброс и не знает, какой признак полезен."
      },
      "ar": {
        "do": "ضع علامة على **أضف ميزة بلا فائدة: رقم الطوق**.",
        "see": "يحفظ الرسم المضغوط الآن 69% بدلًا من 79%، ولا يفصل أفضل من قبل.",
        "why": "الرقم العشوائي يضيف تباينًا ولا يضيف معرفة. وPCA ينظر إلى التباين فقط، ولا يعرف أي ميزة مفيدة."
      }
    }
  ],
  "en": {
    "summary": "Every feature is an axis, so many features make a space that cannot be drawn. Keeping two features throws the others away. Compression (PCA) builds two new axes from all of them and chooses the flat view that keeps the greatest spread.",
    "concept": [
      "**Many features, many axes.** Six measurements put each animal in a space with six axes. The mathematics works as before; only our eyes stop at three.",
      "**Keeping two.** The simplest way out is to look at two features. Everything that the other features knew is lost.",
      "**Features repeat each other.** A heavy animal is usually tall and long. Because of this repetition a few new axes can carry most of the information.",
      "**Compressing.** Turn the space until its shadow on a flat screen is as wide as possible. The two directions of that shadow are the first two principal components. Each is a mixture of all features.",
      "**The price.** Two axes keep 79% of the spread here, not 100%. The new axes also have no simple name such as “ear length”.",
      "**Spread is not usefulness.** PCA never sees who is a cat and who is a dog. Here the compression also preserves the classification of all 24 animals, but this is not guaranteed; it has to be checked."
    ],
    "formulas": [
      {
        "label": "bring all features to one scale",
        "expr": "z = (x − mean) / standard deviation"
      },
      {
        "label": "a new axis is a mixture of features",
        "expr": "axis₁ = v₁·z₁ + v₂·z₂ + … + v₆·z₆"
      },
      {
        "label": "share of the spread that a flat view keeps",
        "expr": "kept = (variance on axis₁ + variance on axis₂) / 6"
      },
      {
        "label": "two of six original features",
        "expr": "kept = (1 + 1) / 6 = 33%"
      }
    ],
    "computation": [
      "The 24 animals are the invented animals of the previous widget with three more measurements; they are not real data.",
      "All features are standardised, so every one has variance 1. This is why any two original features keep exactly 2/6 = 33%.",
      "The compressed axes are the two eigenvectors of the correlation matrix with the largest eigenvalues, computed in the page.",
      "**Turn the view** moves from the chosen pair of features (0) to the principal axes (1) through intermediate flat views.",
      "“Classification preserved” counts the animals that get the same answer from the 2 numbers as from all the features. In the panel, 0 means the average animal.",
      "Mistakes are counted for the straight boundary of a logistic regression in each picture, on the same 24 animals.",
      "The collar number is a random digit from 1 to 9 that has nothing to do with the kind of animal."
    ],
    "how_to_use": [
      {
        "control": "Six features",
        "text": "read a row: one animal, six numbers."
      },
      {
        "control": "First axis and Second axis",
        "text": "try several pairs and compare the mistakes."
      },
      {
        "control": "Turn the view",
        "text": "go slowly from 0 to 1 and watch the streams, the share and the answer."
      },
      {
        "control": "Compare",
        "text": "see the two pictures side by side."
      },
      {
        "control": "Animal",
        "text": "follow one animal through all the pictures; you can also click a point."
      },
      {
        "control": "Add a useless feature: collar number",
        "text": "see what noise does to the compression."
      }
    ],
    "notice": [
      "At 0 each axis is one feature: one stream flows into it, the others are crossed out.",
      "Body mass and height send almost equal streams to the new axis 1: together they mean size.",
      "The share always grows up to 1.00 and never beyond the PCA view."
    ],
    "misconceptions": [
      {
        "myth": "Compression chooses the two best features.",
        "truth": "it builds two new axes from all the features."
      },
      {
        "myth": "Compression loses nothing.",
        "truth": "it keeps the largest part of the spread; here 21% is lost."
      },
      {
        "myth": "PCA separates the classes on purpose.",
        "truth": "it does not know the classes; it looks only for the greatest spread."
      },
      {
        "myth": "More features always help.",
        "truth": "a useless feature adds spread that hides the useful one."
      }
    ],
    "links": [
      {
        "id": "of-features",
        "text": "start here: what a feature is and how it differs from a weight."
      },
      {
        "id": "of-pca-shadow",
        "text": "how the direction of greatest spread is found."
      },
      {
        "id": "of-manifold",
        "text": "a picture has 3072 features, and faces fill only a thin sheet among them."
      }
    ]
  },
  "ru": {
    "summary": "Каждый признак – это ось, поэтому много признаков дают пространство, которое нельзя нарисовать. Если оставить два признака, остальные пропадут. Сжатие (PCA) строит две новые оси из всех признаков и выбирает плоский вид, который сохраняет наибольший разброс.",
    "concept": [
      "**Много признаков – много осей.** Шесть измерений помещают животное в пространство с шестью осями. Математика работает как раньше, только глаз останавливается на трёх.",
      "**Оставить два.** Самый простой выход – смотреть на два признака. Всё, что знали остальные, потеряно.",
      "**Признаки повторяют друг друга.** Тяжёлое животное обычно высокое и длинное. Благодаря этому несколько новых осей могут нести большую часть сведений.",
      "**Сжать.** Поворачиваем пространство, пока его тень на плоском экране не станет самой широкой. Два направления этой тени – первые две главные компоненты. Каждая – смесь всех признаков.",
      "**Цена.** Две оси сохраняют здесь 79% разброса, а не 100%. И у новых осей нет простого имени вроде «длина уха».",
      "**Разброс – не польза.** PCA не видит, кто кошка, а кто собака. Здесь сжатие ещё и сохраняет классификацию всех 24 животных, но это не гарантировано; это надо проверять."
    ],
    "formulas": [
      {
        "label": "привести признаки к одному масштабу",
        "expr": "z = (x − среднее) / стандартное отклонение"
      },
      {
        "label": "новая ось – смесь признаков",
        "expr": "ось₁ = v₁·z₁ + v₂·z₂ + … + v₆·z₆"
      },
      {
        "label": "доля разброса, которую сохраняет плоский вид",
        "expr": "сохранено = (дисперсия по оси₁ + дисперсия по оси₂) / 6"
      },
      {
        "label": "два исходных признака из шести",
        "expr": "сохранено = (1 + 1) / 6 = 33%"
      }
    ],
    "computation": [
      "24 животных – придуманные животные из предыдущего виджета с ещё тремя измерениями; это не реальные данные.",
      "Все признаки стандартизованы, у каждого дисперсия 1. Поэтому любые два исходных признака сохраняют ровно 2/6 = 33%.",
      "Оси сжатия – два собственных вектора корреляционной матрицы с наибольшими собственными значениями; они считаются на странице.",
      "**Повернуть взгляд** ведёт от выбранной пары признаков (0) к главным осям (1) через промежуточные плоские виды.",
      "«Классификация сохранена» – сколько животных получают по 2 числам тот же ответ, что и по всем признакам. На панели 0 означает среднее животное.",
      "Ошибки посчитаны для прямой границы логистической регрессии на каждом рисунке, на тех же 24 животных.",
      "Номер ошейника – случайная цифра от 1 до 9, никак не связанная с видом животного."
    ],
    "how_to_use": [
      {
        "control": "Шесть признаков",
        "text": "прочитайте строку: одно животное, шесть чисел."
      },
      {
        "control": "Первая ось и Вторая ось",
        "text": "попробуйте несколько пар и сравните ошибки."
      },
      {
        "control": "Повернуть взгляд",
        "text": "медленно ведите от 0 до 1 и следите за потоками, долей и ответом."
      },
      {
        "control": "Сравнить",
        "text": "посмотрите на два рисунка рядом."
      },
      {
        "control": "Животное",
        "text": "проследите за одним животным на всех рисунках; можно и нажать на точку."
      },
      {
        "control": "Добавить бесполезный признак: номер ошейника",
        "text": "посмотрите, что шум делает со сжатием."
      }
    ],
    "notice": [
      "При 0 каждая ось – один признак: в неё идёт один поток, остальные зачёркнуты.",
      "От массы тела и роста на новую ось 1 идут почти равные потоки: вместе они означают размер.",
      "Доля растёт до 1.00 и никогда не превышает вид PCA."
    ],
    "misconceptions": [
      {
        "myth": "Сжатие выбирает два лучших признака.",
        "truth": "оно строит две новые оси из всех признаков."
      },
      {
        "myth": "Сжатие ничего не теряет.",
        "truth": "оно сохраняет большую часть разброса; здесь теряется 21%."
      },
      {
        "myth": "PCA специально разделяет классы.",
        "truth": "он не знает классов и ищет только наибольший разброс."
      },
      {
        "myth": "Больше признаков – всегда лучше.",
        "truth": "бесполезный признак добавляет разброс, который заслоняет полезный."
      }
    ],
    "links": [
      {
        "id": "of-features",
        "text": "начните здесь: что такое признак и чем он отличается от веса."
      },
      {
        "id": "of-pca-shadow",
        "text": "как находят направление наибольшего разброса."
      },
      {
        "id": "of-manifold",
        "text": "в изображении 3072 признака, и лица занимают среди них лишь тонкий лист."
      }
    ]
  }
} /* JSON-END */;
