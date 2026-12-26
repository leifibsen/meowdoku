'use strict';

const CAT_FACTS = [
  'Katte bruger deres haler til at holde balancen, når de hopper og lander. 🐾',
  'En kat spinder med en frekvens på 25-150 Hz, hvilket kan have helbredende effekter. 😸',
  'Katte har 32 forskellige muskler i hvert øre – de kan dreje ørerne 180 grader! 👂',
  'Kattens næseaftryk er unikt, præcis som et menneskes fingeraftryk. 👃',
  'Katte sover i gennemsnit 12-16 timer i døgnet. Nogle sover endda 20 timer! 😴',
  'En kat kan hoppe op til seks gange sin egen kropslængde. 🐈⬆️',
  'Katte har specialiserede morrhår, der kan registrere selv de mindste luftbevægelser. 📏',
  'Den ældste kat i verden blev 38 år gammel – svarende til omkring 170 menneskeår! 🎂',
  'Katte kan lave omkring 100 forskellige lyde, hunde kun omkring 10. 🗣️',
  'Når en kat slow-blinker til dig, er det dens måde at sige "jeg stoler på dig" på. 😌',
];

const MEEOWS = {
  row: 'Samme række som en anden kat! 🐈',
  col: 'Samme kolonne som en anden kat! 🐈',
  region: 'Der er allerede en kat i den farveregion! 😼',
  touch: 'Katte må ikke røre hinanden – heller ikke diagonalt! 🙀',
};

const REGION_COLORS = [
  '#ffd6a5',
  '#fdffb6',
  '#caffbf',
  '#9bf6ff',
  '#a0c4ff',
  '#ffc6ff',
  '#ffadad',
];

const HINTS_PER_GAME = 3;
const DOUBLE_TAP_MS = 280;

const state = {
  n: 6,
  regionOf: [],
  solution: [],
  cats: [],
  xMarks: [],
  history: [],
  hintsLeft: HINTS_PER_GAME,
  seconds: 0,
  timerId: null,
  won: false,
};

const boardEl = document.getElementById('board');
const timerEl = document.getElementById('timer');
const hintsEl = document.getElementById('hints');
const catCountEl = document.getElementById('cat-count');
const catTotalEl = document.getElementById('cat-total');
const messageEl = document.getElementById('message');
const catFactEl = document.getElementById('cat-fact');
const catFactTextEl = document.getElementById('cat-fact-text');
const difficultyEl = document.getElementById('difficulty');

function randomInt(max) {
  return Math.floor(Math.random() * max);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randomCatLayout(n) {
  const p = new Array(n).fill(-1);
  const used = new Array(n).fill(false);
  function bt(r) {
    if (r === n) return true;
    const cols = shuffle([...Array(n).keys()]);
    for (const c of cols) {
      if (used[c]) continue;
      if (r > 0 && Math.abs(p[r - 1] - c) < 2) continue;
      p[r] = c;
      used[c] = true;
      if (bt(r + 1)) return true;
      used[c] = false;
      p[r] = -1;
    }
    return false;
  }
  return bt(0) ? p : null;
}

function growRegions(n, layout) {
  const regionOf = Array.from({ length: n }, () => new Array(n).fill(-1));
  for (let r = 0; r < n; r++) regionOf[r][layout[r]] = r;
  let remaining = n * n - n;
  while (remaining > 0) {
    const frontier = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (regionOf[r][c] !== -1) continue;
        const adj = [];
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < n && nc >= 0 && nc < n && regionOf[nr][nc] !== -1) {
            adj.push(regionOf[nr][nc]);
          }
        }
        if (adj.length > 0) frontier.push({ r, c, adj });
      }
    }
    if (frontier.length === 0) return null;
    const cell = frontier[randomInt(frontier.length)];
    const reg = cell.adj[randomInt(cell.adj.length)];
    regionOf[cell.r][cell.c] = reg;
    remaining--;
  }
  return regionOf;
}

function countSolutions(n, regionOf, limit = 2) {
  let count = 0;
  const p = new Array(n).fill(-1);
  const colUsed = new Array(n).fill(false);
  const regionUsed = new Array(n).fill(false);
  function bt(r) {
    if (count >= limit) return;
    if (r === n) {
      count++;
      return;
    }
    for (let c = 0; c < n; c++) {
      if (colUsed[c]) continue;
      if (r > 0 && Math.abs(p[r - 1] - c) < 2) continue;
      const reg = regionOf[r][c];
      if (regionUsed[reg]) continue;
      p[r] = c;
      colUsed[c] = true;
      regionUsed[reg] = true;
      bt(r + 1);
      colUsed[c] = false;
      regionUsed[reg] = false;
      p[r] = -1;
    }
  }
  bt(0);
  return count;
}

function generatePuzzle(n) {
  const deadline = Date.now() + 10000;
  let layout = null;
  let regions = null;
  while (Date.now() < deadline) {
    layout = randomCatLayout(n);
    if (!layout) continue;
    regions = growRegions(n, layout);
    if (!regions) continue;
    if (countSolutions(n, regions) === 1) break;
  }
  return { layout, regions };
}

function createBoolGrid(n) {
  return Array.from({ length: n }, () => new Array(n).fill(false));
}

function checkCatPlacement(r, c) {
  const n = state.n;
  for (let i = 0; i < n; i++) {
    if (state.cats[r][i]) return 'row';
    if (state.cats[i][c]) return 'col';
  }
  const reg = state.regionOf[r][c];
  for (let rr = 0; rr < n; rr++) {
    for (let cc = 0; cc < n; cc++) {
      if (state.regionOf[rr][cc] === reg && state.cats[rr][cc]) return 'region';
    }
  }
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && state.cats[nr][nc]) return 'touch';
    }
  }
  return null;
}

function countCats() {
  let count = 0;
  for (let r = 0; r < state.n; r++) {
    for (let c = 0; c < state.n; c++) {
      if (state.cats[r][c]) count++;
    }
  }
  return count;
}

function pushHistory() {
  state.history.push({
    cats: state.cats.map((row) => [...row]),
    xMarks: state.xMarks.map((row) => [...row]),
  });
  if (state.history.length > 200) state.history.shift();
}

function buildBoard() {
  const n = state.n;
  boardEl.innerHTML = '';
  boardEl.style.setProperty('--n', n);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.style.backgroundColor = REGION_COLORS[state.regionOf[r][c] % REGION_COLORS.length];
      const reg = state.regionOf[r][c];
      if (c < n - 1 && state.regionOf[r][c + 1] !== reg) cell.classList.add('region-right');
      if (r < n - 1 && state.regionOf[r + 1][c] !== reg) cell.classList.add('region-bottom');
      cell.addEventListener('click', () => onCellClick(r, c));
      boardEl.appendChild(cell);
    }
  }
}

function cellEl(r, c) {
  return boardEl.children[r * state.n + c];
}

function cellFromPoint(x, y) {
  const el = document.elementFromPoint(x, y);
  if (!el || !el.classList || !el.classList.contains('cell')) return null;
  return { r: Number(el.dataset.row), c: Number(el.dataset.col) };
}

function render() {
  const n = state.n;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const el = cellEl(r, c);
      el.classList.toggle('cat-cell', state.cats[r][c]);
      el.classList.toggle('x', state.xMarks[r][c] && !state.cats[r][c]);
    }
  }
  catCountEl.textContent = countCats();
  catTotalEl.textContent = n;
}

function showMessage(text, type = '') {
  messageEl.textContent = text;
  messageEl.className = 'message ' + type;
}

let audioCtx = null;
let soundOn = true;

function playErrorSound() {
  if (!soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.25);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  } catch (e) {
    // Lyd er ikke tilgængelig – spillet fungerer uden
  }
}

function placeCat(r, c) {
  state.cats[r][c] = true;
  state.xMarks[r][c] = false;
}

function toggleCat(r, c) {
  if (state.won) return;
  if (state.cats[r][c]) {
    pushHistory();
    state.cats[r][c] = false;
    showMessage('Katten er fjernet. 🐾');
    render();
    return;
  }
  const reason = checkCatPlacement(r, c);
  if (reason) {
    showMessage(MEEOWS[reason], 'meow');
    playErrorSound();
    return;
  }
  pushHistory();
  placeCat(r, c);
  showMessage('');
  render();
  checkWin();
}

function toggleX(r, c) {
  if (state.won || state.cats[r][c]) return;
  pushHistory();
  state.xMarks[r][c] = !state.xMarks[r][c];
  render();
}

let pendingClick = null;
let suppressClick = false;
let drag = null;

function onCellClick(r, c) {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  if (pendingClick && pendingClick.r === r && pendingClick.c === c) {
    clearTimeout(pendingClick.timer);
    pendingClick = null;
    toggleCat(r, c);
    return;
  }
  if (pendingClick) {
    clearTimeout(pendingClick.timer);
    toggleX(pendingClick.r, pendingClick.c);
    pendingClick = null;
  }
  pendingClick = {
    r,
    c,
    timer: setTimeout(() => {
      toggleX(r, c);
      pendingClick = null;
    }, DOUBLE_TAP_MS),
  };
}

boardEl.addEventListener('pointerdown', (event) => {
  const cell = cellFromPoint(event.clientX, event.clientY);
  if (!cell) return;
  drag = { start: cell, last: cell, moved: false, historyPushed: false };
});

boardEl.addEventListener('pointermove', (event) => {
  if (!drag || state.won) return;
  const cell = cellFromPoint(event.clientX, event.clientY);
  if (!cell || (cell.r === drag.last.r && cell.c === drag.last.c)) return;
  if (!drag.moved && (cell.r !== drag.start.r || cell.c !== drag.start.c)) {
    drag.moved = true;
    if (!drag.historyPushed) {
      pushHistory();
      drag.historyPushed = true;
    }
    if (!state.cats[drag.start.r][drag.start.c]) state.xMarks[drag.start.r][drag.start.c] = true;
  }
  if (drag.moved && !state.cats[cell.r][cell.c]) {
    state.xMarks[cell.r][cell.c] = true;
    render();
  }
  drag.last = cell;
});

function endDrag() {
  if (drag && drag.moved) suppressClick = true;
  drag = null;
}

boardEl.addEventListener('pointerup', endDrag);
boardEl.addEventListener('pointercancel', endDrag);

function undo() {
  if (state.won) return;
  const snapshot = state.history.pop();
  if (!snapshot) {
    showMessage('Ingenting at fortryde! 😹', 'meow');
    return;
  }
  state.cats = snapshot.cats;
  state.xMarks = snapshot.xMarks;
  showMessage('Fortrudt én handling. ↩️');
  render();
}

function useHint() {
  if (state.won) return;
  if (state.hintsLeft <= 0) {
    showMessage('Ingen hints tilbage! Katten er træt. 😹', 'meow');
    return;
  }
  const candidates = [];
  for (let r = 0; r < state.n; r++) {
    const c = state.solution[r];
    if (!state.cats[r][c] && !checkCatPlacement(r, c)) candidates.push({ r, c });
  }
  if (candidates.length === 0) {
    showMessage('Dine katte blokerer hintet – prøv Fortryd eller Nulstil. 🤔', 'meow');
    return;
  }
  const { r, c } = candidates[randomInt(candidates.length)];
  pushHistory();
  state.hintsLeft--;
  hintsEl.textContent = state.hintsLeft;
  placeCat(r, c);
  render();
  const el = cellEl(r, c);
  el.classList.add('hint-cell');
  setTimeout(() => el.classList.remove('hint-cell'), 3000);
  showMessage(`Katten viser dig en placering! 🐱 (${state.hintsLeft} hints tilbage)`, 'meow');
  checkWin();
}

function resetBoard() {
  if (state.won) return;
  pushHistory();
  state.cats = createBoolGrid(state.n);
  state.xMarks = createBoolGrid(state.n);
  showMessage('Brættet er nulstillet. 🧹');
  render();
}

function checkWin() {
  if (countCats() !== state.n) return;
  state.won = true;
  clearInterval(state.timerId);
  for (let r = 0; r < state.n; r++) {
    for (let c = 0; c < state.n; c++) {
      if (state.cats[r][c]) cellEl(r, c).classList.add('won');
    }
  }
  const fact = CAT_FACTS[randomInt(CAT_FACTS.length)];
  catFactTextEl.textContent = fact;
  catFactEl.classList.remove('hidden');
  showMessage(`🎉 Tillykke! Alle katte er på plads på ${formatTime(state.seconds)}! 🎉`, 'win');
}

function formatTime(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function startTimer() {
  clearInterval(state.timerId);
  state.seconds = 0;
  timerEl.textContent = '00:00';
  state.timerId = setInterval(() => {
    state.seconds++;
    timerEl.textContent = formatTime(state.seconds);
  }, 1000);
}

function newGame() {
  const n = Number(difficultyEl.value);
  const { layout, regions } = generatePuzzle(n);

  state.n = n;
  state.solution = layout;
  state.regionOf = regions;
  state.cats = createBoolGrid(n);
  state.xMarks = createBoolGrid(n);
  state.history = [];
  state.hintsLeft = HINTS_PER_GAME;
  state.won = false;
  pendingClick = null;
  drag = null;

  hintsEl.textContent = state.hintsLeft;
  catFactEl.classList.add('hidden');
  showMessage('');

  buildBoard();
  render();
  startTimer();
}

document.getElementById('new-game').addEventListener('click', newGame);
document.getElementById('undo').addEventListener('click', undo);
document.getElementById('hint').addEventListener('click', useHint);
document.getElementById('reset').addEventListener('click', resetBoard);
document.getElementById('sound-toggle').addEventListener('click', (event) => {
  soundOn = !soundOn;
  event.currentTarget.textContent = soundOn ? '🔊' : '🔇';
});
difficultyEl.addEventListener('change', newGame);

newGame();
