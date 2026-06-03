(function () {
  "use strict";

  const STORAGE_KEY = "tabelline_best_percent";
  const STORAGE_SOUND = "tabelline_sound_on";

  const Sound = (function () {
    let ctx = null;
    let enabled = true;
    let unlocked = false;

    function loadPref() {
      const saved = localStorage.getItem(STORAGE_SOUND);
      if (saved === "0") enabled = false;
    }

    function savePref() {
      localStorage.setItem(STORAGE_SOUND, enabled ? "1" : "0");
    }

    function unlock() {
      if (!enabled) return;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!ctx) ctx = new Ctx();
      if (ctx.state === "suspended") ctx.resume();
      unlocked = true;
    }

    function tone(freq, duration, opts) {
      if (!enabled || !ctx || !unlocked) return;
      const o = opts || {};
      const t0 = ctx.currentTime + (o.delay || 0);
      const dur = duration;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = o.type || "sine";
      osc.frequency.setValueAtTime(freq, t0);
      if (o.slideTo) {
        osc.frequency.linearRampToValueAtTime(o.slideTo, t0 + dur * 0.7);
      }
      const vol = o.volume ?? 0.14;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    }

    function arpeggio(freqs, step, type, volume) {
      freqs.forEach((f, i) => {
        tone(f, step * 1.4, { delay: i * step, type, volume });
      });
    }

    return {
      init() {
        loadPref();
      },
      isEnabled() {
        return enabled;
      },
      setEnabled(on) {
        enabled = on;
        savePref();
        if (on) unlock();
      },
      unlock,
      tap() {
        tone(740, 0.07, { volume: 0.1 });
      },
      select() {
        tone(587, 0.08, { volume: 0.11 });
        tone(880, 0.1, { delay: 0.07, volume: 0.1 });
      },
      correct() {
        arpeggio([523, 659, 784, 1047], 0.09, "sine", 0.13);
      },
      wrong() {
        tone(392, 0.2, { type: "triangle", volume: 0.09, slideTo: 294 });
      },
      streak() {
        arpeggio([523, 659, 784, 988, 1175], 0.07, "sine", 0.14);
      },
      start() {
        arpeggio([392, 494, 587, 659, 784], 0.1, "sine", 0.12);
      },
      victory() {
        arpeggio([523, 659, 784, 1047, 1319], 0.12, "sine", 0.15);
        tone(1568, 0.35, { delay: 0.55, volume: 0.12 });
      },
      tick() {
        tone(520, 0.05, { volume: 0.06 });
      },
      whoosh() {
        tone(330, 0.15, { volume: 0.08, slideTo: 880, type: "sine" });
      },
      clockChime() {
        arpeggio([784, 988, 1175], 0.08, "sine", 0.11);
      },
      mathPop() {
        tone(880, 0.06, { volume: 0.1 });
        tone(1108, 0.08, { delay: 0.06, volume: 0.09 });
      },
    };
  })();

  const SOUND_CHECKBOXES = [
    { id: "sound-enabled", labelId: "sound-label", on: "🔊 Suoni magici attivi", off: "🔇 Suoni magici spenti" },
    { id: "sound-enabled-en", labelId: "sound-label-en", on: "🔊 Suoni attivi", off: "🔇 Suoni spenti" },
    { id: "sound-enabled-math", labelId: "sound-label-math", on: "🔊 Suoni attivi", off: "🔇 Suoni spenti" },
    { id: "sound-enabled-clock", labelId: "sound-label-clock", on: "🔊 Suoni attivi", off: "🔇 Suoni spenti" },
    { id: "sound-enabled-compare", labelId: "sound-label-compare", on: "🔊 Suoni attivi", off: "🔇 Suoni spenti" },
    { id: "sound-enabled-sequence", labelId: "sound-label-sequence", on: "🔊 Suoni attivi", off: "🔇 Suoni spenti" },
    { id: "sound-enabled-memory", labelId: "sound-label-memory", on: "🔊 Suoni attivi", off: "🔇 Suoni spenti" },
    { id: "sound-enabled-wordproblems", labelId: "sound-label-wordproblems", on: "🔊 Suoni attivi", off: "🔇 Suoni spenti" },
  ];

  function syncAllSoundCheckboxes() {
    const on = Sound.isEnabled();
    SOUND_CHECKBOXES.forEach(({ id, labelId, on: onText, off: offText }) => {
      const cb = $(id);
      const label = $(labelId);
      if (cb) cb.checked = on;
      if (label) label.textContent = on ? onText : offText;
    });
  }

  function bindSoundCheckbox(checkboxId) {
    const cb = $(checkboxId);
    if (!cb) return;
    cb.addEventListener("change", () => {
      Sound.setEnabled(cb.checked);
      syncAllSoundCheckboxes();
      if (cb.checked) {
        Sound.unlock();
        Sound.tap();
      }
    });
  }

  function initAllSoundUI() {
    SOUND_CHECKBOXES.forEach(({ id }) => bindSoundCheckbox(id));
    syncAllSoundCheckboxes();
    const unlockOnce = () => Sound.unlock();
    document.body.addEventListener("pointerdown", unlockOnce, { passive: true });
    document.body.addEventListener("keydown", unlockOnce);
  }

  const POSITIVE_MSGS = [
    "Brava! Il tuo unicorno è orgoglioso! 🦄✨",
    "Magico! Sei una campionessa delle tabelline! ⭐",
    "Wow! Galoppi verso la vittoria! 🐴💫",
    "Fantastico! Brillichi come una stella! ✨",
    "Super! Anche i cavalli applaudono! 🐴👏",
    "Che talento! Continua così, principessa! 👑",
  ];

  const ENCOURAGE_MSGS = [
    "Quasi! Il tuo unicorno ti fa un abbraccio — riprova! 🦄💕",
    "Non ti preoccupare! Al prossimo colpo volerai alto! 🐴",
    "Brava per aver provato! La magia è dietro l'angolo! ✨",
    "Ogni errore ti rende più forte — andiamo! 🌈",
  ];

  const STREAK_MSGS = {
    3: "Serie da 3! Il cavallo scalza! 🐴🔥",
    5: "5 di fila! Unicorno in volo! 🦄🌈",
    7: "7 magici! Sei imbattibile! ✨👑",
  };

  const CONFETTI_EMOJI = ["✨", "⭐", "🦄", "🌈", "💖", "🐴", "💫", "🌟"];
  const WIN_BURST = ["🦄", "✨", "⭐", "🌈", "💖", "👑"];

  let mode = "mixed";
  let timerEnabled = false;
  let correct = 0;
  let wrong = 0;
  let streak = 0;
  let currentQuestion = null;
  let answered = false;
  let timerId = null;
  let secondsLeft = 60;

  const $ = (id) => document.getElementById(id);
  const mascot = $("mascot");
  const fxLayer = $("fx-layer");
  const streakBox = $("streak-box");
  const streakIcon = $("streak-icon");

  const screens = {
    home: $("screen-tabelline-home"),
    game: $("screen-game"),
    summary: $("screen-summary"),
  };

  function showScreen(name) {
    hideAllScreens();
    setActiveHeader("tabelline");
    screens[name].classList.add("active");
    if (name === "summary") {
      burstParticles(WIN_BURST, 40, true);
      Sound.victory();
    }
  }

  function playTap() {
    Sound.unlock();
    Sound.tap();
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function burstParticles(emojis, count, bigCelebration) {
    const layer = fxLayer;
    const spread = bigCelebration ? 280 : 160;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "particle";
      p.textContent = emojis[randomInt(0, emojis.length - 1)];
      const startX = 50 + (Math.random() - 0.5) * (bigCelebration ? 60 : 30);
      const startY = bigCelebration ? 40 + Math.random() * 20 : 45 + Math.random() * 15;
      p.style.left = `${startX}%`;
      p.style.top = `${startY}%`;
      p.style.fontSize = bigCelebration
        ? `${1 + Math.random() * 1.2}rem`
        : `${0.9 + Math.random() * 0.8}rem`;
      const angle = Math.random() * Math.PI * 2;
      const dist = spread * (0.5 + Math.random() * 0.5);
      p.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--ty", `${Math.sin(angle) * dist - 80}px`);
      layer.appendChild(p);
      setTimeout(() => p.remove(), 1300);
    }
  }

  function mascotReact(kind) {
    mascot.classList.remove("happy", "sad", "gallop");
    void mascot.offsetWidth;
    mascot.classList.add(kind);
  }

  function popStat(id) {
    const el = document.getElementById(id)?.closest(".stat");
    if (!el) return;
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  }

  function updateStreakVisual() {
    if (streak >= 3) {
      streakBox.classList.add("on-fire");
      streakIcon.textContent = streak >= 5 ? "🦄" : "🐴";
    } else {
      streakBox.classList.remove("on-fire");
      streakIcon.textContent = "🐴";
    }
  }

  function buildTableGrid() {
    const grid = $("table-grid");
    for (let n = 1; n <= 10; n++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "table-btn";
      btn.textContent = String(n);
      btn.dataset.value = String(n);
      btn.addEventListener("click", () => {
        Sound.unlock();
        Sound.select();
        selectTable(n);
      });
      grid.appendChild(btn);
    }

    document
      .querySelector('input[name="table-mode"][value="mixed"]')
      .addEventListener("change", () => {
        if (document.querySelector('input[name="table-mode"][value="mixed"]').checked) {
          mode = "mixed";
          document.querySelectorAll(".table-btn").forEach((b) => b.classList.remove("selected"));
          Sound.unlock();
          Sound.select();
        }
      });
  }

  function selectTable(n) {
    mode = n;
    document.querySelector('input[name="table-mode"][value="mixed"]').checked = false;
    document.querySelectorAll(".table-btn").forEach((b) => {
      b.classList.toggle("selected", Number(b.dataset.value) === n);
    });
  }

  function pickOperands() {
    let a;
    let b;
    if (mode === "mixed") {
      a = randomInt(1, 10);
      b = randomInt(1, 10);
    } else {
      a = mode;
      b = randomInt(1, 10);
    }
    return { a, b, answer: a * b };
  }

  function wrongAnswers(correctAnswer) {
    const set = new Set([correctAnswer]);
    while (set.size < 4) {
      let w = correctAnswer + randomInt(-12, 12);
      if (w < 0) w = randomInt(1, 100);
      if (w !== correctAnswer && w >= 0) set.add(w);
    }
    return Array.from(set).sort(() => Math.random() - 0.5);
  }

  function newQuestion() {
    answered = false;
    $("feedback").textContent = "";
    $("feedback").className = "feedback";
    $("question-card").classList.remove("flash-correct", "flash-wrong");
    $("btn-next").disabled = true;

    currentQuestion = pickOperands();
    const { a, b } = currentQuestion;
    $("question-text").textContent = `${a} × ${b} = ?`;

    const options = wrongAnswers(currentQuestion.answer);
    const container = $("answers");
    container.innerHTML = "";

    options.forEach((value, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "answer-btn";
      btn.textContent = String(value);
      btn.style.animationDelay = `${i * 0.05}s`;
      btn.style.animation = "screenIn 0.4s cubic-bezier(0.34, 1.2, 0.64, 1) backwards";
      btn.addEventListener("click", () => {
        Sound.unlock();
        onAnswer(btn, value);
      });
      container.appendChild(btn);
    });
  }

  function onAnswer(btn, value) {
    if (answered) return;
    answered = true;

    const isCorrect = value === currentQuestion.answer;
    const allBtns = $("answers").querySelectorAll(".answer-btn");

    allBtns.forEach((b) => {
      b.disabled = true;
      const v = Number(b.textContent);
      if (v === currentQuestion.answer) b.classList.add("reveal-correct");
    });

    if (isCorrect) {
      correct++;
      streak++;
      btn.classList.add("correct-pick");
      $("feedback").textContent = POSITIVE_MSGS[randomInt(0, POSITIVE_MSGS.length - 1)];
      $("feedback").className = "feedback ok";
      $("question-card").classList.add("flash-correct");
      mascotReact("happy");
      burstParticles(CONFETTI_EMOJI, 18, false);
      popStat("stat-correct");
      popStat("stat-streak");
      Sound.correct();

      if (STREAK_MSGS[streak]) {
        $("feedback").textContent = STREAK_MSGS[streak];
        mascotReact("gallop");
        burstParticles(["🦄", "🐴", "🔥", "⭐"], 24, false);
        Sound.streak();
      }
    } else {
      wrong++;
      streak = 0;
      btn.classList.add("wrong-pick");
      $("feedback").textContent =
        `Quasi maga! La risposta giusta era ${currentQuestion.answer}. 🦄`;
      $("feedback").className = "feedback ko";
      $("question-card").classList.add("flash-wrong");
      mascotReact("sad");
      popStat("stat-wrong");
      Sound.wrong();
    }

    updateStreakVisual();
    updateStats();
    $("btn-next").disabled = false;
  }

  function updateStats() {
    $("stat-correct").textContent = String(correct);
    $("stat-wrong").textContent = String(wrong);
    $("stat-streak").textContent = String(streak);
  }

  function getPercent() {
    const total = correct + wrong;
    return total === 0 ? 0 : Math.round((correct / total) * 100);
  }

  function getMotivation(percent) {
    if (percent >= 90) return "Sei una principessa delle tabelline! Il regno degli unicorni ti festeggia! 🦄👑";
    if (percent >= 70) return "Bravissima! I cavalli galoppano felici per te! 🐴✨";
    if (percent >= 50) return "Ottimo viaggio! Ancora un po' di magia e sarai perfetta! 🌈";
    return ENCOURAGE_MSGS[randomInt(0, ENCOURAGE_MSGS.length - 1)];
  }

  function loadBestScore() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? Number(raw) : null;
  }

  function saveBestIfNeeded(percent) {
    const prev = loadBestScore();
    if (prev === null || percent > prev) {
      localStorage.setItem(STORAGE_KEY, String(percent));
      return true;
    }
    return false;
  }

  function formatBestLabel() {
    const best = loadBestScore();
    if (best === null) return "";
    return `Il tuo record magico: ${best}%`;
  }

  function updateBestScoreUI() {
    const text = formatBestLabel();
    const home = $("best-score-home");
    const sum = $("best-score-summary");
    if (text) {
      home.textContent = text;
      home.hidden = false;
      sum.textContent = text;
      sum.hidden = false;
    }
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    secondsLeft = 60;
    $("stat-timer").textContent = "60";
    $("timer-wrap").hidden = false;
    timerId = setInterval(() => {
      secondsLeft--;
      $("stat-timer").textContent = String(secondsLeft);
      if (secondsLeft <= 10) {
        $("timer-wrap").classList.add("on-fire");
      }
      if (secondsLeft <= 5 && secondsLeft > 0) {
        Sound.tick();
      }
      if (secondsLeft <= 0) {
        $("timer-wrap").classList.remove("on-fire");
        stopTimer();
        endGame();
      }
    }, 1000);
  }

  function resetGameState() {
    correct = 0;
    wrong = 0;
    streak = 0;
    answered = false;
    streakBox.classList.remove("on-fire");
    $("timer-wrap").classList.remove("on-fire");
    updateStreakVisual();
    updateStats();
  }

  function startGame() {
    const mixedRadio = document.querySelector('input[name="table-mode"][value="mixed"]');
    if (mixedRadio.checked) mode = "mixed";

    timerEnabled = $("timer-enabled").checked;
    resetGameState();
    Sound.unlock();
    Sound.start();
    mascotReact("gallop");
    burstParticles(["🦄", "✨", "🌈"], 12, false);
    showScreen("game");
    $("timer-wrap").hidden = !timerEnabled;
    if (timerEnabled) startTimer();
    else stopTimer();
    newQuestion();
  }

  function endGame() {
    stopTimer();
    const percent = getPercent();
    const isNewBest = saveBestIfNeeded(percent);

    $("sum-correct").textContent = String(correct);
    $("sum-wrong").textContent = String(wrong);
    $("sum-percent").textContent = String(percent);
    let msg = getMotivation(percent);
    if (isNewBest && percent > 0) msg += " 🏆 Nuovo record magico!";
    $("sum-motivation").textContent = msg;
    updateBestScoreUI();
    mascotReact("happy");
    showScreen("summary");
  }

  function restartSameSession() {
    resetGameState();
    showScreen("game");
    $("timer-wrap").hidden = !timerEnabled;
    if (timerEnabled) startTimer();
    else stopTimer();
    newQuestion();
  }

  $("btn-start").addEventListener("click", startGame);
  $("btn-next").addEventListener("click", () => {
    playTap();
    Sound.whoosh();
    newQuestion();
  });
  $("btn-restart").addEventListener("click", () => {
    playTap();
    restartSameSession();
  });
  $("btn-home").addEventListener("click", () => {
    playTap();
    stopTimer();
    showScreen("home");
  });
  $("btn-play-again").addEventListener("click", () => {
    playTap();
    restartSameSession();
  });
  $("btn-summary-home").addEventListener("click", () => {
    playTap();
    showScreen("home");
  });

  /* ========== HUB (piattaforma) ========== */
  const STORAGE_ENGLISH = "english_best_percent";

  function hideAllScreens() {
    document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
  }

  const AppState = {
    currentGame: "hub",
    currentMode: null,
    currentLevel: null,
  };

  const HEADER_IDS = {
    hub: "header-hub",
    tabelline: "header-tabelline",
    english: "header-english",
    math: "header-math",
    clock: "header-clock",
    compare: "header-compare",
    sequence: "header-sequence",
    memory: "header-memory",
    wordproblems: "header-wordproblems",
  };

  function setActiveHeader(which) {
    Object.entries(HEADER_IDS).forEach(([key, id]) => {
      $(id).hidden = which !== key;
    });
    AppState.currentGame = which;
  }

  function buildUniqueOptions(correct, pickWrong, maxTries = 80) {
    const pool = new Set([correct]);
    let tries = 0;
    while (pool.size < 4 && tries < maxTries) {
      const w = pickWrong();
      if (w !== correct && w !== undefined && w !== null) pool.add(w);
      tries++;
    }
    while (pool.size < 4) {
      const w = correct + randomInt(-10, 10);
      if (w !== correct) pool.add(w);
    }
    return Array.from(pool).sort(() => Math.random() - 0.5);
  }

  function showHome() {
    hideAllScreens();
    $("screen-hub").classList.add("active");
    setActiveHeader("hub");
  }

  function openTimesTablesGame() {
    Sound.unlock();
    Sound.select();
    hideAllScreens();
    setActiveHeader("tabelline");
    screens.home.classList.add("active");
  }

  /* ========== INGLESE ========== */
  const VOCABULARY = [
    { en: "dog", it: "cane", category: "Animali" },
    { en: "cat", it: "gatto", category: "Animali" },
    { en: "bird", it: "uccello", category: "Animali" },
    { en: "fish", it: "pesce", category: "Animali" },
    { en: "horse", it: "cavallo", category: "Animali" },
    { en: "cow", it: "mucca", category: "Animali" },
    { en: "pig", it: "maiale", category: "Animali" },
    { en: "sheep", it: "pecora", category: "Animali" },
    { en: "chicken", it: "gallina", category: "Animali" },
    { en: "duck", it: "anatra", category: "Animali" },
    { en: "rabbit", it: "coniglio", category: "Animali" },
    { en: "mouse", it: "topo", category: "Animali" },
    { en: "bear", it: "orso", category: "Animali" },
    { en: "lion", it: "leone", category: "Animali" },
    { en: "frog", it: "rana", category: "Animali" },
    { en: "red", it: "rosso", category: "Colori" },
    { en: "blue", it: "blu", category: "Colori" },
    { en: "green", it: "verde", category: "Colori" },
    { en: "yellow", it: "giallo", category: "Colori" },
    { en: "black", it: "nero", category: "Colori" },
    { en: "white", it: "bianco", category: "Colori" },
    { en: "orange", it: "arancione", category: "Colori" },
    { en: "pink", it: "rosa", category: "Colori" },
    { en: "brown", it: "marrone", category: "Colori" },
    { en: "one", it: "uno", category: "Numeri" },
    { en: "two", it: "due", category: "Numeri" },
    { en: "three", it: "tre", category: "Numeri" },
    { en: "four", it: "quattro", category: "Numeri" },
    { en: "five", it: "cinque", category: "Numeri" },
    { en: "six", it: "sei", category: "Numeri" },
    { en: "seven", it: "sette", category: "Numeri" },
    { en: "eight", it: "otto", category: "Numeri" },
    { en: "nine", it: "nove", category: "Numeri" },
    { en: "ten", it: "dieci", category: "Numeri" },
    { en: "eleven", it: "undici", category: "Numeri" },
    { en: "twelve", it: "dodici", category: "Numeri" },
    { en: "twenty", it: "venti", category: "Numeri" },
    { en: "mother", it: "mamma", category: "Famiglia" },
    { en: "father", it: "papà", category: "Famiglia" },
    { en: "sister", it: "sorella", category: "Famiglia" },
    { en: "brother", it: "fratello", category: "Famiglia" },
    { en: "baby", it: "bebè", category: "Famiglia" },
    { en: "grandma", it: "nonna", category: "Famiglia" },
    { en: "grandpa", it: "nonno", category: "Famiglia" },
    { en: "family", it: "famiglia", category: "Famiglia" },
    { en: "friend", it: "amico", category: "Famiglia" },
    { en: "school", it: "scuola", category: "Scuola" },
    { en: "book", it: "libro", category: "Scuola" },
    { en: "pen", it: "penna", category: "Scuola" },
    { en: "pencil", it: "matita", category: "Scuola" },
    { en: "desk", it: "banco", category: "Scuola" },
    { en: "chair", it: "sedia", category: "Scuola" },
    { en: "teacher", it: "maestra", category: "Scuola" },
    { en: "class", it: "classe", category: "Scuola" },
    { en: "homework", it: "compiti", category: "Scuola" },
    { en: "ruler", it: "righello", category: "Scuola" },
    { en: "rubber", it: "gomma", category: "Scuola" },
    { en: "house", it: "casa", category: "Casa" },
    { en: "door", it: "porta", category: "Casa" },
    { en: "window", it: "finestra", category: "Casa" },
    { en: "table", it: "tavolo", category: "Casa" },
    { en: "bed", it: "letto", category: "Casa" },
    { en: "room", it: "stanza", category: "Casa" },
    { en: "kitchen", it: "cucina", category: "Casa" },
    { en: "bathroom", it: "bagno", category: "Casa" },
    { en: "garden", it: "giardino", category: "Casa" },
    { en: "lamp", it: "lampada", category: "Casa" },
    { en: "apple", it: "mela", category: "Cibo" },
    { en: "bread", it: "pane", category: "Cibo" },
    { en: "milk", it: "latte", category: "Cibo" },
    { en: "water", it: "acqua", category: "Cibo" },
    { en: "juice", it: "succo", category: "Cibo" },
    { en: "banana", it: "banana", category: "Cibo" },
    { en: "orange", it: "arancia", category: "Cibo" },
    { en: "egg", it: "uovo", category: "Cibo" },
    { en: "cheese", it: "formaggio", category: "Cibo" },
    { en: "pizza", it: "pizza", category: "Cibo" },
    { en: "cake", it: "torta", category: "Cibo" },
    { en: "ice cream", it: "gelato", category: "Cibo" },
    { en: "hand", it: "mano", category: "Corpo" },
    { en: "foot", it: "piede", category: "Corpo" },
    { en: "eye", it: "occhio", category: "Corpo" },
    { en: "nose", it: "naso", category: "Corpo" },
    { en: "mouth", it: "bocca", category: "Corpo" },
    { en: "ear", it: "orecchio", category: "Corpo" },
    { en: "head", it: "testa", category: "Corpo" },
    { en: "arm", it: "braccio", category: "Corpo" },
    { en: "leg", it: "gamba", category: "Corpo" },
    { en: "hair", it: "capelli", category: "Corpo" },
    { en: "shirt", it: "maglietta", category: "Vestiti" },
    { en: "dress", it: "vestito", category: "Vestiti" },
    { en: "skirt", it: "gonna", category: "Vestiti" },
    { en: "trousers", it: "pantaloni", category: "Vestiti" },
    { en: "shoes", it: "scarpe", category: "Vestiti" },
    { en: "socks", it: "calzini", category: "Vestiti" },
    { en: "hat", it: "cappello", category: "Vestiti" },
    { en: "coat", it: "cappotto", category: "Vestiti" },
    { en: "ball", it: "palla", category: "Giochi" },
    { en: "doll", it: "bambola", category: "Giochi" },
    { en: "toy", it: "giocattolo", category: "Giochi" },
    { en: "game", it: "gioco", category: "Giochi" },
    { en: "bike", it: "bicicletta", category: "Giochi" },
    { en: "kite", it: "aquilone", category: "Giochi" },
    { en: "puzzle", it: "puzzle", category: "Giochi" },
    { en: "tree", it: "albero", category: "Natura" },
    { en: "flower", it: "fiore", category: "Natura" },
    { en: "sun", it: "sole", category: "Natura" },
    { en: "moon", it: "luna", category: "Natura" },
    { en: "star", it: "stella", category: "Natura" },
    { en: "rain", it: "pioggia", category: "Natura" },
    { en: "snow", it: "neve", category: "Natura" },
    { en: "sea", it: "mare", category: "Natura" },
    { en: "mountain", it: "montagna", category: "Natura" },
    { en: "river", it: "fiume", category: "Natura" },
    { en: "grass", it: "erba", category: "Natura" },
    { en: "Monday", it: "lunedì", category: "Giorni e tempo" },
    { en: "Tuesday", it: "martedì", category: "Giorni e tempo" },
    { en: "Wednesday", it: "mercoledì", category: "Giorni e tempo" },
    { en: "Thursday", it: "giovedì", category: "Giorni e tempo" },
    { en: "Friday", it: "venerdì", category: "Giorni e tempo" },
    { en: "Saturday", it: "sabato", category: "Giorni e tempo" },
    { en: "Sunday", it: "domenica", category: "Giorni e tempo" },
    { en: "today", it: "oggi", category: "Giorni e tempo" },
    { en: "tomorrow", it: "domani", category: "Giorni e tempo" },
    { en: "morning", it: "mattina", category: "Giorni e tempo" },
    { en: "night", it: "notte", category: "Giorni e tempo" },
    { en: "run", it: "correre", category: "Verbi semplici" },
    { en: "eat", it: "mangiare", category: "Verbi semplici" },
    { en: "sleep", it: "dormire", category: "Verbi semplici" },
    { en: "play", it: "giocare", category: "Verbi semplici" },
    { en: "read", it: "leggere", category: "Verbi semplici" },
    { en: "write", it: "scrivere", category: "Verbi semplici" },
    { en: "walk", it: "camminare", category: "Verbi semplici" },
    { en: "jump", it: "saltare", category: "Verbi semplici" },
    { en: "sing", it: "cantare", category: "Verbi semplici" },
    { en: "dance", it: "ballare", category: "Verbi semplici" },
    { en: "draw", it: "disegnare", category: "Verbi semplici" },
    { en: "swim", it: "nuotare", category: "Verbi semplici" },
    { en: "listen", it: "ascoltare", category: "Verbi semplici" },
    { en: "big", it: "grande", category: "Aggettivi semplici" },
    { en: "small", it: "piccolo", category: "Aggettivi semplici" },
    { en: "happy", it: "felice", category: "Aggettivi semplici" },
    { en: "sad", it: "triste", category: "Aggettivi semplici" },
    { en: "good", it: "buono", category: "Aggettivi semplici" },
    { en: "bad", it: "cattivo", category: "Aggettivi semplici" },
    { en: "new", it: "nuovo", category: "Aggettivi semplici" },
    { en: "old", it: "vecchio", category: "Aggettivi semplici" },
    { en: "hot", it: "caldo", category: "Aggettivi semplici" },
    { en: "cold", it: "freddo", category: "Aggettivi semplici" },
    { en: "fast", it: "veloce", category: "Aggettivi semplici" },
    { en: "slow", it: "lento", category: "Aggettivi semplici" },
    { en: "beautiful", it: "bello", category: "Aggettivi semplici" },
  ];

  const EN_BURST = ["🎉", "⭐", "🌍", "✨"];

  let englishMode = "en-it";
  let englishDirection = "en-it";
  let enCorrect = 0;
  let enWrong = 0;
  let enStreak = 0;
  let enAnswered = false;
  let enCurrent = null;

  function capitalize(str) {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function showEnglishScreen(id) {
    hideAllScreens();
    setActiveHeader("english");
    $(id).classList.add("active");
  }

  function showEnglishSetup() {
    showEnglishScreen("screen-english-setup");
    updateEnglishBestUI();
    syncEnglishSoundCheckbox();
  }

  function getEnglishModeFromUI() {
    const r = document.querySelector('input[name="english-mode"]:checked');
    return r ? r.value : "en-it";
  }

  function resolveEnglishDirection() {
    if (englishMode === "mixed") {
      return Math.random() < 0.5 ? "en-it" : "it-en";
    }
    return englishMode;
  }

  function pickRandomWord() {
    return VOCABULARY[randomInt(0, VOCABULARY.length - 1)];
  }

  function buildEnglishOptions(word, direction) {
    const correctLabel =
      direction === "en-it" ? capitalize(word.it) : capitalize(word.en);
    const pool = new Set([correctLabel]);
    const shuffled = [...VOCABULARY].sort(() => Math.random() - 0.5);
    for (const w of shuffled) {
      if (w === word) continue;
      const label = direction === "en-it" ? capitalize(w.it) : capitalize(w.en);
      if (label !== correctLabel) pool.add(label);
      if (pool.size >= 4) break;
    }
    while (pool.size < 4) {
      const w = pickRandomWord();
      const label = direction === "en-it" ? capitalize(w.it) : capitalize(w.en);
      if (label !== correctLabel) pool.add(label);
    }
    return {
      correctLabel,
      options: Array.from(pool).sort(() => Math.random() - 0.5),
    };
  }

  function generateEnglishQuestion() {
    enAnswered = false;
    $("en-feedback").textContent = "";
    $("en-feedback").className = "feedback";
    $("en-question-card").classList.remove("flash-correct", "flash-wrong");
    $("en-btn-next").disabled = true;

    englishDirection = resolveEnglishDirection();
    enCurrent = pickRandomWord();

    const prompt =
      englishDirection === "en-it"
        ? capitalize(enCurrent.en)
        : capitalize(enCurrent.it);
    $("en-question-text").textContent = prompt;
    $("en-direction-hint").textContent =
      englishDirection === "en-it"
        ? "🇬🇧 → 🇮🇹 Traduci in italiano"
        : "🇮🇹 → 🇬🇧 Traduci in inglese";

    const { correctLabel, options } = buildEnglishOptions(enCurrent, englishDirection);
    enCurrent.correctLabel = correctLabel;

    const container = $("en-answers");
    container.innerHTML = "";
    options.forEach((label, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "answer-btn";
      btn.textContent = label;
      btn.style.animationDelay = `${i * 0.05}s`;
      btn.style.animation = "screenIn 0.4s cubic-bezier(0.34, 1.2, 0.64, 1) backwards";
      btn.addEventListener("click", () => {
        Sound.unlock();
        checkEnglishAnswer(btn, label);
      });
      container.appendChild(btn);
    });
  }

  function checkEnglishAnswer(btn, label) {
    if (enAnswered) return;
    enAnswered = true;

    const isCorrect = label === enCurrent.correctLabel;
    const allBtns = $("en-answers").querySelectorAll(".answer-btn");

    allBtns.forEach((b) => {
      b.disabled = true;
      if (b.textContent === enCurrent.correctLabel) b.classList.add("reveal-correct");
    });

    if (isCorrect) {
      enCorrect++;
      enStreak++;
      btn.classList.add("correct-pick");
      $("en-feedback").textContent = "Bravissima! 🎉";
      $("en-feedback").className = "feedback ok";
      $("en-question-card").classList.add("flash-correct");
      burstParticles(EN_BURST, 14, false);
      Sound.correct();
      popStat("en-stat-correct");
      popStat("en-stat-streak");
      if (enStreak >= 3) $("en-streak-box").classList.add("on-fire");
    } else {
      enWrong++;
      enStreak = 0;
      $("en-streak-box").classList.remove("on-fire");
      btn.classList.add("wrong-pick");
      $("en-feedback").textContent =
        `Quasi! La risposta giusta era ${enCurrent.correctLabel}.`;
      $("en-feedback").className = "feedback ko";
      $("en-question-card").classList.add("flash-wrong");
      Sound.wrong();
      popStat("en-stat-wrong");
    }

    updateEnglishScore();
    saveEnglishBestIfNeeded();
    $("en-btn-next").disabled = false;
  }

  function updateEnglishScore() {
    $("en-stat-correct").textContent = String(enCorrect);
    $("en-stat-wrong").textContent = String(enWrong);
    $("en-stat-streak").textContent = String(enStreak);
  }

  function getEnglishPercent() {
    const total = enCorrect + enWrong;
    return total === 0 ? 0 : Math.round((enCorrect / total) * 100);
  }

  function loadEnglishBest() {
    const raw = localStorage.getItem(STORAGE_ENGLISH);
    return raw ? Number(raw) : null;
  }

  function saveEnglishBestIfNeeded() {
    const percent = getEnglishPercent();
    const prev = loadEnglishBest();
    if (prev === null || percent > prev) {
      localStorage.setItem(STORAGE_ENGLISH, String(percent));
      updateEnglishBestUI();
      return true;
    }
    return false;
  }

  function updateEnglishBestUI() {
    const best = loadEnglishBest();
    const el = $("en-best-score-setup");
    if (best === null) {
      el.hidden = true;
      return;
    }
    el.textContent = `Il tuo record inglese: ${best}%`;
    el.hidden = false;
  }

  function resetEnglishGame() {
    enCorrect = 0;
    enWrong = 0;
    enStreak = 0;
    enAnswered = false;
    $("en-streak-box").classList.remove("on-fire");
    updateEnglishScore();
  }

  function startEnglishGame() {
    englishMode = getEnglishModeFromUI();
    resetEnglishGame();
    Sound.unlock();
    Sound.start();
    showEnglishScreen("screen-english-game");
    generateEnglishQuestion();
  }

  function syncEnglishSoundCheckbox() {
    syncAllSoundCheckboxes();
  }

  function initEnglish() {
    $("btn-open-english").addEventListener("click", () => {
      Sound.unlock();
      Sound.select();
      showEnglishSetup();
    });
    $("btn-english-start").addEventListener("click", startEnglishGame);
    $("btn-english-to-hub").addEventListener("click", () => {
      playTap();
      showHome();
    });
    $("en-btn-next").addEventListener("click", () => {
      playTap();
      Sound.whoosh();
      generateEnglishQuestion();
    });
    $("en-btn-restart").addEventListener("click", () => {
      playTap();
      resetEnglishGame();
      generateEnglishQuestion();
    });
    $("en-btn-setup").addEventListener("click", () => {
      playTap();
      showEnglishSetup();
    });
    updateEnglishBestUI();
  }

  $("btn-open-tabelline").addEventListener("click", openTimesTablesGame);
  $("btn-tabelline-to-hub").addEventListener("click", () => {
    playTap();
    stopTimer();
    showHome();
  });

  /* ========== CALCOLI (addizioni / sottrazioni) ========== */
  const STORAGE_MATH = "math_best_percent";
  const MATH_BURST = ["🎉", "➕", "⭐"];

  let mathMode = "add";
  let mathLevel = "easy";
  let mathCorrect = 0;
  let mathWrong = 0;
  let mathStreak = 0;
  let mathAnswered = false;
  let mathCurrent = null;

  const MATH_LEVEL_MAX = { easy: 20, medium: 50, hard: 100 };

  function showMathScreen(id) {
    hideAllScreens();
    setActiveHeader("math");
    $(id).classList.add("active");
  }

  function showMathSetup() {
    showMathScreen("screen-math-setup");
    updateMathBestUI();
    syncAllSoundCheckboxes();
  }

  function getMathModeFromUI() {
    const r = document.querySelector('input[name="math-mode"]:checked');
    return r ? r.value : "add";
  }

  function getMathLevelFromUI() {
    const r = document.querySelector('input[name="math-level"]:checked');
    return r ? r.value : "easy";
  }

  function resolveMathOp() {
    if (mathMode === "mixed") return Math.random() < 0.5 ? "add" : "sub";
    return mathMode;
  }

  function generateMathQuestionData() {
    const max = MATH_LEVEL_MAX[mathLevel];
    const op = resolveMathOp();
    let a;
    let b;
    let answer;

    if (op === "add") {
      a = randomInt(1, max);
      b = randomInt(1, max);
      answer = a + b;
      return { text: `${a} + ${b} = ?`, answer, op };
    }

    a = randomInt(1, max);
    b = randomInt(1, a);
    answer = a - b;

    return { text: `${a} - ${b} = ?`, answer, op };
  }

  function generateMathQuestion() {
    mathAnswered = false;
    $("math-feedback").textContent = "";
    $("math-feedback").className = "feedback";
    $("math-question-card").classList.remove("flash-correct", "flash-wrong");
    $("math-btn-next").disabled = true;

    mathCurrent = generateMathQuestionData();
    $("math-question-text").textContent = mathCurrent.text;

    const correct = mathCurrent.answer;
    const options = buildUniqueOptions(correct, () => {
      let w = correct + randomInt(-12, 12);
      if (w < 0) w = randomInt(0, MATH_LEVEL_MAX[mathLevel] * 2);
      return w;
    });

    const container = $("math-answers");
    container.innerHTML = "";
    options.forEach((value, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "answer-btn";
      btn.textContent = String(value);
      btn.style.animationDelay = `${i * 0.05}s`;
      btn.style.animation = "screenIn 0.4s cubic-bezier(0.34, 1.2, 0.64, 1) backwards";
      btn.addEventListener("click", () => {
        Sound.unlock();
        checkMathAnswer(btn, value);
      });
      container.appendChild(btn);
    });
  }

  function checkMathAnswer(btn, value) {
    if (mathAnswered) return;
    mathAnswered = true;
    const chosen = Number(value);
    const isCorrect = chosen === mathCurrent.answer;
    const allBtns = $("math-answers").querySelectorAll(".answer-btn");

    allBtns.forEach((b) => {
      b.disabled = true;
      if (Number(b.textContent) === mathCurrent.answer) b.classList.add("reveal-correct");
    });

    if (isCorrect) {
      mathCorrect++;
      mathStreak++;
      btn.classList.add("correct-pick");
      $("math-feedback").textContent = "Bravissima! 🎉";
      $("math-feedback").className = "feedback ok";
      $("math-question-card").classList.add("flash-correct");
      burstParticles(MATH_BURST, 14, false);
      Sound.mathPop();
      Sound.correct();
      popStat("math-stat-correct");
      popStat("math-stat-streak");
      if (mathStreak >= 3) $("math-streak-box").classList.add("on-fire");
    } else {
      mathWrong++;
      mathStreak = 0;
      $("math-streak-box").classList.remove("on-fire");
      btn.classList.add("wrong-pick");
      $("math-feedback").textContent =
        `Quasi! La risposta giusta era ${mathCurrent.answer}.`;
      $("math-feedback").className = "feedback ko";
      $("math-question-card").classList.add("flash-wrong");
      Sound.wrong();
      popStat("math-stat-wrong");
    }

    updateMathScore();
    saveMathBestIfNeeded();
    $("math-btn-next").disabled = false;
  }

  function updateMathScore() {
    $("math-stat-correct").textContent = String(mathCorrect);
    $("math-stat-wrong").textContent = String(mathWrong);
    $("math-stat-streak").textContent = String(mathStreak);
  }

  function getMathPercent() {
    const total = mathCorrect + mathWrong;
    return total === 0 ? 0 : Math.round((mathCorrect / total) * 100);
  }

  function loadMathBest() {
    const raw = localStorage.getItem(STORAGE_MATH);
    return raw ? Number(raw) : null;
  }

  function saveMathBestIfNeeded() {
    const percent = getMathPercent();
    const prev = loadMathBest();
    if (prev === null || percent > prev) {
      localStorage.setItem(STORAGE_MATH, String(percent));
      updateMathBestUI();
    }
  }

  function updateMathBestUI() {
    const best = loadMathBest();
    const el = $("math-best-score-setup");
    if (best === null) {
      el.hidden = true;
      return;
    }
    el.textContent = `Il tuo record calcoli: ${best}%`;
    el.hidden = false;
  }

  function resetMathGame() {
    mathCorrect = 0;
    mathWrong = 0;
    mathStreak = 0;
    mathAnswered = false;
    $("math-streak-box").classList.remove("on-fire");
    updateMathScore();
  }

  function startMathGame() {
    mathMode = getMathModeFromUI();
    mathLevel = getMathLevelFromUI();
    AppState.currentMode = mathMode;
    AppState.currentLevel = mathLevel;
    resetMathGame();
    Sound.unlock();
    Sound.start();
    showMathScreen("screen-math-game");
    generateMathQuestion();
  }

  function initMath() {
    document.querySelectorAll('input[name="math-mode"], input[name="math-level"]').forEach((el) => {
      el.addEventListener("change", () => {
        Sound.unlock();
        Sound.select();
      });
    });

    $("btn-open-math").addEventListener("click", () => {
      Sound.unlock();
      Sound.select();
      showMathSetup();
    });
    $("btn-math-start").addEventListener("click", startMathGame);
    $("btn-math-to-hub").addEventListener("click", () => {
      playTap();
      showHome();
    });
    $("math-btn-next").addEventListener("click", () => {
      playTap();
      Sound.whoosh();
      generateMathQuestion();
    });
    $("math-btn-restart").addEventListener("click", () => {
      playTap();
      resetMathGame();
      generateMathQuestion();
    });
    $("math-btn-setup").addEventListener("click", () => {
      playTap();
      showMathSetup();
    });
    updateMathBestUI();
  }

  /* ========== OROLOGIO ========== */
  const STORAGE_CLOCK = "clock_best_percent";
  const CLOCK_BURST = ["🕒", "⭐", "🎉"];

  let clockLevel = "easy";
  let clockCorrect = 0;
  let clockWrong = 0;
  let clockStreak = 0;
  let clockAnswered = false;
  let clockCurrent = null;

  function pickMinuteForLevel(level) {
    if (level === "easy") return 0;
    if (level === "medium") return randomInt(0, 1) * 30;
    return randomInt(0, 59);
  }

  function formatClockTime(hour, minute) {
    const m = minute < 10 ? `0${minute}` : String(minute);
    return `${hour}:${m}`;
  }

  function showClockScreen(id) {
    hideAllScreens();
    setActiveHeader("clock");
    $(id).classList.add("active");
  }

  function showClockSetup() {
    showClockScreen("screen-clock-setup");
    updateClockBestUI();
    syncAllSoundCheckboxes();
  }

  function getClockLevelFromUI() {
    const r = document.querySelector('input[name="clock-level"]:checked');
    return r ? r.value : "easy";
  }

  function pickClockTime(level) {
    return {
      hour: randomInt(1, 12),
      minute: pickMinuteForLevel(level),
    };
  }

  const SVG_NS = "http://www.w3.org/2000/svg";
  const CLOCK_NUMBERS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const CLOCK_CX = 100;
  const CLOCK_CY = 100;

  function clockPolar(degFrom12, radius) {
    const rad = ((degFrom12 - 90) * Math.PI) / 180;
    return {
      x: CLOCK_CX + radius * Math.cos(rad),
      y: CLOCK_CY + radius * Math.sin(rad),
    };
  }

  function buildClockDial() {
    const ticksG = $("clock-svg-ticks");
    const numsG = $("clock-svg-numbers");
    if (!ticksG || ticksG.childElementCount > 0) return;

    for (let i = 0; i < 60; i++) {
      const deg = i * 6;
      const isHour = i % 5 === 0;
      const inner = isHour ? 72 : 82;
      const outer = 92;
      const p1 = clockPolar(deg, inner);
      const p2 = clockPolar(deg, outer);
      const line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", String(p1.x));
      line.setAttribute("y1", String(p1.y));
      line.setAttribute("x2", String(p2.x));
      line.setAttribute("y2", String(p2.y));
      let cls = "clock-svg-tick clock-svg-tick-min";
      if (isHour) cls = "clock-svg-tick clock-svg-tick-hour";
      if (i % 15 === 0) cls += " clock-svg-tick-quarter";
      line.setAttribute("class", cls);
      ticksG.appendChild(line);
    }

    CLOCK_NUMBERS.forEach((num, i) => {
      const deg = i * 30;
      const pos = clockPolar(deg, 58);
      const text = document.createElementNS(SVG_NS, "text");
      text.setAttribute("x", String(pos.x));
      text.setAttribute("y", String(pos.y));
      text.setAttribute("class", "clock-svg-num");
      text.textContent = String(num);
      numsG.appendChild(text);
    });
  }

  function renderAnalogClock(hour, minute) {
    const minuteDeg = minute * 6;
    const hourDeg = (hour % 12) * 30 + minute * 0.5;
    $("hand-minute").setAttribute("transform", `rotate(${minuteDeg} ${CLOCK_CX} ${CLOCK_CY})`);
    $("hand-hour").setAttribute("transform", `rotate(${hourDeg} ${CLOCK_CX} ${CLOCK_CY})`);
  }

  function buildClockWrongTimes(correctLabel, hour, minute) {
    const pool = new Set([correctLabel]);
    let tries = 0;
    while (pool.size < 4 && tries < 100) {
      tries++;
      const t = pickClockTime(clockLevel);
      const label = formatClockTime(t.hour, t.minute);
      if (label !== correctLabel) pool.add(label);
    }
    while (pool.size < 4) {
      const h = randomInt(1, 12);
      const m = pickMinuteForLevel(clockLevel);
      const label = formatClockTime(h, m);
      if (label !== correctLabel) pool.add(label);
    }
    return Array.from(pool).sort(() => Math.random() - 0.5);
  }

  function generateClockQuestion() {
    clockAnswered = false;
    $("clock-feedback").textContent = "";
    $("clock-feedback").className = "feedback";
    $("clock-question-card").classList.remove("flash-correct", "flash-wrong");
    $("clock-btn-next").disabled = true;

    const t = pickClockTime(clockLevel);
    const correctLabel = formatClockTime(t.hour, t.minute);
    clockCurrent = { hour: t.hour, minute: t.minute, correctLabel };

    renderAnalogClock(t.hour, t.minute);

    const options = buildClockWrongTimes(correctLabel, t.hour, t.minute);
    const container = $("clock-answers");
    container.innerHTML = "";
    options.forEach((label, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "answer-btn";
      btn.textContent = label;
      btn.style.animationDelay = `${i * 0.05}s`;
      btn.style.animation = "screenIn 0.4s cubic-bezier(0.34, 1.2, 0.64, 1) backwards";
      btn.addEventListener("click", () => {
        Sound.unlock();
        checkClockAnswer(btn, label);
      });
      container.appendChild(btn);
    });
  }

  function checkClockAnswer(btn, label) {
    if (clockAnswered) return;
    clockAnswered = true;
    const isCorrect = label === clockCurrent.correctLabel;
    const allBtns = $("clock-answers").querySelectorAll(".answer-btn");

    allBtns.forEach((b) => {
      b.disabled = true;
      if (b.textContent === clockCurrent.correctLabel) b.classList.add("reveal-correct");
    });

    if (isCorrect) {
      clockCorrect++;
      clockStreak++;
      btn.classList.add("correct-pick");
      $("clock-feedback").textContent = "Perfetto! 🎉";
      $("clock-feedback").className = "feedback ok";
      $("clock-question-card").classList.add("flash-correct");
      burstParticles(CLOCK_BURST, 14, false);
      Sound.clockChime();
      Sound.correct();
      popStat("clock-stat-correct");
      popStat("clock-stat-streak");
      if (clockStreak >= 3) $("clock-streak-box").classList.add("on-fire");
    } else {
      clockWrong++;
      clockStreak = 0;
      $("clock-streak-box").classList.remove("on-fire");
      btn.classList.add("wrong-pick");
      $("clock-feedback").textContent =
        `Quasi! L'ora giusta era ${clockCurrent.correctLabel}.`;
      $("clock-feedback").className = "feedback ko";
      $("clock-question-card").classList.add("flash-wrong");
      Sound.wrong();
      popStat("clock-stat-wrong");
    }

    updateClockScore();
    saveClockBestIfNeeded();
    $("clock-btn-next").disabled = false;
  }

  function updateClockScore() {
    $("clock-stat-correct").textContent = String(clockCorrect);
    $("clock-stat-wrong").textContent = String(clockWrong);
    $("clock-stat-streak").textContent = String(clockStreak);
  }

  function getClockPercent() {
    const total = clockCorrect + clockWrong;
    return total === 0 ? 0 : Math.round((clockCorrect / total) * 100);
  }

  function loadClockBest() {
    const raw = localStorage.getItem(STORAGE_CLOCK);
    return raw ? Number(raw) : null;
  }

  function saveClockBestIfNeeded() {
    const percent = getClockPercent();
    const prev = loadClockBest();
    if (prev === null || percent > prev) {
      localStorage.setItem(STORAGE_CLOCK, String(percent));
      updateClockBestUI();
    }
  }

  function updateClockBestUI() {
    const best = loadClockBest();
    const el = $("clock-best-score-setup");
    if (best === null) {
      el.hidden = true;
      return;
    }
    el.textContent = `Il tuo record orologio: ${best}%`;
    el.hidden = false;
  }

  function resetClockGame() {
    clockCorrect = 0;
    clockWrong = 0;
    clockStreak = 0;
    clockAnswered = false;
    $("clock-streak-box").classList.remove("on-fire");
    updateClockScore();
  }

  function startClockGame() {
    clockLevel = getClockLevelFromUI();
    AppState.currentLevel = clockLevel;
    resetClockGame();
    Sound.unlock();
    Sound.start();
    showClockScreen("screen-clock-game");
    generateClockQuestion();
  }

  function initClock() {
    buildClockDial();

    document.querySelectorAll('input[name="clock-level"]').forEach((el) => {
      el.addEventListener("change", () => {
        Sound.unlock();
        Sound.select();
      });
    });

    $("btn-open-clock").addEventListener("click", () => {
      Sound.unlock();
      Sound.select();
      showClockSetup();
    });
    $("btn-clock-start").addEventListener("click", startClockGame);
    $("btn-clock-to-hub").addEventListener("click", () => {
      playTap();
      showHome();
    });
    $("clock-btn-next").addEventListener("click", () => {
      playTap();
      Sound.whoosh();
      generateClockQuestion();
    });
    $("clock-btn-restart").addEventListener("click", () => {
      playTap();
      resetClockGame();
      generateClockQuestion();
    });
    $("clock-btn-setup").addEventListener("click", () => {
      playTap();
      showClockSetup();
    });
    updateClockBestUI();
  }

  /* ========== CONFRONTI (>, <, =) ========== */
  const STORAGE_COMPARE = "bestCompareScore";
  const COMPARE_MAX = { easy: 20, medium: 100, hard: 500 };
  const COMPARE_BURST = ["🔢", "⭐", "🎉"];

  let compareLevel = "easy";
  let compareCorrect = 0;
  let compareWrong = 0;
  let compareStreak = 0;
  let compareAnswered = false;
  let compareCurrent = null;

  function showCompareScreen(id) {
    hideAllScreens();
    setActiveHeader("compare");
    $(id).classList.add("active");
  }

  function showCompareSetup() {
    showCompareScreen("screen-compare-setup");
    updateCompareBestUI();
    syncAllSoundCheckboxes();
  }

  function getCompareLevelFromUI() {
    const r = document.querySelector('input[name="compare-level"]:checked');
    return r ? r.value : "easy";
  }

  function generateComparePair(max) {
    if (Math.random() < 0.2) {
      const n = randomInt(1, max);
      return { a: n, b: n, symbol: "=" };
    }
    let a = randomInt(1, max);
    let b = randomInt(1, max);
    while (a === b) b = randomInt(1, max);
    return { a, b, symbol: a > b ? ">" : "<" };
  }

  function generateCompareQuestion() {
    compareAnswered = false;
    $("compare-feedback").textContent = "";
    $("compare-feedback").className = "feedback";
    $("compare-question-card").classList.remove("flash-correct", "flash-wrong");
    $("compare-btn-next").disabled = true;

    const max = COMPARE_MAX[compareLevel];
    compareCurrent = generateComparePair(max);
    $("compare-num-a").textContent = String(compareCurrent.a);
    $("compare-num-b").textContent = String(compareCurrent.b);

    document.querySelectorAll(".btn-symbol").forEach((btn) => {
      btn.disabled = false;
      btn.classList.remove("correct-pick", "wrong-pick", "reveal-correct");
    });
  }

  function checkCompareAnswer(btn, symbol) {
    if (compareAnswered) return;
    compareAnswered = true;

    const isCorrect = symbol === compareCurrent.symbol;
    document.querySelectorAll(".btn-symbol").forEach((b) => {
      b.disabled = true;
      if (b.dataset.symbol === compareCurrent.symbol) b.classList.add("reveal-correct");
    });

    if (isCorrect) {
      compareCorrect++;
      compareStreak++;
      btn.classList.add("correct-pick");
      $("compare-feedback").textContent = "Bravissima! 🎉";
      $("compare-feedback").className = "feedback ok";
      $("compare-question-card").classList.add("flash-correct");
      burstParticles(COMPARE_BURST, 14, false);
      Sound.correct();
      popStat("compare-stat-correct");
      popStat("compare-streak");
      if (compareStreak >= 3) $("compare-streak-box").classList.add("on-fire");
    } else {
      compareWrong++;
      compareStreak = 0;
      $("compare-streak-box").classList.remove("on-fire");
      btn.classList.add("wrong-pick");
      $("compare-feedback").textContent =
        `Quasi! Il simbolo giusto era ${compareCurrent.symbol}`;
      $("compare-feedback").className = "feedback ko";
      $("compare-question-card").classList.add("flash-wrong");
      Sound.wrong();
      popStat("compare-stat-wrong");
    }

    updateCompareScore();
    saveCompareBestIfNeeded();
    $("compare-btn-next").disabled = false;
  }

  function updateCompareScore() {
    $("compare-stat-correct").textContent = String(compareCorrect);
    $("compare-stat-wrong").textContent = String(compareWrong);
    $("compare-stat-streak").textContent = String(compareStreak);
  }

  function getComparePercent() {
    const total = compareCorrect + compareWrong;
    return total === 0 ? 0 : Math.round((compareCorrect / total) * 100);
  }

  function loadCompareBest() {
    const raw = localStorage.getItem(STORAGE_COMPARE);
    return raw ? Number(raw) : null;
  }

  function saveCompareBestIfNeeded() {
    const percent = getComparePercent();
    const prev = loadCompareBest();
    if (prev === null || percent > prev) {
      localStorage.setItem(STORAGE_COMPARE, String(percent));
      updateCompareBestUI();
    }
  }

  function updateCompareBestUI() {
    const best = loadCompareBest();
    const el = $("compare-best-score-setup");
    if (best === null) {
      el.hidden = true;
      return;
    }
    el.textContent = `Il tuo record confronti: ${best}%`;
    el.hidden = false;
  }

  function resetCompareGame() {
    compareCorrect = 0;
    compareWrong = 0;
    compareStreak = 0;
    compareAnswered = false;
    $("compare-streak-box").classList.remove("on-fire");
    updateCompareScore();
  }

  function startCompareGame() {
    compareLevel = getCompareLevelFromUI();
    AppState.currentLevel = compareLevel;
    resetCompareGame();
    Sound.unlock();
    Sound.start();
    showCompareScreen("screen-compare-game");
    generateCompareQuestion();
  }

  function initCompare() {
    document.querySelectorAll('input[name="compare-level"]').forEach((el) => {
      el.addEventListener("change", () => {
        Sound.unlock();
        Sound.select();
      });
    });

    document.querySelectorAll(".btn-symbol").forEach((btn) => {
      btn.addEventListener("click", () => {
        Sound.unlock();
        checkCompareAnswer(btn, btn.dataset.symbol);
      });
    });

    $("btn-open-compare").addEventListener("click", () => {
      Sound.unlock();
      Sound.select();
      showCompareSetup();
    });
    $("btn-compare-start").addEventListener("click", startCompareGame);
    $("btn-compare-to-hub").addEventListener("click", () => {
      playTap();
      showHome();
    });
    $("compare-btn-next").addEventListener("click", () => {
      playTap();
      Sound.whoosh();
      generateCompareQuestion();
    });
    $("compare-btn-restart").addEventListener("click", () => {
      playTap();
      resetCompareGame();
      generateCompareQuestion();
    });
    $("compare-btn-setup").addEventListener("click", () => {
      playTap();
      showCompareSetup();
    });
    updateCompareBestUI();
  }

  /* ========== SEQUENZE NUMERICHE ========== */
  const STORAGE_SEQUENCE = "bestSequenceScore";
  const SEQ_BURST = ["🧩", "⭐", "🎉"];

  let sequenceLevel = "easy";
  let sequenceCorrect = 0;
  let sequenceWrong = 0;
  let sequenceStreak = 0;
  let sequenceAnswered = false;
  let sequenceCurrent = null;

  function showSequenceScreen(id) {
    hideAllScreens();
    setActiveHeader("sequence");
    $(id).classList.add("active");
  }

  function showSequenceSetup() {
    showSequenceScreen("screen-sequence-setup");
    updateSequenceBestUI();
    syncAllSoundCheckboxes();
  }

  function getSequenceLevelFromUI() {
    const r = document.querySelector('input[name="sequence-level"]:checked');
    return r ? r.value : "easy";
  }

  function packageSequence(seq, missIdx) {
    const answer = seq[missIdx];
    const display = seq.map((n, i) => (i === missIdx ? "?" : String(n))).join(", ");
    return { seq, missIdx, answer, display };
  }

  function buildSequenceEasy() {
    const steps = [1, 2, 5, 10];
    const step = steps[randomInt(0, steps.length - 1)];
    const len = 5;
    const maxStart = Math.max(1, 100 - step * (len - 1));
    const start = randomInt(1, maxStart);
    const seq = Array.from({ length: len }, (_, i) => start + i * step);
    const missIdx = randomInt(0, len - 1);
    return packageSequence(seq, missIdx);
  }

  function buildSequenceMedium() {
    const step = randomInt(2, 10);
    const down = Math.random() < 0.5;
    const len = 5;
    let seq;
    if (down) {
      const start = randomInt(30, 200);
      seq = [];
      let v = start;
      for (let i = 0; i < len; i++) {
        seq.push(v);
        v -= step;
      }
      if (seq[len - 1] < 1) return buildSequenceMedium();
    } else {
      const start = randomInt(3, 80);
      seq = Array.from({ length: len }, (_, i) => start + i * step);
      if (seq[len - 1] > 200) return buildSequenceMedium();
    }
    const missIdx = randomInt(0, len - 1);
    return packageSequence(seq, missIdx);
  }

  function buildSequenceHard() {
    const kind = randomInt(0, 3);
    const len = 5;
    let seq;

    if (kind === 0) {
      const start = randomInt(2, 40);
      const altSteps = [2, 3];
      seq = [start];
      for (let i = 1; i < len; i++) {
        seq.push(seq[i - 1] + altSteps[(i - 1) % 2]);
      }
    } else if (kind === 1) {
      const start = randomInt(1, 5);
      seq = [];
      let v = start;
      for (let i = 0; i < len; i++) {
        seq.push(v);
        v *= 2;
      }
      if (seq[4] > 200) return buildSequenceHard();
    } else if (kind === 2) {
      const steps = [3, 4, 6, 7, 8, 9];
      const step = steps[randomInt(0, steps.length - 1)];
      const down = Math.random() < 0.35;
      if (down) {
        const start = randomInt(50, 150);
        seq = [];
        let v = start;
        for (let i = 0; i < len; i++) {
          seq.push(v);
          v -= step;
        }
        if (seq[4] < 1) return buildSequenceHard();
      } else {
        const start = randomInt(5, 60);
        seq = Array.from({ length: len }, (_, i) => start + i * step);
        if (seq[4] > 200) return buildSequenceHard();
      }
    } else {
      const steps = [3, 4, 5, 10];
      const step = steps[randomInt(0, steps.length - 1)];
      const start = randomInt(40, 180);
      seq = [];
      let v = start;
      for (let i = 0; i < len; i++) {
        seq.push(v);
        v -= step;
      }
      if (seq[4] < 1) return buildSequenceHard();
    }

    const missIdx = randomInt(0, len - 1);
    return packageSequence(seq, missIdx);
  }

  function buildSequenceByLevel() {
    if (sequenceLevel === "easy") return buildSequenceEasy();
    if (sequenceLevel === "medium") return buildSequenceMedium();
    return buildSequenceHard();
  }

  function buildSequenceWrongOptions(answer, seq) {
    const stepGuess =
      seq.length > 1 ? Math.abs(seq[1] - seq[0]) || randomInt(1, 5) : randomInt(1, 5);
    return buildUniqueOptions(answer, () => {
      const offsets = [-stepGuess * 2, -stepGuess, -1, 1, stepGuess, stepGuess * 2, 2, 3, -2, -3];
      let w = answer + offsets[randomInt(0, offsets.length - 1)];
      if (w < 0) w = answer + randomInt(1, 10);
      if (w > 500) w = Math.max(1, answer - randomInt(1, 10));
      return w;
    });
  }

  function generateSequenceQuestion() {
    sequenceAnswered = false;
    $("sequence-feedback").textContent = "";
    $("sequence-feedback").className = "feedback";
    $("sequence-question-card").classList.remove("flash-correct", "flash-wrong");
    $("sequence-btn-next").disabled = true;

    sequenceCurrent = buildSequenceByLevel();
    $("sequence-display").textContent = sequenceCurrent.display;

    const options = buildSequenceWrongOptions(sequenceCurrent.answer, sequenceCurrent.seq);
    const container = $("sequence-answers");
    container.innerHTML = "";
    options.forEach((value, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "answer-btn";
      btn.textContent = String(value);
      btn.style.animationDelay = `${i * 0.05}s`;
      btn.style.animation = "screenIn 0.4s cubic-bezier(0.34, 1.2, 0.64, 1) backwards";
      btn.addEventListener("click", () => {
        Sound.unlock();
        checkSequenceAnswer(btn, value);
      });
      container.appendChild(btn);
    });
  }

  function checkSequenceAnswer(btn, value) {
    if (sequenceAnswered) return;
    sequenceAnswered = true;

    const chosen = Number(value);
    const isCorrect = chosen === sequenceCurrent.answer;
    const allBtns = $("sequence-answers").querySelectorAll(".answer-btn");

    allBtns.forEach((b) => {
      b.disabled = true;
      if (Number(b.textContent) === sequenceCurrent.answer) b.classList.add("reveal-correct");
    });

    if (isCorrect) {
      sequenceCorrect++;
      sequenceStreak++;
      btn.classList.add("correct-pick");
      $("sequence-feedback").textContent = "Ottimo ragionamento! 🎉";
      $("sequence-feedback").className = "feedback ok";
      $("sequence-question-card").classList.add("flash-correct");
      burstParticles(SEQ_BURST, 14, false);
      Sound.correct();
      popStat("sequence-stat-correct");
      popStat("sequence-streak");
      if (sequenceStreak >= 3) $("sequence-streak-box").classList.add("on-fire");
    } else {
      sequenceWrong++;
      sequenceStreak = 0;
      $("sequence-streak-box").classList.remove("on-fire");
      btn.classList.add("wrong-pick");
      $("sequence-feedback").textContent =
        `Quasi! Il numero giusto era ${sequenceCurrent.answer}.`;
      $("sequence-feedback").className = "feedback ko";
      $("sequence-question-card").classList.add("flash-wrong");
      Sound.wrong();
      popStat("sequence-stat-wrong");
    }

    updateSequenceScore();
    saveSequenceBestIfNeeded();
    $("sequence-btn-next").disabled = false;
  }

  function updateSequenceScore() {
    $("sequence-stat-correct").textContent = String(sequenceCorrect);
    $("sequence-stat-wrong").textContent = String(sequenceWrong);
    $("sequence-stat-streak").textContent = String(sequenceStreak);
  }

  function getSequencePercent() {
    const total = sequenceCorrect + sequenceWrong;
    return total === 0 ? 0 : Math.round((sequenceCorrect / total) * 100);
  }

  function loadSequenceBest() {
    const raw = localStorage.getItem(STORAGE_SEQUENCE);
    return raw ? Number(raw) : null;
  }

  function saveSequenceBestIfNeeded() {
    const percent = getSequencePercent();
    const prev = loadSequenceBest();
    if (prev === null || percent > prev) {
      localStorage.setItem(STORAGE_SEQUENCE, String(percent));
      updateSequenceBestUI();
    }
  }

  function updateSequenceBestUI() {
    const best = loadSequenceBest();
    const el = $("sequence-best-score-setup");
    if (best === null) {
      el.hidden = true;
      return;
    }
    el.textContent = `Il tuo record sequenze: ${best}%`;
    el.hidden = false;
  }

  function resetSequenceGame() {
    sequenceCorrect = 0;
    sequenceWrong = 0;
    sequenceStreak = 0;
    sequenceAnswered = false;
    $("sequence-streak-box").classList.remove("on-fire");
    updateSequenceScore();
  }

  function startSequenceGame() {
    sequenceLevel = getSequenceLevelFromUI();
    AppState.currentLevel = sequenceLevel;
    resetSequenceGame();
    Sound.unlock();
    Sound.start();
    showSequenceScreen("screen-sequence-game");
    generateSequenceQuestion();
  }

  function initSequence() {
    document.querySelectorAll('input[name="sequence-level"]').forEach((el) => {
      el.addEventListener("change", () => {
        Sound.unlock();
        Sound.select();
      });
    });

    $("btn-open-sequence").addEventListener("click", () => {
      Sound.unlock();
      Sound.select();
      showSequenceSetup();
    });
    $("btn-sequence-start").addEventListener("click", startSequenceGame);
    $("btn-sequence-to-hub").addEventListener("click", () => {
      playTap();
      showHome();
    });
    $("sequence-btn-next").addEventListener("click", () => {
      playTap();
      Sound.whoosh();
      generateSequenceQuestion();
    });
    $("sequence-btn-restart").addEventListener("click", () => {
      playTap();
      resetSequenceGame();
      generateSequenceQuestion();
    });
    $("sequence-btn-setup").addEventListener("click", () => {
      playTap();
      showSequenceSetup();
    });
    updateSequenceBestUI();
  }

  /* ========== MEMORY EDUCATIVO ========== */
  const STORAGE_MEMORY = "bestMemoryScore";
  const MEMORY_PAIR_COUNT = { easy: 6, medium: 8, hard: 10 };
  const MEMORY_BURST = ["🧠", "⭐", "🎉"];

  const NUMBER_WORD_PAIRS = [
    { n: 1, it: "uno" },
    { n: 2, it: "due" },
    { n: 3, it: "tre" },
    { n: 4, it: "quattro" },
    { n: 5, it: "cinque" },
    { n: 6, it: "sei" },
    { n: 7, it: "sette" },
    { n: 8, it: "otto" },
    { n: 9, it: "nove" },
    { n: 10, it: "dieci" },
    { n: 11, it: "undici" },
    { n: 12, it: "dodici" },
    { n: 15, it: "quindici" },
    { n: 20, it: "venti" },
    { n: 30, it: "trenta" },
    { n: 50, it: "cinquanta" },
    { n: 100, it: "cento" },
  ];

  let memoryMode = "english";
  let memoryLevel = "easy";
  let memoryCards = [];
  let memoryTotalPairs = 6;
  let memoryPairsFound = 0;
  let memoryMoves = 0;
  let memoryErrors = 0;
  let memoryFlippedIds = [];
  let memoryLockBoard = false;
  let memoryStartMs = 0;
  let memoryTimerInterval = null;
  let memoryCardIdSeq = 0;

  function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = randomInt(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function formatMemoryTime(ms) {
    const sec = Math.floor(ms / 1000);
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  function showMemoryScreen(id) {
    hideAllScreens();
    setActiveHeader("memory");
    $(id).classList.add("active");
  }

  function showMemorySetup() {
    showMemoryScreen("screen-memory-setup");
    updateMemoryBestUI();
    syncAllSoundCheckboxes();
  }

  function getMemoryModeFromUI() {
    const r = document.querySelector('input[name="memory-mode"]:checked');
    return r ? r.value : "english";
  }

  function getMemoryLevelFromUI() {
    const r = document.querySelector('input[name="memory-level"]:checked');
    return r ? r.value : "easy";
  }

  function getEnglishMemoryPool() {
    return VOCABULARY.map((w) => ({
      left: capitalize(w.en),
      right: capitalize(w.it),
      pairId: `en-${w.en}-${w.it}`,
    }));
  }

  function getTimesMemoryPool() {
    const pool = [];
    for (let a = 1; a <= 10; a++) {
      for (let b = 1; b <= 10; b++) {
        pool.push({
          left: `${a} × ${b}`,
          right: String(a * b),
          pairId: `mul-${a}-${b}`,
        });
      }
    }
    return pool;
  }

  function getNumbersMemoryPool() {
    return NUMBER_WORD_PAIRS.map((p) => ({
      left: String(p.n),
      right: p.it,
      pairId: `num-${p.n}`,
    }));
  }

  function pickMemoryPairsFromPool(pool, count) {
    return shuffleArray(pool).slice(0, count);
  }

  function generateMemoryPairs() {
    const count = MEMORY_PAIR_COUNT[memoryLevel];
    memoryTotalPairs = count;
    let selected = [];

    if (memoryMode === "english") {
      selected = pickMemoryPairsFromPool(getEnglishMemoryPool(), count);
    } else if (memoryMode === "times") {
      selected = pickMemoryPairsFromPool(getTimesMemoryPool(), count);
    } else if (memoryMode === "numbers") {
      selected = pickMemoryPairsFromPool(getNumbersMemoryPool(), count);
    } else {
      const third = Math.ceil(count / 3);
      const en = pickMemoryPairsFromPool(getEnglishMemoryPool(), third);
      const mul = pickMemoryPairsFromPool(getTimesMemoryPool(), third);
      const num = pickMemoryPairsFromPool(getNumbersMemoryPool(), count - en.length - mul.length);
      const used = new Set();
      selected = shuffleArray([...en, ...mul, ...num])
        .filter((p) => {
          if (used.has(p.pairId)) return false;
          used.add(p.pairId);
          return true;
        })
        .slice(0, count);
      while (selected.length < count) {
        const extra = pickMemoryPairsFromPool(
          shuffleArray([...getEnglishMemoryPool(), ...getTimesMemoryPool(), ...getNumbersMemoryPool()]),
          1
        )[0];
        if (!used.has(extra.pairId)) {
          used.add(extra.pairId);
          selected.push(extra);
        }
      }
    }

    memoryCardIdSeq = 0;
    const cards = [];
    selected.forEach((pair) => {
      memoryCardIdSeq += 1;
      cards.push({
        id: `mc-${memoryCardIdSeq}`,
        pairId: pair.pairId,
        text: pair.left,
        flipped: false,
        matched: false,
      });
      memoryCardIdSeq += 1;
      cards.push({
        id: `mc-${memoryCardIdSeq}`,
        pairId: pair.pairId,
        text: pair.right,
        flipped: false,
        matched: false,
      });
    });
    return shuffleArray(cards);
  }

  function renderMemoryBoard() {
    const board = $("memory-board");
    board.innerHTML = "";
    board.className = "memory-board";
    if (memoryTotalPairs <= 6) board.classList.add("pairs-6");
    else if (memoryTotalPairs >= 10) board.classList.add("pairs-10");

    memoryCards.forEach((card) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "memory-card";
      btn.dataset.id = card.id;
      btn.innerHTML = `
        <div class="memory-card-inner">
          <span class="memory-face memory-back" aria-hidden="true">?</span>
          <span class="memory-face memory-front">${card.text}</span>
        </div>`;
      btn.addEventListener("click", () => flipMemoryCard(card.id));
      board.appendChild(btn);
    });
    syncMemoryCardUI();
  }

  function syncMemoryCardUI() {
    memoryCards.forEach((card) => {
      const el = document.querySelector(`.memory-card[data-id="${card.id}"]`);
      if (!el) return;
      const show = card.flipped || card.matched;
      el.classList.toggle("is-flipped", show);
      el.classList.toggle("is-matched", card.matched);
      el.disabled = card.matched || memoryLockBoard;
    });
  }

  function updateMemoryScore() {
    $("memory-stat-pairs").textContent = `${memoryPairsFound}/${memoryTotalPairs}`;
    $("memory-stat-moves").textContent = String(memoryMoves);
    $("memory-stat-errors").textContent = String(memoryErrors);
    if (memoryStartMs) {
      $("memory-stat-time").textContent = formatMemoryTime(Date.now() - memoryStartMs);
    }
  }

  function startMemoryTimer() {
    stopMemoryTimer();
    memoryTimerInterval = setInterval(updateMemoryScore, 1000);
  }

  function stopMemoryTimer() {
    if (memoryTimerInterval) {
      clearInterval(memoryTimerInterval);
      memoryTimerInterval = null;
    }
  }

  function flipMemoryCard(cardId) {
    if (memoryLockBoard) return;
    const card = memoryCards.find((c) => c.id === cardId);
    if (!card || card.matched || card.flipped) return;

    Sound.unlock();
    Sound.tap();
    card.flipped = true;
    memoryFlippedIds.push(cardId);
    syncMemoryCardUI();

    if (memoryFlippedIds.length < 2) return;

    memoryMoves++;
    memoryLockBoard = true;
    const [id1, id2] = memoryFlippedIds;
    const c1 = memoryCards.find((c) => c.id === id1);
    const c2 = memoryCards.find((c) => c.id === id2);

    if (c1.pairId === c2.pairId) {
      c1.matched = true;
      c2.matched = true;
      c1.flipped = true;
      c2.flipped = true;
      memoryPairsFound++;
      memoryFlippedIds = [];
      memoryLockBoard = false;
      $("memory-feedback").textContent = "Bravissima! Coppia trovata!";
      $("memory-feedback").className = "feedback ok";
      Sound.correct();
      burstParticles(MEMORY_BURST, 10, false);
      updateMemoryScore();
      syncMemoryCardUI();

      if (memoryPairsFound >= memoryTotalPairs) {
        completeMemoryGame();
      }
    } else {
      memoryErrors++;
      $("memory-feedback").textContent = "Quasi! Riprova.";
      $("memory-feedback").className = "feedback ko";
      Sound.wrong();
      updateMemoryScore();
      setTimeout(() => {
        c1.flipped = false;
        c2.flipped = false;
        memoryFlippedIds = [];
        memoryLockBoard = false;
        $("memory-feedback").textContent = "";
        $("memory-feedback").className = "feedback";
        syncMemoryCardUI();
      }, 800);
    }
  }

  function loadMemoryBest() {
    const raw = localStorage.getItem(STORAGE_MEMORY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function saveMemoryBestIfNeeded(moves, timeMs) {
    const prev = loadMemoryBest();
    const better =
      !prev || moves < prev.moves || (moves === prev.moves && timeMs < prev.timeMs);
    if (better) {
      localStorage.setItem(
        STORAGE_MEMORY,
        JSON.stringify({ moves, timeMs, level: memoryLevel, mode: memoryMode })
      );
      updateMemoryBestUI();
      return true;
    }
    return false;
  }

  function updateMemoryBestUI() {
    const best = loadMemoryBest();
    const setupEl = $("memory-best-score-setup");
    const sumEl = $("memory-sum-best");
    if (!best) {
      setupEl.hidden = true;
      return;
    }
    const txt = `Record: ${best.moves} mosse in ${formatMemoryTime(best.timeMs)}`;
    setupEl.textContent = txt;
    setupEl.hidden = false;
    if (sumEl) sumEl.textContent = txt;
  }

  function completeMemoryGame() {
    stopMemoryTimer();
    memoryLockBoard = true;
    const timeMs = Date.now() - memoryStartMs;
    const isNew = saveMemoryBestIfNeeded(memoryMoves, timeMs);

    $("memory-sum-moves").textContent = String(memoryMoves);
    $("memory-sum-errors").textContent = String(memoryErrors);
    $("memory-sum-time").textContent = formatMemoryTime(timeMs);
    const bestEl = $("memory-sum-best");
    if (loadMemoryBest()) {
      bestEl.textContent = isNew
        ? `Nuovo record! ${memoryMoves} mosse in ${formatMemoryTime(timeMs)}`
        : `Record attuale: ${loadMemoryBest().moves} mosse in ${formatMemoryTime(loadMemoryBest().timeMs)}`;
      bestEl.hidden = false;
    }
    $("memory-complete").hidden = false;
    $("memory-board").style.display = "none";
    $("memory-feedback").textContent = "";
    Sound.victory();
    burstParticles(MEMORY_BURST, 24, true);
  }

  function resetMemoryGame() {
    memoryPairsFound = 0;
    memoryMoves = 0;
    memoryErrors = 0;
    memoryFlippedIds = [];
    memoryLockBoard = false;
    memoryStartMs = 0;
    $("memory-feedback").textContent = "";
    $("memory-feedback").className = "feedback";
    $("memory-complete").hidden = true;
    $("memory-board").style.display = "";
    stopMemoryTimer();
    updateMemoryScore();
  }

  function startMemoryGame() {
    memoryMode = getMemoryModeFromUI();
    memoryLevel = getMemoryLevelFromUI();
    AppState.currentMode = memoryMode;
    AppState.currentLevel = memoryLevel;
    resetMemoryGame();
    memoryCards = generateMemoryPairs();
    renderMemoryBoard();
    memoryStartMs = Date.now();
    startMemoryTimer();
    Sound.unlock();
    Sound.start();
    showMemoryScreen("screen-memory-game");
    updateMemoryScore();
  }

  function initMemory() {
    document.querySelectorAll('input[name="memory-mode"], input[name="memory-level"]').forEach(
      (el) => {
        el.addEventListener("change", () => {
          Sound.unlock();
          Sound.select();
        });
      }
    );

    $("btn-open-memory").addEventListener("click", () => {
      Sound.unlock();
      Sound.select();
      showMemorySetup();
    });
    $("btn-memory-start").addEventListener("click", startMemoryGame);
    $("btn-memory-to-hub").addEventListener("click", () => {
      playTap();
      stopMemoryTimer();
      showHome();
    });
    $("memory-btn-restart").addEventListener("click", () => {
      playTap();
      startMemoryGame();
    });
    $("memory-btn-setup").addEventListener("click", () => {
      playTap();
      stopMemoryTimer();
      showMemorySetup();
    });
    $("memory-btn-hub").addEventListener("click", () => {
      playTap();
      stopMemoryTimer();
      showHome();
    });
    updateMemoryBestUI();
  }

  /* ========== PROBLEMI FACILI ========== */
  const STORAGE_WORDPROBLEMS = "bestWordProblemsScore";
  const WP_BURST = ["📖", "⭐", "🎉", "✨"];

  const WP_NAMES = ["Luca", "Sara", "Anna", "Marco", "Giulia", "Emma", "Paolo", "Mia", "Noah", "Sofia"];
  const WP_OBJECTS = [
    { plural: "mele", gender: "f" },
    { plural: "figurine", gender: "f" },
    { plural: "matite", gender: "f" },
    { plural: "caramelle", gender: "f" },
    { plural: "fiori", gender: "m" },
    { plural: "monete", gender: "f" },
    { plural: "libri", gender: "m" },
    { plural: "biscotti", gender: "m" },
    { plural: "giochi", gender: "m" },
    { plural: "palloncini", gender: "m" },
    { plural: "quaderni", gender: "m" },
    { plural: "animali di peluche", gender: "m" },
  ];

  let wordProblemsLevel = "easy";
  let wordProblemsCorrect = 0;
  let wordProblemsWrong = 0;
  let wordProblemsStreak = 0;
  let wordProblemsAnswered = false;
  let wordProblemsCurrent = null;

  function pickWpName() {
    return WP_NAMES[randomInt(0, WP_NAMES.length - 1)];
  }

  function pickWpObject() {
    return WP_OBJECTS[randomInt(0, WP_OBJECTS.length - 1)];
  }

  function wpAltri(gender) {
    return gender === "f" ? "altre" : "altri";
  }

  function wpQuante(obj) {
    return obj.gender === "f" ? `Quante ${obj.plural}` : `Quanti ${obj.plural}`;
  }

  function wpRestano(obj) {
    return obj.gender === "f" ? `${wpQuante(obj)} le restano?` : `${wpQuante(obj)} restano?`;
  }

  const WP_EDIBLE = ["mele", "caramelle", "biscotti"];
  const WP_GIFT_FRIENDLY = ["figurine", "giochi", "libri", "quaderni", "animali di peluche"];

  function wpSubtractClause(obj, count) {
    const p = obj.plural;
    if (p === "palloncini") {
      return Math.random() < 0.5
        ? { text: `${count} scoppiano`, needsNe: false }
        : { text: `ne rompe ${count}`, needsNe: true };
    }
    if (WP_EDIBLE.includes(p)) {
      return { text: `ne mangia ${count}`, needsNe: true };
    }
    if (p === "monete") {
      return { text: `ne spende ${count}`, needsNe: true };
    }
    if (p === "matite" || p === "quaderni") {
      return { text: `ne usa ${count}`, needsNe: true };
    }
    if (p === "fiori") {
      return Math.random() < 0.5
        ? { text: `${count} si appassiscono`, needsNe: false }
        : { text: `ne regala ${count}`, needsNe: true };
    }
    if (p === "libri") {
      return Math.random() < 0.5
        ? { text: `ne presta ${count}`, needsNe: true }
        : { text: `ne regala ${count}`, needsNe: true };
    }
    if (Math.random() < 0.5) {
      return { text: `ne regala ${count}`, needsNe: true };
    }
    return { text: `ne perde ${count}`, needsNe: true };
  }

  function wpUseClause(obj, count) {
    const sub = wpSubtractClause(obj, count);
    if (sub.needsNe) {
      return sub.text.replace(/^ne /, "");
    }
    return sub.text;
  }

  function wpBuildSubtractProblem(nome, obj, a, b) {
    const clause = wpSubtractClause(obj, b);
    const text = clause.needsNe
      ? `${nome} ha ${a} ${obj.plural}. Ne ${clause.text.replace(/^ne /, "")}. ${wpRestano(obj)}`
      : `${nome} ha ${a} ${obj.plural}. ${clause.text}. ${wpRestano(obj)}`;
    return { text, answer: a - b };
  }

  function wpBuildGiftProblem(nome, obj, a, b) {
    return {
      text: `${nome} ha ${a} ${obj.plural}. Ne regala ${b}. ${wpRestano(obj)}`,
      answer: a - b,
    };
  }

  function wpBuildTwoStepProblem(nome, obj, a, b, c) {
    const usePart = wpUseClause(obj, c);
    const useSentence = usePart.includes("scoppiano") || usePart.includes("appassiscono")
      ? `poi ${usePart}`
      : `poi ne ${usePart}`;
    const text = `${nome} ha ${a} ${obj.plural}. Ne compra ${wpAltri(obj.gender)} ${b} e ${useSentence}. ${wpRestano(obj)}`;
    return { text, answer: a + b - c };
  }

  function showWordProblemsScreen(id) {
    hideAllScreens();
    setActiveHeader("wordproblems");
    $(id).classList.add("active");
  }

  function showWordProblemsSetup() {
    showWordProblemsScreen("screen-wordproblems-setup");
    updateWordProblemsBestUI();
    syncAllSoundCheckboxes();
  }

  function getWordProblemsLevelFromUI() {
    const r = document.querySelector('input[name="wordproblems-level"]:checked');
    return r ? r.value : "easy";
  }

  function genWpEasyAdd() {
    const nome = pickWpName();
    const obj = pickWpObject();
    const a = randomInt(1, 14);
    const b = randomInt(1, Math.min(20 - a, 10));
    const answer = a + b;
    const text = `${nome} ha ${a} ${obj.plural}. Ne riceve ${wpAltri(obj.gender)} ${b}. ${wpQuante(obj)} ha ora?`;
    return { text, answer };
  }

  function genWpEasySub() {
    const nome = pickWpName();
    const obj = pickWpObject();
    const a = randomInt(5, 20);
    const b = randomInt(1, a - 1);
    if (WP_GIFT_FRIENDLY.includes(obj.plural) && Math.random() < 0.35) {
      return wpBuildGiftProblem(nome, obj, a, b);
    }
    return wpBuildSubtractProblem(nome, obj, a, b);
  }

  function genWpEasyTwoBoxes() {
    const obj = pickWpObject();
    const a = randomInt(1, 12);
    const b = randomInt(1, 12);
    const answer = a + b;
    const text = `In una scatola ci sono ${a} ${obj.plural}. In un'altra ce ne sono ${b}. ${wpQuante(obj)} ci sono in tutto?`;
    return { text, answer };
  }

  function genWpEasy() {
    const kind = randomInt(0, 2);
    if (kind === 0) return genWpEasyAdd();
    if (kind === 1) return genWpEasySub();
    return genWpEasyTwoBoxes();
  }

  function genWpMediumTwoStep() {
    const nome = pickWpName();
    const obj = pickWpObject();
    const a = randomInt(5, 25);
    const b = randomInt(1, 15);
    const maxC = Math.min(a + b - 1, 20);
    const c = randomInt(1, maxC);
    return wpBuildTwoStepProblem(nome, obj, a, b, c);
  }

  function genWpMedium() {
    const kind = randomInt(0, 2);
    if (kind === 0) {
      const nome = pickWpName();
      const obj = pickWpObject();
      const a = randomInt(8, 30);
      const b = randomInt(1, Math.min(20, 50 - a));
      return {
        text: `${nome} ha ${a} ${obj.plural}. Ne riceve ${wpAltri(obj.gender)} ${b}. ${wpQuante(obj)} ha ora?`,
        answer: a + b,
      };
    }
    if (kind === 1) {
      const nome = pickWpName();
      const obj = pickWpObject();
      const a = randomInt(15, 50);
      const b = randomInt(1, Math.min(20, a - 1));
      if (WP_GIFT_FRIENDLY.includes(obj.plural) && Math.random() < 0.5) {
        return wpBuildGiftProblem(nome, obj, a, b);
      }
      return wpBuildSubtractProblem(nome, obj, a, b);
    }
    return genWpMediumTwoStep();
  }

  function genWpHardTwoStep() {
    const nome = pickWpName();
    const obj = pickWpObject();
    const a = randomInt(10, 50);
    const b = randomInt(1, 30);
    const sum = a + b;
    const c = randomInt(1, Math.min(sum - 1, 40));
    return wpBuildTwoStepProblem(nome, obj, a, b, c);
  }

  function genWpHardMultiply() {
    const a = randomInt(2, 5);
    const b = randomInt(2, 6);
    const answer = a * b;
    const text = `Ci sono ${a} sacchetti con ${b} biscotti ciascuno. Quanti biscotti ci sono in tutto?`;
    return { text, answer };
  }

  function genWpHard() {
    const kind = randomInt(0, 4);
    if (kind === 0) return genWpHardTwoStep();
    if (kind === 1) return genWpHardMultiply();
    if (kind === 2) {
      const obj = pickWpObject();
      const a = randomInt(10, 45);
      const b = randomInt(5, Math.min(55 - a, 40));
      return {
        text: `In una scatola ci sono ${a} ${obj.plural}. In un'altra ce ne sono ${b}. ${wpQuante(obj)} ci sono in tutto?`,
        answer: a + b,
      };
    }
    if (kind === 3) {
      const nome = pickWpName();
      const obj = pickWpObject();
      const a = randomInt(20, 80);
      const b = randomInt(1, Math.min(35, a - 1));
      return wpBuildSubtractProblem(nome, obj, a, b);
    }
    const nome = pickWpName();
    const obj = pickWpObject();
    const a = randomInt(15, 60);
    const b = randomInt(1, Math.min(40, 100 - a));
    return {
      text: `${nome} ha ${a} ${obj.plural}. Ne riceve ${wpAltri(obj.gender)} ${b}. ${wpQuante(obj)} ha ora?`,
      answer: a + b,
    };
  }

  function generateWordProblem() {
    let problem;
    let tries = 0;
    do {
      if (wordProblemsLevel === "easy") problem = genWpEasy();
      else if (wordProblemsLevel === "medium") problem = genWpMedium();
      else problem = genWpHard();
      tries++;
    } while (
      (problem.answer < 0 || !Number.isFinite(problem.answer)) &&
      tries < 30
    );
    if (problem.answer < 0) problem = genWpEasyAdd();
    return problem;
  }

  function generateProblemAnswers(correct) {
    const spread =
      wordProblemsLevel === "easy" ? 4 : wordProblemsLevel === "medium" ? 8 : 12;
    return buildUniqueOptions(correct, () => {
      const offsets = [
        -spread,
        -Math.ceil(spread / 2),
        -2,
        -1,
        1,
        2,
        Math.ceil(spread / 2),
        spread,
        randomInt(-3, 3),
      ];
      let w = correct + offsets[randomInt(0, offsets.length - 1)];
      if (w < 0) w = correct + randomInt(1, spread);
      if (w === correct) w = correct + randomInt(1, 3);
      return w;
    });
  }

  function generateWordProblemQuestion() {
    wordProblemsAnswered = false;
    $("wordproblems-feedback").textContent = "";
    $("wordproblems-feedback").className = "feedback";
    $("wordproblems-question-card").classList.remove("flash-correct", "flash-wrong");
    $("wordproblems-btn-next").disabled = true;

    wordProblemsCurrent = generateWordProblem();
    $("wordproblems-text").textContent = wordProblemsCurrent.text;

    const options = generateProblemAnswers(wordProblemsCurrent.answer);
    const container = $("wordproblems-answers");
    container.innerHTML = "";
    options.forEach((value, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "answer-btn";
      btn.textContent = String(value);
      btn.style.animationDelay = `${i * 0.05}s`;
      btn.style.animation = "screenIn 0.4s cubic-bezier(0.34, 1.2, 0.64, 1) backwards";
      btn.addEventListener("click", () => {
        Sound.unlock();
        checkWordProblemAnswer(btn, value);
      });
      container.appendChild(btn);
    });
  }

  function checkWordProblemAnswer(btn, value) {
    if (wordProblemsAnswered) return;
    wordProblemsAnswered = true;

    const chosen = Number(value);
    const isCorrect = chosen === wordProblemsCurrent.answer;
    const allBtns = $("wordproblems-answers").querySelectorAll(".answer-btn");

    allBtns.forEach((b) => {
      b.disabled = true;
      if (Number(b.textContent) === wordProblemsCurrent.answer) b.classList.add("reveal-correct");
    });

    if (isCorrect) {
      wordProblemsCorrect++;
      wordProblemsStreak++;
      btn.classList.add("correct-pick");
      $("wordproblems-feedback").textContent = "Bravissima, hai ragionato bene!";
      $("wordproblems-feedback").className = "feedback ok";
      $("wordproblems-question-card").classList.add("flash-correct");
      burstParticles(WP_BURST, 14, false);
      Sound.correct();
      popStat("wordproblems-stat-correct");
      popStat("wordproblems-stat-streak");
      if (wordProblemsStreak >= 3) $("wordproblems-streak-box").classList.add("on-fire");
    } else {
      wordProblemsWrong++;
      wordProblemsStreak = 0;
      $("wordproblems-streak-box").classList.remove("on-fire");
      btn.classList.add("wrong-pick");
      $("wordproblems-feedback").textContent =
        `Quasi! La risposta giusta era ${wordProblemsCurrent.answer}.`;
      $("wordproblems-feedback").className = "feedback ko";
      $("wordproblems-question-card").classList.add("flash-wrong");
      Sound.wrong();
      popStat("wordproblems-stat-wrong");
    }

    updateWordProblemsScore();
    saveWordProblemsBestIfNeeded();
    $("wordproblems-btn-next").disabled = false;
  }

  function updateWordProblemsScore() {
    $("wordproblems-stat-correct").textContent = String(wordProblemsCorrect);
    $("wordproblems-stat-wrong").textContent = String(wordProblemsWrong);
    $("wordproblems-stat-streak").textContent = String(wordProblemsStreak);
  }

  function getWordProblemsPercent() {
    const total = wordProblemsCorrect + wordProblemsWrong;
    return total === 0 ? 0 : Math.round((wordProblemsCorrect / total) * 100);
  }

  function loadWordProblemsBest() {
    const raw = localStorage.getItem(STORAGE_WORDPROBLEMS);
    return raw ? Number(raw) : null;
  }

  function saveWordProblemsBestIfNeeded() {
    const percent = getWordProblemsPercent();
    const prev = loadWordProblemsBest();
    if (prev === null || percent > prev) {
      localStorage.setItem(STORAGE_WORDPROBLEMS, String(percent));
      updateWordProblemsBestUI();
    }
  }

  function updateWordProblemsBestUI() {
    const best = loadWordProblemsBest();
    const el = $("wordproblems-best-score-setup");
    if (best === null) {
      el.hidden = true;
      return;
    }
    el.textContent = `Il tuo record problemi: ${best}%`;
    el.hidden = false;
  }

  function resetWordProblemsGame() {
    wordProblemsCorrect = 0;
    wordProblemsWrong = 0;
    wordProblemsStreak = 0;
    wordProblemsAnswered = false;
    $("wordproblems-streak-box").classList.remove("on-fire");
    updateWordProblemsScore();
  }

  function startWordProblemsGame() {
    wordProblemsLevel = getWordProblemsLevelFromUI();
    AppState.currentLevel = wordProblemsLevel;
    resetWordProblemsGame();
    Sound.unlock();
    Sound.start();
    showWordProblemsScreen("screen-wordproblems-game");
    generateWordProblemQuestion();
  }

  function initWordProblems() {
    document.querySelectorAll('input[name="wordproblems-level"]').forEach((el) => {
      el.addEventListener("change", () => {
        Sound.unlock();
        Sound.select();
      });
    });

    $("btn-open-wordproblems").addEventListener("click", () => {
      Sound.unlock();
      Sound.select();
      showWordProblemsSetup();
    });
    $("btn-wordproblems-start").addEventListener("click", startWordProblemsGame);
    $("btn-wordproblems-to-hub").addEventListener("click", () => {
      playTap();
      showHome();
    });
    $("wordproblems-btn-next").addEventListener("click", () => {
      playTap();
      Sound.whoosh();
      generateWordProblemQuestion();
    });
    $("wordproblems-btn-restart").addEventListener("click", () => {
      playTap();
      resetWordProblemsGame();
      generateWordProblemQuestion();
    });
    $("wordproblems-btn-hub").addEventListener("click", () => {
      playTap();
      showHome();
    });
    updateWordProblemsBestUI();
  }

  Sound.init();
  initAllSoundUI();
  buildTableGrid();
  updateBestScoreUI();
  initEnglish();
  initMath();
  initClock();
  initCompare();
  initSequence();
  initMemory();
  initWordProblems();
  showHome();
})();
