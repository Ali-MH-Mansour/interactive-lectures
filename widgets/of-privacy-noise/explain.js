/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// Explanation data for <of-privacy-noise>. Pure data; strict JSON between the markers (read by tools).
window.OF_EXPLAIN = window.OF_EXPLAIN || {};
window.OF_EXPLAIN["of-privacy-noise"] = /* JSON-START */ {
  "id": "of-privacy-noise",
  "concept": "data-privacy",
  "version": "0.1.0",
  "en": {
    "summary": "A published total looks harmless, but someone who knows all the other numbers can subtract them and find yours. Differential privacy adds random noise to the published answer, so that one person can no longer be found in it. The price is an answer that is not exact.",
    "concept": [
      "**A sum can betray one person.** The director publishes only the sum of seven salaries. An attacker who knows six of them needs one subtraction to find the seventh. Hiding the names does not help here.",
      "**Noise hides the person, not the group.** We add a random number to the sum before publishing it. The attacker still subtracts, but now gets the secret plus an unknown number, and cannot separate the two.",
      "**ε sets the balance.** The typical size of the noise is Δ/ε, where Δ is the most that one person can change the answer. Here a salary lies between 0 and 100 thousand, so Δ = 100. A smaller ε gives more noise and more privacy, but a less exact answer.",
      "**Big groups pay less.** The noise depends on one person, not on the size of the group. The same noise that spoils the sum of seven people is hardly visible in the sum of seven hundred. This is why the method is used for statistics about many people.",
      "**Every answer costs privacy.** If the same sum is published again and again with new noise, the attacker takes the average and the noise disappears. So in real systems the number of answers is limited. This limit is called the privacy budget."
    ],
    "formulas": [
      { "label": "what is published", "expr": "answer = true sum + noise" },
      { "label": "what the attacker does", "expr": "guess = answer − sum of the known salaries" },
      { "label": "typical size of the noise", "expr": "Δ / ε = 100 / ε" },
      { "label": "price for the reader", "expr": "(100 / ε) / true sum" }
    ],
    "computation": [
      "The known salaries are 48, 55, 60, 62, 68 and 75 thousand. Their sum is 368, and the secret salary is 71, so the true sum is 439.",
      "At the start there is no noise. The attacker calculates 439 − 368 = 71 and has the exact secret.",
      "With the noise on and ε = 5 the typical noise is 100/5 = 20. The first random number is +22.8, so the published sum is 461.8 and the guess is 461.8 − 368 = 93.8, which is wrong by 22.8.",
      "The reader of the report also pays: a typical error of 20 in a sum of 439 is 4.6%.",
      "The random numbers come from the Laplace distribution: small values are frequent, large values are rare, and plus and minus are equally likely. They are the same after every **Start again**, so the whole class sees the same numbers."
    ],
    "how_to_use": [
      { "control": "Add random noise to the sum", "text": "first leave it off and find the secret yourself with one subtraction. Then switch it on and try again." },
      { "control": "ε (small ε = much noise)", "text": "move it to 1 and to 20 and compare two numbers: how wrong the attacker is, and how wrong the sum is." },
      { "control": "People in the department", "text": "go from 7 to 700 with the same ε. The attacker is still just as wrong, but the sum is now almost exact." },
      { "control": "Publish again", "text": "publishes the same sum with new noise. Each point on the axis is one guess of the attacker." },
      { "control": "Publish 100 more times", "text": "shows the danger: look where the average of the guesses goes." },
      { "control": "Start again", "text": "returns everything to the start." }
    ],
    "notice": [
      "Without noise one subtraction is enough. No password was broken and nothing was hacked.",
      "ε changes the attacker’s error and the reader’s error together. You cannot improve one of them for free.",
      "With 700 people the privacy is the same and the price is a hundred times smaller.",
      "One noisy answer protects, but a hundred answers to the same question do not."
    ],
    "misconceptions": [
      { "myth": "If the names are removed, the data are safe.", "truth": "here no name was published and the secret was still found, because the attacker knew the rest." },
      { "myth": "Differential privacy hides the data from the computer.", "truth": "the computer sees every salary. The method protects a person in the published result; to protect data during computing we need TEE or homomorphic encryption." },
      { "myth": "Large ε means strong protection.", "truth": "it is the opposite: a large ε means little noise and weak protection." }
    ],
    "links": [
      { "id": "of-confusion-matrix", "text": "another balance in which one number is improved at the cost of another." },
      { "id": "of-quantization", "text": "also gives up some exactness on purpose, there to save memory." }
    ]
  },
  "ru": {
    "summary": "Опубликованная сумма выглядит безобидно, но тот, кто знает все остальные числа, может вычесть их и узнать ваше. Дифференциальная приватность добавляет к опубликованному ответу случайный шум, и одного человека в нём уже не найти. Цена этого — неточный ответ.",
    "concept": [
      "**Сумма может выдать одного человека.** Директор публикует только сумму семи зарплат. Атакующему, который знает шесть из них, нужно одно вычитание, чтобы найти седьмую. Скрывать имена здесь бесполезно.",
      "**Шум скрывает человека, а не группу.** Перед публикацией к сумме прибавляют случайное число. Атакующий по-прежнему вычитает, но получает секрет плюс неизвестное число и не может их разделить.",
      "**ε задаёт равновесие.** Типичный размер шума равен Δ/ε, где Δ — наибольшее изменение ответа из-за одного человека. Здесь зарплата лежит между 0 и 100 тысячами, поэтому Δ = 100. Чем меньше ε, тем больше шума и приватности, но тем менее точен ответ.",
      "**Большие группы платят меньше.** Шум зависит от одного человека, а не от размера группы. Тот же шум, который портит сумму семи человек, почти незаметен в сумме семисот. Поэтому метод применяют для статистики о многих людях.",
      "**Каждый ответ расходует приватность.** Если одну и ту же сумму публиковать снова и снова с новым шумом, атакующий возьмёт среднее, и шум исчезнет. Поэтому в реальных системах число ответов ограничено. Это ограничение называют бюджетом приватности."
    ],
    "formulas": [
      { "label": "что публикуется", "expr": "ответ = истинная сумма + шум" },
      { "label": "что делает атакующий", "expr": "догадка = ответ − сумма известных зарплат" },
      { "label": "типичный размер шума", "expr": "Δ / ε = 100 / ε" },
      { "label": "цена для читателя", "expr": "(100 / ε) / истинная сумма" }
    ],
    "computation": [
      "Известные зарплаты: 48, 55, 60, 62, 68 и 75 тысяч. Их сумма 368, секретная зарплата 71, поэтому истинная сумма 439.",
      "В начале шума нет. Атакующий вычисляет 439 − 368 = 71 и получает точный секрет.",
      "С шумом при ε = 5 типичный шум равен 100/5 = 20. Первое случайное число +22.8, поэтому опубликована сумма 461.8, а догадка 461.8 − 368 = 93.8, то есть ошибка 22.8.",
      "Платит и читатель отчёта: типичная ошибка 20 при сумме 439 — это 4.6%.",
      "Случайные числа берутся из распределения Лапласа: малые значения часты, большие редки, плюс и минус равновероятны. После каждого **Начать заново** они одни и те же, поэтому вся группа видит одинаковые числа."
    ],
    "how_to_use": [
      { "control": "Добавить к сумме случайный шум", "text": "сначала оставьте выключенным и найдите секрет сами одним вычитанием. Затем включите и попробуйте снова." },
      { "control": "ε (малое ε = много шума)", "text": "поставьте 1 и 20 и сравните два числа: насколько ошибается атакующий и насколько неточна сумма." },
      { "control": "Людей в отделе", "text": "перейдите от 7 к 700 при том же ε. Атакующий ошибается так же, а сумма уже почти точная." },
      { "control": "Опубликовать ещё раз", "text": "публикует ту же сумму с новым шумом. Каждая точка на оси — одна догадка атакующего." },
      { "control": "Опубликовать ещё 100 раз", "text": "показывает опасность: посмотрите, куда идёт среднее догадок." },
      { "control": "Начать заново", "text": "возвращает всё в начало." }
    ],
    "notice": [
      "Без шума хватает одного вычитания. Никто не взламывал пароль и не проникал в систему.",
      "ε меняет ошибку атакующего и ошибку читателя одновременно. Улучшить одну из них бесплатно нельзя.",
      "При 700 людях приватность та же, а цена в сто раз меньше.",
      "Один зашумлённый ответ защищает, а сто ответов на один и тот же вопрос — нет."
    ],
    "misconceptions": [
      { "myth": "Если убрать имена, данные в безопасности.", "truth": "здесь ни одно имя не опубликовано, а секрет найден, потому что атакующий знал остальное." },
      { "myth": "Дифференциальная приватность скрывает данные от компьютера.", "truth": "компьютер видит каждую зарплату. Метод защищает человека в опубликованном результате; для защиты данных во время вычисления нужны TEE или гомоморфное шифрование." },
      { "myth": "Большое ε означает сильную защиту.", "truth": "наоборот: большое ε — это мало шума и слабая защита." }
    ],
    "links": [
      { "id": "of-confusion-matrix", "text": "другое равновесие, где одно число улучшают за счёт другого." },
      { "id": "of-quantization", "text": "тоже намеренно теряет часть точности, но ради экономии памяти." }
    ]
  }
} /* JSON-END */;
document.dispatchEvent(new CustomEvent("of-explain:register", { detail: "of-privacy-noise" }));
