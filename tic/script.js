const WIN_PATTERNS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const cells = document.querySelectorAll('.cell');
const turnDisplay = document.getElementById('turn-display');
const turnText = document.getElementById('turn-text');
const resultMessage = document.getElementById('result-message');
const resetBtn = document.getElementById('reset-btn');

let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameOver = false;

function updateTurnDisplay() {
  if (gameOver) return;
  turnText.textContent = `Player ${currentPlayer}'s turn`;
  turnDisplay.className = `turn-badge ${currentPlayer === 'X' ? 'turn-x' : 'turn-o'}`;
}

function checkWin() {
  for (const [a, b, c] of WIN_PATTERNS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return [a, b, c];
    }
  }
  return null;
}

function checkDraw() {
  return board.every((cell) => cell !== '');
}

function highlightWinningCells(indices) {
  indices.forEach((i) => cells[i].classList.add('winner'));
}

function endGame(winner, winIndices = null) {
  gameOver = true;
  if (winner) {
    resultMessage.textContent = `Player ${winner} wins!`;
    resultMessage.className = 'result-message win';
    turnText.textContent = `Player ${winner} wins!`;
    turnDisplay.className = 'turn-badge turn-win';
    if (winIndices) highlightWinningCells(winIndices);
  } else {
    resultMessage.textContent = "It's a draw!";
    resultMessage.className = 'result-message draw';
    turnText.textContent = 'Draw!';
    turnDisplay.className = 'turn-badge turn-draw';
  }
}

function handleCellClick(e) {
  const cell = e.target;
  if (!cell.classList.contains('cell')) return;
  const index = parseInt(cell.dataset.index, 10);

  if (gameOver || board[index]) return;

  board[index] = currentPlayer;
  cell.textContent = currentPlayer;
  cell.classList.add('taken', currentPlayer.toLowerCase());

  const winIndices = checkWin();
  if (winIndices) {
    endGame(currentPlayer, winIndices);
    return;
  }
  if (checkDraw()) {
    endGame(null);
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  updateTurnDisplay();
}

function resetGame() {
  board = ['', '', '', '', '', '', '', '', ''];
  currentPlayer = 'X';
  gameOver = false;

  cells.forEach((cell) => {
    cell.textContent = '';
    cell.classList.remove('taken', 'x', 'o', 'winner');
  });

  resultMessage.textContent = '';
  resultMessage.className = 'result-message';
  updateTurnDisplay();
}

cells.forEach((cell) => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);

updateTurnDisplay();
