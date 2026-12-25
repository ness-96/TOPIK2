(function () {
  const STORAGE_KEY = "topik2_vocab_app_v2";
  const DAY_MS = 24 * 60 * 60 * 1000;

  const UI_LANG_OPTIONS = [
    {
      code: "ko",
      label: "한국어",
      flag: `<svg class="flag-icon" viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5" fill="#cd2e3a"/><path d="M15 10a2.5 2.5 0 0 1-5 0 5 5 0 0 0 10 0 2.5 2.5 0 0 1-5 0z" fill="#0047a0"/><g stroke="#111" stroke-width="1.1"><line x1="5" y1="4.5" x2="8.5" y2="2.5"/><line x1="6" y1="6" x2="9.5" y2="4"/><line x1="7" y1="7.5" x2="10.5" y2="5.5"/><line x1="21.5" y1="2.5" x2="25" y2="4.5"/><line x1="20.5" y1="4" x2="24" y2="6"/><line x1="19.5" y1="5.5" x2="23" y2="7.5"/><line x1="5" y1="15.5" x2="8.5" y2="17.5"/><line x1="6" y1="14" x2="9.5" y2="16"/><line x1="21.5" y1="17.5" x2="25" y2="15.5"/><line x1="20.5" y1="16" x2="24" y2="14"/></g></svg>`
    },
    {
      code: "en",
      label: "English",
      flag: `<svg class="flag-icon" viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="20" fill="#fff"/><g fill="#b22234"><rect y="0" width="30" height="2.2"/><rect y="4.4" width="30" height="2.2"/><rect y="8.8" width="30" height="2.2"/><rect y="13.2" width="30" height="2.2"/><rect y="17.6" width="30" height="2.4"/></g><rect width="13" height="11" fill="#3c3b6e"/><g fill="#fff"><circle cx="3" cy="2.8" r="0.8"/><circle cx="6.5" cy="2.8" r="0.8"/><circle cx="10" cy="2.8" r="0.8"/><circle cx="4.8" cy="5.5" r="0.8"/><circle cx="8.2" cy="5.5" r="0.8"/><circle cx="3" cy="8.2" r="0.8"/><circle cx="6.5" cy="8.2" r="0.8"/><circle cx="10" cy="8.2" r="0.8"/></g></svg>`
    },
    {
      code: "ru",
      label: "Русский",
      flag: `<svg class="flag-icon" viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="6.67" y="0" fill="#fff"/><rect width="30" height="6.67" y="6.67" fill="#0039a6"/><rect width="30" height="6.67" y="13.33" fill="#d52b1e"/></svg>`
    },
    {
      code: "uk",
      label: "Українська",
      flag: `<svg class="flag-icon" viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="10" y="0" fill="#0057b7"/><rect width="30" height="10" y="10" fill="#ffd700"/></svg>`
    }
  ];

  const I18N = {
    ko: {
      brand: "TOPIK II 어휘 마스터",
      daysBadge: "45일",
      overallProgress: "전체 암기 진도",
      wordsUnit: "단어",
      streak: (n) => `🔥 ${n}일 연속`,
      srsShort: (n) => `🔔 복습 ${n}`,
      bookmarksBtn: (n) => `⭐ 전체 북마크 모아보기 (${n})`,
      bookmarksTitle: "⭐ 전체 북마크 모아보기",
      bookmarksEmpty: "아직 북마크한 단어가 없습니다.",
      bookmarksEmptySub: "단어장이나 플래시카드에서 ★ 버튼을 눌러 중요한 단어를 모아 보세요!",
      bookmarksQuiz: "✍️ 북마크 단어만 퀴즈",
      phaseAll: "전체",
      phase1: "중급",
      phase2: "고급",
      phase3: "실전",
      comingSoon: "준비중",
      tabStudy: "📖 단어장",
      tabSrs: "🔔 SRS 복습",
      tabFlashcard: "🃏 플래시카드",
      tabQuiz: "✍️ 실전 퀴즈",
      tabMatch: "🎮 매칭 게임",
      tabReading: "📰 미니 독해",
      tabExam: "🎯 토픽 실전",
      tabWriting: "📝 한 줄 쓰기",
      themeToDark: "🌙 야간 모드",
      themeToLight: "☀️ 주간 모드",
      cardLangLabel: "단어 표시 언어:",
      langKo: "한국어 뜻",
      langEx: "예문",
      searchPlaceholder: "단어 또는 뜻 검색 (한/EN/RU/UK)...",
      filterAll: "전체",
      filterUnlearned: "미암기",
      filterLearned: "암기완료",
      filterStarred: "⭐ 북마크",
      autoPlayIdle: "이동 중 자동 듣기 모드 (단어 + 예문 연속 재생)",
      autoPlayWithEx: "예문 포함",
      autoPlayStart: "▶ 전체 듣기 시작",
      autoPlayStop: "⏹ 정지",
      collocTitle: "🔗 오늘의 핵심 연어 (Collocations)",
      hanjaTitle: "🌱 한자어 어근 확장 (Word Family) — 뿌리 하나로 5단어 연결하기",
      synLabel: "유의어",
      antLabel: "반의어",
      srsAgain: "다시 보기",
      srsAgainSub: "오늘 바로",
      srsHard: "어려움",
      srsHardSub: "1일 뒤",
      srsGood: "보통",
      srsGoodSub: "3일 뒤",
      srsEasy: "쉬움 ✓",
      srsEasySub: "7일 뒤",
      quizStart: "퀴즈 시작하기 →",
      matchColloc: "🔗 연어 짝짓기",
      matchSpeed: "⚡ 60초 스피드 매칭",
      readingCheck: "채점하기",
      readingReset: "다시 풀기",
      readingListen: "🔊 지문 전체 듣기",
      readingTranslate: "🌐 번역 보기",
      readingHideTranslate: "🌐 번역 숨기기",
      readingHint: "💡 본문 속 단어를 클릭하면 커서 옆에 뜻이 나타납니다.",
      writingTitle: "📝 오늘의 한 줄 쓰기 미션 (3문장)",
      writingDesc: "아래 3개 어휘를 활용해 자기만의 문장을 작성하고 선생님께 제출해 보세요.",
      writingReroll: "🎲 다른 단어 3개 뽑기",
      writingCopy: "📋 작성 내용 복사",
      secVocab: "📘 어휘 45일",
      secGrammar: "📐 문법 26장",
      grammarProgress: "문법 학습 진도",
      grammarUnit: "문법",
      grammarSearchPlaceholder: "문법·의미 검색 (예: -느라고, 이유)...",
      gTabLearn: "📚 문법 학습",
      gTabCompare: "⚖️ 유사 문법 비교",
      gTabQuiz: "🎯 문법 퀴즈",
      gBookmarksBtn: (n) => `⭐ 문법 북마크 모음 (${n})`,
      gBookmarksTitle: "⭐ 북마크한 문법 모음",
      gBookmarksEmpty: "아직 북마크한 문법이 없습니다.",
      gBookmarksEmptySub: "문법 카드에서 ★ 버튼을 눌러 중요한 문법을 모아 보세요!",
      bridgeLabel: "🔗 오늘의 추천 문법",
      gFormTitle: "접속 형태",
      gNoteTitle: "더 알아볼까요? (주의사항)",
      gExTitle: "대표 예문",
      gQuizCheck: "채점하기",
      gQuizReset: "다시 풀기",
      gQuizTypeBlank: "빈칸 채우기 (TOPIK 1~2번 유형)",
      gQuizTypeSimilar: "비슷한 표현 고르기 (TOPIK 3~4번 유형)",
      gChapterPrev: "← 이전 장",
      gChapterNext: "다음 장 →",
      gLearnedBtn: "✓ 학습 완료",
      gUnlearnedBtn: "학습 완료 체크"
    },
    en: {
      brand: "TOPIK II Vocab Master",
      daysBadge: "45d",
      overallProgress: "Overall Progress",
      wordsUnit: "words",
      streak: (n) => `🔥 ${n}-day streak`,
      srsShort: (n) => `🔔 Due ${n}`,
      bookmarksBtn: (n) => `⭐ All Bookmarks (${n})`,
      bookmarksTitle: "⭐ All Bookmarked Words",
      bookmarksEmpty: "No bookmarked words yet.",
      bookmarksEmptySub: "Click ★ on any word card to collect difficult words here!",
      bookmarksQuiz: "✍️ Quiz Bookmarks",
      phaseAll: "All",
      phase1: "Interm.",
      phase2: "Adv.",
      phase3: "Exam",
      comingSoon: "Soon",
      tabStudy: "📖 Study",
      tabSrs: "🔔 SRS Review",
      tabFlashcard: "🃏 Flashcards",
      tabQuiz: "✍️ Quiz",
      tabMatch: "🎮 Match",
      tabReading: "📰 Mini Reading",
      tabExam: "🎯 TOPIK Practice",
      tabWriting: "📝 Writing",
      themeToDark: "🌙 Dark Mode",
      themeToLight: "☀️ Light Mode",
      cardLangLabel: "Card Display:",
      langKo: "Korean Def.",
      langEx: "Examples",
      searchPlaceholder: "Search words or meanings (KO/EN/RU/UK)...",
      filterAll: "All",
      filterUnlearned: "Unlearned",
      filterLearned: "Learned",
      filterStarred: "⭐ Starred",
      autoPlayIdle: "Hands-free Auto-play (Words + Examples)",
      autoPlayWithEx: "Examples",
      autoPlayStart: "▶ Play All",
      autoPlayStop: "⏹ Stop",
      collocTitle: "🔗 Key Collocations",
      hanjaTitle: "🌱 Hanja Word Families — Connect 5 Words from 1 Root",
      synLabel: "Syn",
      antLabel: "Ant",
      srsAgain: "Again",
      srsAgainSub: "Today",
      srsHard: "Hard",
      srsHardSub: "1 day",
      srsGood: "Good",
      srsGoodSub: "3 days",
      srsEasy: "Easy ✓",
      srsEasySub: "7 days",
      quizStart: "Start Quiz →",
      matchColloc: "🔗 Collocation Match",
      matchSpeed: "⚡ 60s Speed Match",
      readingCheck: "Check Answers",
      readingReset: "Reset",
      readingListen: "🔊 Listen to Passage",
      readingTranslate: "🌐 Show Translation",
      readingHideTranslate: "🌐 Hide Translation",
      readingHint: "💡 Click any word in the passage to see its meaning beside your cursor.",
      writingTitle: "📝 Daily Writing Mission (3 Sentences)",
      writingDesc: "Write 3 sentences using the words below and copy them to share with your teacher.",
      writingReroll: "🎲 Pick 3 New Words",
      writingCopy: "📋 Copy Answers",
      secVocab: "📘 Vocab 45d",
      secGrammar: "📐 Grammar 26",
      grammarProgress: "Grammar Progress",
      grammarUnit: " items",
      grammarSearchPlaceholder: "Search grammar or meaning...",
      gTabLearn: "📚 Grammar Study",
      gTabCompare: "⚖️ Compare Similar",
      gTabQuiz: "🎯 Grammar Quiz",
      gBookmarksBtn: (n) => `⭐ Grammar Bookmarks (${n})`,
      gBookmarksTitle: "⭐ Bookmarked Grammar",
      gBookmarksEmpty: "No bookmarked grammar points yet.",
      gBookmarksEmptySub: "Click ★ on any grammar card to collect key patterns here!",
      bridgeLabel: "🔗 Today's Grammar",
      gFormTitle: "Conjugation / Form",
      gNoteTitle: "Key Notes & Cautions",
      gExTitle: "Example Sentences",
      gQuizCheck: "Check Answers",
      gQuizReset: "Try Again",
      gQuizTypeBlank: "Fill in the Blank (TOPIK #1–2)",
      gQuizTypeSimilar: "Similar Expression (TOPIK #3–4)",
      gChapterPrev: "← Prev Chapter",
      gChapterNext: "Next Chapter →",
      gLearnedBtn: "✓ Learned",
      gUnlearnedBtn: "Mark Learned"
    },
    ru: {
      brand: "TOPIK II Словарь",
      daysBadge: "45 дн.",
      overallProgress: "Общий прогресс",
      wordsUnit: "сл.",
      streak: (n) => `🔥 ${n} дн. подряд`,
      srsShort: (n) => `🔔 Повтор ${n}`,
      bookmarksBtn: (n) => `⭐ Все избранные (${n})`,
      bookmarksTitle: "⭐ Все избранные слова",
      bookmarksEmpty: "В избранном пока нет слов.",
      bookmarksEmptySub: "Нажмите ★ на карточке слова, чтобы собрать трудные слова здесь!",
      bookmarksQuiz: "✍️ Тест по избранным",
      phaseAll: "Все",
      phase1: "Средн.",
      phase2: "Продв.",
      phase3: "Экзам.",
      comingSoon: "Скоро",
      tabStudy: "📖 Словарь",
      tabSrs: "🔔 Повтор SRS",
      tabFlashcard: "🃏 Карточки",
      tabQuiz: "✍️ Тест",
      tabMatch: "🎮 Игры",
      tabReading: "📰 Чтение",
      tabExam: "🎯 TOPIK Тест",
      tabWriting: "📝 Письмо",
      themeToDark: "🌙 Ночной режим",
      themeToLight: "☀️ Дневной режим",
      cardLangLabel: "Языки карточек:",
      langKo: "Кор. знач.",
      langEx: "Примеры",
      searchPlaceholder: "Поиск слов или значений (KO/EN/RU/UK)...",
      filterAll: "Все",
      filterUnlearned: "Не изучено",
      filterLearned: "Изучено",
      filterStarred: "⭐ Избранное",
      autoPlayIdle: "Автовоспроизведение (слова + примеры)",
      autoPlayWithEx: "Примеры",
      autoPlayStart: "▶ Слушать всё",
      autoPlayStop: "⏹ Стоп",
      collocTitle: "🔗 Ключевые словосочетания",
      hanjaTitle: "🌱 Корни ханча — учим группы слов по одному корню",
      synLabel: "Синоним",
      antLabel: "Антоним",
      srsAgain: "Снова",
      srsAgainSub: "Сегодня",
      srsHard: "Трудно",
      srsHardSub: "1 день",
      srsGood: "Норм.",
      srsGoodSub: "3 дня",
      srsEasy: "Легко ✓",
      srsEasySub: "7 дней",
      quizStart: "Начать тест →",
      matchColloc: "🔗 Подбор сочетаний",
      matchSpeed: "⚡ Скорость 60 сек",
      readingCheck: "Проверить",
      readingReset: "Сбросить",
      readingListen: "🔊 Прослушать текст",
      readingTranslate: "🌐 Перевод",
      readingHideTranslate: "🌐 Скрыть перевод",
      readingHint: "💡 Нажмите на любое слово в тексте, чтобы увидеть его значение рядом с курсором.",
      writingTitle: "📝 Письменное задание (3 предложения)",
      writingDesc: "Составьте 3 предложения со словами ниже и скопируйте для проверки.",
      writingReroll: "🎲 Другие 3 слова",
      writingCopy: "📋 Копировать",
      secVocab: "📘 Словарь 45д",
      secGrammar: "📐 Грамматика",
      grammarProgress: "Прогресс грамматики",
      grammarUnit: " тем",
      grammarSearchPlaceholder: "Поиск грамматики (напр. -느라고)...",
      gTabLearn: "📚 Изучение",
      gTabCompare: "⚖️ Сравнение",
      gTabQuiz: "🎯 Тест TOPIK",
      gBookmarksBtn: (n) => `⭐ Избранная грамматика (${n})`,
      gBookmarksTitle: "⭐ Избранная грамматика",
      gBookmarksEmpty: "В избранном пока нет грамматики.",
      gBookmarksEmptySub: "Нажмите ★ на карточке грамматики, чтобы сохранить её здесь!",
      bridgeLabel: "🔗 Грамматика дня",
      gFormTitle: "Присоединение / Формы",
      gNoteTitle: "Важные примечания",
      gExTitle: "Примеры употребления",
      gQuizCheck: "Проверить",
      gQuizReset: "Сбросить",
      gQuizTypeBlank: "Заполнить пропуск (TOPIK №1–2)",
      gQuizTypeSimilar: "Синонимичное выражение (TOPIK №3–4)",
      gChapterPrev: "← Пред. глава",
      gChapterNext: "След. глава →",
      gLearnedBtn: "✓ Изучено",
      gUnlearnedBtn: "Отметить изученным"
    },
    uk: {
      brand: "TOPIK II Словник",
      daysBadge: "45 дн.",
      overallProgress: "Загальний прогрес",
      wordsUnit: "сл.",
      streak: (n) => `🔥 ${n} дн. поспіль`,
      srsShort: (n) => `🔔 Повтор ${n}`,
      bookmarksBtn: (n) => `⭐ Усі обрані (${n})`,
      bookmarksTitle: "⭐ Усі обрані слова",
      bookmarksEmpty: "В обраному поки що немає слів.",
      bookmarksEmptySub: "Натисніть ★ на картці слова, щоб зібрати складні слова тут!",
      bookmarksQuiz: "✍️ Тест за обраними",
      phaseAll: "Усі",
      phase1: "Середн.",
      phase2: "Висок.",
      phase3: "Іспит",
      comingSoon: "Скоро",
      tabStudy: "📖 Словник",
      tabSrs: "🔔 Повтор SRS",
      tabFlashcard: "🃏 Картки",
      tabQuiz: "✍️ Тест",
      tabMatch: "🎮 Ігри",
      tabReading: "📰 Читання",
      tabExam: "🎯 TOPIK Тест",
      tabWriting: "📝 Письмо",
      themeToDark: "🌙 Нічний режим",
      themeToLight: "☀️ Денний режим",
      cardLangLabel: "Мови карток:",
      langKo: "Кор. знач.",
      langEx: "Приклади",
      searchPlaceholder: "Пошук слів або значень (KO/EN/RU/UK)...",
      filterAll: "Усі",
      filterUnlearned: "Не вивчено",
      filterLearned: "Вивчено",
      filterStarred: "⭐ Обране",
      autoPlayIdle: "Автовідтворення (слова + приклади)",
      autoPlayWithEx: "Приклади",
      autoPlayStart: "▶ Слухати все",
      autoPlayStop: "⏹ Стоп",
      collocTitle: "🔗 Ключові словосполучення",
      hanjaTitle: "🌱 Корені ханча — пов'язуємо слова за одним коренем",
      synLabel: "Синонім",
      antLabel: "Антонім",
      srsAgain: "Знову",
      srsAgainSub: "Сьогодні",
      srsHard: "Складно",
      srsHardSub: "1 день",
      srsGood: "Добре",
      srsGoodSub: "3 дні",
      srsEasy: "Легко ✓",
      srsEasySub: "7 днів",
      quizStart: "Почати тест →",
      matchColloc: "🔗 Добір словосполучень",
      matchSpeed: "⚡ Швидкість 60 с",
      readingCheck: "Перевірити",
      readingReset: "Скинути",
      readingListen: "🔊 Прослухати текст",
      readingTranslate: "🌐 Переклад",
      readingHideTranslate: "🌐 Сховати переклад",
      readingHint: "💡 Натисніть на будь-яке слово в тексті, щоб побачити його значення поруч із курсором.",
      writingTitle: "📝 Письмове завдання (3 речення)",
      writingDesc: "Складіть 3 речення зі словами нижче та скопіюйте для перевірки викладачем.",
      writingReroll: "🎲 Інші 3 слова",
      writingCopy: "📋 Копіювати",
      secVocab: "📘 Словник 45д",
      secGrammar: "📐 Граматика",
      grammarProgress: "Прогрес граматики",
      grammarUnit: " тем",
      grammarSearchPlaceholder: "Пошук граматики (напр. -느라고)...",
      gTabLearn: "📚 Вивчення",
      gTabCompare: "⚖️ Порівняння",
      gTabQuiz: "🎯 Тест TOPIK",
      gBookmarksBtn: (n) => `⭐ Обрана граматика (${n})`,
      gBookmarksTitle: "⭐ Обрана граматика",
      gBookmarksEmpty: "В обраному поки немає граматики.",
      gBookmarksEmptySub: "Натисніть ★ на картці граматики, щоб зберегти її тут!",
      bridgeLabel: "🔗 Граматика дня",
      gFormTitle: "Приєднання / Форми",
      gNoteTitle: "Важливі примітки",
      gExTitle: "Приклади вживання",
      gQuizCheck: "Перевірити",
      gQuizReset: "Скинути",
      gQuizTypeBlank: "Заповнити пропуск (TOPIK №1–2)",
      gQuizTypeSimilar: "Синонімічний вираз (TOPIK №3–4)",
      gChapterPrev: "← Попер. розділ",
      gChapterNext: "Наст. розділ →",
      gLearnedBtn: "✓ Вивчено",
      gUnlearnedBtn: "Позначити вивченим"
    }
  };

  const defaultState = {
    section: "vocab", // "vocab" | "grammar"
    currentDay: 1,
    currentChapter: 1,
    mode: "study",
    grammarMode: "learn", // "learn" | "compare" | "quiz" | "bookmarks"
    phaseFilter: "all",
    uiLang: "ko",
    theme: "light",
    langs: { ko: true, en: true, ru: true, uk: true, ex: true },
    memorized: {},
    starred: {},
    grammarMemorized: {},
    grammarStarred: {},
    srs: {}, // { wordId: { nextDue: ms, interval: days, reps: n } }
    writings: {},
    quizBest: {},
    speedBest: 0,
    streak: 1,
    lastStudyDate: null
  };

  function t(key) {
    const dict = I18N[state.uiLang] || I18N.ko;
    return dict[key] !== undefined ? dict[key] : I18N.ko[key];
  }

  function applyThemeAndLang() {
    document.documentElement.dataset.theme = state.theme === "dark" ? "dark" : "light";
    document.documentElement.lang = state.uiLang || "ko";
  }

  let state = loadState();
  applyThemeAndLang();
  updateStreak();

  // Ephemeral UI state
  let searchQuery = "";
  let statusFilter = "all";
  let fcState = { list: [], index: 0, flipped: false, reverse: false, filter: "all" };
  let srsState = { scope: "day", queue: [], flipped: false };
  let quizState = { active: false, type: "mixed", count: 10, questions: [], idx: 0, score: 0, answered: false, wrongItems: [] };
  let matchState = { subMode: "colloc", selectedLeft: null, matchedKeys: {}, speedActive: false, speedTime: 60, speedScore: 0, speedTiles: [], speedSelected: null, speedTimerId: null };
  let readingAnswers = {};
  let readingChecked = false;
  let readingShowTrans = false;
  let examState = { answers: {}, checked: false, showAll: false };
  let writingWords = [];
  let autoPlay = { active: false, idx: 0, withEx: true, timerId: null };
  let currentAudio = null;
  let grammarSearch = "";
  let grammarJumpId = null;
  let gQuizState = { answers: {}, checked: false };

  function stopAudio() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function updateStreak() {
    const today = todayStr();
    if (!state.lastStudyDate) {
      state.streak = 1;
      state.lastStudyDate = today;
      saveState();
      return;
    }
    if (state.lastStudyDate === today) return;
    const prev = new Date(state.lastStudyDate + "T00:00:00");
    const curr = new Date(today + "T00:00:00");
    const diffDays = Math.round((curr - prev) / DAY_MS);
    if (diffDays === 1) state.streak = (state.streak || 1) + 1;
    else if (diffDays > 1) state.streak = 1;
    state.lastStudyDate = today;
    saveState();
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem("topik2_vocab_app_v1") || "null");
      if (!saved) return JSON.parse(JSON.stringify(defaultState));
      return {
        ...defaultState,
        ...saved,
        langs: { ...defaultState.langs, ...(saved.langs || {}) },
        srs: saved.srs || {},
        grammarMemorized: saved.grammarMemorized || {},
        grammarStarred: saved.grammarStarred || {}
      };
    } catch {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function stopBackgroundTimers() {
    if (autoPlay.timerId) {
      clearTimeout(autoPlay.timerId);
      autoPlay.timerId = null;
    }
    autoPlay.active = false;
    if (matchState.speedTimerId) {
      clearInterval(matchState.speedTimerId);
      matchState.speedTimerId = null;
    }
    stopAudio();
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2000);
  }

  function resolveAudioText(key) {
    if (!key) return "";
    let m = /^d(\d+)_(\d+)_(w|ex)$/.exec(key);
    if (m) {
      const dayData = window.TOPIK_VOCAB_DATA && window.TOPIK_VOCAB_DATA[Number(m[1])];
      const w = dayData && dayData.words && dayData.words.find((x) => x.id === `d${m[1]}_${m[2]}`);
      if (w) return m[3] === "w" ? w.word : w.ex;
    }
    m = /^colloc_(\d+)_(\d+)$/.exec(key);
    if (m) {
      const ex = window.TOPIK_EXTRA_DATA && window.TOPIK_EXTRA_DATA[Number(m[1])];
      const p = ex && ex.collocationPairs && ex.collocationPairs[Number(m[2])];
      if (p) return `${p.left} ${p.right}`;
    }
    m = /^reading_(\d+)$/.exec(key);
    if (m) {
      const ex = window.TOPIK_EXTRA_DATA && window.TOPIK_EXTRA_DATA[Number(m[1])];
      if (ex && ex.miniReading && ex.miniReading.fullText) return ex.miniReading.fullText;
    }
    return "";
  }

  function speakKoreanFallback(text, onEnd) {
    if (!text || !("speechSynthesis" in window)) {
      if (onEnd) onEnd();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ko-KR";
      u.rate = 0.96;
      const voices = window.speechSynthesis.getVoices() || [];
      const koVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ko"));
      if (koVoice) u.voice = koVoice;
      if (onEnd) {
        u.onend = () => onEnd();
        u.onerror = () => onEnd();
      }
      window.speechSynthesis.speak(u);
    } catch {
      if (onEnd) onEnd();
    }
  }

  function playAudioKey(key, onEnd) {
    stopAudio();
    const audio = new Audio(`audio/${key}.mp3`);
    currentAudio = audio;
    let fellBack = false;
    const fallback = () => {
      if (fellBack || currentAudio !== audio) return;
      fellBack = true;
      currentAudio = null;
      const text = resolveAudioText(key);
      if (text) speakKoreanFallback(text, onEnd);
      else if (onEnd) onEnd();
    };
    audio.onended = () => {
      if (currentAudio === audio && onEnd) onEnd();
    };
    audio.onerror = fallback;
    audio.play().catch(fallback);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getDayData(day) {
    return window.TOPIK_VOCAB_DATA[day] || null;
  }

  function getExtraData(day) {
    return (window.TOPIK_EXTRA_DATA && window.TOPIK_EXTRA_DATA[day]) || null;
  }

  function getAllLoadedWords() {
    return Object.entries(window.TOPIK_VOCAB_DATA).flatMap(([day, d]) =>
      d.words.map((w) => ({ ...w, _day: Number(day) }))
    );
  }

  function getGrammarChapters() {
    return (window.TOPIK_GRAMMAR_DATA && window.TOPIK_GRAMMAR_DATA.chapters) || [];
  }

  function getAllGrammarItems() {
    return getGrammarChapters().flatMap((ch) =>
      ch.items.map((it) => ({ ...it, _chapter: ch }))
    );
  }

  function getGrammarForDay(day) {
    return getAllGrammarItems().filter((it) => it.day === Number(day));
  }

  function jumpToGrammar(chapterId, itemId) {
    stopBackgroundTimers();
    state.section = "grammar";
    state.currentChapter = Number(chapterId);
    state.grammarMode = "learn";
    grammarJumpId = itemId || null;
    gQuizState = { answers: {}, checked: false };
    saveState();
    closeMobileSidebar();
    renderAll();
  }

  function getDueSrsWords(scope = "all") {
    const now = Date.now();
    const pool =
      scope === "day"
        ? (getDayData(state.currentDay)?.words || []).map((w) => ({ ...w, _day: state.currentDay }))
        : getAllLoadedWords();
    return pool.filter((w) => {
      const rec = state.srs[w.id];
      return !rec || rec.nextDue <= now;
    });
  }

  function highlightWordInExample(example, word) {
    const stem = word.endsWith("하다") ? word.slice(0, -2) : word.endsWith("다") ? word.slice(0, -1) : word;
    const safeEx = escapeHtml(example);
    if (stem.length < 2) return safeEx;
    const regex = new RegExp(`(${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[가-힣]*)`, "g");
    return safeEx.replace(regex, "<mark>$1</mark>");
  }

  function makeClozeExample(example, word) {
    const stem = word.endsWith("하다") ? word.slice(0, -2) : word.endsWith("다") ? word.slice(0, -1) : word;
    if (stem.length < 2) return example.replace(word, "( ______ )");
    const regex = new RegExp(`${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[가-힣]*`, "g");
    const replaced = example.replace(regex, "( ______ )");
    return replaced === example ? example.replace(word, "( ______ )") : replaced;
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getPrimaryMeaning(w) {
    if (state.langs.uk && !state.langs.ko && !state.langs.en && !state.langs.ru) return w.uk;
    if (state.langs.ru && !state.langs.ko && !state.langs.en) return w.ru;
    if (state.langs.en && !state.langs.ko) return w.en;
    return w.ko;
  }

  function renderSidebar() {
    const isGrammar = state.section === "grammar";

    const brandSpan = document.querySelector(".brand span:first-child");
    if (brandSpan) brandSpan.textContent = t("brand");
    const brandBadge = document.querySelector(".brand-badge");
    if (brandBadge) brandBadge.textContent = isGrammar ? "93" : t("daysBadge");

    const secVocabBtn = document.getElementById("secVocabBtn");
    const secGrammarBtn = document.getElementById("secGrammarBtn");
    if (secVocabBtn) {
      secVocabBtn.textContent = t("secVocab");
      secVocabBtn.classList.toggle("active", !isGrammar);
    }
    if (secGrammarBtn) {
      secGrammarBtn.textContent = t("secGrammar");
      secGrammarBtn.classList.toggle("active", isGrammar);
    }

    const phaseFilterEl = document.getElementById("phaseFilter");
    const gSearchWrap = document.getElementById("grammarSidebarSearchWrap");
    const gSearchInput = document.getElementById("grammarSidebarSearch");
    if (phaseFilterEl) phaseFilterEl.style.display = isGrammar ? "none" : "flex";
    if (gSearchWrap) gSearchWrap.style.display = isGrammar ? "block" : "none";
    if (gSearchInput) gSearchInput.placeholder = t("grammarSearchPlaceholder");

    const progLabel = document.querySelector(".overall-progress .progress-row span:first-child");
    const srsBtn = document.getElementById("srsQuickBtn");
    const bmBtn = document.getElementById("bookmarksQuickBtn");
    document.getElementById("streakPill").textContent = t("streak")(state.streak || 1);

    if (isGrammar) {
      const allG = getAllGrammarItems();
      const memG = allG.filter((g) => state.grammarMemorized[g.id]).length;
      const pctG = allG.length ? Math.round((memG / allG.length) * 100) : 0;
      const starG = allG.filter((g) => state.grammarStarred[g.id]).length;

      if (progLabel) progLabel.textContent = t("grammarProgress");
      document.getElementById("overallStats").textContent = `${memG} / ${allG.length}${t("grammarUnit")} (${pctG}%)`;
      document.getElementById("overallBar").style.width = `${pctG}%`;
      if (srsBtn) srsBtn.style.display = "none";
      if (bmBtn) bmBtn.textContent = t("gBookmarksBtn")(starG);

      renderGrammarSidebarList();
      return;
    }

    const allWords = getAllLoadedWords();
    const memCount = allWords.filter((w) => state.memorized[w.id]).length;
    const pct = allWords.length ? Math.round((memCount / allWords.length) * 100) : 0;
    const dueCount = getDueSrsWords("all").length;
    const starCount = allWords.filter((w) => state.starred[w.id]).length;

    if (progLabel) progLabel.textContent = t("overallProgress");
    document.getElementById("overallStats").textContent = `${memCount} / ${allWords.length}${t("wordsUnit")} (${pct}%)`;
    document.getElementById("overallBar").style.width = `${pct}%`;
    if (srsBtn) {
      srsBtn.style.display = "";
      srsBtn.textContent = t("srsShort")(dueCount);
    }
    if (bmBtn) bmBtn.textContent = t("bookmarksBtn")(starCount);

    const phaseMap = { all: t("phaseAll"), "1": t("phase1"), "2": t("phase2"), "3": t("phase3") };
    document.querySelectorAll("#phaseFilter .phase-btn").forEach((btn) => {
      btn.textContent = phaseMap[btn.dataset.phase] || btn.textContent;
      btn.classList.toggle("active", btn.dataset.phase === String(state.phaseFilter));
    });

    const listEl = document.getElementById("dayList");
    const filtered = window.TOPIK_CURRICULUM.filter((item) => {
      if (state.phaseFilter === "all") return true;
      return String(item.phase) === String(state.phaseFilter);
    });

    listEl.innerHTML = filtered
      .map((item) => {
        const data = getDayData(item.day);
        const isActive = item.day === state.currentDay;
        let pillHtml = `<span class="day-pill">${escapeHtml(t("comingSoon"))}</span>`;
        if (data) {
          const doneCount = data.words.filter((w) => state.memorized[w.id]).length;
          const isDone = doneCount === data.words.length;
          pillHtml = `<span class="day-pill ${isDone ? "done" : ""}">${doneCount}/${data.words.length}</span>`;
        }
        return `
          <button class="day-item ${isActive ? "active" : ""} ${data ? "" : "locked"}" data-day="${item.day}">
            <div class="day-meta">
              <span class="day-num">Day ${String(item.day).padStart(2, "0")} · ${item.level}</span>
              <span class="day-title">${escapeHtml(item.title)}</span>
            </div>
            ${pillHtml}
          </button>
        `;
      })
      .join("");

    listEl.querySelectorAll(".day-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopBackgroundTimers();
        state.currentDay = Number(btn.dataset.day);
        quizState.active = false;
        matchState.selectedLeft = null;
        matchState.matchedKeys = {};
        matchState.speedActive = false;
        readingAnswers = {};
        readingChecked = false;
        readingShowTrans = false;
        examState = { answers: {}, checked: false, showAll: false };
        writingWords = [];
        srsState.queue = [];
        saveState();
        closeMobileSidebar();
        renderAll();
      });
    });
  }

  function renderGrammarSidebarList() {
    const listEl = document.getElementById("dayList");
    if (!listEl) return;
    const lang = state.uiLang || "ko";
    const q = grammarSearch.trim().normalize("NFC").toLowerCase();

    if (q) {
      const matched = getAllGrammarItems().filter((it) => {
        const chTitle = (it._chapter.title.ko + " " + it._chapter.title.en + " " + it._chapter.title.ru + " " + it._chapter.title.uk).normalize("NFC").toLowerCase();
        return (
          it.pattern.normalize("NFC").toLowerCase().includes(q) ||
          it.meaning.ko.normalize("NFC").toLowerCase().includes(q) ||
          it.meaning.en.toLowerCase().includes(q) ||
          it.meaning.ru.toLowerCase().includes(q) ||
          it.meaning.uk.toLowerCase().includes(q) ||
          chTitle.includes(q)
        );
      });

      if (!matched.length) {
        listEl.innerHTML = `<div style="padding:18px 12px; font-size:12.5px; color:var(--text-light); text-align:center;">검색 결과가 없습니다.</div>`;
        return;
      }

      listEl.innerHTML = matched
        .map((it) => {
          const isDone = !!state.grammarMemorized[it.id];
          return `
            <button class="day-item ${it.chapterId === state.currentChapter && grammarJumpId === it.id ? "active" : ""}" data-gch="${it.chapterId}" data-gid="${it.id}">
              <div class="day-meta">
                <span class="day-num">Ch.${String(it.chapterId).padStart(2, "0")} · Day ${String(it.day).padStart(2, "0")}</span>
                <span class="day-title">${escapeHtml(it.pattern)}</span>
              </div>
              <span class="day-pill ${isDone ? "done" : ""}">${isDone ? "✓" : it.level}</span>
            </button>
          `;
        })
        .join("");

      listEl.querySelectorAll(".day-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          jumpToGrammar(btn.dataset.gch, btn.dataset.gid);
        });
      });
      return;
    }

    const chapters = getGrammarChapters();
    listEl.innerHTML = chapters
      .map((ch) => {
        const isActive = ch.id === state.currentChapter && state.grammarMode !== "bookmarks";
        const doneCount = ch.items.filter((it) => state.grammarMemorized[it.id]).length;
        const isDone = doneCount === ch.items.length;
        const displayTitle = ch.title[lang] || ch.title.ko;
        return `
          <button class="day-item ${isActive ? "active" : ""}" data-chapter="${ch.id}">
            <div class="day-meta">
              <span class="day-num">Ch.${String(ch.id).padStart(2, "0")}${lang !== "ko" ? ` · ${escapeHtml(ch.title.ko)}` : ""}</span>
              <span class="day-title ${lang === "ru" || lang === "uk" ? "cyrillic" : ""}">${escapeHtml(displayTitle)}</span>
            </div>
            <span class="day-pill ${isDone ? "done" : ""}">${doneCount}/${ch.items.length}</span>
          </button>
        `;
      })
      .join("");

    listEl.querySelectorAll(".day-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopBackgroundTimers();
        state.currentChapter = Number(btn.dataset.chapter);
        if (state.grammarMode === "bookmarks") state.grammarMode = "learn";
        grammarJumpId = null;
        gQuizState = { answers: {}, checked: false };
        saveState();
        closeMobileSidebar();
        renderAll();
      });
    });
  }

  function renderTopbar() {
    const isGrammar = state.section === "grammar";
    const lang = state.uiLang || "ko";

    if (isGrammar) {
      const ch = getGrammarChapters().find((c) => c.id === state.currentChapter) || getGrammarChapters()[0];
      if (state.grammarMode === "bookmarks") {
        document.getElementById("currentDayTitle").textContent = t("gBookmarksTitle");
        document.getElementById("currentLevelTag").textContent = "TOPIK 3~4급";
      } else if (ch) {
        const titleTxt = lang === "ko" ? ch.title.ko : `${ch.title.ko} · ${ch.title[lang] || ""}`;
        document.getElementById("currentDayTitle").textContent = `${String(ch.id).padStart(2, "0")}장. ${titleTxt}`;
        document.getElementById("currentLevelTag").textContent = "TOPIK 3~4급";
      }
    } else {
      const meta = window.TOPIK_CURRICULUM.find((c) => c.day === state.currentDay);
      document.getElementById("currentDayTitle").textContent =
        `Day ${String(meta.day).padStart(2, "0")}. ${meta.title}`;
      document.getElementById("currentLevelTag").textContent = meta.level;
    }

    const curOpt = UI_LANG_OPTIONS.find((o) => o.code === lang) || UI_LANG_OPTIONS[0];
    const uiLangBtn = document.getElementById("uiLangBtn");
    if (uiLangBtn) {
      uiLangBtn.innerHTML = `${curOpt.flag}<span>${curOpt.label}</span><span style="font-size:10px; opacity:0.65;">▾</span>`;
    }
    const uiLangMenu = document.getElementById("uiLangMenu");
    if (uiLangMenu) {
      uiLangMenu.innerHTML = UI_LANG_OPTIONS.map(
        (o) => `<button class="lang-option ${o.code === curOpt.code ? "active" : ""}" data-uilang="${o.code}">${o.flag}<span>${o.label}</span></button>`
      ).join("");
      uiLangMenu.querySelectorAll(".lang-option").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          state.uiLang = btn.dataset.uilang;
          uiLangMenu.classList.remove("open");
          applyThemeAndLang();
          saveState();
          renderAll();
        });
      });
    }

    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.textContent = state.theme === "dark" ? t("themeToLight") : t("themeToDark");
    }

    const modeTabsEl = document.getElementById("modeTabs");
    const grammarTabsEl = document.getElementById("grammarTabs");
    if (modeTabsEl) modeTabsEl.style.display = isGrammar ? "none" : "flex";
    if (grammarTabsEl) grammarTabsEl.style.display = isGrammar ? "flex" : "none";

    if (isGrammar) {
      const gTabLabels = {
        learn: t("gTabLearn"),
        compare: t("gTabCompare"),
        quiz: t("gTabQuiz")
      };
      document.querySelectorAll("#grammarTabs .mode-tab").forEach((tab) => {
        tab.textContent = gTabLabels[tab.dataset.gmode] || tab.textContent;
        tab.classList.toggle("active", tab.dataset.gmode === state.grammarMode);
      });
    } else {
      const dueCount = getDueSrsWords("all").length;
      const tabLabels = {
        study: t("tabStudy"),
        srs: `${t("tabSrs")} <span class="tab-badge" id="srsTabBadge">${dueCount}</span>`,
        flashcard: t("tabFlashcard"),
        quiz: t("tabQuiz"),
        match: t("tabMatch"),
        reading: t("tabReading"),
        exam: t("tabExam"),
        writing: t("tabWriting")
      };
      document.querySelectorAll("#modeTabs .mode-tab").forEach((tab) => {
        tab.innerHTML = tabLabels[tab.dataset.mode] || tab.innerHTML;
        tab.classList.toggle("active", tab.dataset.mode === state.mode);
      });
    }
  }

  function renderWorkspace() {
    const ws = document.getElementById("workspace");
    if (state.section === "grammar") {
      renderGrammarWorkspace(ws);
      return;
    }

    const data = getDayData(state.currentDay);

    if (state.mode === "srs") {
      renderSrsMode(ws);
      return;
    }
    if (state.mode === "bookmarks") {
      renderBookmarksMode(ws);
      return;
    }

    if (!data) {
      const meta = window.TOPIK_CURRICULUM.find((c) => c.day === state.currentDay);
      ws.innerHTML = `
        <div class="empty-state">
          <h3>Day ${String(meta.day).padStart(2, "0")}. ${escapeHtml(meta.title)}</h3>
          <p>이 일차의 30단어 데이터는 아직 준비 중입니다.<br/>
          현재 <strong>Day 01 ~ Day 03 (총 90단어)</strong>가 바로 학습 가능합니다!</p>
          <div style="margin-top:18px;">
            <button class="btn btn-primary" id="goDay1Btn">Day 01로 이동하기</button>
          </div>
        </div>
      `;
      document.getElementById("goDay1Btn").addEventListener("click", () => {
        state.currentDay = 1;
        saveState();
        renderAll();
      });
      return;
    }

    if (state.mode === "study") renderStudyMode(ws, data);
    else if (state.mode === "flashcard") renderFlashcardMode(ws, data);
    else if (state.mode === "quiz") renderQuizMode(ws, data);
    else if (state.mode === "match") renderMatchMode(ws, data);
    else if (state.mode === "reading") renderReadingMode(ws, data);
    else if (state.mode === "exam") renderTopikExamMode(ws);
    else if (state.mode === "writing") renderWritingMode(ws, data);
  }

  /* ==================== 1. STUDY MODE (+ AUTO-PLAY + HANJA ROOTS) ==================== */
  function runAutoPlayStep(words) {
    if (!autoPlay.active || autoPlay.idx >= words.length) {
      autoPlay.active = false;
      const statusEl = document.getElementById("autoPlayStatus");
      if (statusEl) statusEl.textContent = "자동 재생 완료";
      const btn = document.getElementById("autoPlayBtn");
      if (btn) btn.textContent = "▶ 전체 듣기 시작";
      return;
    }
    const w = words[autoPlay.idx];
    const statusEl = document.getElementById("autoPlayStatus");
    if (statusEl) statusEl.textContent = `재생 중 (${autoPlay.idx + 1}/${words.length}): ${w.word}`;

    playAudioKey(`${w.id}_w`, () => {
      if (!autoPlay.active) return;
      if (autoPlay.withEx) {
        autoPlay.timerId = setTimeout(() => {
          if (!autoPlay.active) return;
          playAudioKey(`${w.id}_ex`, () => {
            if (!autoPlay.active) return;
            autoPlay.timerId = setTimeout(() => {
              autoPlay.idx++;
              runAutoPlayStep(words);
            }, 1200);
          });
        }, 700);
      } else {
        autoPlay.timerId = setTimeout(() => {
          autoPlay.idx++;
          runAutoPlayStep(words);
        }, 1400);
      }
    });
  }

  function renderStudyMode(ws, data) {
    const extra = getExtraData(state.currentDay);
    const wordNotes = (extra && extra.wordNotes) || {};
    const q = searchQuery.trim().toLowerCase();
    const filtered = data.words.filter((w) => {
      if (statusFilter === "learned" && !state.memorized[w.id]) return false;
      if (statusFilter === "unlearned" && state.memorized[w.id]) return false;
      if (statusFilter === "starred" && !state.starred[w.id]) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.ko.toLowerCase().includes(q) ||
        w.en.toLowerCase().includes(q) ||
        w.ru.toLowerCase().includes(q) ||
        w.uk.toLowerCase().includes(q)
      );
    });

    const todayGrammars = getGrammarForDay(state.currentDay);
    const bridgeHtml = todayGrammars.length
      ? `
        <div class="day-grammar-bridge">
          <div class="bridge-label">${escapeHtml(t("bridgeLabel"))} (Day ${String(state.currentDay).padStart(2, "0")})</div>
          <div class="bridge-chips">
            ${todayGrammars
              .map(
                (g) => `<button class="bridge-chip" data-gch="${g.chapterId}" data-gid="${g.id}">${escapeHtml(g.pattern)} ${state.grammarMemorized[g.id] ? "✓" : "→"}</button>`
              )
              .join("")}
          </div>
        </div>
      `
      : "";

    ws.innerHTML = `
      ${bridgeHtml}
      <div class="autoplay-bar">
        <div class="autoplay-info">
          <span>🎧</span>
          <span id="autoPlayStatus">${autoPlay.active ? "..." : escapeHtml(t("autoPlayIdle"))}</span>
        </div>
        <div class="autoplay-controls">
          <button class="btn-dark ${autoPlay.withEx ? "active" : ""}" id="toggleAutoEx">${escapeHtml(t("autoPlayWithEx"))}: ${autoPlay.withEx ? "ON" : "OFF"}</button>
          <button class="btn-dark active" id="autoPlayBtn">${autoPlay.active ? escapeHtml(t("autoPlayStop")) : escapeHtml(t("autoPlayStart"))}</button>
        </div>
      </div>

      <div class="study-lang-bar" id="studyLangBar">
        <span class="lang-label">${escapeHtml(t("cardLangLabel"))}</span>
        <button class="lang-chip ${state.langs.ko ? "active" : ""}" data-lang="ko">${escapeHtml(t("langKo"))}</button>
        <button class="lang-chip ${state.langs.en ? "active" : ""}" data-lang="en">EN</button>
        <button class="lang-chip ${state.langs.ru ? "active" : ""}" data-lang="ru">RU</button>
        <button class="lang-chip ${state.langs.uk ? "active" : ""}" data-lang="uk">UK</button>
        <button class="lang-chip ${state.langs.ex ? "active" : ""}" data-lang="ex">${escapeHtml(t("langEx"))}</button>
      </div>

      <div class="controls-bar">
        <input type="text" class="search-box" id="searchInput" placeholder="${escapeHtml(t("searchPlaceholder"))}" value="${escapeHtml(searchQuery)}" />
        <div class="filter-group">
          <button class="pill-btn ${statusFilter === "all" ? "active" : ""}" data-filter="all">${escapeHtml(t("filterAll"))} (${data.words.length})</button>
          <button class="pill-btn ${statusFilter === "unlearned" ? "active" : ""}" data-filter="unlearned">${escapeHtml(t("filterUnlearned"))}</button>
          <button class="pill-btn ${statusFilter === "learned" ? "active" : ""}" data-filter="learned">${escapeHtml(t("filterLearned"))}</button>
          <button class="pill-btn ${statusFilter === "starred" ? "active" : ""}" data-filter="starred">${escapeHtml(t("filterStarred"))}</button>
        </div>
      </div>

      <div id="studyCardsArea"></div>

      ${
        data.collocations && data.collocations.length
          ? `<section class="collocation-box">
               <h3>${escapeHtml(t("collocTitle"))}</h3>
               <div class="collocation-list">
                 ${data.collocations.map((c) => `<span class="collocation-chip">${escapeHtml(c)}</span>`).join("")}
               </div>
             </section>`
          : ""
      }

      ${
        extra && extra.hanjaRoots && extra.hanjaRoots.length
          ? `<section class="collocation-box">
               <h3>${escapeHtml(t("hanjaTitle"))}</h3>
               <div class="hanja-grid">
                 ${extra.hanjaRoots
                   .map(
                     (h) => `
                       <div class="hanja-card">
                         <div class="hanja-head">
                           <span class="hanja-root">${escapeHtml(h.root)}</span>
                           <span class="hanja-meaning">${escapeHtml(h.meaning)}</span>
                         </div>
                         <div class="hanja-words">
                           ${h.words.map((hw) => `<span class="hanja-word-chip">${escapeHtml(hw)}</span>`).join("")}
                         </div>
                         <div class="hanja-note">${escapeHtml(h.note)}</div>
                       </div>
                     `
                   )
                   .join("")}
               </div>
             </section>`
          : ""
      }
    `;

    ws.querySelectorAll(".bridge-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        jumpToGrammar(chip.dataset.gch, chip.dataset.gid);
      });
    });

    function getFilteredWords() {
      const q = searchQuery.trim().normalize("NFC").toLowerCase();
      return data.words.filter((w) => {
        if (statusFilter === "learned" && !state.memorized[w.id]) return false;
        if (statusFilter === "unlearned" && state.memorized[w.id]) return false;
        if (statusFilter === "starred" && !state.starred[w.id]) return false;
        if (!q) return true;
        return (
          w.word.normalize("NFC").toLowerCase().includes(q) ||
          w.ko.normalize("NFC").toLowerCase().includes(q) ||
          w.en.toLowerCase().includes(q) ||
          w.ru.toLowerCase().includes(q) ||
          w.uk.toLowerCase().includes(q)
        );
      });
    }

    function renderStudyCards() {
      const cardsArea = document.getElementById("studyCardsArea");
      if (!cardsArea) return;
      const curFiltered = getFilteredWords();

      cardsArea.innerHTML =
        curFiltered.length === 0
          ? `<div class="empty-state"><h3>조건에 맞는 단어가 없습니다.</h3><p>검색어나 필터를 변경해 보세요.</p></div>`
          : `<div class="word-grid">
              ${curFiltered
                .map((w) => {
                  const isMem = !!state.memorized[w.id];
                  const isStar = !!state.starred[w.id];
                  const note = wordNotes[w.id];
                  return `
                    <article class="word-card ${isMem ? "memorized" : ""}">
                      <div class="card-top">
                        <div class="word-head">
                          <span class="word-index">#${String(data.words.indexOf(w) + 1).padStart(2, "0")}</span>
                          <span class="word-text">${escapeHtml(w.word)}</span>
                          <span class="pos-tag">${escapeHtml(w.pos)}</span>
                        </div>
                        <div class="card-actions">
                          <button class="icon-btn speak-word" data-audio="${w.id}_w" title="발음 듣기">🔊</button>
                          <button class="icon-btn toggle-star ${isStar ? "starred" : ""}" data-id="${w.id}" title="북마크">★</button>
                          <button class="icon-btn toggle-mem ${isMem ? "checked" : ""}" data-id="${w.id}" title="암기 완료">✓</button>
                        </div>
                      </div>
                      <div class="meanings">
                        ${state.langs.ko ? `<div class="meaning-ko">${escapeHtml(w.ko)}</div>` : ""}
                        ${state.langs.en ? `<div class="meaning-row"><span class="lang-tag en">EN</span><span>${escapeHtml(w.en)}</span></div>` : ""}
                        ${state.langs.ru ? `<div class="meaning-row"><span class="lang-tag ru">RU</span><span class="cyrillic">${escapeHtml(w.ru)}</span></div>` : ""}
                        ${state.langs.uk ? `<div class="meaning-row"><span class="lang-tag uk">UK</span><span class="cyrillic">${escapeHtml(w.uk)}</span></div>` : ""}
                      </div>
                      ${
                        note
                          ? `<div class="syn-ant-row">
                               ${note.syn ? `<span class="syn-pill">${escapeHtml(t("synLabel"))}: ${escapeHtml(note.syn)}</span>` : ""}
                               ${note.ant ? `<span class="ant-pill">${escapeHtml(t("antLabel"))}: ${escapeHtml(note.ant)}</span>` : ""}
                             </div>`
                          : ""
                      }
                      ${
                        state.langs.ex
                          ? `<div class="example-box">
                               <span>${highlightWordInExample(w.ex, w.word)}</span>
                               <button class="icon-btn speak-word" data-audio="${w.id}_ex" title="예문 듣기" style="flex-shrink:0;">▶</button>
                             </div>`
                          : ""
                      }
                    </article>
                  `;
                })
                .join("")}
            </div>`;

      cardsArea.querySelectorAll(".speak-word").forEach((btn) => {
        btn.addEventListener("click", () => playAudioKey(btn.dataset.audio));
      });
      cardsArea.querySelectorAll(".toggle-mem").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.id;
          state.memorized[id] = !state.memorized[id];
          saveState();
          renderSidebar();
          renderStudyCards();
        });
      });
      cardsArea.querySelectorAll(".toggle-star").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.id;
          state.starred[id] = !state.starred[id];
          saveState();
          renderSidebar();
          renderStudyCards();
        });
      });
    }

    renderStudyCards();

    document.getElementById("toggleAutoEx").addEventListener("click", () => {
      autoPlay.withEx = !autoPlay.withEx;
      renderStudyMode(ws, data);
    });

    document.getElementById("autoPlayBtn").addEventListener("click", () => {
      if (autoPlay.active) {
        stopBackgroundTimers();
        renderStudyMode(ws, data);
      } else {
        autoPlay.active = true;
        autoPlay.idx = 0;
        document.getElementById("autoPlayBtn").textContent = t("autoPlayStop");
        const curFiltered = getFilteredWords();
        runAutoPlayStep(curFiltered.length ? curFiltered : data.words);
      }
    });

    ws.querySelectorAll("#studyLangBar .lang-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const lang = chip.dataset.lang;
        state.langs[lang] = !state.langs[lang];
        saveState();
        chip.classList.toggle("active", !!state.langs[lang]);
        renderStudyCards();
      });
    });

    const searchInput = document.getElementById("searchInput");
    let isComposing = false;
    searchInput.addEventListener("compositionstart", () => {
      isComposing = true;
    });
    searchInput.addEventListener("compositionend", (e) => {
      isComposing = false;
      searchQuery = e.target.value;
      renderStudyCards();
    });
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      if (isComposing || e.isComposing) return;
      renderStudyCards();
    });

    ws.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        statusFilter = btn.dataset.filter;
        ws.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("active", b === btn));
        renderStudyCards();
      });
    });
  }

  /* ==================== ALL BOOKMARKS MODE ==================== */
  function renderBookmarksMode(ws) {
    const allWords = getAllLoadedWords();
    const starredWords = allWords.filter((w) => state.starred[w.id]);

    ws.innerHTML = `
      <div class="controls-bar">
        <div>
          <h2 style="font-size:19px;">${escapeHtml(t("bookmarksTitle"))} (${starredWords.length})</h2>
        </div>
        <div class="filter-group">
          ${
            starredWords.length >= 4
              ? `<button class="btn btn-primary" id="bmQuizBtn">${escapeHtml(t("bookmarksQuiz"))}</button>`
              : ""
          }
          ${
            starredWords.length
              ? `<button class="btn" id="bmAutoPlayBtn">${autoPlay.active ? escapeHtml(t("autoPlayStop")) : escapeHtml(t("autoPlayStart"))}</button>`
              : ""
          }
        </div>
      </div>

      ${
        starredWords.length === 0
          ? `<div class="empty-state"><h3>${escapeHtml(t("bookmarksEmpty"))}</h3><p>${escapeHtml(t("bookmarksEmptySub"))}</p></div>`
          : `<div class="word-grid">
              ${starredWords
                .map((w) => {
                  const isMem = !!state.memorized[w.id];
                  return `
                    <article class="word-card ${isMem ? "memorized" : ""}">
                      <div class="card-top">
                        <div class="word-head">
                          <span class="pos-tag" style="background:var(--primary-soft); color:var(--primary);">Day ${String(w._day).padStart(2, "0")}</span>
                          <span class="word-text">${escapeHtml(w.word)}</span>
                          <span class="pos-tag">${escapeHtml(w.pos)}</span>
                        </div>
                        <div class="card-actions">
                          <button class="icon-btn speak-word" data-audio="${w.id}_w" title="발음 듣기">🔊</button>
                          <button class="icon-btn toggle-star starred" data-id="${w.id}" title="북마크 해제">★</button>
                          <button class="icon-btn toggle-mem ${isMem ? "checked" : ""}" data-id="${w.id}" title="암기 완료">✓</button>
                        </div>
                      </div>
                      <div class="meanings">
                        ${state.langs.ko ? `<div class="meaning-ko">${escapeHtml(w.ko)}</div>` : ""}
                        ${state.langs.en ? `<div class="meaning-row"><span class="lang-tag en">EN</span><span>${escapeHtml(w.en)}</span></div>` : ""}
                        ${state.langs.ru ? `<div class="meaning-row"><span class="lang-tag ru">RU</span><span class="cyrillic">${escapeHtml(w.ru)}</span></div>` : ""}
                        ${state.langs.uk ? `<div class="meaning-row"><span class="lang-tag uk">UK</span><span class="cyrillic">${escapeHtml(w.uk)}</span></div>` : ""}
                      </div>
                      ${
                        state.langs.ex
                          ? `<div class="example-box">
                               <span>${highlightWordInExample(w.ex, w.word)}</span>
                               <button class="icon-btn speak-word" data-audio="${w.id}_ex" title="예문 듣기" style="flex-shrink:0;">▶</button>
                             </div>`
                          : ""
                      }
                    </article>
                  `;
                })
                .join("")}
            </div>`
      }
    `;

    ws.querySelectorAll(".speak-word").forEach((btn) =>
      btn.addEventListener("click", () => playAudioKey(btn.dataset.audio))
    );
    ws.querySelectorAll(".toggle-star").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.starred[btn.dataset.id] = false;
        saveState();
        renderSidebar();
        renderBookmarksMode(ws);
      })
    );
    ws.querySelectorAll(".toggle-mem").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        state.memorized[id] = !state.memorized[id];
        saveState();
        renderSidebar();
        renderBookmarksMode(ws);
      })
    );

    const bmPlayBtn = document.getElementById("bmAutoPlayBtn");
    if (bmPlayBtn) {
      bmPlayBtn.addEventListener("click", () => {
        if (autoPlay.active) {
          stopBackgroundTimers();
          renderBookmarksMode(ws);
        } else {
          autoPlay.active = true;
          autoPlay.idx = 0;
          bmPlayBtn.textContent = t("autoPlayStop");
          runAutoPlayStep(starredWords);
        }
      });
    }

    const bmQuizBtn = document.getElementById("bmQuizBtn");
    if (bmQuizBtn) {
      bmQuizBtn.addEventListener("click", () => {
        stopBackgroundTimers();
        state.mode = "quiz";
        quizState.type = "mixed";
        saveState();
        renderTopbar();
        startQuiz({ words: allWords }, starredWords);
      });
    }
  }

  /* ==================== 2. SRS SPACED REPETITION MODE ==================== */
  function renderSrsMode(ws) {
    if (srsState.queue.length === 0) {
      srsState.queue = shuffle(getDueSrsWords(srsState.scope));
      srsState.flipped = false;
    }

    const totalDueDay = getDueSrsWords("day").length;
    const totalDueAll = getDueSrsWords("all").length;

    if (srsState.queue.length === 0) {
      ws.innerHTML = `
        <div class="flashcard-wrap">
          <div class="fc-controls">
            <div class="filter-group">
              <button class="pill-btn ${srsState.scope === "day" ? "active" : ""}" data-srs-scope="day">Day ${String(state.currentDay).padStart(2, "0")} (${totalDueDay})</button>
              <button class="pill-btn ${srsState.scope === "all" ? "active" : ""}" data-srs-scope="all">전체 누적 (${totalDueAll})</button>
            </div>
          </div>
          <div class="empty-state">
            <h3>오늘 복습할 SRS 단어를 모두 완료했습니다! 🎉</h3>
            <p>망각곡선에 따라 내일(1일), 3일 뒤, 7일 뒤에 자동으로 다시 나타납니다.</p>
            <div style="margin-top:16px;">
              <button class="btn" id="resetSrsDayBtn">현재 Day 복습 기록 초기화</button>
            </div>
          </div>
        </div>
      `;
      ws.querySelectorAll("[data-srs-scope]").forEach((b) =>
        b.addEventListener("click", () => {
          srsState.scope = b.dataset.srsScope;
          srsState.queue = [];
          renderSrsMode(ws);
        })
      );
      document.getElementById("resetSrsDayBtn").addEventListener("click", () => {
        const dayWords = getDayData(state.currentDay)?.words || [];
        dayWords.forEach((w) => delete state.srs[w.id]);
        saveState();
        srsState.queue = [];
        renderSidebar();
        renderSrsMode(ws);
      });
      return;
    }

    const card = srsState.queue[0];

    ws.innerHTML = `
      <div class="flashcard-wrap">
        <div class="fc-controls">
          <div class="filter-group">
            <button class="pill-btn ${srsState.scope === "day" ? "active" : ""}" data-srs-scope="day">Day ${String(state.currentDay).padStart(2, "0")} (${totalDueDay})</button>
            <button class="pill-btn ${srsState.scope === "all" ? "active" : ""}" data-srs-scope="all">전체 누적 (${totalDueAll})</button>
          </div>
          <span style="font-size:13px; font-weight:700; color:var(--accent);">남은 복습: ${srsState.queue.length}단어</span>
        </div>

        <div class="fc-stage" id="srsStage">
          <div class="fc-card ${srsState.flipped ? "flipped" : ""}" id="srsCard">
            <div class="fc-face fc-front">
              <span class="pos-tag">Day ${String(card._day || state.currentDay).padStart(2, "0")} · ${escapeHtml(card.pos)}</span>
              <div class="fc-word">${escapeHtml(card.word)}</div>
              <button class="btn" id="srsSpeakBtn" style="margin-top:8px;">🔊 발음 듣기</button>
              <div class="fc-hint">카드를 클릭해서 뜻을 확인하고 난이도를 선택하세요</div>
            </div>
            <div class="fc-face fc-back">
              <div style="width:100%; display:flex; justify-content:space-between; align-items:center;">
                <strong style="font-size:23px;">${escapeHtml(card.word)} <span class="pos-tag">${escapeHtml(card.pos)}</span></strong>
                <button class="icon-btn" id="srsBackSpeak">🔊</button>
              </div>
              <div class="fc-back-meanings">
                ${state.langs.ko ? `<div class="meaning-ko">${escapeHtml(card.ko)}</div>` : ""}
                ${state.langs.en ? `<div class="meaning-row"><span class="lang-tag en">EN</span><span>${escapeHtml(card.en)}</span></div>` : ""}
                ${state.langs.ru ? `<div class="meaning-row"><span class="lang-tag ru">RU</span><span class="cyrillic">${escapeHtml(card.ru)}</span></div>` : ""}
                ${state.langs.uk ? `<div class="meaning-row"><span class="lang-tag uk">UK</span><span class="cyrillic">${escapeHtml(card.uk)}</span></div>` : ""}
              </div>
              <div class="example-box" style="width:100%; text-align:left;">
                <span>${highlightWordInExample(card.ex, card.word)}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="srs-rate-grid">
          <button class="srs-btn again" data-days="0"><span>${escapeHtml(t("srsAgain"))}</span><small>${escapeHtml(t("srsAgainSub"))}</small></button>
          <button class="srs-btn hard" data-days="1"><span>${escapeHtml(t("srsHard"))}</span><small>${escapeHtml(t("srsHardSub"))}</small></button>
          <button class="srs-btn good" data-days="3"><span>${escapeHtml(t("srsGood"))}</span><small>${escapeHtml(t("srsGoodSub"))}</small></button>
          <button class="srs-btn easy" data-days="7"><span>${escapeHtml(t("srsEasy"))}</span><small>${escapeHtml(t("srsEasySub"))}</small></button>
        </div>
      </div>
    `;

    document.getElementById("srsStage").addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      srsState.flipped = !srsState.flipped;
      document.getElementById("srsCard").classList.toggle("flipped", srsState.flipped);
    });
    document.getElementById("srsSpeakBtn").addEventListener("click", () => playAudioKey(`${card.id}_w`));
    document.getElementById("srsBackSpeak").addEventListener("click", () => playAudioKey(`${card.id}_ex`));

    ws.querySelectorAll("[data-srs-scope]").forEach((b) =>
      b.addEventListener("click", () => {
        srsState.scope = b.dataset.srsScope;
        srsState.queue = [];
        renderSrsMode(ws);
      })
    );

    ws.querySelectorAll(".srs-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const days = Number(btn.dataset.days);
        const current = srsState.queue.shift();
        if (days === 0) {
          srsState.queue.push(current);
          state.srs[current.id] = { nextDue: Date.now(), interval: 0, reps: 0 };
          showToast("잠시 후 다시 나옵니다 🔁");
        } else {
          state.srs[current.id] = {
            nextDue: Date.now() + days * DAY_MS,
            interval: days,
            reps: ((state.srs[current.id] && state.srs[current.id].reps) || 0) + 1
          };
          if (days >= 3) state.memorized[current.id] = true;
          showToast(`${days}일 뒤 복습 예약 완료!`);
        }
        saveState();
        srsState.flipped = false;
        renderSidebar();
        renderSrsMode(ws);
      });
    });
  }

  /* ==================== 3. FLASHCARD MODE ==================== */
  function buildFlashcardList(data) {
    let list = [...data.words];
    if (fcState.filter === "unlearned") list = list.filter((w) => !state.memorized[w.id]);
    if (fcState.filter === "starred") list = list.filter((w) => state.starred[w.id]);
    fcState.list = list;
    if (fcState.index >= list.length) fcState.index = 0;
  }

  function renderFlashcardMode(ws, data) {
    buildFlashcardList(data);
    const list = fcState.list;

    if (list.length === 0) {
      ws.innerHTML = `
        <div class="flashcard-wrap">
          <div class="fc-controls">
            <div class="filter-group">
              <button class="pill-btn ${fcState.filter === "all" ? "active" : ""}" data-fc-filter="all">전체</button>
              <button class="pill-btn ${fcState.filter === "unlearned" ? "active" : ""}" data-fc-filter="unlearned">미암기만</button>
              <button class="pill-btn ${fcState.filter === "starred" ? "active" : ""}" data-fc-filter="starred">⭐ 북마크만</button>
            </div>
          </div>
          <div class="empty-state">
            <h3>복습할 카드가 없습니다! 🎉</h3>
            <p>다른 필터를 선택하거나 전체 카드로 다시 복습해 보세요.</p>
          </div>
        </div>
      `;
      ws.querySelectorAll("[data-fc-filter]").forEach((b) =>
        b.addEventListener("click", () => {
          fcState.filter = b.dataset.fcFilter;
          fcState.index = 0;
          fcState.flipped = false;
          renderFlashcardMode(ws, data);
        })
      );
      return;
    }

    const card = list[fcState.index];
    const isMem = !!state.memorized[card.id];

    const frontHtml = fcState.reverse
      ? `
          <span class="pos-tag">${escapeHtml(card.pos)}</span>
          <div style="margin-top:14px; font-size:20px; font-weight:700;">${escapeHtml(card.ko)}</div>
          <div style="margin-top:10px; color:var(--text-muted); font-size:14px;">
            ${state.langs.en ? `<div><b>EN:</b> ${escapeHtml(card.en)}</div>` : ""}
            ${state.langs.ru ? `<div class="cyrillic"><b>RU:</b> ${escapeHtml(card.ru)}</div>` : ""}
            ${state.langs.uk ? `<div class="cyrillic"><b>UK:</b> ${escapeHtml(card.uk)}</div>` : ""}
          </div>
          <div class="fc-hint">카드를 클릭하거나 Space 키를 눌러 정답 확인</div>
        `
      : `
          <span class="pos-tag">${escapeHtml(card.pos)}</span>
          <div class="fc-word">${escapeHtml(card.word)}</div>
          <button class="btn" id="fcSpeakBtn" style="margin-top:8px;">🔊 발음 듣기 (A)</button>
          <div class="fc-hint">카드를 클릭하거나 Space 키를 눌러 뜻 확인</div>
        `;

    const backHtml = `
      <div style="width:100%; display:flex; justify-content:space-between; align-items:center;">
        <strong style="font-size:24px;">${escapeHtml(card.word)} <span class="pos-tag">${escapeHtml(card.pos)}</span></strong>
        <button class="icon-btn" id="fcBackSpeak" title="듣기">🔊</button>
      </div>
      <div class="fc-back-meanings">
        ${state.langs.ko ? `<div class="meaning-ko" style="font-size:15.5px;">${escapeHtml(card.ko)}</div>` : ""}
        ${state.langs.en ? `<div class="meaning-row"><span class="lang-tag en">EN</span><span>${escapeHtml(card.en)}</span></div>` : ""}
        ${state.langs.ru ? `<div class="meaning-row"><span class="lang-tag ru">RU</span><span class="cyrillic">${escapeHtml(card.ru)}</span></div>` : ""}
        ${state.langs.uk ? `<div class="meaning-row"><span class="lang-tag uk">UK</span><span class="cyrillic">${escapeHtml(card.uk)}</span></div>` : ""}
      </div>
      <div class="example-box" style="width:100%; text-align:left;">
        <span>${highlightWordInExample(card.ex, card.word)}</span>
      </div>
    `;

    ws.innerHTML = `
      <div class="flashcard-wrap">
        <div class="fc-controls">
          <div class="filter-group">
            <button class="pill-btn ${fcState.filter === "all" ? "active" : ""}" data-fc-filter="all">전체</button>
            <button class="pill-btn ${fcState.filter === "unlearned" ? "active" : ""}" data-fc-filter="unlearned">미암기만</button>
            <button class="pill-btn ${fcState.filter === "starred" ? "active" : ""}" data-fc-filter="starred">⭐ 북마크만</button>
          </div>
          <div class="filter-group">
            <button class="pill-btn ${fcState.reverse ? "active" : ""}" id="fcReverseBtn">🔄 ${fcState.reverse ? "뜻 → 한국어" : "한국어 → 뜻"}</button>
            <button class="pill-btn" id="fcShuffleBtn">🔀 섞기</button>
          </div>
        </div>

        <div style="text-align:center; font-size:13px; font-weight:700; color:var(--text-muted); margin-bottom:10px;">
          ${fcState.index + 1} / ${list.length} ${isMem ? "· ✅ 암기완료" : ""}
        </div>

        <div class="fc-stage" id="fcStage">
          <div class="fc-card ${fcState.flipped ? "flipped" : ""}" id="fcCard">
            <div class="fc-face fc-front">${frontHtml}</div>
            <div class="fc-face fc-back">${backHtml}</div>
          </div>
        </div>

        <div class="fc-nav">
          <button class="btn" id="fcPrev">← 이전</button>
          <button class="btn btn-danger" id="fcAgain">다시 보기 (1)</button>
          <button class="btn btn-success" id="fcKnow">외웠어요 ✓ (2)</button>
          <button class="btn" id="fcNext">다음 →</button>
        </div>
      </div>
    `;

    document.getElementById("fcStage").addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      fcState.flipped = !fcState.flipped;
      document.getElementById("fcCard").classList.toggle("flipped", fcState.flipped);
    });

    const speakBtn = document.getElementById("fcSpeakBtn");
    if (speakBtn) speakBtn.addEventListener("click", () => playAudioKey(`${card.id}_w`));
    document.getElementById("fcBackSpeak").addEventListener("click", () => playAudioKey(`${card.id}_ex`));

    document.getElementById("fcPrev").addEventListener("click", () => {
      fcState.index = (fcState.index - 1 + list.length) % list.length;
      fcState.flipped = false;
      renderFlashcardMode(ws, data);
    });
    document.getElementById("fcNext").addEventListener("click", () => {
      fcState.index = (fcState.index + 1) % list.length;
      fcState.flipped = false;
      renderFlashcardMode(ws, data);
    });
    document.getElementById("fcAgain").addEventListener("click", () => {
      state.memorized[card.id] = false;
      state.starred[card.id] = true;
      saveState();
      renderSidebar();
      fcState.index = (fcState.index + 1) % list.length;
      fcState.flipped = false;
      showToast("북마크에 추가했습니다 ⭐");
      renderFlashcardMode(ws, data);
    });
    document.getElementById("fcKnow").addEventListener("click", () => {
      state.memorized[card.id] = true;
      saveState();
      renderSidebar();
      fcState.index = (fcState.index + 1) % Math.max(1, list.length);
      fcState.flipped = false;
      showToast("암기 완료 처리되었습니다 ✓");
      renderFlashcardMode(ws, data);
    });

    ws.querySelectorAll("[data-fc-filter]").forEach((b) =>
      b.addEventListener("click", () => {
        fcState.filter = b.dataset.fcFilter;
        fcState.index = 0;
        fcState.flipped = false;
        renderFlashcardMode(ws, data);
      })
    );
    document.getElementById("fcReverseBtn").addEventListener("click", () => {
      fcState.reverse = !fcState.reverse;
      fcState.flipped = false;
      renderFlashcardMode(ws, data);
    });
    document.getElementById("fcShuffleBtn").addEventListener("click", () => {
      data.words.sort(() => Math.random() - 0.5);
      fcState.index = 0;
      fcState.flipped = false;
      showToast("카드를 섞었습니다 🔀");
      renderFlashcardMode(ws, data);
    });
  }

  /* ==================== 4. QUIZ MODE (+ AUDIO-FIRST LISTENING QUIZ) ==================== */
  function startQuiz(data, customPool = null) {
    const pool = customPool ? shuffle(customPool) : shuffle(data.words).slice(0, Math.min(quizState.count, data.words.length));
    const questions = pool.map((target) => {
      let qType = quizState.type;
      if (qType === "mixed") {
        const types = ["meaning2ko", "ko2meaning", "cloze"];
        qType = types[Math.floor(Math.random() * types.length)];
      }
      const distractors = shuffle(data.words.filter((w) => w.id !== target.id)).slice(0, 3);
      const options = shuffle([target, ...distractors]);
      return { target, qType, options };
    });

    quizState.active = true;
    quizState.questions = questions;
    quizState.idx = 0;
    quizState.score = 0;
    quizState.answered = false;
    quizState.wrongItems = [];
    renderQuizMode(document.getElementById("workspace"), data);
  }

  function renderQuizMode(ws, data) {
    if (!quizState.active) {
      const best = state.quizBest[state.currentDay];
      ws.innerHTML = `
        <div class="quiz-wrap">
          <div class="quiz-setup">
            <h2>✍️ Day ${String(state.currentDay).padStart(2, "0")} 실전 퀴즈</h2>
            <p>원하는 유형과 문항 수를 선택해 테스트해 보세요. ${best ? `<strong>(최고 기록: ${best}%)</strong>` : ""}</p>
            <div class="quiz-options-grid">
              <button class="quiz-type-card ${quizState.type === "mixed" ? "selected" : ""}" data-qtype="mixed">
                <strong>🎯 종합 실전 퀴즈</strong>
                <span>뜻 연결 + 빈칸 추론 혼합</span>
              </button>
              <button class="quiz-type-card ${quizState.type === "audio" ? "selected" : ""}" data-qtype="audio">
                <strong>🎧 듣기 전용 퀴즈</strong>
                <span>글자 없이 소리만 듣고 뜻 맞추기</span>
              </button>
              <button class="quiz-type-card ${quizState.type === "cloze" ? "selected" : ""}" data-qtype="cloze">
                <strong>📄 예문 빈칸 채우기</strong>
                <span>TOPIK II 읽기 빈칸 유형 집중</span>
              </button>
              <button class="quiz-type-card ${quizState.type === "typing" ? "selected" : ""}" data-qtype="typing">
                <strong>⌨️ 직접 타이핑 연습</strong>
                <span>뜻과 예문을 보고 한국어 입력</span>
              </button>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
              <div class="filter-group">
                <button class="pill-btn ${quizState.count === 10 ? "active" : ""}" data-qcount="10">10문항 (미니)</button>
                <button class="pill-btn ${quizState.count === 20 ? "active" : ""}" data-qcount="20">20문항</button>
                <button class="pill-btn ${quizState.count === 30 ? "active" : ""}" data-qcount="30">30문항 (전체)</button>
              </div>
              <button class="btn btn-primary" id="startQuizBtn">${escapeHtml(t("quizStart"))}</button>
            </div>
          </div>
        </div>
      `;
      ws.querySelectorAll("[data-qtype]").forEach((b) =>
        b.addEventListener("click", () => {
          quizState.type = b.dataset.qtype;
          renderQuizMode(ws, data);
        })
      );
      ws.querySelectorAll("[data-qcount]").forEach((b) =>
        b.addEventListener("click", () => {
          quizState.count = Number(b.dataset.qcount);
          renderQuizMode(ws, data);
        })
      );
      document.getElementById("startQuizBtn").addEventListener("click", () => startQuiz(data));
      return;
    }

    if (quizState.idx >= quizState.questions.length) {
      const pct = Math.round((quizState.score / quizState.questions.length) * 100);
      if (!state.quizBest[state.currentDay] || pct > state.quizBest[state.currentDay]) {
        state.quizBest[state.currentDay] = pct;
        saveState();
      }
      const passed = pct >= 80;
      ws.innerHTML = `
        <div class="quiz-wrap">
          <div class="quiz-card" style="text-align:center;">
            <div style="font-size:42px; margin-bottom:8px;">${passed ? "🎉" : "💪"}</div>
            <h2>${quizState.score} / ${quizState.questions.length} 정답 (${pct}%)</h2>
            <p style="color:var(--text-muted); margin:8px 0 20px;">
              ${passed ? "통과 기준(80%)을 달성했습니다! 아주 잘했어요." : "80% 통과 기준에 조금 못 미쳤어요. 오답 단어를 다시 복습해 볼까요?"}
            </p>
            ${
              quizState.wrongItems.length
                ? `<div style="text-align:left; background:var(--surface-soft); padding:14px 16px; border-radius:12px; margin-bottom:18px;">
                     <strong style="font-size:13.5px; display:block; margin-bottom:8px;">❌ 오답 노트 (${quizState.wrongItems.length}개)</strong>
                     ${quizState.wrongItems
                       .map((w) => `<div style="font-size:13px; margin-bottom:4px;"><b>${escapeHtml(w.word)}</b> — ${escapeHtml(w.ko)} (${escapeHtml(w.en)})</div>`)
                       .join("")}
                   </div>`
                : ""
            }
            <div class="fc-nav">
              ${quizState.wrongItems.length ? `<button class="btn btn-danger" id="retryWrongBtn">오답만 다시 풀기</button>` : ""}
              <button class="btn btn-primary" id="restartQuizBtn">새 퀴즈 풀기</button>
              <button class="btn" id="backQuizSetupBtn">유형 선택으로</button>
            </div>
          </div>
        </div>
      `;
      const retryBtn = document.getElementById("retryWrongBtn");
      if (retryBtn) retryBtn.addEventListener("click", () => startQuiz(data, quizState.wrongItems));
      document.getElementById("restartQuizBtn").addEventListener("click", () => startQuiz(data));
      document.getElementById("backQuizSetupBtn").addEventListener("click", () => {
        quizState.active = false;
        renderQuizMode(ws, data);
      });
      return;
    }

    const q = quizState.questions[quizState.idx];
    const w = q.target;
    let promptHtml = "";
    let subHtml = "";

    if (q.qType === "audio") {
      promptHtml = `<button class="btn btn-primary" id="audioPromptBtn" style="font-size:16px; padding:12px 22px;">🔊 발음 듣기 (클릭)</button>`;
      subHtml = "글자를 보지 않고 소리만 듣고 알맞은 뜻을 고르세요.";
    } else if (q.qType === "meaning2ko") {
      promptHtml = escapeHtml(w.ko);
      subHtml = [
        state.langs.en ? `EN: ${escapeHtml(w.en)}` : "",
        state.langs.ru ? `RU: ${escapeHtml(w.ru)}` : "",
        state.langs.uk ? `UK: ${escapeHtml(w.uk)}` : ""
      ].filter(Boolean).join(" · ");
    } else if (q.qType === "ko2meaning") {
      promptHtml = `${escapeHtml(w.word)} <span class="pos-tag">${escapeHtml(w.pos)}</span>`;
      subHtml = "알맞은 뜻을 고르세요.";
    } else if (q.qType === "cloze") {
      promptHtml = escapeHtml(makeClozeExample(w.ex, w.word));
      subHtml = `빈칸에 알맞은 어휘를 고르세요. (${escapeHtml(w.en)})`;
    } else if (q.qType === "typing") {
      promptHtml = escapeHtml(w.ko);
      subHtml = `EN: ${escapeHtml(w.en)} · RU: ${escapeHtml(w.ru)} · UK: ${escapeHtml(w.uk)}<br/><span style="color:var(--text-muted);">예문: ${escapeHtml(makeClozeExample(w.ex, w.word))}</span>`;
    }

    ws.innerHTML = `
      <div class="quiz-wrap">
        <div class="quiz-card">
          <div class="quiz-header">
            <span>문제 ${quizState.idx + 1} / ${quizState.questions.length}</span>
            <span>현재 점수: ${quizState.score}점</span>
          </div>
          <div class="progress-track" style="margin-bottom:18px;">
            <div class="progress-fill" style="width:${Math.round((quizState.idx / quizState.questions.length) * 100)}%"></div>
          </div>

          <div class="quiz-prompt">${promptHtml}</div>
          <div class="quiz-sub">${subHtml}</div>

          ${
            q.qType === "typing"
              ? `<div class="typing-row">
                   <input type="text" class="typing-input" id="typingInput" placeholder="한국어 표제어를 입력하세요" autocomplete="off" />
                   <button class="btn btn-primary" id="checkTypingBtn">확인</button>
                 </div>`
              : `<div class="choice-list" id="choiceList">
                   ${q.options
                     .map((opt, i) => {
                       const label =
                         q.qType === "ko2meaning" || q.qType === "audio"
                           ? `${escapeHtml(opt.ko)} (${escapeHtml(opt.en)})`
                           : `${escapeHtml(opt.word)} (${escapeHtml(opt.pos)})`;
                       return `<button class="choice-btn" data-id="${opt.id}">${i + 1}. ${label}</button>`;
                     })
                     .join("")}
                 </div>`
          }

          <div id="quizFeedback"></div>
        </div>
      </div>
    `;

    if (q.qType === "audio") {
      setTimeout(() => playAudioKey(`${w.id}_w`), 150);
      document.getElementById("audioPromptBtn").addEventListener("click", () => playAudioKey(`${w.id}_w`));
    }

    function handleAnswer(isCorrect) {
      if (quizState.answered) return;
      quizState.answered = true;
      if (isCorrect) quizState.score++;
      else {
        quizState.wrongItems.push(w);
        state.srs[w.id] = { nextDue: Date.now(), interval: 0, reps: 0 };
        saveState();
        renderSidebar();
      }

      const fb = document.getElementById("quizFeedback");
      fb.innerHTML = `
        <div class="feedback-banner ${isCorrect ? "ok" : "err"}">
          ${isCorrect ? "✅ 정답입니다!" : `❌ 오답입니다. 정답: <strong>${escapeHtml(w.word)}</strong>`}
          <div style="font-weight:500; margin-top:4px; color:var(--text);">예문: ${highlightWordInExample(w.ex, w.word)}</div>
        </div>
        <div style="margin-top:14px; display:flex; justify-content:space-between; align-items:center;">
          <button class="btn" id="quizSpeakBtn">🔊 발음 듣기</button>
          <button class="btn btn-primary" id="nextQuizBtn">${quizState.idx + 1 < quizState.questions.length ? "다음 문제 →" : "결과 보기"}</button>
        </div>
      `;
      document.getElementById("quizSpeakBtn").addEventListener("click", () => playAudioKey(`${w.id}_w`));
      document.getElementById("nextQuizBtn").addEventListener("click", () => {
        quizState.idx++;
        quizState.answered = false;
        renderQuizMode(ws, data);
      });
    }

    if (q.qType === "typing") {
      const input = document.getElementById("typingInput");
      input.focus();
      const checkFn = () => {
        const val = input.value.trim().replace(/\s+/g, "");
        const targetVal = w.word.trim().replace(/\s+/g, "");
        if (!val) return;
        input.disabled = true;
        document.getElementById("checkTypingBtn").disabled = true;
        handleAnswer(val === targetVal);
      };
      document.getElementById("checkTypingBtn").addEventListener("click", checkFn);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") checkFn();
      });
    } else {
      ws.querySelectorAll(".choice-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (quizState.answered) return;
          const isCorrect = btn.dataset.id === w.id;
          ws.querySelectorAll(".choice-btn").forEach((b) => {
            b.disabled = true;
            if (b.dataset.id === w.id) b.classList.add("correct");
          });
          if (!isCorrect) btn.classList.add("wrong");
          handleAnswer(isCorrect);
        });
      });
    }
  }

  /* ==================== 5. MATCHING GAMES (COLLOCATION + 60s SPEED MATCH) ==================== */
  function dealSpeedBoard(data) {
    const picked = shuffle(data.words).slice(0, 6);
    const tiles = [];
    picked.forEach((w) => {
      tiles.push({ uid: `${w.id}_k`, pairId: w.id, text: w.word, sub: w.pos, matched: false });
      tiles.push({ uid: `${w.id}_m`, pairId: w.id, text: getPrimaryMeaning(w), sub: w.en, matched: false });
    });
    matchState.speedTiles = shuffle(tiles);
    matchState.speedSelected = null;
  }

  function renderMatchMode(ws, data) {
    const extra = getExtraData(state.currentDay);
    const pairs = (extra && extra.collocationPairs) || [];

    ws.innerHTML = `
      <div class="match-wrap">
        <div class="match-header">
          <div class="filter-group">
            <button class="pill-btn ${matchState.subMode === "colloc" ? "active" : ""}" data-mmode="colloc">${escapeHtml(t("matchColloc"))}</button>
            <button class="pill-btn ${matchState.subMode === "speed" ? "active" : ""}" data-mmode="speed">${escapeHtml(t("matchSpeed"))} (${state.speedBest})</button>
          </div>
          ${
            matchState.subMode === "colloc"
              ? `<button class="btn" id="resetCollocBtn">🔄 다시 섞기</button>`
              : matchState.speedActive
              ? `<span class="timer-pill" id="speedTimer">⏱ ${matchState.speedTime}초 · ${matchState.speedScore}쌍</span>`
              : `<button class="btn btn-primary" id="startSpeedBtn">⚡ 60초 게임 시작</button>`
          }
        </div>
        <div id="matchBoardArea"></div>
      </div>
    `;

    ws.querySelectorAll("[data-mmode]").forEach((b) =>
      b.addEventListener("click", () => {
        stopBackgroundTimers();
        matchState.speedActive = false;
        matchState.subMode = b.dataset.mmode;
        renderMatchMode(ws, data);
      })
    );

    const area = document.getElementById("matchBoardArea");

    if (matchState.subMode === "colloc") {
      if (!matchState._shuffledRight || matchState._day !== state.currentDay) {
        matchState._day = state.currentDay;
        matchState._shuffledRight = shuffle(pairs.map((p, i) => ({ ...p, idx: i })));
      }
      const matchedCount = Object.keys(matchState.matchedKeys).length;

      area.innerHTML = `
        <p style="font-size:13.5px; color:var(--text-muted); margin-bottom:14px;">
          왼쪽 표현과 자연스럽게 이어지는 오른쪽 동사를 연결해 보세요. (${matchedCount} / ${pairs.length} 완료)
        </p>
        <div class="colloc-board">
          <div class="colloc-col">
            ${pairs
              .map((p, i) => {
                const isMatched = !!matchState.matchedKeys[i];
                const isSel = matchState.selectedLeft === i;
                return `<button class="match-tile ${isMatched ? "matched" : ""} ${isSel ? "selected" : ""}" data-left="${i}" ${isMatched ? "disabled" : ""}>${escapeHtml(p.left)}</button>`;
              })
              .join("")}
          </div>
          <div class="colloc-col">
            ${matchState._shuffledRight
              .map((p) => {
                const isMatched = !!matchState.matchedKeys[p.idx];
                return `<button class="match-tile ${isMatched ? "matched" : ""}" data-right="${p.idx}" ${isMatched ? "disabled" : ""}>
                  <span>${escapeHtml(p.right)}</span>
                  ${isMatched ? `<small style="font-weight:500; opacity:0.85;">${escapeHtml(p.meaning)}</small>` : ""}
                </button>`;
              })
              .join("")}
          </div>
        </div>
      `;

      document.getElementById("resetCollocBtn").addEventListener("click", () => {
        matchState.selectedLeft = null;
        matchState.matchedKeys = {};
        matchState._shuffledRight = shuffle(pairs.map((p, i) => ({ ...p, idx: i })));
        renderMatchMode(ws, data);
      });

      area.querySelectorAll("[data-left]").forEach((btn) => {
        btn.addEventListener("click", () => {
          matchState.selectedLeft = Number(btn.dataset.left);
          renderMatchMode(ws, data);
        });
      });

      area.querySelectorAll("[data-right]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (matchState.selectedLeft === null) {
            showToast("먼저 왼쪽 표현을 선택하세요!");
            return;
          }
          const rightIdx = Number(btn.dataset.right);
          if (rightIdx === matchState.selectedLeft) {
            matchState.matchedKeys[rightIdx] = true;
            matchState.selectedLeft = null;
            playAudioKey(`colloc_${state.currentDay}_${rightIdx}`);
            if (Object.keys(matchState.matchedKeys).length === pairs.length) {
              showToast("모든 연어 짝짓기 완료! 🎉");
            }
            renderMatchMode(ws, data);
          } else {
            btn.classList.add("wrong-flash");
            setTimeout(() => btn.classList.remove("wrong-flash"), 450);
            showToast("다시 생각해 보세요!");
          }
        });
      });
    } else {
      // 60s Speed Match
      if (!matchState.speedActive) {
        area.innerHTML = `
          <div class="empty-state">
            <h3>⚡ 60초 스피드 카드 매칭</h3>
            <p>제한 시간 60초 안에 한국어 단어와 뜻을 최대한 많이 짝지어 보세요!<br/>
            현재 최고 기록: <strong>${state.speedBest}쌍</strong></p>
            <div style="margin-top:16px;">
              <button class="btn btn-primary" id="startSpeedBtn2">게임 시작하기</button>
            </div>
          </div>
        `;
        const startFn = () => {
          matchState.speedActive = true;
          matchState.speedTime = 60;
          matchState.speedScore = 0;
          dealSpeedBoard(data);
          renderMatchMode(ws, data);
          matchState.speedTimerId = setInterval(() => {
            matchState.speedTime--;
            const pill = document.getElementById("speedTimer");
            if (pill) pill.textContent = `⏱ ${matchState.speedTime}초 · ${matchState.speedScore}쌍`;
            if (matchState.speedTime <= 0) {
              clearInterval(matchState.speedTimerId);
              matchState.speedTimerId = null;
              matchState.speedActive = false;
              if (matchState.speedScore > state.speedBest) {
                state.speedBest = matchState.speedScore;
                saveState();
                showToast(`신기록 달성! ${matchState.speedScore}쌍 🎉`);
              } else {
                showToast(`타임오버! 총 ${matchState.speedScore}쌍 성공`);
              }
              renderMatchMode(ws, data);
            }
          }, 1000);
        };
        document.getElementById("startSpeedBtn").addEventListener("click", startFn);
        document.getElementById("startSpeedBtn2").addEventListener("click", startFn);
        return;
      }

      area.innerHTML = `
        <div class="speed-grid">
          ${matchState.speedTiles
            .map((t) => {
              const isSel = matchState.speedSelected && matchState.speedSelected.uid === t.uid;
              return `<button class="match-tile ${t.matched ? "matched" : ""} ${isSel ? "selected" : ""}" data-uid="${t.uid}" ${t.matched ? "disabled" : ""}>
                <span>${escapeHtml(t.text)}</span>
                ${t.sub && t.uid.endsWith("_k") ? `<small style="font-size:11px; color:var(--text-light);">${escapeHtml(t.sub)}</small>` : ""}
              </button>`;
            })
            .join("")}
        </div>
      `;

      area.querySelectorAll("[data-uid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tile = matchState.speedTiles.find((t) => t.uid === btn.dataset.uid);
          if (!tile || tile.matched) return;

          if (!matchState.speedSelected) {
            matchState.speedSelected = tile;
            renderMatchMode(ws, data);
            return;
          }
          if (matchState.speedSelected.uid === tile.uid) {
            matchState.speedSelected = null;
            renderMatchMode(ws, data);
            return;
          }

          if (matchState.speedSelected.pairId === tile.pairId) {
            matchState.speedSelected.matched = true;
            tile.matched = true;
            matchState.speedSelected = null;
            matchState.speedScore++;
            if (matchState.speedTiles.every((t) => t.matched)) {
              dealSpeedBoard(data);
            }
            renderMatchMode(ws, data);
          } else {
            matchState.speedSelected = null;
            btn.classList.add("wrong-flash");
            setTimeout(() => renderMatchMode(ws, data), 260);
          }
        });
      });
    }
  }

  /* ==================== 6. MINI READING CLOZE MODE ==================== */
  function hideWordPopover() {
    const pop = document.getElementById("wordPopover");
    if (pop) pop.classList.remove("show");
    document.querySelectorAll(".reading-word.active-tok").forEach((el) => el.classList.remove("active-tok"));
  }

  function lookupReadingToken(tok, day) {
    const rExtra = window.TOPIK_READING_EXTRA && window.TOPIK_READING_EXTRA[day];
    if (rExtra && rExtra.glossary) {
      if (rExtra.glossary[tok]) return rExtra.glossary[tok];
      const stripped = tok.replace(/[.,!?]/g, "");
      if (rExtra.glossary[stripped]) return rExtra.glossary[stripped];
    }
    const allWords = getAllLoadedWords();
    const clean = tok.replace(/[.,!?]/g, "");
    const found = allWords.find((w) => {
      const stem = w.word.endsWith("하다") ? w.word.slice(0, -2) : w.word.endsWith("다") ? w.word.slice(0, -1) : w.word;
      return clean === w.word || (stem.length >= 2 && clean.startsWith(stem));
    });
    if (found) {
      return { base: found.word, ko: found.ko, en: found.en, ru: found.ru, uk: found.uk };
    }
    return null;
  }

  function showWordPopover(el, tok, x, y, day) {
    const entry = lookupReadingToken(tok, day);
    const pop = document.getElementById("wordPopover");
    if (!pop || !entry) return;

    document.querySelectorAll(".reading-word.active-tok").forEach((node) => node.classList.remove("active-tok"));
    el.classList.add("active-tok");

    pop.innerHTML = `
      <div class="popover-head">
        <span class="popover-base">${escapeHtml(entry.base)}</span>
        <span class="popover-tok">${escapeHtml(tok)}</span>
      </div>
      <div class="meanings">
        <div class="meaning-ko">${escapeHtml(entry.ko)}</div>
        <div class="meaning-row"><span class="lang-tag en">EN</span><span>${escapeHtml(entry.en)}</span></div>
        <div class="meaning-row"><span class="lang-tag ru">RU</span><span class="cyrillic">${escapeHtml(entry.ru)}</span></div>
        <div class="meaning-row"><span class="lang-tag uk">UK</span><span class="cyrillic">${escapeHtml(entry.uk)}</span></div>
      </div>
    `;
    pop.classList.add("show");

    const rect = pop.getBoundingClientRect();
    let left = x + 12;
    let top = y + 12;
    if (left + rect.width > window.innerWidth - 12) left = Math.max(12, x - rect.width - 12);
    if (top + rect.height > window.innerHeight - 12) top = Math.max(12, y - rect.height - 12);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  function tokenizeReadingText(text) {
    return text
      .split(/(\s+)/)
      .map((part) => {
        if (!part.trim()) return part;
        return `<span class="reading-word" data-tok="${escapeHtml(part)}">${escapeHtml(part)}</span>`;
      })
      .join("");
  }

  function renderReadingMode(ws, data) {
    const extra = getExtraData(state.currentDay);
    const rExtra = window.TOPIK_READING_EXTRA && window.TOPIK_READING_EXTRA[state.currentDay];
    const reading = extra && extra.miniReading;

    if (!reading) {
      ws.innerHTML = `<div class="empty-state"><h3>미니 독해 지문이 준비 중입니다.</h3></div>`;
      return;
    }

    let blankIdx = 0;
    const passageHtml = reading.segments
      .map((seg) => {
        if (typeof seg === "string") return tokenizeReadingText(seg);
        const idx = blankIdx++;
        const chosen = readingAnswers[idx] || "";
        let cls = "";
        if (readingChecked) {
          cls = chosen === seg.answer ? "correct" : "wrong";
        }
        return `<select class="cloze-select ${cls}" data-bidx="${idx}">
          <option value="">( 빈칸 ${idx + 1} )</option>
          ${seg.options
            .map((opt) => `<option value="${escapeHtml(opt)}" ${chosen === opt ? "selected" : ""}>${escapeHtml(opt)}</option>`)
            .join("")}
        </select>`;
      })
      .join("");

    const blanks = reading.segments.filter((s) => typeof s !== "string");
    const correctCount = blanks.filter((b, i) => readingAnswers[i] === b.answer).length;
    const trans = rExtra && rExtra.translations;

    ws.innerHTML = `
      <div class="reading-card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <span class="level-tag">TOPIK II 문맥 독해</span>
            <h2 style="font-size:20px; margin-top:6px;">📰 ${escapeHtml(reading.title)}</h2>
            <div class="reading-hint">${escapeHtml(t("readingHint"))}</div>
          </div>
          <button class="btn" id="readAllAudioBtn">${escapeHtml(t("readingListen"))}</button>
        </div>

        <div class="reading-passage">${passageHtml}</div>

        ${
          readingChecked
            ? `<div class="feedback-banner ${correctCount === blanks.length ? "ok" : "err"}" style="margin-bottom:14px;">
                 채점 결과: <strong>${correctCount} / ${blanks.length} 정답</strong>
                 ${correctCount < blanks.length ? `<div style="margin-top:4px; font-weight:500;">정답 순서: ${blanks.map((b, i) => `(${i + 1}) ${b.answer}`).join(" · ")}</div>` : " — 완벽합니다! 🎉"}
               </div>`
            : ""
        }

        <div class="fc-nav" style="justify-content:flex-start;">
          <button class="btn btn-primary" id="checkReadingBtn">${escapeHtml(t("readingCheck"))}</button>
          <button class="btn" id="resetReadingBtn">${escapeHtml(t("readingReset"))}</button>
          ${
            trans
              ? `<button class="btn ${readingShowTrans ? "btn-success" : ""}" id="toggleTransBtn">${escapeHtml(readingShowTrans ? t("readingHideTranslate") : t("readingTranslate"))}</button>`
              : ""
          }
        </div>

        ${
          readingShowTrans && trans
            ? `<div class="translation-box">
                 <div class="trans-item"><span class="lang-tag en">EN</span><span>${escapeHtml(trans.en)}</span></div>
                 <div class="trans-item"><span class="lang-tag ru">RU</span><span class="cyrillic">${escapeHtml(trans.ru)}</span></div>
                 <div class="trans-item"><span class="lang-tag uk">UK</span><span class="cyrillic">${escapeHtml(trans.uk)}</span></div>
               </div>`
            : ""
        }
      </div>
    `;

    ws.querySelectorAll(".reading-word").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        showWordPopover(el, el.dataset.tok, e.clientX, e.clientY, state.currentDay);
      });
    });

    ws.querySelectorAll(".cloze-select").forEach((sel) => {
      sel.addEventListener("change", () => {
        readingAnswers[Number(sel.dataset.bidx)] = sel.value;
        readingChecked = false;
      });
    });

    document.getElementById("readAllAudioBtn").addEventListener("click", () => playAudioKey(`reading_${state.currentDay}`));
    document.getElementById("checkReadingBtn").addEventListener("click", () => {
      hideWordPopover();
      readingChecked = true;
      renderReadingMode(ws, data);
    });
    document.getElementById("resetReadingBtn").addEventListener("click", () => {
      hideWordPopover();
      readingAnswers = {};
      readingChecked = false;
      renderReadingMode(ws, data);
    });
    const transBtn = document.getElementById("toggleTransBtn");
    if (transBtn) {
      transBtn.addEventListener("click", () => {
        hideWordPopover();
        readingShowTrans = !readingShowTrans;
        renderReadingMode(ws, data);
      });
    }
  }

  /* ==================== 7. TOPIK II EXAM PRACTICE MODE ==================== */
  function renderTopikExamMode(ws) {
    const allItems = (window.TOPIK_EXAM_DATA && window.TOPIK_EXAM_DATA[state.currentDay]) || [];
    if (!allItems.length) {
      ws.innerHTML = `<div class="empty-state"><h3>이 날짜의 TOPIK 실전 문제가 준비 중입니다.</h3></div>`;
      return;
    }

    // Show 3 core questions by default (e.g. vocab blank, synonym, reading/writing), expandable to all 6
    const items = examState.showAll ? allItems : [allItems[0], allItems[1], allItems[3]].filter(Boolean);

    function isItemCorrect(item) {
      const userAns = examState.answers[item.id];
      if (item.kind === "mcq") return userAns === item.answer;
      const norm = String(userAns || "").trim().replace(/\s+/g, "");
      return (item.sampleAnswers || []).some((a) => a.replace(/\s+/g, "") === norm);
    }

    const correctCount = examState.checked ? items.filter(isItemCorrect).length : 0;
    const nums = ["①", "②", "③", "④"];

    ws.innerHTML = `
      <div class="exam-wrap">
        <div class="controls-bar" style="margin-bottom:0;">
          <div>
            <h2 style="font-size:19px;">🎯 Day ${String(state.currentDay).padStart(2, "0")} TOPIK II 실전 문제</h2>
            <p style="font-size:13px; color:var(--text-muted);">오늘 배운 어휘가 실제 TOPIK II 읽기·쓰기 문제에 어떻게 출제되는지 풀어 보세요.</p>
          </div>
          <div class="filter-group">
            <button class="pill-btn ${!examState.showAll ? "active" : ""}" id="examSet3Btn">핵심 3문항</button>
            <button class="pill-btn ${examState.showAll ? "active" : ""}" id="examSetAllBtn">전체 ${allItems.length}문항</button>
          </div>
        </div>

        ${
          examState.checked
            ? `<div class="feedback-banner ${correctCount === items.length ? "ok" : "err"}">
                 채점 결과: <strong>${correctCount} / ${items.length} 정답</strong>
                 ${correctCount === items.length ? " — 완벽합니다! 🎉" : " — 아래 해설을 확인해 보세요."}
               </div>`
            : ""
        }

        ${items
          .map((item, idx) => {
            const userAns = examState.answers[item.id];
            const ok = examState.checked ? isItemCorrect(item) : false;
            return `
              <article class="exam-item">
                <div class="exam-head">
                  <span class="exam-qnum">문제 ${idx + 1}</span>
                  <span class="level-tag">${escapeHtml(item.badge)}</span>
                </div>
                <div class="exam-qtitle">${escapeHtml(item.question)}</div>
                <div class="exam-passage">${item.passage}</div>

                ${
                  item.kind === "mcq"
                    ? `<div class="choice-list">
                         ${item.options
                           .map((opt, oi) => {
                             let cls = "";
                             if (examState.checked) {
                               if (oi === item.answer) cls = "correct";
                               else if (userAns === oi) cls = "wrong";
                             } else if (userAns === oi) {
                               cls = "selected";
                             }
                             const styleSel = !examState.checked && userAns === oi ? "border-color:var(--primary); background:var(--primary-soft);" : "";
                             return `<button class="choice-btn ${cls}" style="${styleSel}" data-qid="${item.id}" data-oi="${oi}" ${examState.checked ? "disabled" : ""}>${nums[oi]} ${escapeHtml(opt)}</button>`;
                           })
                           .join("")}
                       </div>`
                    : `<div class="typing-row">
                         <input type="text" class="typing-input exam-short-input" data-qid="${item.id}" value="${escapeHtml(userAns || "")}" placeholder="(ㄱ)에 들어갈 알맞은 표현을 입력하세요..." ${examState.checked ? "disabled" : ""} />
                       </div>`
                }

                ${
                  examState.checked
                    ? `<div class="exam-explain">
                         <div style="font-weight:800; color:${ok ? "var(--success)" : "var(--danger)"};">
                           ${ok ? "✅ 정답입니다!" : `❌ 오답 — 정답: ${item.kind === "mcq" ? `${nums[item.answer]} ${escapeHtml(item.options[item.answer])}` : escapeHtml(item.modelAnswer)}`}
                         </div>
                         <div><b>해설:</b> ${escapeHtml(item.explain.ko)}</div>
                         <div class="meaning-row"><span class="lang-tag en">EN</span><span>${escapeHtml(item.explain.en)}</span></div>
                         <div class="meaning-row"><span class="lang-tag ru">RU</span><span class="cyrillic">${escapeHtml(item.explain.ru)}</span></div>
                         <div class="meaning-row"><span class="lang-tag uk">UK</span><span class="cyrillic">${escapeHtml(item.explain.uk)}</span></div>
                       </div>`
                    : ""
                }
              </article>
            `;
          })
          .join("")}

        <div class="fc-nav" style="justify-content:flex-start;">
          <button class="btn btn-primary" id="gradeExamBtn">${escapeHtml(t("readingCheck"))}</button>
          <button class="btn" id="resetExamBtn">${escapeHtml(t("readingReset"))}</button>
        </div>
      </div>
    `;

    document.getElementById("examSet3Btn").addEventListener("click", () => {
      examState.showAll = false;
      examState.checked = false;
      renderTopikExamMode(ws);
    });
    document.getElementById("examSetAllBtn").addEventListener("click", () => {
      examState.showAll = true;
      examState.checked = false;
      renderTopikExamMode(ws);
    });

    ws.querySelectorAll(".choice-btn[data-qid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (examState.checked) return;
        examState.answers[btn.dataset.qid] = Number(btn.dataset.oi);
        renderTopikExamMode(ws);
      });
    });

    ws.querySelectorAll(".exam-short-input").forEach((inp) => {
      inp.addEventListener("input", () => {
        examState.answers[inp.dataset.qid] = inp.value;
      });
    });

    document.getElementById("gradeExamBtn").addEventListener("click", () => {
      examState.checked = true;
      renderTopikExamMode(ws);
    });

    document.getElementById("resetExamBtn").addEventListener("click", () => {
      examState.answers = {};
      examState.checked = false;
      renderTopikExamMode(ws);
    });
  }

  /* ==================== 8. WRITING LAB MODE ==================== */
  function renderWritingMode(ws, data) {
    if (writingWords.length !== 3) {
      writingWords = shuffle(data.words).slice(0, 3);
    }
    const dayKey = `day_${state.currentDay}`;
    if (!state.writings[dayKey]) state.writings[dayKey] = {};

    ws.innerHTML = `
      <div class="writing-wrap">
        <div class="controls-bar" style="margin-bottom:0;">
          <div>
            <h2 style="font-size:18px;">${escapeHtml(t("writingTitle"))}</h2>
            <p style="font-size:13px; color:var(--text-muted);">${escapeHtml(t("writingDesc"))}</p>
          </div>
          <div class="filter-group">
            <button class="btn" id="rerollWordsBtn">${escapeHtml(t("writingReroll"))}</button>
            <button class="btn btn-primary" id="copyWritingBtn">${escapeHtml(t("writingCopy"))}</button>
          </div>
        </div>

        ${writingWords
          .map(
            (w, idx) => `
              <div class="writing-card">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                  <div>
                    <strong style="font-size:17px;">${idx + 1}. ${escapeHtml(w.word)}</strong>
                    <span class="pos-tag">${escapeHtml(w.pos)}</span>
                  </div>
                  <button class="icon-btn speak-word" data-audio="${w.id}_w">🔊</button>
                </div>
                <div class="meanings" style="margin-top:8px;">
                  ${state.langs.ko ? `<div class="meaning-ko">${escapeHtml(w.ko)}</div>` : ""}
                  ${state.langs.en ? `<div class="meaning-row"><span class="lang-tag en">EN</span><span>${escapeHtml(w.en)}</span></div>` : ""}
                  ${state.langs.ru ? `<div class="meaning-row"><span class="lang-tag ru">RU</span><span class="cyrillic">${escapeHtml(w.ru)}</span></div>` : ""}
                  ${state.langs.uk ? `<div class="meaning-row"><span class="lang-tag uk">UK</span><span class="cyrillic">${escapeHtml(w.uk)}</span></div>` : ""}
                </div>
                <div style="font-size:12.5px; color:var(--text-light); margin-top:8px;">참고 예문: ${escapeHtml(w.ex)}</div>
                <textarea class="writing-textarea" data-wid="${w.id}" placeholder="'${escapeHtml(w.word)}'을/를 넣어서 문장을 만들어 보세요...">${escapeHtml(state.writings[dayKey][w.id] || "")}</textarea>
              </div>
            `
          )
          .join("")}
      </div>
    `;

    ws.querySelectorAll(".writing-textarea").forEach((ta) => {
      ta.addEventListener("input", () => {
        state.writings[dayKey][ta.dataset.wid] = ta.value;
        saveState();
      });
    });

    ws.querySelectorAll(".speak-word").forEach((btn) =>
      btn.addEventListener("click", () => playAudioKey(btn.dataset.audio))
    );

    document.getElementById("rerollWordsBtn").addEventListener("click", () => {
      writingWords = shuffle(data.words).slice(0, 3);
      renderWritingMode(ws, data);
    });

    document.getElementById("copyWritingBtn").addEventListener("click", () => {
      const text = writingWords
        .map((w, i) => `${i + 1}. [${w.word}] ${state.writings[dayKey][w.id] || "(미작성)"}`)
        .join("\n");
      const header = `[TOPIK II Day ${String(state.currentDay).padStart(2, "0")} 한 줄 쓰기 과제]\n`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(header + text).then(() => showToast("과제 내용이 클립보드에 복사되었습니다 📋"));
      } else {
        showToast("복사를 지원하지 않는 환경입니다.");
      }
    });
  }

  /* ==================== GRAMMAR SECTION ==================== */
  function renderGrammarWorkspace(ws) {
    const chapters = getGrammarChapters();
    if (!chapters.length) {
      ws.innerHTML = `<div class="empty-state"><h3>문법 데이터를 불러오지 못했습니다.</h3></div>`;
      return;
    }

    if (state.grammarMode === "bookmarks") {
      renderGrammarBookmarks(ws);
      return;
    }

    const ch = chapters.find((c) => c.id === state.currentChapter) || chapters[0];
    if (state.grammarMode === "compare") renderGrammarCompare(ws, ch);
    else if (state.grammarMode === "quiz") renderGrammarQuiz(ws, ch);
    else renderGrammarLearn(ws, ch);
  }

  function renderGrammarLangBar() {
    return `
      <div class="study-lang-bar" id="grammarLangBar">
        <span class="lang-label">${escapeHtml(t("cardLangLabel"))}</span>
        <button class="lang-chip ${state.langs.ko ? "active" : ""}" data-glang="ko">${escapeHtml(t("langKo"))}</button>
        <button class="lang-chip ${state.langs.en ? "active" : ""}" data-glang="en">EN</button>
        <button class="lang-chip ${state.langs.ru ? "active" : ""}" data-glang="ru">RU</button>
        <button class="lang-chip ${state.langs.uk ? "active" : ""}" data-glang="uk">UK</button>
      </div>
    `;
  }

  function bindGrammarLangBar(ws) {
    ws.querySelectorAll("#grammarLangBar .lang-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const k = chip.dataset.glang;
        state.langs[k] = !state.langs[k];
        saveState();
        renderWorkspace();
      });
    });
  }

  function renderGrammarLearn(ws, ch) {
    const lang = state.uiLang || "ko";
    const chapters = getGrammarChapters();
    const doneCount = ch.items.filter((it) => state.grammarMemorized[it.id]).length;
    const isCyr = lang === "ru" || lang === "uk";

    ws.innerHTML = `
      <div class="grammar-wrap">
        ${renderGrammarLangBar()}

        <section class="grammar-hero">
          <div class="grammar-hero-top">
            <div>
              <h2>${String(ch.id).padStart(2, "0")}장. ${escapeHtml(ch.title.ko)}</h2>
              ${lang !== "ko" ? `<div class="${isCyr ? "cyrillic" : ""}" style="font-size:15px; font-weight:700; color:var(--primary); margin-bottom:6px;">${escapeHtml(ch.title[lang] || "")}</div>` : ""}
              <p class="${isCyr ? "cyrillic" : ""}">${escapeHtml(ch.summary[lang] || ch.summary.ko)}</p>
            </div>
            <span class="day-pill ${doneCount === ch.items.length ? "done" : ""}" style="font-size:13px; padding:5px 12px;">
              ${doneCount} / ${ch.items.length}
            </span>
          </div>
        </section>

        ${ch.items
          .map((it) => {
            const isLearned = !!state.grammarMemorized[it.id];
            const isStarred = !!state.grammarStarred[it.id];
            const isJump = grammarJumpId === it.id;
            const noteText = it.note[lang] || it.note.ko;
            return `
              <article class="grammar-card ${isLearned ? "learned" : ""} ${isJump ? "highlight-jump" : ""}" id="gcard_${it.id}">
                <div class="grammar-card-head">
                  <div class="grammar-pattern-row">
                    <span class="grammar-num">${escapeHtml(it.num)}</span>
                    <span class="grammar-pattern">${escapeHtml(it.pattern)}</span>
                    <span class="pos-tag">${escapeHtml(it.level)}</span>
                    <button class="grammar-day-badge" data-jumpday="${it.day}" title="어휘 Day ${it.day}로 이동">Day ${String(it.day).padStart(2, "0")}</button>
                  </div>
                  <div class="grammar-actions">
                    <button class="icon-btn g-star-btn ${isStarred ? "starred" : ""}" data-gid="${it.id}" title="북마크">★</button>
                    <button class="btn ${isLearned ? "btn-primary" : ""}" data-glearn="${it.id}" style="padding:6px 12px; font-size:12.5px;">
                      ${escapeHtml(isLearned ? t("gLearnedBtn") : t("gUnlearnedBtn"))}
                    </button>
                  </div>
                </div>

                <div class="grammar-meanings">
                  ${state.langs.ko ? `<div class="meaning-ko">${escapeHtml(it.meaning.ko)}</div>` : ""}
                  ${state.langs.en ? `<div class="meaning-row"><span class="lang-tag en">EN</span><span>${escapeHtml(it.meaning.en)}</span></div>` : ""}
                  ${state.langs.ru ? `<div class="meaning-row"><span class="lang-tag ru">RU</span><span class="cyrillic">${escapeHtml(it.meaning.ru)}</span></div>` : ""}
                  ${state.langs.uk ? `<div class="meaning-row"><span class="lang-tag uk">UK</span><span class="cyrillic">${escapeHtml(it.meaning.uk)}</span></div>` : ""}
                </div>

                <div class="grammar-sub-title">${escapeHtml(t("gFormTitle"))}</div>
                <table class="form-table">
                  <thead>
                    <tr>
                      <th style="width:28%;">구분</th>
                      <th style="width:30%;">형태</th>
                      <th>예시</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${it.form
                      .map(
                        (f) => `
                          <tr>
                            <td>${escapeHtml(f.pos)}</td>
                            <td class="form-rule">${escapeHtml(f.rule)}</td>
                            <td>${escapeHtml(f.ex)}</td>
                          </tr>
                        `
                      )
                      .join("")}
                  </tbody>
                </table>

                <div class="grammar-note">
                  <strong style="display:block; margin-bottom:4px;">💡 ${escapeHtml(t("gNoteTitle"))}</strong>
                  <div class="${isCyr ? "cyrillic" : ""}">${escapeHtml(noteText)}</div>
                  ${lang !== "ko" ? `<div style="margin-top:4px; font-size:12px; color:var(--text-muted);">${escapeHtml(it.note.ko)}</div>` : ""}
                </div>

                <div class="grammar-sub-title">${escapeHtml(t("gExTitle"))}</div>
                <div class="grammar-ex-list">
                  ${it.examples
                    .map(
                      (ex) => `
                        <div class="grammar-ex-item">
                          <div class="grammar-ex-ko">• ${escapeHtml(ex.ko)}</div>
                          <div class="grammar-ex-trans">
                            ${state.langs.en ? `<div><span class="lang-tag en">EN</span> ${escapeHtml(ex.en)}</div>` : ""}
                            ${state.langs.ru ? `<div class="cyrillic"><span class="lang-tag ru">RU</span> ${escapeHtml(ex.ru)}</div>` : ""}
                            ${state.langs.uk ? `<div class="cyrillic"><span class="lang-tag uk">UK</span> ${escapeHtml(ex.uk)}</div>` : ""}
                          </div>
                        </div>
                      `
                    )
                    .join("")}
                </div>
              </article>
            `;
          })
          .join("")}

        <div style="display:flex; justify-content:space-between; gap:10px; margin-top:6px;">
          <button class="btn" id="gPrevChBtn" ${ch.id <= 1 ? "disabled" : ""}>${escapeHtml(t("gChapterPrev"))}</button>
          <button class="btn btn-primary" id="gGoQuizBtn">${escapeHtml(t("gTabQuiz"))} →</button>
          <button class="btn" id="gNextChBtn" ${ch.id >= chapters.length ? "disabled" : ""}>${escapeHtml(t("gChapterNext"))}</button>
        </div>
      </div>
    `;

    bindGrammarLangBar(ws);

    ws.querySelectorAll(".g-star-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.gid;
        state.grammarStarred[id] = !state.grammarStarred[id];
        if (!state.grammarStarred[id]) delete state.grammarStarred[id];
        saveState();
        renderSidebar();
        renderWorkspace();
      });
    });

    ws.querySelectorAll("[data-glearn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.glearn;
        state.grammarMemorized[id] = !state.grammarMemorized[id];
        if (!state.grammarMemorized[id]) delete state.grammarMemorized[id];
        saveState();
        renderSidebar();
        renderWorkspace();
      });
    });

    ws.querySelectorAll("[data-jumpday]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.section = "vocab";
        state.currentDay = Number(btn.dataset.jumpday);
        state.mode = "study";
        saveState();
        renderAll();
      });
    });

    const prevBtn = document.getElementById("gPrevChBtn");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (ch.id > 1) {
          state.currentChapter = ch.id - 1;
          grammarJumpId = null;
          gQuizState = { answers: {}, checked: false };
          saveState();
          renderAll();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    }
    const nextBtn = document.getElementById("gNextChBtn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (ch.id < chapters.length) {
          state.currentChapter = ch.id + 1;
          grammarJumpId = null;
          gQuizState = { answers: {}, checked: false };
          saveState();
          renderAll();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    }
    const goQuizBtn = document.getElementById("gGoQuizBtn");
    if (goQuizBtn) {
      goQuizBtn.addEventListener("click", () => {
        state.grammarMode = "quiz";
        gQuizState = { answers: {}, checked: false };
        saveState();
        renderTopbar();
        renderWorkspace();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if (grammarJumpId) {
      const targetEl = document.getElementById(`gcard_${grammarJumpId}`);
      if (targetEl) {
        setTimeout(() => {
          targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 60);
      }
    }
  }

  function renderGrammarCompare(ws, ch) {
    const lang = state.uiLang || "ko";
    const isCyr = lang === "ru" || lang === "uk";
    const cmp = ch.compare;

    ws.innerHTML = `
      <div class="grammar-wrap">
        <section class="grammar-hero">
          <h2>⚖️ ${escapeHtml(cmp.title[lang] || cmp.title.ko)}</h2>
          ${lang !== "ko" ? `<p style="margin-top:4px;">${escapeHtml(cmp.title.ko)}</p>` : ""}
        </section>

        <div class="compare-grid">
          ${cmp.points
            .map(
              (pt) => `
                <div class="compare-item">
                  <div class="compare-pattern">${escapeHtml(pt.pattern)}</div>
                  <div class="compare-desc ${isCyr ? "cyrillic" : ""}">${escapeHtml(pt[lang] || pt.ko)}</div>
                  ${lang !== "ko" ? `<div style="margin-top:8px; font-size:12.5px; color:var(--text-muted); border-top:1px dashed var(--border); padding-top:8px;">${escapeHtml(pt.ko)}</div>` : ""}
                </div>
              `
            )
            .join("")}
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:8px;">
          <button class="btn" id="cmpBackLearn">${escapeHtml(t("gTabLearn"))}</button>
          <button class="btn btn-primary" id="cmpGoQuiz">${escapeHtml(t("gTabQuiz"))} →</button>
        </div>
      </div>
    `;

    document.getElementById("cmpBackLearn").addEventListener("click", () => {
      state.grammarMode = "learn";
      saveState();
      renderTopbar();
      renderWorkspace();
    });
    document.getElementById("cmpGoQuiz").addEventListener("click", () => {
      state.grammarMode = "quiz";
      gQuizState = { answers: {}, checked: false };
      saveState();
      renderTopbar();
      renderWorkspace();
    });
  }

  function renderGrammarQuiz(ws, ch) {
    const lang = state.uiLang || "ko";
    const isCyr = lang === "ru" || lang === "uk";
    const quizzes = ch.quizzes || [];
    let correctCount = 0;
    if (gQuizState.checked) {
      quizzes.forEach((q, idx) => {
        if (gQuizState.answers[idx] === q.answer) correctCount++;
      });
    }

    ws.innerHTML = `
      <div class="exam-wrap">
        <section class="grammar-hero">
          <div class="grammar-hero-top">
            <div>
              <h2>🎯 ${String(ch.id).padStart(2, "0")}장. ${escapeHtml(ch.title.ko)}</h2>
              <p class="${isCyr ? "cyrillic" : ""}">${escapeHtml(ch.title[lang] || ch.title.ko)} — TOPIK II</p>
            </div>
            ${
              gQuizState.checked
                ? `<span class="day-pill ${correctCount === quizzes.length ? "done" : ""}" style="font-size:14px; padding:6px 14px;">${correctCount} / ${quizzes.length}</span>`
                : ""
            }
          </div>
        </section>

        ${quizzes
          .map((q, idx) => {
            const picked = gQuizState.answers[idx];
            const typeLabel = q.type === "similar" ? t("gQuizTypeSimilar") : t("gQuizTypeBlank");
            return `
              <div class="exam-item">
                <div class="exam-head">
                  <span class="exam-qnum">Q${idx + 1}.</span>
                  <span class="pos-tag">${escapeHtml(typeLabel)}</span>
                </div>
                <div class="exam-passage">${q.q}</div>
                <div class="gquiz-opt-list">
                  ${q.options
                    .map((opt, oi) => {
                      let cls = "gquiz-opt";
                      if (gQuizState.checked) {
                        if (oi === q.answer) cls += " correct";
                        else if (picked === oi) cls += " wrong";
                      } else if (picked === oi) {
                        cls += " selected";
                      }
                      return `<button class="${cls}" data-gq="${idx}" data-go="${oi}" ${gQuizState.checked ? "disabled" : ""}>${oi + 1}. ${escapeHtml(opt)}</button>`;
                    })
                    .join("")}
                </div>
                ${
                  gQuizState.checked
                    ? `
                      <div class="exam-explain">
                        <strong style="color:${picked === q.answer ? "var(--success)" : "var(--danger)"};">
                          ${picked === q.answer ? "✓ 정답입니다!" : `✕ 정답: ${q.answer + 1}. ${escapeHtml(q.options[q.answer])}`}
                        </strong>
                        <div class="${isCyr ? "cyrillic" : ""}">${escapeHtml(q.explain[lang] || q.explain.ko)}</div>
                        ${lang !== "ko" ? `<div style="color:var(--text-muted); font-size:12px;">${escapeHtml(q.explain.ko)}</div>` : ""}
                      </div>
                    `
                    : ""
                }
              </div>
            `;
          })
          .join("")}

        <div style="display:flex; justify-content:center; gap:10px; margin-top:4px;">
          ${
            !gQuizState.checked
              ? `<button class="btn btn-primary" id="checkGQuizBtn">${escapeHtml(t("gQuizCheck"))}</button>`
              : `<button class="btn btn-primary" id="resetGQuizBtn">${escapeHtml(t("gQuizReset"))}</button>`
          }
        </div>
      </div>
    `;

    ws.querySelectorAll(".gquiz-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (gQuizState.checked) return;
        gQuizState.answers[Number(btn.dataset.gq)] = Number(btn.dataset.go);
        renderGrammarQuiz(ws, ch);
      });
    });

    const checkBtn = document.getElementById("checkGQuizBtn");
    if (checkBtn) {
      checkBtn.addEventListener("click", () => {
        gQuizState.checked = true;
        renderGrammarQuiz(ws, ch);
      });
    }
    const resetBtn = document.getElementById("resetGQuizBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        gQuizState = { answers: {}, checked: false };
        renderGrammarQuiz(ws, ch);
      });
    }
  }

  function renderGrammarBookmarks(ws) {
    const lang = state.uiLang || "ko";
    const isCyr = lang === "ru" || lang === "uk";
    const starred = getAllGrammarItems().filter((it) => state.grammarStarred[it.id]);

    if (!starred.length) {
      ws.innerHTML = `
        <div class="empty-state">
          <h3>${escapeHtml(t("gBookmarksEmpty"))}</h3>
          <p>${escapeHtml(t("gBookmarksEmptySub"))}</p>
        </div>
      `;
      return;
    }

    ws.innerHTML = `
      <div class="grammar-wrap">
        <section class="grammar-hero">
          <h2>${escapeHtml(t("gBookmarksTitle"))} (${starred.length})</h2>
        </section>
        ${starred
          .map(
            (it) => `
              <div class="grammar-card" style="cursor:pointer;" data-bmch="${it.chapterId}" data-bmid="${it.id}">
                <div class="grammar-card-head" style="margin-bottom:8px; padding-bottom:8px;">
                  <div class="grammar-pattern-row">
                    <span class="grammar-num">Ch.${String(it.chapterId).padStart(2, "0")}</span>
                    <span class="grammar-pattern">${escapeHtml(it.pattern)}</span>
                    <span class="pos-tag">${escapeHtml(it.level)}</span>
                  </div>
                  <button class="icon-btn starred bm-unstar" data-unstar="${it.id}" title="북마크 해제">★</button>
                </div>
                <div class="${isCyr ? "cyrillic" : ""}" style="font-size:14px; color:var(--text);">${escapeHtml(it.meaning[lang] || it.meaning.ko)}</div>
                <div style="font-size:12.5px; color:var(--text-muted); margin-top:4px;">• ${escapeHtml(it.examples[0].ko)}</div>
              </div>
            `
          )
          .join("")}
      </div>
    `;

    ws.querySelectorAll("[data-bmch]").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest(".bm-unstar")) return;
        jumpToGrammar(card.dataset.bmch, card.dataset.bmid);
      });
    });

    ws.querySelectorAll(".bm-unstar").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        delete state.grammarStarred[btn.dataset.unstar];
        saveState();
        renderSidebar();
        renderGrammarBookmarks(ws);
      });
    });
  }

  /* ==================== GLOBAL EVENTS ==================== */
  function openMobileSidebar() {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("backdrop").classList.add("show");
  }
  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("backdrop").classList.remove("show");
  }

  function initEvents() {
    document.getElementById("menuToggle").addEventListener("click", openMobileSidebar);
    document.getElementById("backdrop").addEventListener("click", closeMobileSidebar);

    document.getElementById("srsQuickBtn").addEventListener("click", () => {
      stopBackgroundTimers();
      state.mode = "srs";
      srsState.scope = "all";
      srsState.queue = [];
      saveState();
      closeMobileSidebar();
      renderAll();
    });

    document.getElementById("bookmarksQuickBtn").addEventListener("click", () => {
      stopBackgroundTimers();
      if (state.section === "grammar") {
        state.grammarMode = "bookmarks";
      } else {
        state.mode = "bookmarks";
      }
      saveState();
      closeMobileSidebar();
      renderAll();
    });

    document.querySelectorAll("#sectionSwitch .section-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopBackgroundTimers();
        state.section = btn.dataset.section;
        grammarJumpId = null;
        gQuizState = { answers: {}, checked: false };
        saveState();
        renderAll();
      });
    });

    document.querySelectorAll("#grammarTabs .mode-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        stopBackgroundTimers();
        state.grammarMode = tab.dataset.gmode;
        grammarJumpId = null;
        if (state.grammarMode === "quiz") gQuizState = { answers: {}, checked: false };
        saveState();
        renderTopbar();
        renderWorkspace();
      });
    });

    const gSearchInput = document.getElementById("grammarSidebarSearch");
    if (gSearchInput) {
      gSearchInput.addEventListener("input", () => {
        grammarSearch = gSearchInput.value;
        renderGrammarSidebarList();
      });
    }

    document.querySelectorAll("#phaseFilter .phase-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.phaseFilter = btn.dataset.phase;
        document.querySelectorAll("#phaseFilter .phase-btn").forEach((b) => b.classList.toggle("active", b === btn));
        saveState();
        renderSidebar();
      });
    });

    const uiLangBtn = document.getElementById("uiLangBtn");
    const uiLangMenu = document.getElementById("uiLangMenu");
    if (uiLangBtn && uiLangMenu) {
      uiLangBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = uiLangMenu.classList.toggle("open");
        uiLangBtn.setAttribute("aria-expanded", String(isOpen));
      });
    }

    document.getElementById("themeToggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyThemeAndLang();
      saveState();
      renderTopbar();
    });

    document.querySelectorAll("#modeTabs .mode-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        stopBackgroundTimers();
        state.mode = tab.dataset.mode;
        quizState.active = false;
        matchState.speedActive = false;
        if (state.mode === "srs") srsState.queue = [];
        saveState();
        renderTopbar();
        renderWorkspace();
      });
    });

    document.addEventListener("click", (e) => {
      const langMenu = document.getElementById("uiLangMenu");
      if (langMenu && langMenu.classList.contains("open") && !e.target.closest("#langDropdown")) {
        langMenu.classList.remove("open");
      }
      const pop = document.getElementById("wordPopover");
      if (!pop || !pop.classList.contains("show")) return;
      if (e.target.closest("#wordPopover") || e.target.closest(".reading-word")) return;
      hideWordPopover();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") hideWordPopover();
      if (state.mode !== "flashcard") return;
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        const stage = document.getElementById("fcStage");
        if (stage) stage.click();
      } else if (e.key === "ArrowRight") {
        const btn = document.getElementById("fcNext");
        if (btn) btn.click();
      } else if (e.key === "ArrowLeft") {
        const btn = document.getElementById("fcPrev");
        if (btn) btn.click();
      } else if (e.key === "1") {
        const btn = document.getElementById("fcAgain");
        if (btn) btn.click();
      } else if (e.key === "2") {
        const btn = document.getElementById("fcKnow");
        if (btn) btn.click();
      } else if (e.key.toLowerCase() === "a") {
        const card = fcState.list[fcState.index];
        if (card) playAudioKey(`${card.id}_w`);
      }
    });
  }

  function renderAll() {
    renderSidebar();
    renderTopbar();
    renderWorkspace();
  }

  initEvents();
  renderAll();
})();
