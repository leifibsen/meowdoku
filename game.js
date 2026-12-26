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

const DIFFICULTY = {
  easy: { clues: 40, hints: 5 },
  medium: { clues: 32, hints: 3 },
  hard: { clues: 26, hints: 2 },
};

const MEEOWS = [
  'Miav! 😺',
  'Miav miav! 🐱',
  'Hrmm? 😸',
  'Miav! Det var ikke helt rigtigt... 🐈',
  'Katten er skuffet. 🙀',
];

const state = {
  solution: [],
  puzzle: [],
  board: [],
  given: [],
  selected: null,
  mistakes: 0,
  hintsLeft: 3,
  seconds: 0,
  timerId: null,
  won: false,
};

const boardEl = document.getElementById('board');
const timerEl = document.getElementById('timer');
const mistakesEl = document.getElementById('mistakes');
const hintsEl = document.getElementById('hints');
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

function createEmptyGrid() {
  return Array.from({ length: 9 }, () => Array(9).fill(0));
}

function isValidPlacement(grid, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (grid[row][i] === num || grid[i][col] === num) return false;
  }
  const boxRow = row - (row % 3);
  const boxCol = col - (col % 3);
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (grid[r][c] === num) return false;
    }
  }
  return true;
}

function fillGrid(grid) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const num of nums) {
          if (isValidPlacement(grid, row, col, num)) {
            grid[row][col] = num;
            if (fillGrid(grid)) return true;
            grid[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function countSolutions(grid, limit = 2) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        let count = 0;
        for (let num = 1; num <= 9; num++) {
          if (isValidPlacement(grid, row, col, num)) {
            grid[row][col] = num;
            count += countSolutions(grid, limit - count);
            grid[row][col] = 0;
            if (count >= limit) return count;
          }
        }
        return count;
      }
    }
  }
  return 1;
}

function generatePuzzle(clues) {
  const solution = createEmptyGrid();
  fillGrid(solution);

  const puzzle = solution.map((row) => [...row]);
  const positions = shuffle(
    Array.from({ length: 81 }, (_, i) => ({ row: Math.floor(i / 9), col: i % 9 }))
  );

  let removed = 0;
  const target = 81 - clues;
  for (const { row, col } of positions) {
    if (removed >= target) break;
    const backup = puzzle[row][col];
    puzzle[row][col] = 0;
    const test = puzzle.map((r) => [...r]);
    if (countSolutions(test) !== 1) {
      puzzle[row][col] = backup;
    } else {
      removed++;
    }
  }

  return { puzzle, solution };
}

function buildBoard() {
  boardEl.innerHTML = '';
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = row;
      cell.dataset.col = col;
      if (col === 2 || col === 5) cell.classList.add('box-right');
      if (row === 2 || row === 5) cell.classList.add('box-bottom');
      cell.addEventListener('click', () => selectCell(row, col));
      boardEl.appendChild(cell);
    }
  }
}

function cellEl(row, col) {
  return boardEl.children[row * 9 + col];
}

function render() {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const el = cellEl(row, col);
      const value = state.board[row][col];
      el.textContent = value === 0 ? '' : value;
      el.classList.toggle('given', state.given[row][col]);
      el.classList.toggle('user', !state.given[row][col] && value !== 0);
      el.classList.toggle('error', !state.given[row][col] && value !== 0 && value !== state.solution[row][col]);
      el.classList.remove('selected', 'related', 'hint');

      if (state.selected) {
        const [sr, sc] = state.selected;
        if (sr === row && sc === col) {
          el.classList.add('selected');
        } else if (sr === row || sc === col ||
          (Math.floor(sr / 3) === Math.floor(row / 3) && Math.floor(sc / 3) === Math.floor(col / 3))) {
          el.classList.add('related');
        }
      }
    }
  }
}

function selectCell(row, col) {
  if (state.won) return;
  if (state.given[row][col]) {
    state.selected = null;
    showMessage('Den celle er givet af katten. Prøv en tom celle! 😼', 'meow');
    render();
    return;
  }
  state.selected = [row, col];
  render();
}

function showMessage(text, type = '') {
  messageEl.textContent = text;
  messageEl.className = 'message ' + type;
}

function inputNumber(num) {
  if (state.won) return;
  if (!state.selected) {
    showMessage('Vælg en celle først! 👆', 'meow');
    return;
  }
  const [row, col] = state.selected;
  if (state.given[row][col]) return;

  state.board[row][col] = num;
  state.selected = [row, col];

  if (num !== 0 && num !== state.solution[row][col]) {
    state.mistakes++;
    mistakesEl.textContent = state.mistakes;
    showMessage(MEEOWS[randomInt(MEEOWS.length)], 'meow');
  } else {
    showMessage('');
  }
  render();
  checkWin();
}

function useHint() {
  if (state.won) return;
  if (state.hintsLeft <= 0) {
    showMessage('Ingen hints tilbage! Katten er træt. 😹', 'meow');
    return;
  }
  let row, col;
  if (state.selected && !state.given[state.selected[0]][state.selected[1]] &&
      state.board[state.selected[0]][state.selected[1]] !== state.solution[state.selected[0]][state.selected[1]]) {
    [row, col] = state.selected;
  } else {
    const empty = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (!state.given[r][c] && state.board[r][c] !== state.solution[r][c]) empty.push([r, c]);
      }
    }
    if (empty.length === 0) return;
    [row, col] = empty[randomInt(empty.length)];
  }
  state.hintsLeft--;
  hintsEl.textContent = state.hintsLeft;
  state.board[row][col] = state.solution[row][col];
  state.selected = [row, col];
  cellEl(row, col).classList.add('hint');
  showMessage(`Katten viser dig et tal! 🐱 (${state.hintsLeft} hints tilbage)`, 'meow');
  render();
  cellEl(row, col).classList.add('hint');
  checkWin();
}

function checkWin() {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (state.board[row][col] !== state.solution[row][col]) return;
    }
  }
  state.won = true;
  clearInterval(state.timerId);
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      cellEl(row, col).classList.add('won');
    }
  }
  const fact = CAT_FACTS[randomInt(CAT_FACTS.length)];
  catFactTextEl.textContent = fact;
  catFactEl.classList.remove('hidden');
  showMessage(` 🎉 Tillykke! Du løste det på ${formatTime(state.seconds)}! 🎉`, 'win');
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
  const diff = DIFFICULTY[difficultyEl.value];
  const { puzzle, solution } = generatePuzzle(diff.clues);

  state.solution = solution;
  state.puzzle = puzzle;
  state.board = puzzle.map((row) => [...row]);
  state.given = puzzle.map((row) => row.map((v) => v !== 0));
  state.selected = null;
  state.mistakes = 0;
  state.hintsLeft = diff.hints;
  state.won = false;

  mistakesEl.textContent = '0';
  hintsEl.textContent = state.hintsLeft;
  catFactEl.classList.add('hidden');
  showMessage('');

  buildBoard();
  render();
  startTimer();
}

document.querySelectorAll('.num-btn').forEach((btn) => {
  btn.addEventListener('click', () => inputNumber(Number(btn.dataset.num)));
});

document.getElementById('new-game').addEventListener('click', newGame);
document.getElementById('hint').addEventListener('click', useHint);
difficultyEl.addEventListener('change', newGame);

document.addEventListener('keydown', (event) => {
  if (event.key >= '1' && event.key <= '9') {
    inputNumber(Number(event.key));
  } else if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
    inputNumber(0);
  } else if (event.key.startsWith('Arrow') && state.selected) {
    event.preventDefault();
    let [row, col] = state.selected;
    if (event.key === 'ArrowUp') row = (row + 8) % 9;
    if (event.key === 'ArrowDown') row = (row + 1) % 9;
    if (event.key === 'ArrowLeft') col = (col + 8) % 9;
    if (event.key === 'ArrowRight') col = (col + 1) % 9;
    state.selected = [row, col];
    render();
  }
});

newGame();
