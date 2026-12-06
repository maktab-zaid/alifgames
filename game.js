/* ============================================================
   ALIF KI DUNIYA - HINGLISH + ARABIC KIDS LEARNING GAME ENGINE
   ============================================================ */

// 1. DATA: Complete 28 Arabic Alphabet with Hinglish meanings & Emojis
const ARABIC_ALPHABET = [
  { char: 'أ', name: 'Alif', word: 'أَسَد', enWord: 'Asad (Sher / Lion)', emoji: '🦁', color: '#ff595e' },
  { char: 'ب', name: 'Baa', word: 'بَطَّة', enWord: 'Batta (Batakh / Duck)', emoji: '🦆', color: '#ff924c' },
  { char: 'ت', name: 'Taa', word: 'تُفَّاح', enWord: 'Tuffah (Seb / Apple)', emoji: '🍎', color: '#ffca3a' },
  { char: 'ث', name: 'Thaa', word: 'ثَعْلَب', enWord: 'Tha\'lab (Lomdi / Fox)', emoji: '🦊', color: '#8ac926' },
  { char: 'ج', name: 'Jeem', word: 'جَمَل', enWord: 'Jamal (Oont / Camel)', emoji: '🐪', color: '#1982c4' },
  { char: 'ح', name: 'Haa', word: 'حِصَان', enWord: 'Hisaan (Ghoda / Horse)', emoji: '🐴', color: '#6a4c93' },
  { char: 'خ', name: 'Khaa', word: 'خَرُوف', enWord: 'Kharoof (Bhed / Sheep)', emoji: '🐑', color: '#f72585' },
  { char: 'د', name: 'Daal', word: 'دُب', enWord: 'Dubb (Bhalu / Bear)', emoji: '🐻', color: '#7209b7' },
  { char: 'ذ', name: 'Dhaal', word: 'ذِئْب', enWord: 'Dhi\'b (Bhediya / Wolf)', emoji: '🐺', color: '#3a0ca3' },
  { char: 'ر', name: 'Raa', word: 'رِيشَة', enWord: 'Reesha (Pankh / Feather)', emoji: '🪶', color: '#4361ee' },
  { char: 'ز', name: 'Zaay', word: 'زَرَافَة', enWord: 'Zarafa (Giraffe)', emoji: '🦒', color: '#4cc9f0' },
  { char: 'س', name: 'Seen', word: 'سَمَكَة', enWord: 'Samaka (Machhli / Fish)', emoji: '🐟', color: '#06d6a0' },
  { char: 'ش', name: 'Sheen', word: 'شَمْس', enWord: 'Shams (Suraj / Sun)', emoji: '☀️', color: '#ffd166' },
  { char: 'ص', name: 'Saad', word: 'صَقْر', enWord: 'Saqr (Baaz / Falcon)', emoji: '🦅', color: '#f77f00' },
  { char: 'ض', name: 'Daad', word: 'ضِفْدَع', enWord: 'Difda\' (Mendhak / Frog)', emoji: '🐸', color: '#588157' },
  { char: 'ط', name: 'Taa', word: 'طَائِر', enWord: 'Taa\'ir (Chidiya / Bird)', emoji: '🦜', color: '#3a86ff' },
  { char: 'ظ', name: 'Dhaa', word: 'ظَبْي', enWord: 'Dhabi (Hiran / Deer)', emoji: '🦌', color: '#8338ec' },
  { char: 'ع', name: 'Ain', word: 'عَيْن', enWord: 'Ayn (Aankh / Eye)', emoji: '👁️', color: '#ff006e' },
  { char: 'غ', name: 'Ghain', word: 'غَزَال', enWord: 'Ghazaal (Hiran / Gazelle)', emoji: '🦌', color: '#fb5607' },
  { char: 'ف', name: 'Faa', word: 'فَرَاشَة', enWord: 'Farasha (Titli / Butterfly)', emoji: '🦋', color: '#ffbe0b' },
  { char: 'ق', name: 'Qaaf', word: 'قِطَّة', enWord: 'Qitta (Billi / Cat)', emoji: '🐱', color: '#00b4d8' },
  { char: 'ك', name: 'Kaaf', word: 'كِتَاب', enWord: 'Kitaab (Kitaab / Book)', emoji: '📖', color: '#7b2cbf' },
  { char: 'ل', name: 'Laam', word: 'لَيْمُون', enWord: 'Laymoon (Nimbu / Lemon)', emoji: '🍋', color: '#e0aaff' },
  { char: 'م', name: 'Meem', word: 'مَوْز', enWord: 'Mawz (Kela / Banana)', emoji: '🍌', color: '#f39c12' },
  { char: 'ن', name: 'Noon', word: 'نَحْلَة', enWord: 'Nahla (Madhumakkhi / Bee)', emoji: '🐝', color: '#2ecc71' },
  { char: 'هـ', name: 'Haa', word: 'هِلَال', enWord: 'Hilaal (Chaand / Crescent)', emoji: '🌙', color: '#3498db' },
  { char: 'و', name: 'Waaw', word: 'وَرْدَة', enWord: 'Warda (Phool / Flower)', emoji: '🌹', color: '#e74c3c' },
  { char: 'ي', name: 'Yaa', word: 'يَد', enWord: 'Yad (Haath / Hand)', emoji: '✋', color: '#9b59b6' }
];

// 2. GLOBAL STATE
let starsCount = parseInt(localStorage.getItem('arabic_kids_stars') || '0');
let isAudioEnabled = false; // Default: Visual Mode (No voice unless turned ON)
let currentView = 'menu-view';
let audioCtx = null;

// Initialize on Load
document.addEventListener('DOMContentLoaded', () => {
  updateStarsDisplay();
  setupAudioToggle();
  setupHomeButton();
  initSafariGrid();
  initTracingEngine();
});

// Sound Effects Synthesizer (Zero external dependencies)
function initAudioContext() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
}

function playTone(freq, type = 'sine', duration = 0.2, gainVal = 0.15) {
  if (!isAudioEnabled) return;
  try {
    initAudioContext();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.warn("Audio play error", e);
  }
}

// Built-in Synthesized SFX
function sfxPop() {
  if (!isAudioEnabled) return;
  playTone(450, 'triangle', 0.08, 0.2);
}

function sfxMatch() {
  if (!isAudioEnabled) return;
  playTone(523.25, 'sine', 0.15, 0.2); // C5
  setTimeout(() => playTone(659.25, 'sine', 0.2, 0.2), 100); // E5
  setTimeout(() => playTone(783.99, 'sine', 0.3, 0.2), 200); // G5
}

function sfxStar() {
  if (!isAudioEnabled) return;
  playTone(880, 'sine', 0.12, 0.25);
  setTimeout(() => playTone(1174.66, 'sine', 0.25, 0.25), 90);
}

function sfxWrong() {
  if (!isAudioEnabled) return;
  playTone(220, 'sawtooth', 0.2, 0.1);
}

// Optional Arabic Pronunciation (SpeechSynthesis)
function speakArabic(text) {
  if (!isAudioEnabled) return;
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.85; // Kid friendly speed
    window.speechSynthesis.speak(utterance);
  }
}

// Stars Manager
function addStars(num) {
  starsCount += num;
  localStorage.setItem('arabic_kids_stars', starsCount);
  updateStarsDisplay();
  sfxStar();
}

function updateStarsDisplay() {
  const el = document.getElementById('star-count');
  if (el) el.innerText = starsCount;
}

// Audio Toggle Button
function setupAudioToggle() {
  const btn = document.getElementById('audio-toggle-btn');
  const icon = document.getElementById('audio-icon');
  const label = document.getElementById('audio-label');

  btn.addEventListener('click', () => {
    isAudioEnabled = !isAudioEnabled;
    initAudioContext();
    if (isAudioEnabled) {
      icon.innerText = '🔊';
      label.innerText = 'Awaaz Chalu (Sound ON)';
      sfxStar();
    } else {
      icon.innerText = '🔇';
      label.innerText = 'Awaaz Band (Visual Mode)';
    }
  });
}

// Home Navigation
function setupHomeButton() {
  document.getElementById('home-btn').addEventListener('click', () => {
    switchView('menu-view');
    stopBalloonGame();
  });
}

function switchView(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const target = document.getElementById(viewId);
  if (target) {
    target.classList.add('active');
    currentView = viewId;
  }
}

// Confetti Celebration
function triggerCelebration() {
  if (typeof confetti === 'function') {
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 }
    });
  }
}

/* ============================================================
   GAME 1: BALLOON POP ENGINE (EASY / MEDIUM / HARD + LEVELS)
   ============================================================ */
let balloonInterval = null;
let currentTargetLetter = null;
let balloonStreak = 0;
let balloonMode = 'easy';
let balloonLevel = 1;
let balloonLevelPops = 0;

const BALLOON_MODES = {
  easy:   { spawnMs: 750, perWave: 2, minDur: 5.0, maxDur: 6.6, targetChance: 0.45, baseGoal: 5,  maxActive: 14 },
  medium: { spawnMs: 550, perWave: 2, minDur: 3.8, maxDur: 5.2, targetChance: 0.35, baseGoal: 7,  maxActive: 18 },
  hard:   { spawnMs: 400, perWave: 3, minDur: 2.8, maxDur: 4.0, targetChance: 0.30, baseGoal: 10, maxActive: 24 }
};

const BALLOON_COLORS = ['#ff595e', '#ff924c', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#f72585'];

function getLevelGoal() {
  const cfg = BALLOON_MODES[balloonMode];
  return cfg.baseGoal + (balloonLevel - 1) * 2;
}

function setBalloonMode(mode) {
  if (!BALLOON_MODES[mode]) return;
  balloonMode = mode;
  balloonLevel = 1;
  balloonLevelPops = 0;
  balloonStreak = 0;

  document.querySelectorAll('.mode-pill-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  updateStreakDisplay();
  updateBalloonLevelDisplay();
  pickNextTargetLetter();
  startBalloonSpawner();
  showLevelBanner(`Mode: ${mode.toUpperCase()} • Level 1 🚀`);
}

function startBalloonGame() {
  switchView('balloon-game-view');
  balloonLevel = 1;
  balloonLevelPops = 0;
  balloonStreak = 0;
  updateStreakDisplay();
  updateBalloonLevelDisplay();
  pickNextTargetLetter();
  startBalloonSpawner();
}

function pickNextTargetLetter() {
  currentTargetLetter = ARABIC_ALPHABET[Math.floor(Math.random() * ARABIC_ALPHABET.length)];
  document.getElementById('target-letter-char').innerText = currentTargetLetter.char;
  document.getElementById('target-letter-name').innerText = currentTargetLetter.name;
  document.getElementById('target-letter-hint').innerText = `${currentTargetLetter.emoji} ${currentTargetLetter.word} (${currentTargetLetter.enWord})`;
}

function updateStreakDisplay() {
  const el = document.getElementById('balloon-streak');
  if (el) el.innerText = `🔥 ${balloonStreak}`;
}

function updateBalloonLevelDisplay() {
  const lvlEl = document.getElementById('balloon-level');
  const progEl = document.getElementById('balloon-level-progress');
  if (lvlEl) lvlEl.innerText = balloonLevel;
  if (progEl) progEl.innerText = `${balloonLevelPops}/${getLevelGoal()}`;
}

function showLevelBanner(text) {
  const banner = document.getElementById('balloon-level-banner');
  if (!banner) return;
  banner.innerText = text;
  banner.classList.add('show');
  setTimeout(() => banner.classList.remove('show'), 1400);
}

function startBalloonSpawner() {
  stopBalloonGame();
  const sky = document.getElementById('balloon-sky');
  const banner = document.getElementById('balloon-level-banner');
  sky.innerHTML = '';
  if (banner) sky.appendChild(banner);

  const cfg = BALLOON_MODES[balloonMode];
  // Speed up slightly as level increases (clamped)
  const levelSpeedFactor = Math.max(0.75, 1 - (balloonLevel - 1) * 0.05);
  const spawnDelay = Math.round(cfg.spawnMs * levelSpeedFactor);

  // Instant starter waves so kids never wait on an empty screen
  spawnBalloonWave();
  setTimeout(() => {
    if (currentView === 'balloon-game-view') spawnBalloonWave();
  }, 260);

  balloonInterval = setInterval(() => {
    if (currentView === 'balloon-game-view') {
      spawnBalloonWave();
    }
  }, spawnDelay);
}

function spawnBalloonWave() {
  const sky = document.getElementById('balloon-sky');
  if (!sky) return;
  const cfg = BALLOON_MODES[balloonMode];
  const activeCount = sky.querySelectorAll('.balloon').length;
  if (activeCount >= cfg.maxActive) return;

  const extraFromLevel = balloonLevel >= 4 ? 1 : 0;
  const count = cfg.perWave + extraFromLevel;
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      if (currentView === 'balloon-game-view') spawnBalloon();
    }, i * 110);
  }
}

function stopBalloonGame() {
  if (balloonInterval) {
    clearInterval(balloonInterval);
    balloonInterval = null;
  }
}

function spawnBalloon() {
  const sky = document.getElementById('balloon-sky');
  if (!sky) return;

  const cfg = BALLOON_MODES[balloonMode];
  if (sky.querySelectorAll('.balloon').length >= cfg.maxActive) return;

  let letterObj;
  if (Math.random() < cfg.targetChance && currentTargetLetter) {
    letterObj = currentTargetLetter;
  } else {
    letterObj = ARABIC_ALPHABET[Math.floor(Math.random() * ARABIC_ALPHABET.length)];
  }

  const balloon = document.createElement('div');
  balloon.className = 'balloon';
  const color = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
  balloon.style.backgroundColor = color;

  const posX = Math.floor(Math.random() * 78) + 4;
  balloon.style.left = `${posX}%`;

  const levelSpeedFactor = Math.max(0.75, 1 - (balloonLevel - 1) * 0.04);
  const duration = (Math.random() * (cfg.maxDur - cfg.minDur) + cfg.minDur) * levelSpeedFactor;
  balloon.style.animationDuration = `${duration.toFixed(2)}s`;

  balloon.innerHTML = `
    <span class="balloon-char">${letterObj.char}</span>
    <div class="balloon-string"></div>
  `;

  balloon.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    handleBalloonClick(balloon, letterObj);
  });

  sky.appendChild(balloon);

  setTimeout(() => {
    if (balloon.parentNode) {
      balloon.remove();
    }
  }, duration * 1000 + 100);
}

function handleBalloonClick(balloon, letterObj) {
  if (letterObj.char === currentTargetLetter.char) {
    sfxPop();
    createPopParticles(balloon, '✨ ⭐ ✨');
    balloon.remove();
    balloonStreak++;
    balloonLevelPops++;
    updateStreakDisplay();
    addStars(1);

    if (balloonLevelPops >= getLevelGoal()) {
      balloonLevel++;
      balloonLevelPops = 0;
      addStars(3);
      triggerCelebration();
      showLevelBanner(`🎉 Shabash! Level ${balloonLevel} Shuru!`);
      pickNextTargetLetter();
      startBalloonSpawner();
    } else if (balloonStreak % 3 === 0) {
      if (balloonStreak % 6 === 0) triggerCelebration();
      pickNextTargetLetter();
    }
    updateBalloonLevelDisplay();
  } else {
    sfxWrong();
    createPopParticles(balloon, '💭');
  }
}

function createPopParticles(balloon, text) {
  const sky = document.getElementById('balloon-sky');
  if (!sky) return;
  const skyRect = sky.getBoundingClientRect();
  const bRect = balloon.getBoundingClientRect();

  const p = document.createElement('div');
  p.className = 'pop-particle';
  p.innerText = text;
  p.style.left = `${Math.max(10, bRect.left - skyRect.left)}px`;
  p.style.top = `${Math.max(10, bRect.top - skyRect.top)}px`;
  sky.appendChild(p);
  setTimeout(() => p.remove(), 600);
}

/* ============================================================
   GAME 2: MEMORY MATCH CARDS ENGINE
   ============================================================ */
let flippedCards = [];
let matchedCount = 0;
let totalPairsCount = 4;
let memoryLevel = 1;

function startMemoryGame() {
  switchView('memory-game-view');
  initMemoryCards();
}

function initMemoryCards() {
  flippedCards = [];
  matchedCount = 0;
  totalPairsCount = Math.min(3 + memoryLevel, 8);

  document.getElementById('memory-level').innerText = memoryLevel;
  document.getElementById('matched-pairs').innerText = '0';
  document.getElementById('total-pairs').innerText = totalPairsCount;

  const shuffledAlphabet = [...ARABIC_ALPHABET].sort(() => 0.5 - Math.random());
  const selectedLetters = shuffledAlphabet.slice(0, totalPairsCount);

  let deck = [];
  selectedLetters.forEach((item, idx) => {
    deck.push({
      id: `pair_${idx}_a`,
      pairId: idx,
      type: 'letter',
      item: item
    });
    deck.push({
      id: `pair_${idx}_b`,
      pairId: idx,
      type: 'visual',
      item: item
    });
  });

  deck.sort(() => 0.5 - Math.random());

  const grid = document.getElementById('memory-cards-grid');
  grid.innerHTML = '';

  deck.forEach(cardData => {
    const card = document.createElement('div');
    card.className = 'mem-card';
    card.dataset.pairId = cardData.pairId;
    card.dataset.id = cardData.id;

    let backContent = '';
    if (cardData.type === 'letter') {
      backContent = `<span class="card-big-char">${cardData.item.char}</span>`;
    } else {
      backContent = `
        <span class="card-emoji-visual">${cardData.item.emoji}</span>
        <span class="card-word-caption" dir="rtl">${cardData.item.word}</span>
      `;
    }

    card.innerHTML = `
      <div class="mem-card-inner">
        <div class="mem-card-front">❓</div>
        <div class="mem-card-back">${backContent}</div>
      </div>
    `;

    card.addEventListener('click', () => handleCardFlip(card, cardData));
    grid.appendChild(card);
  });
}

function handleCardFlip(cardEl, cardData) {
  if (cardEl.classList.contains('flipped') || cardEl.classList.contains('matched') || flippedCards.length >= 2) {
    return;
  }

  sfxPop();
  cardEl.classList.add('flipped');
  flippedCards.push({ el: cardEl, data: cardData });

  if (flippedCards.length === 2) {
    const [c1, c2] = flippedCards;
    if (c1.data.pairId === c2.data.pairId) {
      setTimeout(() => {
        sfxMatch();
        c1.el.classList.add('matched');
        c2.el.classList.add('matched');
        matchedCount++;
        document.getElementById('matched-pairs').innerText = matchedCount;
        addStars(2);
        flippedCards = [];

        if (matchedCount === totalPairsCount) {
          triggerCelebration();
          setTimeout(() => {
            memoryLevel++;
            initMemoryCards();
          }, 1200);
        }
      }, 400);
    } else {
      setTimeout(() => {
        sfxWrong();
        c1.el.classList.remove('flipped');
        c2.el.classList.remove('flipped');
        flippedCards = [];
      }, 900);
    }
  }
}

/* ============================================================
   GAME 3: MAGIC LETTER TRACING ENGINE
   ============================================================ */
let traceIndex = 0;
let brushColor = '#ff3860';
let isDrawing = false;
let canvas, ctx;

function startTracingGame() {
  switchView('trace-game-view');
  updateTraceLetter();
  setTimeout(resizeTraceCanvas, 60);
}

function initTracingEngine() {
  canvas = document.getElementById('trace-canvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d');

  window.addEventListener('resize', resizeTraceCanvas);

  const startDraw = (e) => {
    isDrawing = true;
    draw(e);
  };
  const endDraw = () => {
    isDrawing = false;
    ctx.beginPath();
  };

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mouseup', endDraw);
  canvas.addEventListener('mouseleave', endDraw);
  canvas.addEventListener('mousemove', draw);

  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startDraw(e.touches[0]);
  }, { passive: false });
  canvas.addEventListener('touchend', endDraw);
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    draw(e.touches[0]);
  }, { passive: false });
}

function resizeTraceCanvas() {
  if (!canvas) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
}

function draw(e) {
  if (!isDrawing || !ctx) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (brushColor === 'rainbow') {
    const rainbowColors = ['#ff0054', '#ff5400', '#ffbd00', '#00f5d4', '#7b2cbf'];
    ctx.strokeStyle = rainbowColors[Math.floor(Math.random() * rainbowColors.length)];
    ctx.shadowBlur = 15;
    ctx.shadowColor = ctx.strokeStyle;
  } else {
    ctx.strokeStyle = brushColor;
    ctx.shadowBlur = 12;
    ctx.shadowColor = brushColor;
  }

  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
}

function selectBrushColor(color, evt) {
  brushColor = color;
  document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
  const target = evt ? evt.target : (window.event ? window.event.target : null);
  if (target && target.classList.contains('color-dot')) {
    target.classList.add('active');
  }
  sfxPop();
}

function clearTracingCanvas() {
  if (ctx && canvas) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sfxPop();
  }
}

function updateTraceLetter() {
  const item = ARABIC_ALPHABET[traceIndex];
  document.getElementById('canvas-guide-letter').innerText = item.char;
  document.getElementById('trace-letter-name').innerText = `${item.char} - ${item.name}`;
  document.getElementById('trace-word-hint').innerText = `${item.emoji} ${item.word} (${item.enWord})`;
  clearTracingCanvas();
}

function nextTraceLetter() {
  traceIndex = (traceIndex + 1) % ARABIC_ALPHABET.length;
  updateTraceLetter();
  sfxPop();
}

function prevTraceLetter() {
  traceIndex = (traceIndex - 1 + ARABIC_ALPHABET.length) % ARABIC_ALPHABET.length;
  updateTraceLetter();
  sfxPop();
}

/* ============================================================
   GAME 4: SAFARI 28 LETTERS EXPLORER ENGINE
   ============================================================ */
function startSafariView() {
  switchView('safari-view');
}

function initSafariGrid() {
  const grid = document.getElementById('safari-grid');
  if (!grid) return;
  grid.innerHTML = '';

  ARABIC_ALPHABET.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'safari-item-card';
    card.innerHTML = `
      <span class="safari-char">${item.char}</span>
      <span class="safari-emoji">${item.emoji}</span>
      <span class="safari-name" dir="rtl">${item.word}</span>
    `;

    card.addEventListener('click', () => {
      openLetterModal(item);
    });

    grid.appendChild(card);
  });
}

let activeModalItem = null;

function openLetterModal(item) {
  activeModalItem = item;
  document.getElementById('modal-char').innerText = item.char;
  document.getElementById('modal-title').innerText = item.name;
  document.getElementById('modal-emoji').innerText = item.emoji;
  document.getElementById('modal-word-ar').innerText = item.word;
  document.getElementById('modal-word-en').innerText = item.enWord;

  const modal = document.getElementById('letter-modal');
  modal.classList.add('active');
  sfxPop();
}

function closeModal(event) {
  if (event.target.id === 'letter-modal') {
    closeModalDirect();
  }
}

function closeModalDirect() {
  const modal = document.getElementById('letter-modal');
  modal.classList.remove('active');
  sfxPop();
}

function speakCurrentModal() {
  if (activeModalItem) {
    if (!isAudioEnabled) {
      isAudioEnabled = true;
      document.getElementById('audio-icon').innerText = '🔊';
      document.getElementById('audio-label').innerText = 'Awaaz Chalu (Sound ON)';
    }
    speakArabic(`${activeModalItem.char}. ${activeModalItem.word}`);
  }
}
