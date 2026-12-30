/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-features>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-features"] = /* JSON-START */ {
  "id": "of-features",
  "concept": "features",
  "version": "0.1.0",
  "guide": [
    {
      "set": {
        "ear": 7.5
      },
      "math": "x = (7.5, 4.5, 3.0)",
      "en": {
        "do": "Move **Ear length** to 7.5 cm.",
        "see": "The model still says “cat”, but it is only 66% sure instead of 93%. The drawing starts to change too.",
        "why": "The ear length is a feature: one measured number. The model gets the row of numbers, not the picture, and this number now looks a little like a dog's."
      },
      "ru": {
        "do": "Сдвиньте **Длина уха** до 7.5 см.",
        "see": "Модель всё ещё говорит «кошка», но уверена лишь на 66% вместо 93%. Рисунок тоже начинает меняться.",
        "why": "Длина уха – это признак: одно измеренное число. Модель получает строку чисел, а не картинку, и это число уже немного похоже на собачье."
      },
      "ar": {
        "do": "حرّك **طول الأذن** إلى 7.5 سم.",
        "see": "ما زال النموذج يقول «قط»، لكن ثقته نزلت من 93% إلى 66%، وبدأ الرسم يتغير أيضًا.",
        "why": "طول الأذن ميزة، أي رقم واحد مقيس. النموذج يستقبل صف الأرقام لا الصورة، وهذا الرقم صار يشبه قليلًا أرقام الكلاب."
      }
    },
    {
      "set": {
        "ear": 7.5,
        "snout": 4.5
      },
      "math": "x = (7.5, 4.5, 4.5)",
      "en": {
        "do": "Now move **Snout length** to 4.5 cm.",
        "see": "The classification changes to “dog”, 89% sure, and the cat in the drawing becomes a dog.",
        "why": "The answer depends only on the features. The bars under the numbers show which feature pushes towards the cat and which towards the dog."
      },
      "ru": {
        "do": "Теперь сдвиньте **Длина морды** до 4.5 см.",
        "see": "Классификация меняется на «собака», уверенность 89%, и кошка на рисунке становится собакой.",
        "why": "Ответ зависит только от признаков. Полоски под числами показывают, какой признак толкает к кошке, а какой – к собаке."
      },
      "ar": {
        "do": "حرّك الآن **طول الخطم** إلى 4.5 سم.",
        "see": "يتغير التصنيف إلى «كلب» بثقة 89%، ويتحول القط في الرسم إلى كلب.",
        "why": "الجواب يعتمد على الميزات وحدها. والأشرطة تحت الأرقام تبيّن أي ميزة تدفع نحو القط وأيها نحو الكلب."
      }
    },
    {
      "set": {
        "ear": 7.5,
        "snout": 4.5,
        "extra": true,
        "spots": 9
      },
      "math": "x = (7.5, 4.5, 4.5, 9)",
      "en": {
        "do": "Tick **Add a feature that does not matter: spots on the coat** and move **Spots on the coat** to 9.",
        "see": "The drawing gets nine spots, but the answer stays “dog”, 89% sure. The weight of this feature is 0.00.",
        "why": "Spots are a feature too, but cats and dogs have them equally often, so they say nothing about the kind. During learning the model found this out from the examples and gave them no weight."
      },
      "ru": {
        "do": "Отметьте **Добавить признак, который не важен: пятна на шерсти** и сдвиньте **Пятна на шерсти** до 9.",
        "see": "На рисунке появляется девять пятен, но ответ прежний: «собака», уверенность 89%. Вес этого признака 0.00.",
        "why": "Пятна – тоже признак, но у кошек и собак они встречаются одинаково часто и ничего не говорят о виде. При обучении модель узнала это из примеров и не придала им веса."
      },
      "ar": {
        "do": "ضع علامة على **أضف ميزة غير مهمة: عدد البقع على الفرو** وحرّك **عدد البقع على الفرو** إلى 9.",
        "see": "تظهر تسع بقع في الرسم، لكن الجواب يبقى «كلب» بثقة 89%، ووزن هذه الميزة 0.00.",
        "why": "البقع ميزة أيضًا، لكنها موزعة بالتساوي بين القطط والكلاب، فلا تقول شيئًا عن النوع. اكتشف النموذج ذلك من الأمثلة أثناء التعلم ولم يعطها وزنًا."
      }
    },
    {
      "set": {
        "view": "one"
      },
      "en": {
        "do": "Open **1 feature**.",
        "see": "Every animal is a point on one line. Cats and dogs are mixed: 8 mistakes out of 24.",
        "why": "Some small dogs have ears as short as a cat's. One number is not enough to tell them apart."
      },
      "ru": {
        "do": "Откройте **1 признак**.",
        "see": "Каждое животное – точка на одной прямой. Кошки и собаки перемешаны: 8 ошибок из 24.",
        "why": "У некоторых маленьких собак уши такие же короткие, как у кошки. Одного числа мало, чтобы их различить."
      },
      "ar": {
        "do": "افتح **ميزة واحدة**.",
        "see": "كل حيوان نقطة على خط واحد، والقطط والكلاب مختلطة: 8 أخطاء من 24.",
        "why": "لبعض الكلاب الصغيرة آذان قصيرة كآذان القطط، فلا يكفي رقم واحد للتمييز بينها."
      }
    },
    {
      "set": {
        "view": "two"
      },
      "en": {
        "do": "Open **2 features**.",
        "see": "The line becomes a plane, and the mistakes fall to 6.",
        "why": "The second feature is a second axis. Animals that had the same ear length can now lie at different heights."
      },
      "ru": {
        "do": "Откройте **2 признака**.",
        "see": "Прямая становится плоскостью, ошибок уже 6.",
        "why": "Второй признак – это вторая ось. Животные с одинаковыми ушами теперь могут лежать на разной высоте."
      },
      "ar": {
        "do": "افتح **ميزتان**.",
        "see": "يصبح الخط مستويًا، وتنخفض الأخطاء إلى 6.",
        "why": "الميزة الثانية محور ثانٍ. فالحيوانات التي تساوت في طول الأذن قد تقع الآن على ارتفاعات مختلفة."
      }
    },
    {
      "set": {
        "view": "three",
        "turn": 0
      },
      "en": {
        "do": "Open **3 features** and set **Turn the space** to 0°.",
        "see": "From this side the boundary looks almost like a line: all dogs are above it, all cats below. No mistakes.",
        "why": "The third feature adds a third axis. In this space one flat sheet can stand between the two groups."
      },
      "ru": {
        "do": "Откройте **3 признака** и поставьте **Повернуть пространство** на 0°.",
        "see": "С этой стороны граница похожа на линию: все собаки над ней, все кошки под ней. Ошибок нет.",
        "why": "Третий признак добавляет третью ось. В таком пространстве между группами помещается один плоский лист."
      },
      "ar": {
        "do": "افتح **ثلاث ميزات** واضبط **أدِر الفضاء** على 0°.",
        "see": "من هذه الجهة يبدو الحد كأنه خط: كل الكلاب فوقه وكل القطط تحته، بلا أي خطأ.",
        "why": "الميزة الثالثة تضيف محورًا ثالثًا، وفي هذا الفضاء يمكن لسطح مستوٍ واحد أن يفصل بين المجموعتين."
      }
    },
    {
      "set": {
        "view": "weights",
        "w1": 0.4
      },
      "math": "w₁·x₁ + w₂·x₂ + b",
      "en": {
        "do": "Open **Features and weights** and lower **Weight of the ear, w₁** to 0.40.",
        "see": "The line jumps away, but no point moves.",
        "why": "A weight belongs to the model. It says how strongly the model listens to a feature; it says nothing about the cat."
      },
      "ru": {
        "do": "Откройте **Признаки и веса** и уменьшите **Вес уха, w₁** до 0.40.",
        "see": "Линия уходит, но ни одна точка не движется.",
        "why": "Вес принадлежит модели. Он говорит, насколько сильно модель учитывает признак, и ничего не говорит о кошке."
      },
      "ar": {
        "do": "افتح **الميزات والأوزان** واخفض **وزن الأذن w₁** إلى 0.40.",
        "see": "يبتعد الخط، لكن لا تتحرك أي نقطة.",
        "why": "الوزن يخص النموذج. فهو يحدد مدى اهتمام النموذج بالميزة، ولا يقول شيئًا عن القط."
      }
    },
    {
      "set": {
        "view": "weights",
        "w1": 1.15,
        "w2": 1.77,
        "b": -14.53
      },
      "math": "w₁ = 1.15,  w₂ = 1.77,  b = −14.53",
      "en": {
        "do": "Press **Let the model learn**.",
        "see": "The weights change step by step, and only 1 mistake is left.",
        "why": "Learning means searching for weights. The features stay as they were measured."
      },
      "ru": {
        "do": "Нажмите **Пусть модель учится**.",
        "see": "Веса меняются шаг за шагом, остаётся 1 ошибка.",
        "why": "Обучение – это поиск весов. Признаки остаются такими, какими их измерили."
      },
      "ar": {
        "do": "اضغط **دع النموذج يتعلم**.",
        "see": "تتغير الأوزان خطوة بعد خطوة، ويبقى خطأ واحد فقط.",
        "why": "التعلم هو البحث عن الأوزان. أما الميزات فتبقى كما قيست."
      }
    },
    {
      "set": {
        "view": "weights",
        "snout": 5,
        "w1": 1.15,
        "w2": 1.77,
        "b": -14.53
      },
      "math": "1.15·6.0 + 1.77·5.0 − 14.53 = 1.22",
      "en": {
        "do": "Leave the weights and move **Snout length** to 5 cm.",
        "see": "Now the point moves and the line stays. The model changes its answer to “dog”.",
        "why": "You changed the animal, so its feature changed. Change the animal: the point moves. Change a weight: the line moves."
      },
      "ru": {
        "do": "Не трогайте веса и сдвиньте **Длина морды** до 5 см.",
        "see": "Теперь движется точка, а линия стоит. Модель меняет ответ на «собака».",
        "why": "Вы изменили животное, значит, изменился признак. Меняется животное – движется точка, меняется вес – движется линия."
      },
      "ar": {
        "do": "اترك الأوزان كما هي وحرّك **طول الخطم** إلى 5 سم.",
        "see": "الآن تتحرك النقطة ويبقى الخط ثابتًا، ويصبح جواب النموذج «كلب».",
        "why": "غيّرتَ الحيوان فتغيرت ميزته. إذا تغيّر الحيوان تحركت النقطة، وإذا تغيّر الوزن تحرك الخط."
      }
    }
  ],
  "en": {
    "summary": "A feature is a measured property of an object, written as a number. Each feature gives one axis, so an animal with three features is a point in a space with three axes. Weights are different: they belong to the model, are the same for all animals and are found by learning.",
    "concept": [
      "**A feature is a number about the object.** Ear length, body mass and snout length describe an animal. Another animal has other values.",
      "**One feature, one axis.** With one feature the animals stand on a line, with two on a plane, with three in a space. The list of features of one animal is its feature vector.",
      "**A new feature can separate what was mixed.** Two animals with the same ear length may differ in snout length. The new axis pulls them apart, if the feature carries information about the question.",
      "**A weight is a number about the model.** The model multiplies each feature by its weight and adds the results. A large weight means that the feature matters a lot for the answer; a weight near 0 means that the model ignores it.",
      "**What changes when.** Change the animal and its point moves. Change a weight and the boundary moves. During learning only the weights change.",
      "**One word, two meanings.** The body weight of a cat in kilograms is a feature. The weight w of a model is a coefficient. This widget says “body mass” for the first."
    ],
    "formulas": [
      {
        "label": "one animal as a feature vector",
        "expr": "x = (ear, mass, snout) = (6.0, 4.5, 3.0)"
      },
      {
        "label": "score of the model with two features",
        "expr": "score = w₁·x₁ + w₂·x₂ + b"
      },
      {
        "label": "decision",
        "expr": "score > 0: dog      score < 0: cat"
      },
      {
        "label": "learned values in this widget",
        "expr": "w₁ = 1.15      w₂ = 1.77      b = −14.53"
      }
    ],
    "computation": [
      "The 24 animals, 12 cats and 12 small dogs, are invented for teaching; they are not measurements of real animals.",
      "The boundaries come from logistic regression with a small penalty (0.02) on standardised features, computed in the page.",
      "The percentage is the probability that logistic regression gives to its answer. The colour, ear and tail in the drawing follow it; ear, snout and body size follow the measurements.",
      "The spots are spread over the invented animals so that they carry no information; the fitted weight is 0.00 after rounding. In real data an unimportant feature usually gets a small weight, not exactly zero.",
      "The bar under each number is weight × (value − average value): right towards the dog, left towards the cat.",
      "Mistakes are animals on the wrong side of the boundary among the same 24 animals: 8 with ear length, 6 with ear length and body mass, 0 with all three.",
      "In **Features and weights** the model uses ear and snout length. **Let the model learn** runs gradient descent from the weights you see now."
    ],
    "how_to_use": [
      {
        "control": "Measure one animal",
        "text": "change the three measurements until the answer turns from cat to dog; a grey animal means that the model is undecided."
      },
      {
        "control": "Typical cat and Typical dog",
        "text": "return to a clear example."
      },
      {
        "control": "Add a feature that does not matter: spots on the coat",
        "text": "change the number of spots and check that the answer stays."
      },
      {
        "control": "Animals measured",
        "text": "go from 0 to 24 to see the cloud of points grow one by one."
      },
      {
        "control": "1 feature, 2 features, 3 features",
        "text": "add axes and watch the number of mistakes."
      },
      {
        "control": "Turn the space",
        "text": "or drag the picture to look at the three axes from another side."
      },
      {
        "control": "Weight of the ear, w₁ and Weight of the snout, w₂",
        "text": "turn the boundary; the points stay."
      },
      {
        "control": "Let the model learn",
        "text": "watch the weights find their values."
      },
      {
        "control": "A point",
        "text": "click it to see that animal and its numbers."
      }
    ],
    "notice": [
      "Changing the animal moves one point; changing a weight moves the boundary for all animals.",
      "With w₂ = 0 the boundary is vertical: the model does not look at the snout at all.",
      "The features of the 24 animals are the same before and after learning."
    ],
    "misconceptions": [
      {
        "myth": "Features and weights are the same thing.",
        "truth": "features describe the object and are given; weights belong to the model and are learned."
      },
      {
        "myth": "The more features, the better.",
        "truth": "a feature helps only if it says something about the question; see the next widget."
      },
      {
        "myth": "A large weight means a large animal.",
        "truth": "it means that the model reacts strongly to that feature, and it also depends on the units."
      },
      {
        "myth": "Zero mistakes here means a perfect model.",
        "truth": "it was checked on the animals it learned from; new animals may still be misjudged."
      }
    ],
    "links": [
      {
        "id": "of-dimension-squeeze",
        "text": "what to do when there are more features than you can draw."
      },
      {
        "id": "of-logistic-regression",
        "text": "how the boundary is learned."
      },
      {
        "id": "of-single-neuron",
        "text": "the same weighted sum inside a neuron."
      }
    ]
  },
  "ru": {
    "summary": "Признак – это измеренное свойство объекта, записанное числом. Каждый признак даёт одну ось, поэтому животное с тремя признаками – точка в пространстве с тремя осями. Веса – другое: они принадлежат модели, одинаковы для всех животных и находятся при обучении.",
    "concept": [
      "**Признак – число об объекте.** Длина уха, масса тела и длина морды описывают животное. У другого животного значения другие.",
      "**Один признак – одна ось.** С одним признаком животные стоят на прямой, с двумя – на плоскости, с тремя – в пространстве. Список признаков одного животного называют вектором признаков.",
      "**Новый признак может разделить то, что было смешано.** Два животных с одинаковыми ушами могут различаться мордой. Новая ось разводит их, если признак несёт сведения по нашему вопросу.",
      "**Вес – число о модели.** Модель умножает каждый признак на его вес и складывает результаты. Большой вес значит, что признак сильно влияет на ответ; вес около 0 – что модель его не замечает.",
      "**Что когда меняется.** Меняется животное – движется его точка. Меняется вес – движется граница. При обучении меняются только веса.",
      "**Одно слово, два смысла.** Вес кошки в килограммах – это признак. Вес w модели – это коэффициент. Поэтому в виджете первый назван массой тела."
    ],
    "formulas": [
      {
        "label": "одно животное как вектор признаков",
        "expr": "x = (ухо, масса, морда) = (6.0, 4.5, 3.0)"
      },
      {
        "label": "оценка модели с двумя признаками",
        "expr": "оценка = w₁·x₁ + w₂·x₂ + b"
      },
      {
        "label": "решение",
        "expr": "оценка > 0: собака      оценка < 0: кошка"
      },
      {
        "label": "выученные значения в этом виджете",
        "expr": "w₁ = 1.15      w₂ = 1.77      b = −14.53"
      }
    ],
    "computation": [
      "24 животных, 12 кошек и 12 маленьких собак, придуманы для обучения; это не измерения настоящих животных.",
      "Границы даёт логистическая регрессия с небольшим штрафом (0.02) на стандартизованных признаках; она считается прямо на странице.",
      "Процент – вероятность, которую логистическая регрессия даёт своему ответу. За ней следуют цвет, постановка уха и хвост на рисунке; размеры уха, морды и тела следуют за измерениями.",
      "Пятна распределены между придуманными животными так, что не несут сведений; найденный вес после округления 0.00. В реальных данных неважный признак обычно получает маленький вес, а не ровно ноль.",
      "Полоска под числом – это вес × (значение − среднее): вправо к собаке, влево к кошке.",
      "Ошибки – это животные не на своей стороне среди тех же 24: 8 по длине уха, 6 по уху и массе, 0 по всем трём признакам.",
      "В режиме **Признаки и веса** модель использует ухо и морду. Кнопка **Пусть модель учится** запускает градиентный спуск от текущих весов."
    ],
    "how_to_use": [
      {
        "control": "Измерить одно животное",
        "text": "меняйте три измерения, пока ответ не сменится с кошки на собаку; серое животное значит, что модель сомневается."
      },
      {
        "control": "Типичная кошка и Типичная собака",
        "text": "возвращают к ясному примеру."
      },
      {
        "control": "Добавить признак, который не важен: пятна на шерсти",
        "text": "меняйте число пятен и убедитесь, что ответ прежний."
      },
      {
        "control": "Измерено животных",
        "text": "идите от 0 до 24 и смотрите, как облако растёт точка за точкой."
      },
      {
        "control": "1 признак, 2 признака, 3 признака",
        "text": "добавляйте оси и следите за числом ошибок."
      },
      {
        "control": "Повернуть пространство",
        "text": "или потяните картинку, чтобы посмотреть на три оси с другой стороны."
      },
      {
        "control": "Вес уха, w₁ и Вес морды, w₂",
        "text": "поворачивают границу; точки остаются."
      },
      {
        "control": "Пусть модель учится",
        "text": "посмотрите, как веса находят свои значения."
      },
      {
        "control": "Точка",
        "text": "нажмите на неё, чтобы увидеть это животное и его числа."
      }
    ],
    "notice": [
      "Изменение животного двигает одну точку, изменение веса двигает границу для всех.",
      "При w₂ = 0 граница вертикальна: модель совсем не смотрит на морду.",
      "Признаки 24 животных одинаковы до и после обучения."
    ],
    "misconceptions": [
      {
        "myth": "Признаки и веса – одно и то же.",
        "truth": "признаки описывают объект и даны; веса принадлежат модели и выучиваются."
      },
      {
        "myth": "Чем больше признаков, тем лучше.",
        "truth": "признак помогает, только если он что-то говорит по нашему вопросу; смотрите следующий виджет."
      },
      {
        "myth": "Большой вес значит большое животное.",
        "truth": "он значит, что модель сильно реагирует на признак, и зависит ещё и от единиц измерения."
      },
      {
        "myth": "Ноль ошибок здесь – значит, модель идеальна.",
        "truth": "её проверили на тех же животных, на которых она училась; на новых она может ошибиться."
      }
    ],
    "links": [
      {
        "id": "of-dimension-squeeze",
        "text": "что делать, когда признаков больше, чем можно нарисовать."
      },
      {
        "id": "of-logistic-regression",
        "text": "как выучивается граница."
      },
      {
        "id": "of-single-neuron",
        "text": "та же взвешенная сумма внутри нейрона."
      }
    ]
  }
} /* JSON-END */;
