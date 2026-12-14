/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// showcase/publications.js — the "Publications" page of the portal (#/publications, #/publications/<person>).
// `people` are the authors the page can filter by (ids match the people of about.js); `by` on each publication
// names which of them are among its authors. Publications are kept as cited, in the publisher's language.
// `journal` is the publisher's page, `read` an open full text. Leave a link out when there is none.
window.SHOWCASE_PUBS = {
  people: {
    ali: { ru: 'Мансур Али Махмуд', en: 'Ali Mansour', ar: 'علي منصور' },
    juman: { ru: 'Мохаммад Жуман Хуссайн', en: 'Juman Hussein Mohammad', ar: 'جمان حسين محمد' },
  },
  ui: {
    ru: { title: 'Публикации', lead: 'Научные публикации участников платформы: {n}.', author: 'Автор', all: 'Все публикации',
          journal: 'Страница издания', read: 'Читать полный текст', none: 'Публикации будут добавлены позже.' },
    en: { title: 'Publications', lead: 'Research publications by the members of this platform: {n}.', author: 'Author', all: 'All publications',
          journal: 'Publisher page', read: 'Read the full text', none: 'Publications will be added later.' },
    ar: { title: 'المنشورات', lead: 'المنشورات العلمية لأعضاء هذه المنصة: {n}.', author: 'المؤلف', all: 'كل المنشورات',
          journal: 'صفحة الناشر', read: 'اقرأ النص الكامل', none: 'ستُضاف المنشورات لاحقًا.' },
  },
  list: [
    { title: 'Automated Ontology Extraction from Text for Content-Based Web Personalization',
      authors: 'A. Mansour, J. Mohammad, Y. Kravchenko', year: 2026, tag: 'Scopus Q2', by: ['ali', 'juman'],
      venue: 'Lecture Notes in Computer Science, vol. 16328, pp. 139–151. Springer',
      journal: 'https://doi.org/10.1007/978-3-032-11358-0_12' },
    { title: 'Machine Learning-Driven Hybrid Optimization Algorithm for PID Domain Constraints Identification in Servo Control Systems: Balancing Efficiency and Safety Through Neural Network Classifier',
      authors: 'Z. Ahmad, A. Mansour', year: 2026, tag: 'Scopus Q2', by: ['ali'],
      venue: 'Lecture Notes in Computer Science, vol. 16328. Springer',
      journal: 'https://doi.org/10.1007/978-3-032-11358-0_23' },
    { title: 'Онтологический подход к формализации знаний при проектировании сверхбольших интегральных схем',
      authors: 'В. В. Курейчик, В. И. Данильченко, А. М. Мансур, В. В. Бова', year: 2026, by: ['ali'],
      venue: 'Онтология проектирования, т. 16, № 2 (60), с. 283–299',
      journal: 'https://journals.ssau.ru/ontology/issue/view/773/ru_RU',
      read: 'https://www.ontology-of-designing.ru/article/2026_2(60)/Ontology_Of_Designing_2026_2_283-299_V.V._Kureychik,_V.I._Danilchenko,_A.M._Mansour,_V.V._Bova.pdf' },
    { title: 'Algorithm for Optimization of Keyword Extraction Based on the Application of a Linguistic Parser',
      authors: 'A. Mansour, J. Mohammad, D. Kravchenko, Y. Kravchenko, N. Pavlov', year: 2024, tag: 'Scopus Q4, RSCI', by: ['ali', 'juman'],
      venue: 'Informatics and Automation, vol. 23, no. 2, pp. 467–494',
      journal: 'https://doi.org/10.15622/ia.23.2.6',
      read: 'https://journals.rcsi.science/2713-3192/article/view/265789' },
    { title: 'Harnessing Key Phrases in Constructing a Concept-Based Semantic Representation of Text Using Clustering Techniques',
      authors: 'A. Mansour, J. Mohammad, Y. Kravchenko, D. Kravchenko, N. Silega', year: 2023, tag: 'Scopus Q2', by: ['ali', 'juman'],
      venue: 'Lecture Notes in Computer Science, vol. 14335, pp. 190–201. Springer',
      journal: 'https://doi.org/10.1007/978-3-031-49552-6_17' },
    { title: 'Generating Conceptual Semantic Vectors Based on Key Phrase Extraction Techniques',
      authors: 'A. Mansour, J. Mohammad, Y. Kravchenko', year: 2023, by: ['ali', 'juman'],
      venue: '2023 International Russian Automation Conference (RusAutoCon), pp. 374–379. IEEE' },
    { title: 'Text Vectorization Method Based on Concept Mining Using Clustering Techniques',
      authors: 'A. Mansour, J. Mohammad, Y. Kravchenko', year: 2022, by: ['ali', 'juman'],
      venue: 'VI International Conference on Information Technologies in Engineering Education (Inforino), pp. 1–10. IEEE' },
  ],
};
