(function () {
  const STORAGE_KEY = "topik2_vocab_app_v2";
  const DAY_MS = 24 * 60 * 60 * 1000;

  const defaultState = {
    currentDay: 1,
    mode: "study",
    phaseFilter: "all",
    langs: { ko: true, en: true, ru: true, uk: true, ex: true },
    memorized: {},
    starred: {},
    srs: {}, // { wordId: { nextDue: ms, interval: days, reps: n } }
    writings: {},
    quizBest: {},
    speedBest: 0,
    streak: 1,
    lastStudyDate: null
  };

  let state = loadState();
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
  let writingWords = [];
  let autoPlay = { active: false, idx: 0, withEx: true, timerId: null };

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
        srs: saved.srs || {}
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
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2000);
  }

  function speakKorean(text, onEnd) {
    if (!("speechSynthesis" in window)) {
      showToast("이 브라우저에서는 음성 읽기를 지원하지 않습니다.");
      if (onEnd) onEnd();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ko-KR";
    utter.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const koVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ko"));
    if (koVoice) utter.voice = koVoice;
    if (onEnd) utter.onend = onEnd;
    window.speechSynthesis.speak(utter);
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
    const allWords = getAllLoadedWords();
    const memCount = allWords.filter((w) => state.memorized[w.id]).length;
    const pct = allWords.length ? Math.round((memCount / allWords.length) * 100) : 0;
    const dueCount = getDueSrsWords("all").length;

    document.getElementById("overallStats").textContent = `${memCount} / ${allWords.length}단어 (${pct}%)`;
    document.getElementById("overallBar").style.width = `${pct}%`;
    document.getElementById("streakPill").textContent = `🔥 ${state.streak || 1}일 연속`;
    document.getElementById("srsQuickBtn").textContent = `🔔 복습 ${dueCount}`;
    document.getElementById("srsTabBadge").textContent = dueCount;

    const listEl = document.getElementById("dayList");
    const filtered = window.TOPIK_CURRICULUM.filter((item) => {
      if (state.phaseFilter === "all") return true;
      return String(item.phase) === String(state.phaseFilter);
    });

    listEl.innerHTML = filtered
      .map((item) => {
        const data = getDayData(item.day);
        const isActive = item.day === state.currentDay;
        let pillHtml = `<span class="day-pill">준비중</span>`;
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
        writingWords = [];
        srsState.queue = [];
        saveState();
        closeMobileSidebar();
        renderAll();
      });
    });
  }

  function renderTopbar() {
    const meta = window.TOPIK_CURRICULUM.find((c) => c.day === state.currentDay);
    document.getElementById("currentDayTitle").textContent =
      `Day ${String(meta.day).padStart(2, "0")}. ${meta.title}`;
    document.getElementById("currentLevelTag").textContent = meta.level;

    document.querySelectorAll("#langBar .lang-chip").forEach((chip) => {
      chip.classList.toggle("active", !!state.langs[chip.dataset.lang]);
    });
    document.querySelectorAll("#modeTabs .mode-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.mode === state.mode);
    });
  }

  function renderWorkspace() {
    const ws = document.getElementById("workspace");
    const data = getDayData(state.currentDay);

    if (state.mode === "srs") {
      renderSrsMode(ws);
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

    speakKorean(w.word, () => {
      if (!autoPlay.active) return;
      if (autoPlay.withEx) {
        autoPlay.timerId = setTimeout(() => {
          if (!autoPlay.active) return;
          speakKorean(w.ex, () => {
            if (!autoPlay.active) return;
            autoPlay.timerId = setTimeout(() => {
              autoPlay.idx++;
              runAutoPlayStep(words);
            }, 1300);
          });
        }, 900);
      } else {
        autoPlay.timerId = setTimeout(() => {
          autoPlay.idx++;
          runAutoPlayStep(words);
        }, 1500);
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

    ws.innerHTML = `
      <div class="autoplay-bar">
        <div class="autoplay-info">
          <span>🎧</span>
          <span id="autoPlayStatus">${autoPlay.active ? "재생 중..." : "이동 중 자동 듣기 모드 (단어 + 예문 연속 재생)"}</span>
        </div>
        <div class="autoplay-controls">
          <button class="btn-dark ${autoPlay.withEx ? "active" : ""}" id="toggleAutoEx">예문 포함: ${autoPlay.withEx ? "ON" : "OFF"}</button>
          <button class="btn-dark active" id="autoPlayBtn">${autoPlay.active ? "⏹ 정지" : "▶ 전체 듣기 시작"}</button>
        </div>
      </div>

      <div class="controls-bar">
        <input type="text" class="search-box" id="searchInput" placeholder="단어 또는 뜻 검색 (한/EN/RU/UK)..." value="${escapeHtml(searchQuery)}" />
        <div class="filter-group">
          <button class="pill-btn ${statusFilter === "all" ? "active" : ""}" data-filter="all">전체 (${data.words.length})</button>
          <button class="pill-btn ${statusFilter === "unlearned" ? "active" : ""}" data-filter="unlearned">미암기</button>
          <button class="pill-btn ${statusFilter === "learned" ? "active" : ""}" data-filter="learned">암기완료</button>
          <button class="pill-btn ${statusFilter === "starred" ? "active" : ""}" data-filter="starred">⭐ 북마크</button>
        </div>
      </div>

      ${
        filtered.length === 0
          ? `<div class="empty-state"><h3>조건에 맞는 단어가 없습니다.</h3><p>검색어나 필터를 변경해 보세요.</p></div>`
          : `<div class="word-grid">
              ${filtered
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
                          <button class="icon-btn speak-word" data-text="${escapeHtml(w.word)}" title="발음 듣기">🔊</button>
                          <button class="icon-btn toggle-star ${isStar ? "starred" : ""}" data-id="${w.id}" title="북마크">★</button>
                          <button class="icon-btn toggle-mem ${isMem ? "checked" : ""}" data-id="${w.id}" title="암기 완료">✓</button>
                        </div>
                      </div>
                      <div class="meanings">
                        ${state.langs.ko ? `<div class="meaning-ko">${escapeHtml(w.ko)}</div>` : ""}
                        ${state.langs.en ? `<div class="meaning-row"><span class="lang-tag en">EN</span><span>${escapeHtml(w.en)}</span></div>` : ""}
                        ${state.langs.ru ? `<div class="meaning-row"><span class="lang-tag ru">RU</span><span>${escapeHtml(w.ru)}</span></div>` : ""}
                        ${state.langs.uk ? `<div class="meaning-row"><span class="lang-tag uk">UK</span><span>${escapeHtml(w.uk)}</span></div>` : ""}
                      </div>
                      ${
                        note
                          ? `<div class="syn-ant-row">
                               ${note.syn ? `<span class="syn-pill">유의어: ${escapeHtml(note.syn)}</span>` : ""}
                               ${note.ant ? `<span class="ant-pill">반의어: ${escapeHtml(note.ant)}</span>` : ""}
                             </div>`
                          : ""
                      }
                      ${
                        state.langs.ex
                          ? `<div class="example-box">
                               <span>${highlightWordInExample(w.ex, w.word)}</span>
                               <button class="icon-btn speak-word" data-text="${escapeHtml(w.ex)}" title="예문 듣기" style="flex-shrink:0;">▶</button>
                             </div>`
                          : ""
                      }
                    </article>
                  `;
                })
                .join("")}
            </div>`
      }

      ${
        data.collocations && data.collocations.length
          ? `<section class="collocation-box">
               <h3>🔗 오늘의 핵심 연어 (Collocations)</h3>
               <div class="collocation-list">
                 ${data.collocations.map((c) => `<span class="collocation-chip">${escapeHtml(c)}</span>`).join("")}
               </div>
             </section>`
          : ""
      }

      ${
        extra && extra.hanjaRoots && extra.hanjaRoots.length
          ? `<section class="collocation-box">
               <h3>🌱 한자어 어근 확장 (Word Family) — 뿌리 하나로 5단어 연결하기</h3>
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
        document.getElementById("autoPlayBtn").textContent = "⏹ 정지";
        runAutoPlayStep(filtered.length ? filtered : data.words);
      }
    });

    const searchInput = document.getElementById("searchInput");
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderStudyMode(ws, data);
      const nextInput = document.getElementById("searchInput");
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
      }
    });

    ws.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        statusFilter = btn.dataset.filter;
        renderStudyMode(ws, data);
      });
    });

    ws.querySelectorAll(".speak-word").forEach((btn) => {
      btn.addEventListener("click", () => speakKorean(btn.dataset.text));
    });

    ws.querySelectorAll(".toggle-mem").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        state.memorized[id] = !state.memorized[id];
        saveState();
        renderSidebar();
        renderStudyMode(ws, data);
      });
    });

    ws.querySelectorAll(".toggle-star").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        state.starred[id] = !state.starred[id];
        saveState();
        renderStudyMode(ws, data);
      });
    });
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
                ${state.langs.ru ? `<div class="meaning-row"><span class="lang-tag ru">RU</span><span>${escapeHtml(card.ru)}</span></div>` : ""}
                ${state.langs.uk ? `<div class="meaning-row"><span class="lang-tag uk">UK</span><span>${escapeHtml(card.uk)}</span></div>` : ""}
              </div>
              <div class="example-box" style="width:100%; text-align:left;">
                <span>${highlightWordInExample(card.ex, card.word)}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="srs-rate-grid">
          <button class="srs-btn again" data-days="0"><span>다시 보기</span><small>오늘 바로</small></button>
          <button class="srs-btn hard" data-days="1"><span>어려움</span><small>1일 뒤</small></button>
          <button class="srs-btn good" data-days="3"><span>보통</span><small>3일 뒤</small></button>
          <button class="srs-btn easy" data-days="7"><span>쉬움 ✓</span><small>7일 뒤</small></button>
        </div>
      </div>
    `;

    document.getElementById("srsStage").addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      srsState.flipped = !srsState.flipped;
      document.getElementById("srsCard").classList.toggle("flipped", srsState.flipped);
    });
    document.getElementById("srsSpeakBtn").addEventListener("click", () => speakKorean(card.word));
    document.getElementById("srsBackSpeak").addEventListener("click", () => speakKorean(card.ex));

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
            ${state.langs.ru ? `<div><b>RU:</b> ${escapeHtml(card.ru)}</div>` : ""}
            ${state.langs.uk ? `<div><b>UK:</b> ${escapeHtml(card.uk)}</div>` : ""}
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
        ${state.langs.ru ? `<div class="meaning-row"><span class="lang-tag ru">RU</span><span>${escapeHtml(card.ru)}</span></div>` : ""}
        ${state.langs.uk ? `<div class="meaning-row"><span class="lang-tag uk">UK</span><span>${escapeHtml(card.uk)}</span></div>` : ""}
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
    if (speakBtn) speakBtn.addEventListener("click", () => speakKorean(card.word));
    document.getElementById("fcBackSpeak").addEventListener("click", () => speakKorean(card.ex));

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
              <button class="btn btn-primary" id="startQuizBtn">퀴즈 시작하기 →</button>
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
      subHtml = `EN: ${escapeHtml(w.en)} · RU: ${escapeHtml(w.ru)} · UK: ${escapeHtml(w.uk)}<br/><span style="color:#334155;">예문: ${escapeHtml(makeClozeExample(w.ex, w.word))}</span>`;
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
      setTimeout(() => speakKorean(w.word), 150);
      document.getElementById("audioPromptBtn").addEventListener("click", () => speakKorean(w.word));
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
      document.getElementById("quizSpeakBtn").addEventListener("click", () => speakKorean(w.word));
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
            <button class="pill-btn ${matchState.subMode === "colloc" ? "active" : ""}" data-mmode="colloc">🔗 연어 짝짓기</button>
            <button class="pill-btn ${matchState.subMode === "speed" ? "active" : ""}" data-mmode="speed">⚡ 60초 스피드 매칭 (최고: ${state.speedBest}쌍)</button>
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
            speakKorean(`${pairs[rightIdx].left} ${pairs[rightIdx].right}`);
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
  function renderReadingMode(ws, data) {
    const extra = getExtraData(state.currentDay);
    const reading = extra && extra.miniReading;

    if (!reading) {
      ws.innerHTML = `<div class="empty-state"><h3>미니 독해 지문이 준비 중입니다.</h3></div>`;
      return;
    }

    let blankIdx = 0;
    const passageHtml = reading.segments
      .map((seg) => {
        if (typeof seg === "string") return escapeHtml(seg);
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

    ws.innerHTML = `
      <div class="reading-card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <span class="level-tag">TOPIK II 문맥 독해</span>
            <h2 style="font-size:20px; margin-top:6px;">📰 ${escapeHtml(reading.title)}</h2>
          </div>
          <button class="btn" id="readAllAudioBtn">🔊 지문 전체 듣기</button>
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
          <button class="btn btn-primary" id="checkReadingBtn">채점하기</button>
          <button class="btn" id="resetReadingBtn">다시 풀기</button>
        </div>
      </div>
    `;

    ws.querySelectorAll(".cloze-select").forEach((sel) => {
      sel.addEventListener("change", () => {
        readingAnswers[Number(sel.dataset.bidx)] = sel.value;
        readingChecked = false;
      });
    });

    document.getElementById("readAllAudioBtn").addEventListener("click", () => speakKorean(reading.fullText));
    document.getElementById("checkReadingBtn").addEventListener("click", () => {
      readingChecked = true;
      renderReadingMode(ws, data);
    });
    document.getElementById("resetReadingBtn").addEventListener("click", () => {
      readingAnswers = {};
      readingChecked = false;
      renderReadingMode(ws, data);
    });
  }

  /* ==================== 7. WRITING LAB MODE ==================== */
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
            <h2 style="font-size:18px;">📝 오늘의 한 줄 쓰기 미션 (3문장)</h2>
            <p style="font-size:13px; color:var(--text-muted);">아래 3개 어휘를 활용해 자기만의 문장을 작성하고 선생님께 제출해 보세요.</p>
          </div>
          <div class="filter-group">
            <button class="btn" id="rerollWordsBtn">🎲 다른 단어 3개 뽑기</button>
            <button class="btn btn-primary" id="copyWritingBtn">📋 작성 내용 복사</button>
          </div>
        </div>

        ${writingWords
          .map(
            (w, idx) => `
              <div class="writing-card">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <div>
                    <strong style="font-size:17px;">${idx + 1}. ${escapeHtml(w.word)}</strong>
                    <span class="pos-tag">${escapeHtml(w.pos)}</span>
                    <span style="font-size:13px; color:var(--text-muted); margin-left:6px;">${escapeHtml(w.ko)} (${escapeHtml(w.en)})</span>
                  </div>
                  <button class="icon-btn speak-word" data-text="${escapeHtml(w.word)}">🔊</button>
                </div>
                <div style="font-size:12.5px; color:var(--text-light); margin-top:4px;">참고 예문: ${escapeHtml(w.ex)}</div>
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
      btn.addEventListener("click", () => speakKorean(btn.dataset.text))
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

    document.querySelectorAll("#phaseFilter .phase-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.phaseFilter = btn.dataset.phase;
        document.querySelectorAll("#phaseFilter .phase-btn").forEach((b) => b.classList.toggle("active", b === btn));
        saveState();
        renderSidebar();
      });
    });

    document.querySelectorAll("#langBar .lang-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const lang = chip.dataset.lang;
        state.langs[lang] = !state.langs[lang];
        saveState();
        renderTopbar();
        renderWorkspace();
      });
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

    document.addEventListener("keydown", (e) => {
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
        if (card) speakKorean(card.word);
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
