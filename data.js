/*! Copyright (c) 2025-2026 Ali Mansour (A. M. Mansour, ICTIS SFedU). All rights reserved. Proprietary work protected by copyright law (Civil Code of the Russian Federation, Part IV; Berne Convention). Viewing on the author's site only. No copying, modification, redistribution, reuse of this code or use for training machine-learning models without the author's prior written permission. See COPYRIGHT.md. */
// showcase/data.js — the content of the public portal: courses → lectures → widgets.
// Edit THIS file to add a course, a lecture or a widget; index.html only renders it.
// Every visible string is { ru, en }. A lecture may carry:
//   url        link to its published interactive chapter (omit when not published yet)
//   widgets    ids from WIDGETS below (library widgets that belong to the lecture)
//   materials  interactive pages made for the lecture: { title:{ru,en}, url? } — no url = not published yet
window.SHOWCASE = (() => {
  const CSAI = 'https://ali-mh-mansour.github.io/CS-AI-interactive-book/';
  const PROG = 'https://ali-mh-mansour.github.io/programming-interactive-book/';
  const p2 = (n) => String(n).padStart(2, '0');

  // ---- library widgets shown on the portal ----
  const WIDGETS = [
    { id: 'of-linear-fit', topic: 'regression', config: { w: 2, b: 1, showBest: true },
      title: { ru: 'Подберите прямую вручную: остатки и MSE', en: 'Fit a line by hand: residuals and MSE' },
      desc:  { ru: 'Двигайте w и b над облаком точек, смотрите, как меняются остатки и среднеквадратичная ошибка; сравните с МНК-прямой.',
               en: 'Move w and b over a scatter, see the residual bars and the mean squared error change live; compare with the least-squares line.' } },
    { id: 'of-gradient-descent-1d', topic: 'regression', config: { fn: 'wells', x0: 1.0, lr: 0.1 },
      title: { ru: 'Градиентный спуск по f(x)', en: 'Gradient descent on f(x)' },
      desc:  { ru: 'Выберите функцию, старт и скорость обучения; шагайте и смотрите, как точка скользит по кривой: сходимость, колебания, расходимость или локальный минимум.',
               en: 'Pick a function, a start and a learning rate; step and watch the point slide along the curve: convergence, bouncing, divergence or a local minimum.' } },
    { id: 'of-gd-linear-regression', topic: 'regression', config: { lr: 0.3, w0: 4, b0: -4 },
      title: { ru: 'Градиентный спуск учит прямую', en: 'Gradient descent learns a line' },
      desc:  { ru: 'Пошаговый градиентный спуск по MSE прямой: градиент, обновление весов с числами, кривая потерь; увеличьте скорость обучения до расхождения.',
               en: 'Step through gradient descent on the MSE of a line: gradient, weight update with real numbers, the loss curve; raise the learning rate until it diverges.' } },
    { id: 'of-single-neuron', topic: 'network', config: { activation: 'relu', x1: -1, w1: 1.5, b: 0.5 },
      title: { ru: 'Один нейрон: взвешенная сумма, затем активация', en: 'One neuron: weighted sum, then activation' },
      desc:  { ru: 'Три входа, три веса, смещение и выбор активации: схема показывает каждое произведение, сумму z и выход a = f(z) вживую.',
               en: 'Three inputs, three weights, a bias and a choice of activation: the diagram shows every product, the sum z and the output a = f(z) live.' } },
    { id: 'of-xor-problem', topic: 'network', config: { gate: 'xor', hidden: 2 },
      title: { ru: 'AND, OR, XOR: один нейрон, затем скрытый слой', en: 'AND, OR, XOR: one neuron, then a hidden layer' },
      desc:  { ru: 'Один нейрон разделяет AND и OR, но не XOR; добавьте два скрытых нейрона и смотрите, как две прямые и выходной нейрон решают задачу.',
               en: 'One neuron separates AND and OR but not XOR; add two hidden neurons and watch two lines plus an output neuron solve it.' } },
    { id: 'of-mlp-forward', topic: 'network', config: { layers: 3, units: 6, dataset: 'spiral' },
      title: { ru: 'Соберите сеть: слои, нейроны, прямой проход', en: 'Build a network: layers, units, forward pass' },
      desc:  { ru: 'Выберите скрытые слои и число нейронов, смотрите схему сети с активациями, число параметров и области решения; кнопка «Обучить» на игрушечных данных.',
               en: 'Choose hidden layers and units, see the network diagram with live activations, the parameter count and the decision regions; a Train button on a toy dataset.' } },
    { id: 'of-backprop-step', topic: 'backprop', config: { act: 'tanh', target: 0.2 },
      title: { ru: 'Обратное распространение ошибки — по одной стадии', en: 'Backpropagation, one stage at a time' },
      desc:  { ru: 'Сеть 2-2-1 на одном примере: семь стадий шага обучения — прямой проход, потери, сигналы ошибки, градиенты, обновление — с каждым числом на схеме.',
               en: 'A 2-2-1 network on one example: the seven stages of a training step — forward pass, loss, error signals, gradients, update — with every number on the diagram.' } },
    { id: 'of-kmeans-steps', topic: 'clustering', config: { k: 4, blobs: 4, n: 80 },
      title: { ru: 'k-средних шаг за шагом', en: 'k-means step by step' },
      desc:  { ru: '«Назначить» и «Обновить» по очереди: точки красятся в ближайший центроид, центроиды идут в свои средние, инерция падает.',
               en: 'Assign and Update one at a time: points recolour to the nearest centroid, centroids move to their means, inertia falls.' } },
    { id: 'of-tokenizer', topic: 'text', config: { tokenizer: 'bpe', merges: 12 },
      title: { ru: 'Токенизатор — разрезание текста на токены', en: 'Tokenizer — cutting text into tokens' },
      desc:  { ru: 'Введите предложение и переключайте токенизатор (пробелы, слова, символы, BPE): текст, раскрашенный по токенам, словарь и его размер, деление незнакомого слова на подслова.',
               en: 'Type a sentence and switch the tokenizer (whitespace, words, characters, BPE): the text coloured by token, the vocabulary and its size, and how an unseen word splits into subwords.' } },
    { id: 'of-bag-of-words', topic: 'text', config: { stopwords: true, a: 0, b: 1 },
      title: { ru: 'Мешок слов — документ как вектор счётчиков', en: 'Bag of words — a document as a count vector' },
      desc:  { ru: 'Редактируйте короткие документы: общий словарь, матрица документ × термин, каждый документ как вектор и косинусное сходство выбранной пары с числами.',
               en: 'Edit short documents: the shared vocabulary, the document × term matrix, each document as a vector and the cosine similarity of a chosen pair with the numbers filled in.' } },
    { id: 'of-tfidf', topic: 'text', config: { doc: 2, term: 'cat', idf: 'smooth' },
      title: { ru: 'TF-IDF — какие слова важны', en: 'TF-IDF — which words matter' },
      desc:  { ru: 'Таблицы TF → IDF → TF-IDF с формулой для ячейки под курсором, документ, где размер слова пропорционален его весу, и матрица косинусов по TF-IDF.',
               en: 'TF → IDF → TF-IDF tables with the formula for the hovered cell, a document with each word sized by its weight, and the cosine matrix recomputed with TF-IDF.' } },
    { id: 'of-word-embeddings', topic: 'text', config: { a: 'paris', b: 'france', c: 'italy', word: 'paris', k: 4 },
      title: { ru: 'Векторные представления слов — слова как точки', en: 'Word embeddings — words as points' },
      desc:  { ru: 'Векторы совместной встречаемости по вашим предложениям на плоскости или встроенная учебная таблица: ближайшие соседи по косинусу и аналогия king − man + woman → queen как сумма векторов.',
               en: 'Co-occurrence vectors from your own sentences projected to 2-D, or a shipped teaching table: nearest neighbours by cosine and the analogy king − man + woman → queen as a vector sum.' } },
  ];

  // ---- keywords: the filter chips of the search. `w` lists the widgets a keyword belongs to; lectures and
  //      materials are found through their titles. Add a keyword here and it appears on the site. ----
  const KEYWORDS = [
    { ru: 'регрессия', en: 'regression', w: ['of-linear-fit', 'of-gd-linear-regression'] },
    { ru: 'градиентный спуск', en: 'gradient descent', w: ['of-gradient-descent-1d', 'of-gd-linear-regression', 'of-backprop-step'] },
    { ru: 'функция потерь', en: 'loss function', w: ['of-linear-fit', 'of-gd-linear-regression', 'of-backprop-step'] },
    { ru: 'нейрон', en: 'neuron', w: ['of-single-neuron', 'of-xor-problem'] },
    { ru: 'нейронная сеть', en: 'neural network', w: ['of-single-neuron', 'of-xor-problem', 'of-mlp-forward', 'of-backprop-step'] },
    { ru: 'обратное распространение', en: 'backpropagation', w: ['of-backprop-step'] },
    { ru: 'кластеризация', en: 'clustering', w: ['of-kmeans-steps'] },
    { ru: 'k-средних', en: 'k-means', w: ['of-kmeans-steps'] },
    { ru: 'токенизация', en: 'tokenization', w: ['of-tokenizer'] },
    { ru: 'TF-IDF', en: 'TF-IDF', w: ['of-tfidf', 'of-bag-of-words'] },
    { ru: 'эмбеддинги', en: 'embeddings', w: ['of-word-embeddings'] },
    { ru: 'косинусное сходство', en: 'cosine similarity', w: ['of-bag-of-words', 'of-tfidf', 'of-word-embeddings'] },
    { ru: 'автоэнкодер', en: 'autoencoder', w: [] },
    { ru: 'GAN', en: 'GAN', w: [] },
    { ru: 'внимание', en: 'attention', w: [] },
    { ru: 'трансформер', en: 'transformer', w: [] },
    { ru: 'LLM', en: 'LLM', w: [] },
    { ru: 'диффузи', en: 'diffusion', w: [] },
    { ru: 'указатели', en: 'pointers', w: [] },
    { ru: 'алгоритм', en: 'algorithm', w: [] },
  ];

  const TOPICS = [
    { id: 'regression', title: { ru: 'Регрессия и градиентный спуск', en: 'Regression and gradient descent' } },
    { id: 'network',    title: { ru: 'Нейрон и нейронная сеть', en: 'The neuron and the neural network' } },
    { id: 'backprop',   title: { ru: 'Обратное распространение ошибки', en: 'Backpropagation' } },
    { id: 'clustering', title: { ru: 'Кластеризация', en: 'Clustering' } },
    { id: 'text',       title: { ru: 'Представление текста', en: 'Text representation' } },
  ];

  // ---- courses ----
  const csai = {
    id: 'cs-ai', level: 'bachelor', teach: ["en"], content: ['en', 'ar'], accent: 'var(--accent)',
    title: { ru: 'Основы компьютерных наук и искусственного интеллекта', en: 'Introduction to Computer Science and Artificial Intelligence' },
    meta:  { ru: 'Бакалавриат · 2026–2027', en: 'Bachelor · 2026–2027' },
    about: { ru: 'Как работает компьютер и как он начинает «думать»: от одного бита до идей современного искусственного интеллекта.',
             en: 'How computers work and how they are beginning to think: from a single bit to the ideas behind modern AI.' },
    book: CSAI,
    lectures: [
      { n: 1, url: CSAI + 'lecture-01.html', title: { ru: 'Информация и представление данных', en: 'Information & Data Representation' } },
      { n: 2, url: CSAI + 'lecture-02.html', title: { ru: 'Архитектура компьютера', en: 'Computer Architecture' } },
      { n: 3, url: CSAI + 'lecture-03.html', title: { ru: 'Алгоритмизация', en: 'Algorithmization' } },
      { n: 4, url: CSAI + 'lecture-04.html', title: { ru: 'Жизненный цикл и разработка ПО', en: 'Software Life Cycle & Development' } },
      { n: 5, url: CSAI + 'lecture-05.html', title: { ru: 'Информационная безопасность', en: 'Information Security' } },
      { n: 6, title: { ru: 'Компьютерные сети', en: 'Computer Networks' } },
      { n: 7, title: { ru: 'Введение в искусственный интеллект', en: 'Introduction to AI' },
        widgets: ['of-single-neuron', 'of-xor-problem', 'of-mlp-forward'] },
      { n: 8, title: { ru: 'Математика машинного обучения', en: 'The Mathematics of Machine Learning' },
        widgets: ['of-linear-fit', 'of-gradient-descent-1d', 'of-gd-linear-regression', 'of-backprop-step'] },
      { n: 9, title: { ru: 'ИИ на практике — обзор', en: 'AI in Practice — Overview' } },
    ],
  };

  const progTitles = [
    ['Организация курса', 'Course Organization'], ['Начало работы с C', 'Getting Started with C'],
    ['Типы данных и операторы', 'Data Types & Operators'], ['Арифметика и вычисления', 'Arithmetic and Computational Operations'],
    ['Ввод и вывод', 'Input & Output'], ['Условия и циклы', 'Conditionals & Loops'],
    ['Массивы и указатели', 'Arrays & Pointers'], ['Строки', 'Strings'],
    ['Функции и рекурсия', 'Functions & Recursion'], ['Файловый ввод-вывод', 'File I/O'],
    ['Динамическая память', 'Dynamic Memory'], ['Структуры и объединения', 'Structs & Unions'],
    ['Многопоточность', 'Multithreading'], ['Алгоритмы ИИ на C++', 'AI Algorithms in C++'],
    ['ИИ на аппаратном уровне', 'AI on Hardware'], ['Вайб-кодинг и ИИ-ассистенты', 'Vibe Coding & AI Assistance'],
    ['Препроцессор и системы сборки', 'Preprocessor & Build Systems'], ['Стандартные библиотеки', 'Standard Libraries'],
    ['Структуры данных и сложность', 'Data Structures & Complexity'],
  ];
  const PROG_SLIDES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 16];
  const prog = {
    id: 'programming', level: 'bachelor', teach: ["en"], content: ['en', 'ar'], accent: 'var(--ok)',
    title: { ru: 'Программирование', en: 'Programming Fundamentals' },
    meta:  { ru: 'Бакалавриат · 2026–2027 · C / C++', en: 'Bachelor · 2026–2027 · C / C++' },
    about: { ru: 'Курс программирования на C и C++ для первого курса: от первой программы до указателей, памяти, файлов и применения языка в ИИ.',
             en: 'A first-year C/C++ course: from the first program to pointers, memory, files and how the language is used for AI.' },
    book: PROG,
    links: [{ url: 'https://ali-mh-mansour.github.io/Programming-Course-Lectures/',
              title: { ru: 'Полный текст лекций (книга) →', en: 'Full lecture texts (book) →' } }],
    // slide decks (Reveal.js) under showcase/programming/slides/, sharing one copy of the libraries
    lectures: progTitles.map(([ru, en], n) => ({ n, url: PROG + 'lecture-' + p2(n) + '.html', title: { ru, en },
      slides: PROG_SLIDES.includes(n) ? 'programming/slides/L' + p2(n) + '.html' : undefined,
      ar: n >= 1 ? 'programming/ar/' + p2(n) + '.html' : undefined,  // Arabic text of the lecture (tools/build-arabic.py)
      widgets: n === 13 ? ['of-kmeans-steps'] : undefined })),
  };

  // m(lectureNumber, file, ru, en) — a page under showcase/gen-ai/lecture-NN/ (copied from the course's teaching folder)
  const m = (n, file, ru, en) => ({ title: { ru, en }, url: 'gen-ai/lecture-' + p2(n) + '/' + file });
  const genai = {
    id: 'gen-ai', level: 'bachelor', teach: ["ru"], accent: 'var(--accent-3)',
    title: { ru: 'Генеративный искусственный интеллект и машинное обучение', en: 'Generative Artificial Intelligence and Machine Learning' },
    meta:  { ru: 'Бакалавриат · 2025–2026', en: 'Bachelor · 2025–2026' },
    about: { ru: 'От нейронных сетей к автоэнкодерам, GAN, трансформерам, большим языковым моделям и диффузионным моделям.',
             en: 'From neural networks to autoencoders, GANs, transformers, large language models and diffusion models.' },
    lectures: [
      { n: 1, title: { ru: 'Введение в машинное обучение и генеративный ИИ', en: 'Introduction to machine learning and generative AI' } },
      { n: 2, title: { ru: 'Перцептрон и многослойные нейронные сети', en: 'The perceptron and multilayer neural networks' },
        widgets: ['of-single-neuron', 'of-xor-problem', 'of-mlp-forward', 'of-backprop-step'],
        materials: [m(2, 'chain_rule_backprop.html', 'Правило цепи и обратное распространение', 'Chain rule and backpropagation'),
                    m(2, 'decision_boundaries.html', 'Границы решений нейронной сети', 'Decision boundaries of a neural network'),
                    m(2, 'rnn_explainer.html', 'Как работает RNN: пример на тексте', 'How an RNN works: a text example'),
                    m(2, 'neural_networks_mindmap.html', 'Карта понятий: нейронные сети как основа ИИ', 'Mind map: neural networks as the basis of AI')] },
      { n: 3, title: { ru: 'Автоэнкодеры', en: 'Autoencoders' },
        materials: [m(3, 'figure1_manifold.html', 'Снижение размерности и многообразие', 'Dimensionality reduction and the manifold'),
                    m(3, 'figure2_autoencoder.html', 'Архитектура автоэнкодера', 'Autoencoder architecture'),
                    m(3, 'figure3_encoder.html', 'Детальная схема энкодера', 'The encoder in detail'),
                    m(3, 'figure4_latent_mnist.html', 'Латентное пространство MNIST', 'The MNIST latent space'),
                    m(3, 'figure5_backprop.html', 'Прямой проход и обратное распространение', 'Forward pass and backpropagation'),
                    m(3, 'figure6_latent_annotated.html', 'Латентное пространство с примерами цифр', 'The latent space with digit examples'),
                    m(3, 'figure7_interpolation.html', 'Интерполяция в латентном пространстве', 'Interpolation in the latent space'),
                    m(3, 'figure8_latent_comparison.html', 'Латентные пространства АЭ и VAE', 'AE vs VAE latent spaces')] },
      { n: 4, title: { ru: 'Вариационные автоэнкодеры (VAE)', en: 'Variational autoencoders (VAE)' },
        materials: [m(4, 'vae_lecture.html', 'Интерактивная лекция: VAE', 'Interactive lecture: VAE'),
                    m(4, 'figure2_point_vs_cloud.html', 'Точка или облако: АЭ и VAE', 'Point vs cloud: AE and VAE'),
                    m(4, 'figure3_vae_encoder_arch.html', 'Архитектура энкодера VAE', 'The VAE encoder architecture'),
                    m(4, 'figure4_reparam_trick.html', 'Трюк репараметризации', 'The reparameterisation trick'),
                    m(4, 'figure5_kl_divergence.html', 'KL-дивергенция', 'KL divergence'),
                    m(4, 'figure6_vae_full_architecture.html', 'Полная архитектура VAE', 'The full VAE architecture'),
                    m(4, 'figure7_loss_balance.html', 'Баланс функции потерь', 'Balancing the loss'),
                    m(4, 'figure8_generation_modes.html', 'Режимы генерации', 'Generation modes'),
                    m(4, 'figure9_ae_vs_vae_comparison.html', 'Сравнение АЭ и VAE', 'AE vs VAE comparison')] },
      { n: 5, title: { ru: 'Генеративно-состязательные сети (GAN)', en: 'Generative adversarial networks (GAN)' },
        materials: [m(5, 'gan2.html', 'Интерактивная демонстрация GAN (1D)', 'Interactive GAN demo (1D)'),
                    m(5, 'gan_demo.html', 'Интерактивная демонстрация GAN (2D)', 'Interactive GAN explainer (2D)'),
                    m(5, 'gan_architecture_animation.html', 'Анимация архитектуры GAN', 'GAN architecture animation'),
                    m(5, 'discriminator_detail_animation.html', 'Дискриминатор в деталях', 'The discriminator in detail'),
                    m(5, 'gan_training_algorithm_flowchart.html', 'Алгоритм обучения GAN', 'The GAN training algorithm'),
                    m(5, 'gan_gradient_comparison_chart.html', 'Сравнение градиентов', 'Gradient comparison'),
                    m(5, 'mse_ce.html', 'MSE и кросс-энтропия для классификации', 'MSE vs cross-entropy for classification'),
                    m(5, 'gan_code_lecture.html', 'Код GAN — разбор по блокам', 'GAN code, block by block')] },
      { n: 6, title: { ru: 'Механизм внимания и трансформер', en: 'The attention mechanism and the transformer' },
        materials: [m(6, 'lecture6_interactive.html', 'Интерактивная лекция: механизм внимания', 'Interactive lecture: attention'),
                    m(6, 'attention_visualization_dot_product.html', 'Scaled Dot-Product Attention', 'Scaled dot-product attention'),
                    m(6, 'rnn_vs_transformer_interactive.html', 'RNN и трансформер: сравнение', 'RNN vs transformer'),
                    m(6, 'ffn_residual_layernorm_explainer.html', 'FFN, остаточные связи и LayerNorm', 'FFN, residual connections and LayerNorm')] },
      { n: 7, title: { ru: 'Большие языковые модели (LLM)', en: 'Large language models (LLM)' },
        materials: [m(7, 'llm_lecture.html', 'Интерактивная лекция: LLM', 'Interactive lecture: LLM'),
                    m(7, 'lab_ollama_slides.html', 'Практическая работа: локальные LLM (Ollama)', 'Lab: local LLMs (Ollama)')] },
      { n: 8, title: { ru: 'Генерация изображений: от GAN к диффузионным моделям', en: 'Image generation: from GANs to diffusion models' },
        materials: [m(8, 'lecture15_presentation.html', 'Лекция-презентация: от GAN к диффузии', 'Lecture slides: from GANs to diffusion'),
                    m(8, 'diffusion_process.html', 'Диффузионный процесс: прямой и обратный', 'The diffusion process: forward and reverse'),
                    m(8, 'cfg_interactive.html', 'Classifier-Free Guidance', 'Classifier-free guidance'),
                    m(8, 'clip_diagram.html', 'CLIP: контрастивное обучение', 'CLIP: contrastive learning'),
                    m(8, 'student_notes_topic15.html', 'Конспект: диффузионные модели', 'Study notes: diffusion models')] },
    ],
  };

  // ---- courses without a published lecture list yet: `widgets` at course level (the widgets used in the course) ----
  const TEXT_KIT = ['of-tokenizer', 'of-bag-of-words', 'of-tfidf', 'of-word-embeddings'];
  const nlp = {
    id: 'nlp', level: 'bachelor', teach: ["ru"], accent: 'var(--accent-2)',
    title: { ru: 'Обработка естественного языка', en: 'Natural Language Processing' },
    meta:  { ru: 'Бакалавриат · 2025–2026', en: 'Bachelor · 2025–2026' },
    about: { ru: 'Как текст превращается в числа: токены, мешок слов, TF-IDF и векторные представления слов.',
             en: 'How text becomes numbers: tokens, bag of words, TF-IDF and word embeddings.' },
    unit: { ru: 'Тема', en: 'Topic' },
    lectures: [
      {"n": 1, "title": {"ru": "Введение в дисциплину «Обработка естественного языка»", "en": "Introduction to Natural Language Processing"}},
      {"n": 2, "title": {"ru": "Text mining: анализ текстовой информации", "en": "Text mining: analysing textual information"}, "widgets": ["of-tokenizer"]},
      {"n": 3, "title": {"ru": "Приложения компьютерной лингвистики", "en": "Applications of computational linguistics"}},
      {"n": 4, "title": {"ru": "Классификация текстовых документов", "en": "Classification of text documents"}, "widgets": ["of-bag-of-words", "of-tfidf"]},
      {"n": 5, "title": {"ru": "Машинный перевод", "en": "Machine translation"}},
      {"n": 6, "title": {"ru": "Лингвистические ресурсы: построение и применение", "en": "Linguistic resources: building and using them"}},
      {"n": 7, "title": {"ru": "Морфологический анализ текстов. Представление текста в виде вектора", "en": "Morphological analysis. Text as a vector"}, "widgets": ["of-tokenizer", "of-bag-of-words", "of-word-embeddings"]},
      {"n": 8, "title": {"ru": "Постморфологический и предсинтаксический анализ", "en": "Post-morphological and pre-syntactic analysis"}},
      {"n": 9, "title": {"ru": "Извлечение информации из текста", "en": "Information extraction from text"}},
      {"n": 10, "title": {"ru": "Автоматическое аннотирование текстов", "en": "Automatic text summarisation"}},
      {"n": 11, "title": {"ru": "Машинное обучение в задачах извлечения информации", "en": "Machine learning for information extraction"}},
      {"n": 12, "title": {"ru": "Ключевые слова и поисковые системы", "en": "Keywords and search engines"}, "widgets": ["of-tfidf"]},
      {"n": 13, "title": {"ru": "Словари", "en": "Dictionaries"}},
      {"n": 14, "title": {"ru": "Кластеризация текстовых документов", "en": "Clustering of text documents"}, "widgets": ["of-kmeans-steps"]},
      {"n": 15, "title": {"ru": "Автоматические методы анализа тональности", "en": "Automatic sentiment analysis"}},
      {"n": 16, "title": {"ru": "Корпуса текстов", "en": "Text corpora"}},
      {"n": 17, "title": {"ru": "Приложения по автоматической обработке текстов на естественном языке", "en": "Applications for automatic natural-language text processing"}},
      {"n": 18, "title": {"ru": "Системы обработки ЕЯ-текстов", "en": "Natural-language text processing systems"}},
    ],
  };
  const knowledge = {
    id: 'knowledge', level: 'master', teach: ["ru"], accent: 'var(--accent)',
    title: { ru: 'Извлечение и представление знаний в системах генеративного искусственного интеллекта',
             en: 'Knowledge Extraction and Representation in Generative AI Systems' },
    meta:  { ru: 'Магистратура · 2026–2027', en: 'Master · 2026–2027' },
    about: { ru: 'Представление текста и знаний для генеративных систем: векторные представления, сходство и поиск по смыслу.',
             en: 'Representing text and knowledge for generative systems: embeddings, similarity and search by meaning.' },
    lectures: [], widgets: ['of-word-embeddings', 'of-tfidf', 'of-bag-of-words', 'of-tokenizer'],
  };
  const solutions = {
    id: 'ai-solutions', level: 'master', teach: ["ru", "en"], accent: 'var(--ok)',
    title: { ru: 'Современные методы разработки ИИ-решений', en: 'Modern Methods of Developing AI Solutions' },
    meta:  { ru: 'Магистратура · 2026–2027', en: 'Master · 2026–2027' },
    about: { ru: 'От модели к работающему решению: как устроены и обучаются нейронные сети и как представляются данные.',
             en: 'From a model to a working solution: how neural networks are built and trained and how data is represented.' },
    unit: { ru: 'Тема', en: 'Topic' },
    lectures: [
      {"n": 1, "title": {"ru": "Введение в инженерные аспекты ИИ", "en": "Introduction to the engineering side of AI"}},
      {"n": 2, "title": {"ru": "Эволюция технологий ИИ: от экспертных систем до трансформеров", "en": "Evolution of AI technology: from expert systems to transformers"}},
      {"n": 3, "title": {"ru": "Классификация данных с использованием Scikit-learn", "en": "Data classification with Scikit-learn"}, "kind": "lab"},
      {"n": 4, "title": {"ru": "Математические основы машинного обучения", "en": "Mathematical foundations of machine learning"}, "widgets": ["of-linear-fit", "of-gradient-descent-1d", "of-gd-linear-regression"]},
      {"n": 5, "title": {"ru": "Инженерные принципы обработки данных", "en": "Engineering principles of data processing"}},
      {"n": 6, "title": {"ru": "Нейронные сети: архитектуры и инженерные задачи", "en": "Neural networks: architectures and engineering problems"}, "widgets": ["of-single-neuron", "of-xor-problem", "of-mlp-forward", "of-backprop-step"]},
      {"n": 7, "title": {"ru": "Реализация нейросети на PyTorch / TensorFlow", "en": "Implementing a neural network in PyTorch / TensorFlow"}, "kind": "lab"},
      {"n": 8, "title": {"ru": "Глубокое обучение: современные архитектуры", "en": "Deep learning: modern architectures"}},
      {"n": 9, "title": {"ru": "Оптимизация и ускорение моделей", "en": "Model optimisation and acceleration"}},
      {"n": 10, "title": {"ru": "Обработка естественного языка (NLP)", "en": "Natural language processing (NLP)"}, "widgets": ["of-tokenizer", "of-bag-of-words", "of-tfidf", "of-word-embeddings"]},
      {"n": 11, "title": {"ru": "Работа с NLP: токенизация и Word2Vec", "en": "Working with NLP: tokenization and Word2Vec"}, "widgets": ["of-tokenizer", "of-word-embeddings"], "kind": "lab"},
      {"n": 12, "title": {"ru": "Компьютерное зрение (CV)", "en": "Computer vision (CV)"}},
      {"n": 13, "title": {"ru": "Обучение с подкреплением (RL)", "en": "Reinforcement learning (RL)"}},
      {"n": 14, "title": {"ru": "Генеративные модели", "en": "Generative models"}},
      {"n": 15, "title": {"ru": "Создание CNN для классификации изображений", "en": "Building a CNN for image classification"}, "kind": "lab"},
      {"n": 16, "title": {"ru": "Интерпретируемость и объяснимый ИИ (XAI)", "en": "Interpretability and explainable AI (XAI)"}},
      {"n": 17, "title": {"ru": "MLOps: жизненный цикл ИИ-проектов", "en": "MLOps: the life cycle of AI projects"}},
      {"n": 18, "title": {"ru": "Разработка чат-бота с трансформерами", "en": "Building a chatbot with transformers"}, "kind": "lab"},
      {"n": 19, "title": {"ru": "Распределённое обучение", "en": "Distributed training"}},
      {"n": 20, "title": {"ru": "ИИ в промышленности: кейсы", "en": "AI in industry: case studies"}},
      {"n": 21, "title": {"ru": "Обучение с подкреплением в среде OpenAI Gym", "en": "Reinforcement learning in OpenAI Gym"}, "kind": "lab"},
      {"n": 22, "title": {"ru": "Этика и безопасность ИИ", "en": "AI ethics and safety"}},
      {"n": 23, "title": {"ru": "Будущие направления: нейроморфные вычисления, квантовый ИИ", "en": "Future directions: neuromorphic computing, quantum AI"}},
    ],
  };

  const LEVELS = [
    { id: 'bachelor', title: { ru: 'Бакалавриат', en: 'Bachelor programmes' } },
    { id: 'master',   title: { ru: 'Магистратура', en: 'Master programmes' } },
  ];
  csai.lectures.forEach((l) => { if (l.n <= 8) l.ar = 'cs-ai/ar/' + p2(l.n) + '.html'; });
  return { LEVELS, WIDGETS, TOPICS, KEYWORDS, COURSES: [csai, prog, genai, nlp, solutions, knowledge] };
})();
