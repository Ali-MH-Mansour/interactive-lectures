/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// showcase/about.js — the "About" page of the portal: the people behind it, in three languages (ru, en, ar).
// Each language is a separate view (#/about/ru, #/about/en, #/about/ar). Publications are on their own page (publications.js).
window.SHOWCASE_ABOUT = {
  ui: {
    ru: { label: 'Русский', title: 'Участники платформы', people: 'Участники', lang: 'Язык страницы', pubs: 'Публикации →' },
    en: { label: 'English', title: 'Platform members', people: 'Members', lang: 'Page language', pubs: 'Publications →' },
    ar: { label: 'العربية', title: 'أعضاء المنصة', people: 'الأعضاء', lang: 'لغة الصفحة', pubs: 'المنشورات ←', rtl: true },
  },
  people: [
    { id: 'ali', photo: 'assets/author.png',
      links: [
        { href: 'https://sfedu.ru/s7/person/ru/mansur', label: { ru: 'Персональная страница (ЮФУ)', en: 'Personal page (SFedU, in Russian)', ar: 'الصفحة الشخصية (بالروسية)' } },
        { href: 'https://sfedu.ru/s7/person/en/mansur', label: { ru: 'Персональная страница на английском', en: 'Personal page (SFedU, in English)', ar: 'الصفحة الشخصية (بالإنجليزية)' } },
      ],
      ru: {
        name: 'Мансур Али Махмуд',
        role: 'Кандидат технических наук · старший преподаватель',
        place: 'Кафедра систем автоматизированного проектирования им. В. М. Курейчика, Институт компьютерных технологий и информационной безопасности (ИКТИБ), Южный федеральный университет, г. Таганрог',
        sections: [
          ['О себе', [
            'Кандидат технических наук по специальности 1.2.1 «Искусственный интеллект и машинное обучение» (2025). Магистр Донского государственного технического университета по направлению «Информационные системы и технологии».',
            'С 2025 года работаю в Южном федеральном университете, совмещая преподавательскую и научно-исследовательскую деятельность. Автор более 30 научных публикаций, из них 8 — в изданиях из перечня ВАК и 6 — в журналах, индексируемых Scopus и Web of Science. Имею 2 свидетельства о государственной регистрации программ для ЭВМ.',
          ]],
          ['Награды', [
            '**I место в Региональной премии Ростовской области в сфере искусственного интеллекта** (17 декабря 2026 года, Таганрог, Инженерно-технологическая академия ЮФУ) в номинации «Внедрение технологий искусственного интеллекта в образовательный процесс (среди преподавателей вузов и организаций СПО Ростовской области)».',
          ]],
          ['Преподавание', [
            'Веду курсы бакалавриата и магистратуры на русском и английском языках: «Программирование», «Основы компьютерных наук и искусственного интеллекта», «Генеративный искусственный интеллект и машинное обучение», «Обработка естественного языка», «Современные методы разработки ИИ-решений», «Извлечение и представление знаний в системах генеративного искусственного интеллекта».',
            'Для этих курсов я разрабатываю интерактивные материалы: библиотеку виджетов, которые показывают работу алгоритмов по шагам, интерактивные страницы лекций и интерактивные книги курсов. Этот сайт собирает их в одном месте.',
          ]],
          ['Область научных интересов', [
            'Обработка естественного языка (NLP); извлечение ключевых фраз и семантическое представление текста; автоматическое построение онтологий; управление знаниями, их представление и передача; интеллектуальные агенты; генеративный искусственный интеллект; локальные большие языковые модели и их применение в организационных процессах; оптимизационные алгоритмы (генетические, нейросетевые) для задач классификации и управления; интерактивные средства обучения и визуализация алгоритмов машинного обучения.',
          ]],
        ],
      },
      en: {
        name: 'Ali Mahmoud Mansour',
        role: 'PhD (Candidate of Technical Sciences) · Senior Lecturer',
        place: 'V. M. Kureichik Department of Computer-Aided Design Systems, Institute of Computer Technologies and Information Security (ICTIS), Southern Federal University, Taganrog, Russia',
        sections: [
          ['About', [
            'Candidate of Technical Sciences (PhD) in speciality 1.2.1 “Artificial Intelligence and Machine Learning” (2025). Master’s degree in Information Systems and Technologies from Don State Technical University.',
            'I have worked at Southern Federal University since 2025, combining teaching and research. I am the author of more than 30 scientific publications, 8 of them in journals from the list of the Higher Attestation Commission and 6 in journals indexed by Scopus and Web of Science, and I hold 2 certificates of state registration of computer programs.',
          ]],
          ['Awards', [
            '**First place in the Regional Prize of the Rostov Region in Artificial Intelligence** (17 December 2026, Taganrog, Engineering and Technology Academy of SFedU), in the category “Introducing artificial intelligence technologies into the educational process (among teachers of universities and vocational colleges of the Rostov Region)”.',
          ]],
          ['Teaching', [
            'I teach bachelor and master courses in Russian and in English: Programming Fundamentals, Introduction to Computer Science and Artificial Intelligence, Generative AI and Machine Learning, Natural Language Processing, Modern Methods of Developing AI Solutions, and Knowledge Extraction and Representation in Generative AI Systems.',
            'For these courses I develop interactive materials: a library of widgets that show how algorithms work step by step, interactive lecture pages, and interactive course books. This site brings them together in one place.',
          ]],
          ['Research interests', [
            'Natural language processing (NLP); key-phrase extraction and semantic text representation; automatic ontology construction; knowledge management, representation and transfer; intelligent agents; generative artificial intelligence; local large language models and their use in organisational processes; optimisation algorithms (genetic, neural) for classification and control problems; interactive learning tools and the visualisation of machine-learning algorithms.',
          ]],
        ],
      },
      ar: {
        name: 'علي محمود منصور',
        role: 'دكتوراه في العلوم التقنية · مدرّس أول',
        place: 'قسم نظم التصميم بمساعدة الحاسوب (باسم ف. م. كوريتشيك)، معهد تقنيات الحاسوب وأمن المعلومات (ИКТИБ)، الجامعة الفيدرالية الجنوبية، تاغانروغ، روسيا',
        sections: [
          ['نبذة', [
            'حاصل على درجة مرشّح العلوم التقنية (دكتوراه) في الاختصاص 1.2.1 «الذكاء الاصطناعي وتعلّم الآلة» عام 2025، وعلى درجة الماجستير من جامعة الدون التقنية الحكومية في اختصاص «نظم وتقنيات المعلومات».',
            'أعمل في الجامعة الفيدرالية الجنوبية منذ عام 2025، وأجمع بين التدريس والبحث العلمي. لي أكثر من 30 منشورًا علميًا، منها 8 في مجلات قائمة الهيئة العليا للتصديق (ВАК) و6 في مجلات مفهرسة في Scopus و Web of Science، ولدي شهادتا تسجيل حكومي لبرامج حاسوبية.',
          ]],
          ['الجوائز', [
            '**المركز الأول في الجائزة الإقليمية لمقاطعة روستوف في مجال الذكاء الاصطناعي** (17 ديسمبر 2026، تاغانروغ، الأكاديمية الهندسية التقنية التابعة للجامعة الفيدرالية الجنوبية)، في فئة «إدخال تقنيات الذكاء الاصطناعي في العملية التعليمية (بين أساتذة الجامعات ومؤسسات التعليم المهني في مقاطعة روستوف)».',
          ]],
          ['التدريس', [
            'أدرّس مقررات البكالوريوس والماجستير بالروسية والإنجليزية: «البرمجة»، «أساسيات علوم الحاسوب والذكاء الاصطناعي»، «الذكاء الاصطناعي التوليدي وتعلّم الآلة»، «معالجة اللغة الطبيعية»، «الطرق الحديثة لتطوير حلول الذكاء الاصطناعي»، و«استخراج المعرفة وتمثيلها في نظم الذكاء الاصطناعي التوليدي».',
            'أطوّر لهذه المقررات مواد تفاعلية: مكتبة ودجت تعرض عمل الخوارزميات خطوة بخطوة، صفحات محاضرات تفاعلية، وكتبًا تفاعلية للمقررات. هذا الموقع يجمعها في مكان واحد.',
          ]],
          ['الاهتمامات البحثية', [
            'معالجة اللغة الطبيعية (NLP)؛ استخراج العبارات المفتاحية والتمثيل الدلالي للنص؛ البناء الآلي للأنطولوجيات؛ إدارة المعرفة وتمثيلها ونقلها؛ الوكلاء الأذكياء؛ الذكاء الاصطناعي التوليدي؛ النماذج اللغوية الكبيرة المحلية وتطبيقها في العمليات المؤسسية؛ خوارزميات الأمثلة (الجينية والعصبية) لمسائل التصنيف والتحكم؛ الأدوات التعليمية التفاعلية وتمثيل خوارزميات تعلّم الآلة بصريًا.',
          ]],
        ],
      },
    },
    { id: 'juman', photo: 'assets/juman.jpg', initials: { ru: 'Ж', en: 'J', ar: 'ج' }, links: [],
      ru: {
        name: 'Мохаммад Жуман Хуссайн',
        sections: [
          ['О себе', [
            '**17 декабря 2026 года защитила диссертацию на соискание учёной степени кандидата технических наук (к.т.н.) по специальности 1.2.1 «Искусственный интеллект и машинное обучение» (ИИ и МО).** Тема диссертации: «Модель, метод и алгоритмы веб-инженерии для интеллектуальной персонализации контента веб-сайтов». Научный руководитель – доктор технических наук Ю. А. Кравченко.',
            'В 2019 году с отличием окончила магистратуру Донского государственного технического университета по направлению «Информационные системы и технологии», в 2023 году – аспирантуру Южного федерального университета с квалификацией «Исследователь. Преподаватель-исследователь».',
          ]],
          ['Область научных интересов', [
            'Обработка естественного языка (NLP); извлечение ключевых фраз; устранение неоднозначности смысла слов; автоматическое построение онтологий; онтологическое моделирование интересов пользователя; персонализация контента веб-сайтов и поиска; большие языковые модели.',
          ]],
          ['Научные результаты', [
            'В диссертации предложены метод извлечения ключевых фраз FBKE, алгоритм устранения неоднозначности смысла слов Lesk-SBERT, онтологическая модель интересов пользователя и алгоритм персонализированного поиска веб-сайтов.',
            'Автор более 23 научных публикаций, из них 17 – по теме диссертации: 4 статьи в изданиях из перечня ВАК, 3 – в изданиях, индексируемых Scopus и Web of Science, и 10 – в трудах конгрессов и конференций. Получены 2 свидетельства о государственной регистрации программ для ЭВМ.',
            'Результаты внедрены в ИТ-компании ООО «Ит-Эффект» и используются в учебном процессе ИКТИБ ЮФУ.',
          ]],
          ['Участие в конференциях', [
            'Результаты исследований представлены на международных и всероссийских конференциях, в том числе RusAutoCon (Сочи, 2023), UCIENCIA (Гавана, 2023 и 2025), «Технологии разработки информационных систем» (Таганрог, 2022) и «Информационные технологии, системный анализ и управление» (Таганрог).',
          ]],
        ],
      },
      en: {
        name: 'Juman Hussein Mohammad',
        sections: [
          ['About', [
            '**On 17 December 2026 she defended her dissertation for the degree of Candidate of Technical Sciences (PhD) in speciality 1.2.1 “Artificial Intelligence and Machine Learning” (AI and ML).** The dissertation is titled “Model, Method and Algorithms of Web Engineering for Intelligent Personalization of Website Content”. Her supervisor was Yury Kravchenko, Doctor of Technical Sciences.',
            'She received a master’s degree with honours in Information Systems and Technologies from Don State Technical University in 2019, and completed postgraduate studies at Southern Federal University in 2023 with the qualification of Researcher and Lecturer-Researcher.',
          ]],
          ['Research interests', [
            'Natural language processing (NLP); key-phrase extraction; word sense disambiguation; automatic ontology construction; ontological modelling of user interests; personalization of website content and search; large language models.',
          ]],
          ['Research results', [
            'Her dissertation proposes the FBKE key-phrase extraction method, the Lesk-SBERT word sense disambiguation algorithm, an ontological model of user interests, and an algorithm for personalized website search.',
            'She is the author of more than 23 scientific publications, 17 of them on the topic of the dissertation: 4 articles in journals from the list of the Higher Attestation Commission, 3 in publications indexed by Scopus and Web of Science, and 10 in the proceedings of congresses and conferences. She also holds 2 certificates of state registration of computer programs.',
            'The results have been put into use at the IT company It-Effect and are used in teaching at ICTIS, Southern Federal University.',
          ]],
          ['Conferences', [
            'Her research has been presented at international and Russian conferences, including RusAutoCon (Sochi, 2023), UCIENCIA (Havana, 2023 and 2025), Technologies of Information Systems Development (Taganrog, 2022), and Information Technologies, System Analysis and Control (Taganrog).',
          ]],
        ],
      },
      ar: {
        name: 'جمان حسين محمد',
        sections: [
          ['نبذة', [
            '**دافعت في 17 ديسمبر 2026 عن أطروحة الدكتوراه لنيل درجة مرشّح العلوم التقنية (⁦к.т.н.⁩) في الاختصاص 1.2.1 «الذكاء الاصطناعي وتعلّم الآلة» (⁦ИИ и МО⁩).** عنوان الأطروحة «نموذج وطريقة وخوارزميات في هندسة الويب للتخصيص الذكي لمحتوى المواقع»، بإشراف الدكتور في العلوم التقنية يوري كرافتشينكو.',
            'نالت درجة الماجستير بامتياز من جامعة الدون التقنية الحكومية عام 2019 في اختصاص «نظم وتقنيات المعلومات»، وأنهت الدراسات العليا في الجامعة الفيدرالية الجنوبية عام 2023 بمؤهل «باحث، مدرّس باحث».',
          ]],
          ['الاهتمامات البحثية', [
            'معالجة اللغة الطبيعية (NLP)؛ استخراج العبارات المفتاحية؛ إزالة التباس معاني الكلمات؛ البناء الآلي للأنطولوجيات؛ النمذجة الأنطولوجية لاهتمامات المستخدم؛ تخصيص محتوى المواقع والبحث؛ النماذج اللغوية الكبيرة.',
          ]],
          ['النتائج العلمية', [
            'قدّمت في أطروحتها طريقة FBKE لاستخراج العبارات المفتاحية، وخوارزمية Lesk-SBERT لإزالة التباس معاني الكلمات، ونموذجًا أنطولوجيًا لاهتمامات المستخدم، وخوارزمية للبحث المخصّص عن المواقع.',
            'لها أكثر من 23 منشورًا علميًا، منها 17 في موضوع الأطروحة: 4 مقالات في مجلات قائمة الهيئة العليا للتصديق (ВАК)، و3 في منشورات مفهرسة في Scopus و Web of Science، و10 في أعمال المؤتمرات. ولديها شهادتا تسجيل حكومي لبرامج حاسوبية.',
            'طُبّقت النتائج في شركة تقنية المعلومات «Ит-Эффект»، وتُستخدم في التدريس في معهد تقنيات الحاسوب وأمن المعلومات بالجامعة الفيدرالية الجنوبية.',
          ]],
          ['المشاركة في المؤتمرات', [
            'عُرضت أبحاثها في مؤتمرات دولية وروسية، منها RusAutoCon (سوتشي، 2023)، و UCIENCIA (هافانا، 2023 و2025)، و«تقنيات تطوير نظم المعلومات» (تاغانروغ، 2022)، و«تقنيات المعلومات وتحليل النظم والتحكم» (تاغانروغ).',
          ]],
        ],
      },
    },
  ],
};
