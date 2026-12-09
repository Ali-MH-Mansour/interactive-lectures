/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// showcase/about.js — the "About the author" page of the portal, in three languages (ru, en, ar).
// Each language is a separate view (#/about/ru, #/about/en, #/about/ar). Publications are shared and kept as cited.
window.SHOWCASE_ABOUT = {
  photo: 'assets/author.png',
  links: {
    ru: 'https://sfedu.ru/s7/person/ru/mansur',
    en: 'https://sfedu.ru/s7/person/en/mansur',
  },
  publications: [
    'Mansour, A. Automated Ontology Extraction from Text for Content-Based Web Personalization / A. Mansour, J. Mohammad, Y. Kravchenko // Lecture Notes in Computer Science. – Vol. 16328. – 2026. – P. 139–151. (Scopus, Q2)',
    'Mansour, A.M., Ahmad, Z. (2026). Machine Learning-Driven Hybrid Optimization Algorithm for PID Domain Constraints Identification in Servo Control Systems: Balancing Efficiency and Safety Through Neural Network Classifier. Lecture Notes in Computer Science, vol. 16328. Springer, Cham. (Scopus, Q2)',
    'Mansour, A. Harnessing Key Phrases in Constructing a Concept-Based Semantic Representation of Text Using Clustering Techniques / A. Mansour, J. Mohammad, Y. Kravchenko, D. Kravchenko, N. Silega // Lecture Notes in Computer Science. – Vol. 14335. – 2023. – P. 190–201. (Scopus, Q2)',
    'Mansour, A. Algorithm for Optimization of Keyword Extraction Based on the Application of a Linguistic Parser / A. Mansour, J. Mohammad, D. Kravchenko, Y. Kravchenko, N. Pavlov // Informatics and Automation. – Vol. 23. – 2024. – No. 2. – P. 467–494. (Scopus, Q4, RSCI)',
    'Mansour, A. Text vectorization method based on concept mining using clustering techniques / A. Mansour, J. Mohammad, Y. Kravchenko // VI International Conference on Information Technologies in Engineering Education, Inforino. – IEEE. – 2022. – P. 1–10.',
    'Mansour, A. Generating Conceptual Semantic Vectors Based on Key Phrase Extraction Techniques / A. Mansour, J. Mohammad, Y. Kravchenko // 2023 International Russian Automation Conference (RusAutoCon). – IEEE. – 2023. – P. 374–379.',
    'Мансур, А.М. Онтологический подход к формализации знаний при проектировании сверхбольших интегральных схем / В.В. Курейчик, В.И. Данильченко, А.М. Мансур, В.В. Бова // Онтология проектирования. – 2026. – Т. 16. – № 2 (60). – С. 283–299.',
  ],
  ru: {
    label: 'Русский', title: 'Об авторе',
    name: 'Мансур Али Махмуд',
    role: 'Кандидат технических наук · старший преподаватель',
    place: 'Кафедра систем автоматизированного проектирования им. В. М. Курейчика, Институт компьютерных технологий и информационной безопасности (ИКТИБ), Южный федеральный университет, г. Таганрог',
    sections: [
      ['О себе', [
        'Кандидат технических наук по специальности 1.2.1 «Искусственный интеллект и машинное обучение» (2025). Магистр Донского государственного технического университета по направлению «Информационные системы и технологии».',
        'С 2025 года работаю в Южном федеральном университете, совмещая преподавательскую и научно-исследовательскую деятельность. Автор более 25 научных публикаций, из них 8 — в изданиях из перечня ВАК и 6 — в журналах, индексируемых Scopus и Web of Science. Имею 2 свидетельства о государственной регистрации программ для ЭВМ.',
      ]],
      ['Преподавание', [
        'Веду курсы бакалавриата и магистратуры на русском и английском языках: «Программирование», «Основы компьютерных наук и искусственного интеллекта», «Генеративный искусственный интеллект и машинное обучение», «Обработка естественного языка», «Современные методы разработки ИИ-решений», «Извлечение и представление знаний в системах генеративного искусственного интеллекта».',
        'Для этих курсов я разрабатываю интерактивные материалы: библиотеку виджетов, которые показывают работу алгоритмов по шагам, интерактивные страницы лекций и интерактивные книги курсов. Этот сайт собирает их в одном месте.',
      ]],
      ['Область научных интересов', [
        'Обработка естественного языка (NLP); извлечение ключевых фраз и семантическое представление текста; автоматическое построение онтологий; управление знаниями, их представление и передача; интеллектуальные агенты; генеративный искусственный интеллект; локальные большие языковые модели и их применение в организационных процессах; оптимизационные алгоритмы (генетические, нейросетевые) для задач классификации и управления; интерактивные средства обучения и визуализация алгоритмов машинного обучения.',
      ]],
    ],
    pubsTitle: 'Ключевые научные публикации', linksTitle: 'Страница на сайте университета',
    linkRu: 'Персональная страница (ЮФУ)', linkEn: 'Персональная страница на английском',
  },
  en: {
    label: 'English', title: 'About the author',
    name: 'Ali Mahmoud Mansour',
    role: 'PhD (Candidate of Technical Sciences) · Senior Lecturer',
    place: 'V. M. Kureichik Department of Computer-Aided Design Systems, Institute of Computer Technologies and Information Security (ICTIS), Southern Federal University, Taganrog, Russia',
    sections: [
      ['About', [
        'Candidate of Technical Sciences (PhD) in speciality 1.2.1 “Artificial Intelligence and Machine Learning” (2025). Master’s degree in Information Systems and Technologies from Don State Technical University.',
        'I have worked at Southern Federal University since 2025, combining teaching and research. I am the author of more than 25 scientific publications, 8 of them in journals from the list of the Higher Attestation Commission and 6 in journals indexed by Scopus and Web of Science, and I hold 2 certificates of state registration of computer programs.',
      ]],
      ['Teaching', [
        'I teach bachelor and master courses in Russian and in English: Programming Fundamentals, Introduction to Computer Science and Artificial Intelligence, Generative AI and Machine Learning, Natural Language Processing, Modern Methods of Developing AI Solutions, and Knowledge Extraction and Representation in Generative AI Systems.',
        'For these courses I develop interactive materials: a library of widgets that show how algorithms work step by step, interactive lecture pages, and interactive course books. This site brings them together in one place.',
      ]],
      ['Research interests', [
        'Natural language processing (NLP); key-phrase extraction and semantic text representation; automatic ontology construction; knowledge management, representation and transfer; intelligent agents; generative artificial intelligence; local large language models and their use in organisational processes; optimisation algorithms (genetic, neural) for classification and control problems; interactive learning tools and the visualisation of machine-learning algorithms.',
      ]],
    ],
    pubsTitle: 'Selected publications', linksTitle: 'University page',
    linkRu: 'Personal page (SFedU, in Russian)', linkEn: 'Personal page (SFedU, in English)',
  },
  ar: {
    label: 'العربية', title: 'عن المؤلف', rtl: true,
    name: 'علي محمود منصور',
    role: 'دكتوراه في العلوم التقنية · مدرّس أول',
    place: 'قسم نظم التصميم بمساعدة الحاسوب (باسم ف. م. كوريتشيك)، معهد تقنيات الحاسوب وأمن المعلومات (ИКТИБ)، الجامعة الفيدرالية الجنوبية، تاغانروغ، روسيا',
    sections: [
      ['نبذة', [
        'حاصل على درجة مرشّح العلوم التقنية (دكتوراه) في الاختصاص 1.2.1 «الذكاء الاصطناعي وتعلّم الآلة» عام 2025، وعلى درجة الماجستير من جامعة الدون التقنية الحكومية في اختصاص «نظم وتقنيات المعلومات».',
        'أعمل في الجامعة الفيدرالية الجنوبية منذ عام 2025، وأجمع بين التدريس والبحث العلمي. لي أكثر من 25 منشورًا علميًا، منها 8 في مجلات قائمة الهيئة العليا للتصديق (ВАК) و6 في مجلات مفهرسة في Scopus و Web of Science، ولدي شهادتا تسجيل حكومي لبرامج حاسوبية.',
      ]],
      ['التدريس', [
        'أدرّس مقررات البكالوريوس والماجستير بالروسية والإنجليزية: «البرمجة»، «أساسيات علوم الحاسوب والذكاء الاصطناعي»، «الذكاء الاصطناعي التوليدي وتعلّم الآلة»، «معالجة اللغة الطبيعية»، «الطرق الحديثة لتطوير حلول الذكاء الاصطناعي»، و«استخراج المعرفة وتمثيلها في نظم الذكاء الاصطناعي التوليدي».',
        'أطوّر لهذه المقررات مواد تفاعلية: مكتبة ودجت تعرض عمل الخوارزميات خطوة بخطوة، صفحات محاضرات تفاعلية، وكتبًا تفاعلية للمقررات. هذا الموقع يجمعها في مكان واحد.',
      ]],
      ['الاهتمامات البحثية', [
        'معالجة اللغة الطبيعية (NLP)؛ استخراج العبارات المفتاحية والتمثيل الدلالي للنص؛ البناء الآلي للأنطولوجيات؛ إدارة المعرفة وتمثيلها ونقلها؛ الوكلاء الأذكياء؛ الذكاء الاصطناعي التوليدي؛ النماذج اللغوية الكبيرة المحلية وتطبيقها في العمليات المؤسسية؛ خوارزميات الأمثلة (الجينية والعصبية) لمسائل التصنيف والتحكم؛ الأدوات التعليمية التفاعلية وتمثيل خوارزميات تعلّم الآلة بصريًا.',
      ]],
    ],
    pubsTitle: 'أبرز المنشورات العلمية', linksTitle: 'الصفحة على موقع الجامعة',
    linkRu: 'الصفحة الشخصية (بالروسية)', linkEn: 'الصفحة الشخصية (بالإنجليزية)',
  },
};
