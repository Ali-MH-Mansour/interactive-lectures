/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-chain-rule>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-chain-rule"] = /* JSON-START */ {
  "id": "of-chain-rule",
  "concept": "chain-rule",
  "version": "0.1.0",
  "guide": [
    {
      "set": {},
      "math": "ΔL/Δw = −0.0740      dL/dw = −0.1104",
      "en": {
        "do": "Start with **Nudge Δw** at 0.50 and follow the change from left to right.",
        "see": "The loss falls from 0.055 to 0.018. The measured value and the product of the slopes differ by 33%.",
        "why": "The nudge is large. The curves bend on the way, but a slope describes only the place where you stand."
      },
      "ru": {
        "do": "Начните со **Сдвиг Δw** = 0.50 и проследите изменение слева направо.",
        "see": "Потеря падает с 0.055 до 0.018. Измеренное значение и произведение наклонов расходятся на 33%.",
        "why": "Сдвиг большой. Кривые по пути изгибаются, а наклон описывает только ту точку, где вы стоите."
      },
      "ar": {
        "do": "ابدأ والعنصر **مقدار التحريك Δw** عند 0.50، وتابع التغيّر من اليسار إلى اليمين.",
        "see": "يهبط الخطأ من 0.055 إلى 0.018، ويختلف المقيس عن حاصل ضرب الميول بنسبة 33%.",
        "why": "التحريك كبير، والمنحنيات تنحني في الطريق، أما الميل فيصف المكان الذي تقف فيه فقط."
      }
    },
    {
      "set": {
        "dw": 0.01
      },
      "math": "ΔL/Δw = −0.1095      dL/dw = −0.1104",
      "en": {
        "do": "Move **Nudge Δw** down to 0.01.",
        "see": "The difference shrinks to 1%.",
        "why": "On a very short step every curve is almost straight. This is what a derivative means: the slope for a vanishing step."
      },
      "ru": {
        "do": "Уменьшите **Сдвиг Δw** до 0.01.",
        "see": "Расхождение сокращается до 1%.",
        "why": "На очень коротком шаге любая кривая почти прямая. Это и есть производная: наклон при исчезающе малом шаге."
      },
      "ar": {
        "do": "أنزل **مقدار التحريك Δw** إلى 0.01.",
        "see": "يتقلص الفرق إلى 1% فقط.",
        "why": "في الخطوة القصيرة جدًا يكاد كل منحنى يصبح مستقيمًا. وهذا هو معنى المشتق: الميل عندما تصغر الخطوة إلى أقصى حد."
      }
    },
    {
      "set": {
        "dw": 0.01,
        "step": 3
      },
      "math": "1.50 × 0.222 × (−0.332) = −0.1104",
      "en": {
        "do": "Press **Next link** and go through the links one by one.",
        "see": "Each link adds one factor to the product: first 1.50, then 0.222, then −0.332.",
        "why": "Each link passes the change on, enlarged or reduced by its own slope. Changes of changes multiply, they do not add."
      },
      "ru": {
        "do": "Нажимайте **Следующее звено** и проходите звенья по одному.",
        "see": "Каждое звено добавляет множитель: сначала 1.50, затем 0.222, затем −0.332.",
        "why": "Каждое звено передаёт изменение дальше, увеличивая или уменьшая его своим наклоном. Поэтому наклоны перемножаются, а не складываются."
      },
      "ar": {
        "do": "اضغط **الحلقة التالية** وتابع الحلقات واحدة بعد الأخرى.",
        "see": "تضيف كل حلقة عاملًا إلى الضرب: أولًا 1.50، ثم 0.222، ثم السالب 0.332.",
        "why": "كل حلقة تمرّر التغيّر إلى التي بعدها مكبَّرًا أو مصغَّرًا بحسب ميلها، ولذلك تُضرب الميول ولا تُجمع."
      }
    },
    {
      "set": {
        "dw": 0.01,
        "w": 3
      },
      "math": "1.50 × 0.018 × (−0.018) ≈ −0.0005",
      "en": {
        "do": "Move **Weight w** far to the right, to 3.",
        "see": "The slope of the sigmoid falls from 0.222 to 0.018, and the whole product almost disappears.",
        "why": "Here the sigmoid is nearly flat. One small factor is enough to make the whole product small, so the weight almost stops learning."
      },
      "ru": {
        "do": "Сдвиньте **Вес w** далеко вправо, до 3.",
        "see": "Наклон сигмоиды падает с 0.222 до 0.018, и всё произведение почти исчезает.",
        "why": "Здесь сигмоида почти плоская. Одного малого множителя достаточно, чтобы всё произведение стало малым, и вес почти перестаёт учиться."
      },
      "ar": {
        "do": "ارفع **الوزن w** إلى 3.",
        "see": "يهبط ميل دالة التنشيط من 0.222 إلى 0.018، ويكاد حاصل الضرب كله يختفي.",
        "why": "الدالة هنا شبه مستوية. ويكفي عامل صغير واحد ليصغر حاصل الضرب كله، فيكاد الوزن يتوقف عن التعلم."
      }
    },
    {
      "set": {
        "dw": 0.01,
        "two": true
      },
      "math": "1.50 × 0.222 × 2.00 × 0.243 × (−0.417) = −0.0674",
      "en": {
        "do": "Return the weight to 0.80 and tick **Add a second neuron**.",
        "see": "The chain now has five links instead of three, and the product is −0.0674.",
        "why": "The rule is the same for any depth: more layers only add more factors. This is why deep networks can be trained by one rule."
      },
      "ru": {
        "do": "Верните вес к 0.80 и отметьте **Добавить второй нейрон**.",
        "see": "В цепочке теперь пять звеньев вместо трёх, произведение равно −0.0674.",
        "why": "Правило одно для любой глубины: новые слои лишь добавляют множители. Поэтому глубокие сети обучают одним и тем же правилом."
      },
      "ar": {
        "do": "أعد الوزن إلى 0.80 وفعّل **أضف عصبونًا ثانيًا**.",
        "see": "تصبح السلسلة خمس حلقات بدل ثلاث، ويتغير حاصل الضرب.",
        "why": "القاعدة نفسها مهما زاد العمق: كل طبقة جديدة تضيف عوامل إلى الضرب فقط. لذلك تتدرب الشبكات العميقة بقاعدة واحدة."
      }
    }
  ],
  "en": {
    "summary": "A weight does not touch the loss directly. It changes the sum, the sum changes the output, and the output changes the loss. The chain rule says how the whole path behaves: multiply the slopes of its links. This is how a neural network learns which way to move each weight.",
    "concept": [
      "**A chain of links.** In one neuron the weight w gives the sum z, the sum gives the output a, and the output gives the loss L. Each link is a simple function with its own curve.",
      "**The slope of a link.** The slope tells how many times larger the output change is than the input change, for a very small change. A slope of 1.5 makes the change one and a half times larger; a slope of 0.2 leaves one fifth of it; a negative slope turns its direction around.",
      "**Why we multiply.** The change that leaves one link is the change that enters the next one. If the first link multiplies it by 1.5 and the second by 0.2, both together multiply it by 1.5 × 0.2 = 0.3.",
      "**Why it matters.** The product dL/dw says how the loss reacts to the weight. Gradient descent needs exactly this number to change the weight in the right direction."
    ],
    "formulas": [
      {
        "label": "the chain",
        "expr": "z = w·x + b      a = σ(z)      L = (a − y)² / 2"
      },
      {
        "label": "the chain rule",
        "expr": "dL/dw = dL/da · da/dz · dz/dw"
      },
      {
        "label": "the slope of each link",
        "expr": "dz/dw = x      da/dz = a·(1 − a)      dL/da = a − y"
      },
      {
        "label": "together",
        "expr": "dL/dw = (a − y) · a·(1 − a) · x"
      },
      {
        "label": "what it predicts",
        "expr": "ΔL ≈ dL/dw · Δw"
      }
    ],
    "computation": [
      "With w = 0.8, x = 1.5 and the fixed bias −0.5 the sum is z = 0.70, the output is a = 0.67, and with the target y = 1 the loss is L = 0.055.",
      "The slopes are dz/dw = 1.50, da/dz = 0.222 and dL/da = −0.332. Their product is −0.1104.",
      "The nudge Δw = 0.50 really changes the loss from 0.055 to 0.018. Divided by the nudge this gives −0.0740, which is 33% away from the product. With Δw = 0.01 the measured value is −0.1095, only 1% away.",
      "The second neuron adds two links, with the slopes 2.00 and 0.243. The product of the five slopes is −0.0674."
    ],
    "how_to_use": [
      {
        "control": "Nudge Δw",
        "text": "make it smaller and watch the measured value approach the product of the slopes."
      },
      {
        "control": "Next link",
        "text": "go through the chain one link at a time; the lines below show the product up to this link."
      },
      {
        "control": "Weight w",
        "text": "move it far to the right: the sigmoid becomes flat and its slope almost disappears."
      },
      {
        "control": "Input x",
        "text": "it is the slope of the first link. Set it to 0 and the weight has no effect at all."
      },
      {
        "control": "Target y",
        "text": "set it below the output a: the last slope becomes positive, so now a larger weight makes the loss larger."
      },
      {
        "control": "Add a second neuron",
        "text": "the chain gets longer and one more small slope joins the product."
      }
    ],
    "notice": [
      "The gold dashed line is the slope of the link at the white point. The orange step is the change that really happened.",
      "For a small nudge the orange step lies on the dashed line; for a large one the curve bends away from it.",
      "One slope close to zero makes the whole product close to zero.",
      "A negative product means that a larger weight makes the loss smaller."
    ],
    "misconceptions": [
      {
        "myth": "The slopes along a chain are added.",
        "truth": "they are multiplied, because each link scales the change it receives."
      },
      {
        "myth": "The derivative gives the exact change of the loss for any step.",
        "truth": "it is exact only for an infinitely small step; for a real step it is an approximation."
      },
      {
        "myth": "A zero derivative means that the weight is right.",
        "truth": "it can also mean that the sigmoid is flat or that the input is zero."
      }
    ],
    "links": [
      {
        "id": "of-single-neuron",
        "text": "what the neuron in this chain computes."
      },
      {
        "id": "of-backprop-step",
        "text": "the same rule applied to nine weights in one learning step."
      },
      {
        "id": "of-vanishing-gradient",
        "text": "what happens when the chain has twenty links."
      }
    ]
  },
  "ru": {
    "summary": "Вес не действует на потери напрямую. Он меняет сумму, сумма меняет выход, а выход меняет потери. Цепное правило говорит, как ведёт себя весь путь: нужно перемножить наклоны его звеньев. Именно так нейронная сеть узнаёт, в какую сторону менять каждый вес.",
    "concept": [
      "**Цепочка звеньев.** В одном нейроне вес w даёт сумму z, сумма даёт выход a, а выход даёт потери L. Каждое звено – простая функция со своей кривой.",
      "**Наклон звена.** Наклон показывает, во сколько раз изменение на выходе больше изменения на входе, если изменение очень мало. Наклон 1.5 увеличивает изменение в полтора раза, наклон 0.2 оставляет пятую часть, а отрицательный наклон меняет направление.",
      "**Почему умножаем.** Изменение, которое вышло из одного звена, входит в следующее. Если первое звено умножает его на 1.5, а второе на 0.2, то вместе они умножают его на 1.5 × 0.2 = 0.3.",
      "**Зачем это нужно.** Произведение dL/dw показывает, как потери отвечают на изменение веса. Градиентному спуску нужно именно это число, чтобы сдвинуть вес в верную сторону."
    ],
    "formulas": [
      {
        "label": "цепочка",
        "expr": "z = w·x + b      a = σ(z)      L = (a − y)² / 2"
      },
      {
        "label": "цепное правило",
        "expr": "dL/dw = dL/da · da/dz · dz/dw"
      },
      {
        "label": "наклон каждого звена",
        "expr": "dz/dw = x      da/dz = a·(1 − a)      dL/da = a − y"
      },
      {
        "label": "всё вместе",
        "expr": "dL/dw = (a − y) · a·(1 − a) · x"
      },
      {
        "label": "что оно предсказывает",
        "expr": "ΔL ≈ dL/dw · Δw"
      }
    ],
    "computation": [
      "При w = 0.8, x = 1.5 и постоянном смещении −0.5 сумма z = 0.70, выход a = 0.67, а при цели y = 1 потери L = 0.055.",
      "Наклоны равны dz/dw = 1.50, da/dz = 0.222 и dL/da = −0.332. Их произведение равно −0.1104.",
      "Сдвиг Δw = 0.50 на самом деле меняет потери с 0.055 до 0.018. После деления на сдвиг получаем −0.0740, расхождение с произведением 33%. При Δw = 0.01 измерено −0.1095, расхождение всего 1%.",
      "Второй нейрон добавляет два звена с наклонами 2.00 и 0.243. Произведение пяти наклонов равно −0.0674."
    ],
    "how_to_use": [
      {
        "control": "Сдвиг Δw",
        "text": "уменьшайте его и смотрите, как измеренное значение приближается к произведению наклонов."
      },
      {
        "control": "Следующее звено",
        "text": "пройдите цепочку по одному звену; строки внизу показывают произведение до этого звена."
      },
      {
        "control": "Вес w",
        "text": "сдвиньте его далеко вправо: сигмоида становится плоской, и её наклон почти исчезает."
      },
      {
        "control": "Вход x",
        "text": "это наклон первого звена. Поставьте 0, и вес перестанет на что-либо влиять."
      },
      {
        "control": "Цель y",
        "text": "поставьте цель ниже выхода a: последний наклон станет положительным, и теперь больший вес увеличивает потери."
      },
      {
        "control": "Добавить второй нейрон",
        "text": "цепочка становится длиннее, и в произведение входит ещё один малый наклон."
      }
    ],
    "notice": [
      "Золотая пунктирная линия – наклон звена в белой точке. Оранжевая ступенька – изменение, которое произошло на самом деле.",
      "При малом сдвиге ступенька лежит на пунктире, при большом кривая уходит от него.",
      "Один наклон, близкий к нулю, делает всё произведение близким к нулю.",
      "Отрицательное произведение означает, что больший вес уменьшает потери."
    ],
    "misconceptions": [
      {
        "myth": "Наклоны вдоль цепочки складываются.",
        "truth": "они перемножаются, потому что каждое звено масштабирует полученное изменение."
      },
      {
        "myth": "Производная даёт точное изменение потерь для любого шага.",
        "truth": "она точна только для бесконечно малого шага, для реального шага это приближение."
      },
      {
        "myth": "Нулевая производная означает, что вес уже правильный.",
        "truth": "возможно, сигмоида плоская или вход равен нулю."
      }
    ],
    "links": [
      {
        "id": "of-single-neuron",
        "text": "что вычисляет нейрон в этой цепочке."
      },
      {
        "id": "of-backprop-step",
        "text": "то же правило для девяти весов в одном шаге обучения."
      },
      {
        "id": "of-vanishing-gradient",
        "text": "что происходит, когда в цепочке двадцать звеньев."
      }
    ]
  }
} /* JSON-END */;
