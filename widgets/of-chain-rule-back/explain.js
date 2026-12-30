/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-chain-rule-back>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-chain-rule-back"] = /* JSON-START */ {
  "id": "of-chain-rule-back",
  "concept": "chain-rule",
  "version": "0.1.0",
  "guide": [
    {
      "set": {},
      "math": "∂L/∂w₁ = ?",
      "en": {
        "do": "Look at the network before you press anything. Find the first weight and the loss.",
        "see": "Between them stand four other values. The loss formula contains only the output and the target.",
        "why": "We cannot differentiate the loss by the first weight directly, because that weight is not in its formula. We need the values in between."
      },
      "ru": {
        "do": "Посмотрите на сеть, ничего не нажимая. Найдите первый вес и потерю.",
        "see": "Между ними стоят ещё четыре величины. В формуле потери есть только выход и цель.",
        "why": "Прямо продифференцировать потерю по первому весу нельзя: его нет в формуле. Нужны промежуточные величины."
      },
      "ar": {
        "do": "انظر إلى الشبكة قبل أن تضغط شيئًا، وابحث عن الوزن الأول وعن الخطأ.",
        "see": "بينهما أربع قيم أخرى، ومعادلة الخطأ لا تحتوي إلا على الخرج والهدف.",
        "why": "لا نستطيع اشتقاق الخطأ بالنسبة للوزن الأول مباشرة لأنه غير موجود في معادلته، فنحتاج إلى القيم التي بينهما."
      }
    },
    {
      "set": {
        "step": 1
      },
      "math": "∂L/∂a₂ = a₂ − y = 0.58 − 1 ≈ −0.417",
      "en": {
        "do": "Press **Go back one link** once.",
        "see": "The first factor appears: −0.417.",
        "why": "We start where the loss is: how does it react to the output? The minus sign says that a larger output would make the loss smaller."
      },
      "ru": {
        "do": "Нажмите **На одно звено назад** один раз.",
        "see": "Появляется первый множитель: −0.417.",
        "why": "Мы начинаем с самой потери: как она реагирует на выход? Минус означает, что с ростом выхода потеря уменьшится."
      },
      "ar": {
        "do": "اضغط **ارجع حلقة واحدة** مرة واحدة.",
        "see": "يظهر العامل الأول، وإشارته سالبة.",
        "why": "نبدأ من مكان الخطأ نفسه: كيف يتأثر بالخرج؟ والإشارة السالبة تعني أن زيادة الخرج تقلل الخطأ."
      }
    },
    {
      "set": {
        "step": 2
      },
      "math": "∂L/∂z₂ = −0.417 × 0.243 = −0.1013",
      "en": {
        "do": "Press **Go back one link** again.",
        "see": "The slope of the activation, 0.243, joins the product. A line about the second weight also appears.",
        "why": "We pass back through the activation of the output neuron. What we have collected so far already serves the second weight, so nothing is computed twice."
      },
      "ru": {
        "do": "Нажмите **На одно звено назад** ещё раз.",
        "see": "К произведению добавляется наклон активации 0.243. Появляется и строка про второй вес.",
        "why": "Мы проходим назад через активацию выходного нейрона. Уже собранного хватает и для второго веса, поэтому ничего не вычисляется дважды."
      },
      "ar": {
        "do": "اضغط **ارجع حلقة واحدة** مرة ثانية.",
        "see": "يدخل ميل دالة التنشيط 0.243 في الضرب، ويظهر سطر عن الوزن الثاني.",
        "why": "نرجع الآن عبر دالة تنشيط عصبون الخرج. وما جمعناه حتى الآن يكفي للوزن الثاني أيضًا، فلا نحسب شيئًا مرتين."
      }
    },
    {
      "set": {
        "step": 5
      },
      "math": "∂L/∂w₁ = (−0.417) × 0.243 × 2.00 × 0.222 × 1.50 = −0.0674",
      "en": {
        "do": "Press **Go all the way**.",
        "see": "All five factors stand in a row and give −0.0674. The check with a tiny nudge gives the same number.",
        "why": "We have reached the first weight. The answer is negative, so training will increase this weight a little to reduce the loss."
      },
      "ru": {
        "do": "Нажмите **Пройти весь путь**.",
        "see": "Все пять множителей стоят в ряд и дают −0.0674. Проверка крошечным сдвигом даёт то же число.",
        "why": "Мы дошли до первого веса. Ответ отрицательный, поэтому обучение немного увеличит этот вес, чтобы уменьшить потерю."
      },
      "ar": {
        "do": "اضغط **ارجع حتى البداية**.",
        "see": "تصطف العوامل الخمسة وتعطي الناتج، ويعطي التحقق بتحريك صغير جدًا الرقم نفسه.",
        "why": "وصلنا إلى الوزن الأول. الناتج سالب، لذلك سيزيد التدريب هذا الوزن قليلًا حتى يقل الخطأ."
      }
    },
    {
      "set": {
        "step": 5,
        "act": "relu",
        "w1": -1
      },
      "math": "(−1.00) × 0.000 × 2.00 × 0.000 × 1.50 = 0",
      "en": {
        "do": "Choose ReLU in **Activation** and move **First weight w₁** to −1.",
        "see": "The product becomes exactly zero, although the loss is large: 0.50.",
        "why": "ReLU is flat for negative sums, so its slope is zero. One zero factor stops the whole message, and the first weight gets no correction."
      },
      "ru": {
        "do": "Выберите ReLU в списке **Активация** и сдвиньте **Первый вес w₁** к −1.",
        "see": "Произведение становится ровно нулём, хотя потеря велика: 0.50.",
        "why": "При отрицательной сумме ReLU плоская, её наклон равен нулю. Один нулевой множитель останавливает всё сообщение, и первый вес не получает поправки."
      },
      "ar": {
        "do": "اختر ReLU من قائمة **دالة التنشيط**، وحرّك **الوزن الأول w₁** إلى السالب 1.",
        "see": "يصبح حاصل الضرب صفرًا تمامًا، مع أن الخطأ كبير: 0.50.",
        "why": "هذه الدالة مستوية عندما يكون المجموع سالبًا، فميلها صفر. وعامل واحد يساوي صفرًا يوقف الرسالة كلها، فلا يصل إلى الوزن الأول أي تصحيح."
      }
    }
  ],
  "en": {
    "summary": "The loss formula contains the output and the target, but not the first weight. To learn how the loss reacts to that weight, start at the loss and go back: output, activation input, first neuron, first weight. Multiply the local derivative of every link on the way.",
    "concept": [
      "**Why not directly.** L = (a₂ − y)² / 2 contains no w₁. The weight reaches the loss only through z₁, a₁, z₂ and a₂, one after another.",
      "**Start at the end.** The derivative of the loss with respect to the output, a₂ − y, is easy: it is the error itself.",
      "**Go back through the activation.** The output comes from its input z₂ through the activation function, so the next factor is the slope of that function at z₂.",
      "**Repeat.** Through the weight w₂ to the first neuron, through its activation, and finally to w₁. Each step multiplies the product collected so far by one simple number.",
      "**Why backwards.** The product collected up to z₂ serves both weights: times a₁ it gives the derivative for w₂, and carried further back it gives the one for w₁. Nothing is computed twice. This is backpropagation."
    ],
    "formulas": [
      {
        "label": "forward pass",
        "expr": "z₁ = w₁·x − 0.5      a₁ = f(z₁)      z₂ = w₂·a₁ − 1      a₂ = f(z₂)      L = (a₂ − y)² / 2"
      },
      {
        "label": "the whole path",
        "expr": "∂L/∂w₁ = ∂L/∂a₂ · ∂a₂/∂z₂ · ∂z₂/∂a₁ · ∂a₁/∂z₁ · ∂z₁/∂w₁"
      },
      {
        "label": "each factor written out",
        "expr": "∂L/∂w₁ = (a₂ − y) · f′(z₂) · w₂ · f′(z₁) · x"
      },
      {
        "label": "the other weight, from the same start",
        "expr": "∂L/∂w₂ = (a₂ − y) · f′(z₂) · a₁"
      },
      {
        "label": "slopes of the activations",
        "expr": "sigmoid: f′ = a·(1 − a)      tanh: f′ = 1 − a²      ReLU: f′ = 1 (z > 0), 0 (z ≤ 0)"
      }
    ],
    "computation": [
      "Forward pass with the default values: z₁ = 0.70, a₁ = 0.67, z₂ = 0.34, a₂ = 0.58, L = 0.087.",
      "Link 1: ∂L/∂a₂ = a₂ − y = −0.417. Link 2: the sigmoid slope is 0.243, so ∂L/∂z₂ = −0.1013.",
      "Link 3 multiplies by w₂ = 2.00 and gives −0.2026. Link 4 multiplies by 0.222 and gives −0.0449.",
      "Link 5 multiplies by x = 1.50: ∂L/∂w₁ = −0.0674. A tiny nudge of w₁ gives the same number.",
      "The derivative for the second weight was ready after link 2: −0.1013 × a₁ = −0.0677."
    ],
    "how_to_use": [
      {
        "control": "Go back one link",
        "text": "take one step from the loss towards the first weight and read which factor it adds."
      },
      {
        "control": "Go all the way",
        "text": "show the complete product and the check."
      },
      {
        "control": "Start again",
        "text": "return to the question and try to name each factor yourself first."
      },
      {
        "control": "First weight w₁",
        "text": "change it and see that its own derivative depends on where it stands on the activation curve."
      },
      {
        "control": "Second weight w₂",
        "text": "set it to 0: the path to the first weight is cut and its derivative becomes 0."
      },
      {
        "control": "Input x",
        "text": "it is the last factor; with x = 0 the first weight cannot learn from this example."
      },
      {
        "control": "Target y",
        "text": "set it equal to the output: the first factor becomes 0 and nothing needs to change."
      },
      {
        "control": "Activation",
        "text": "with ReLU a negative z gives slope 0 and stops the signal; with tanh the slope can be up to 1."
      }
    ],
    "notice": [
      "Values travel forward, derivatives travel back.",
      "Every factor uses numbers that the forward pass has already computed.",
      "One zero factor anywhere on the path makes the derivative of the first weight zero.",
      "The sigmoid slope is at most 0.25, so each neuron on the path can shrink the signal."
    ],
    "misconceptions": [
      {
        "myth": "Going backwards means running the network in reverse.",
        "truth": "the network is not inverted; only derivatives are multiplied, from the last link to the first."
      },
      {
        "myth": "Each weight needs its own full calculation from the loss.",
        "truth": "weights share the part of the path near the loss, and it is computed once."
      },
      {
        "myth": "The derivative with respect to the activation input is the derivative of the loss.",
        "truth": "it is the product of two factors: the error and the slope of the activation."
      }
    ],
    "links": [
      {
        "id": "of-chain-rule",
        "text": "the same idea read forwards, by nudging the weight."
      },
      {
        "id": "of-backprop-step",
        "text": "a full learning step in a network with nine weights."
      },
      {
        "id": "of-vanishing-gradient",
        "text": "what many small factors do to the product."
      }
    ]
  },
  "ru": {
    "summary": "В формуле потерь есть выход и цель, но нет первого веса. Чтобы узнать, как потери отвечают на этот вес, начните с потерь и идите назад: выход, вход активации, первый нейрон, первый вес. По пути перемножайте производные каждого звена.",
    "concept": [
      "**Почему не сразу.** В L = (a₂ − y)² / 2 нет w₁. Вес доходит до потерь только через z₁, a₁, z₂ и a₂, одно за другим.",
      "**Начинаем с конца.** Производная потерь по выходу, a₂ − y, находится легко: это сама ошибка.",
      "**Назад через активацию.** Выход получается из z₂ через функцию активации, поэтому следующий множитель – наклон этой функции в точке z₂.",
      "**Повторяем.** Через вес w₂ к первому нейрону, через его активацию и, наконец, к w₁. Каждый шаг умножает собранное произведение на одно простое число.",
      "**Почему именно назад.** Произведение, собранное до z₂, служит обоим весам: умноженное на a₁, оно даёт производную для w₂, а пройдя дальше – для w₁. Ничего не считается дважды. Это и есть обратное распространение ошибки."
    ],
    "formulas": [
      {
        "label": "прямой проход",
        "expr": "z₁ = w₁·x − 0.5      a₁ = f(z₁)      z₂ = w₂·a₁ − 1      a₂ = f(z₂)      L = (a₂ − y)² / 2"
      },
      {
        "label": "весь путь",
        "expr": "∂L/∂w₁ = ∂L/∂a₂ · ∂a₂/∂z₂ · ∂z₂/∂a₁ · ∂a₁/∂z₁ · ∂z₁/∂w₁"
      },
      {
        "label": "каждый множитель",
        "expr": "∂L/∂w₁ = (a₂ − y) · f′(z₂) · w₂ · f′(z₁) · x"
      },
      {
        "label": "другой вес, от того же начала",
        "expr": "∂L/∂w₂ = (a₂ − y) · f′(z₂) · a₁"
      },
      {
        "label": "наклоны активаций",
        "expr": "sigmoid: f′ = a·(1 − a)      tanh: f′ = 1 − a²      ReLU: f′ = 1 (z > 0), 0 (z ≤ 0)"
      }
    ],
    "computation": [
      "Прямой проход при значениях по умолчанию: z₁ = 0.70, a₁ = 0.67, z₂ = 0.34, a₂ = 0.58, L = 0.087.",
      "Звено 1: ∂L/∂a₂ = a₂ − y = −0.417. Звено 2: наклон сигмоиды 0.243, поэтому ∂L/∂z₂ = −0.1013.",
      "Звено 3 умножает на w₂ = 2.00 и даёт −0.2026. Звено 4 умножает на 0.222 и даёт −0.0449.",
      "Звено 5 умножает на x = 1.50: ∂L/∂w₁ = −0.0674. Крошечный сдвиг w₁ даёт то же число.",
      "Производная для второго веса была готова уже после звена 2: −0.1013 × a₁ = −0.0677."
    ],
    "how_to_use": [
      {
        "control": "На одно звено назад",
        "text": "сделайте один шаг от потерь к первому весу и посмотрите, какой множитель добавился."
      },
      {
        "control": "Пройти весь путь",
        "text": "покажите всё произведение и проверку."
      },
      {
        "control": "Начать сначала",
        "text": "вернитесь к вопросу и сначала попробуйте сами назвать каждый множитель."
      },
      {
        "control": "Первый вес w₁",
        "text": "измените его: производная зависит от того, где он стоит на кривой активации."
      },
      {
        "control": "Второй вес w₂",
        "text": "поставьте 0: путь к первому весу прерван, и его производная равна 0."
      },
      {
        "control": "Вход x",
        "text": "это последний множитель; при x = 0 первый вес ничему не учится на этом примере."
      },
      {
        "control": "Цель y",
        "text": "сделайте цель равной выходу: первый множитель станет 0, и менять ничего не нужно."
      },
      {
        "control": "Активация",
        "text": "у ReLU при отрицательном z наклон 0, и сигнал останавливается; у tanh наклон может доходить до 1."
      }
    ],
    "notice": [
      "Значения идут вперёд, производные идут назад.",
      "Каждый множитель использует числа, которые уже посчитал прямой проход.",
      "Один нулевой множитель на пути обнуляет производную первого веса.",
      "Наклон сигмоиды не больше 0.25, поэтому каждый нейрон на пути может ослабить сигнал."
    ],
    "misconceptions": [
      {
        "myth": "Идти назад – значит запустить сеть в обратную сторону.",
        "truth": "сеть не обращается; перемножаются только производные, от последнего звена к первому."
      },
      {
        "myth": "Для каждого веса нужно считать всё заново от потерь.",
        "truth": "у весов общая часть пути возле потерь, и она считается один раз."
      },
      {
        "myth": "Производная по входу активации – это и есть производная потерь.",
        "truth": "это произведение двух множителей: ошибки и наклона активации."
      }
    ],
    "links": [
      {
        "id": "of-chain-rule",
        "text": "та же идея в прямую сторону, через сдвиг веса."
      },
      {
        "id": "of-backprop-step",
        "text": "полный шаг обучения в сети с девятью весами."
      },
      {
        "id": "of-vanishing-gradient",
        "text": "что делают с произведением многие малые множители."
      }
    ]
  }
} /* JSON-END */;
