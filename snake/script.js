(function () {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const GRID_SIZE = 20;
  const COLS = canvas.width / GRID_SIZE;
  const ROWS = canvas.height / GRID_SIZE;

  const DIR = { UP: [0, -1], DOWN: [0, 1], LEFT: [-1, 0], RIGHT: [1, 0] };

  let snake = [];
  let food = { x: 0, y: 0 };
  let direction = DIR.RIGHT;
  let nextDirection = DIR.RIGHT;
  let score = 0;
  let highScore = parseInt(localStorage.getItem('snakeHighScore') || '0', 10);
  let gameOver = false;
  let paused = false;
  let started = false;
  let gameLoopId = null;
  let lastTick = 0;
  const MS_PER_TICK = 120;

  const els = {
    score: document.getElementById('score'),
    highScore: document.getElementById('high-score'),
    finalScore: document.getElementById('final-score'),
    btnStart: document.getElementById('btn-start'),
    btnPause: document.getElementById('btn-pause'),
    overlayStart: document.getElementById('overlay-start'),
    overlayPause: document.getElementById('overlay-pause'),
    overlayGameOver: document.getElementById('overlay-game-over'),
  };

  function initSnake() {
    const cx = Math.floor(COLS / 2);
    const cy = Math.floor(ROWS / 2);
    snake = [
      { x: cx, y: cy },
      { x: cx - 1, y: cy },
      { x: cx - 2, y: cy },
    ];
    direction = DIR.RIGHT;
    nextDirection = DIR.RIGHT;
  }

  function spawnFood() {
    const empty = [];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!snake.some((s) => s.x === x && s.y === y)) empty.push({ x, y });
      }
    }
    if (empty.length === 0) return;
    const idx = Math.floor(Math.random() * empty.length);
    food = empty[idx];
  }

  function drawGrid() {
    ctx.fillStyle = '#0f1419';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#1a2332';
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * GRID_SIZE, 0);
      ctx.lineTo(x * GRID_SIZE, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * GRID_SIZE);
      ctx.lineTo(canvas.width, y * GRID_SIZE);
      ctx.stroke();
    }
  }

  function drawSnake() {
    snake.forEach((seg, i) => {
      const isHead = i === 0;
      const x = seg.x * GRID_SIZE;
      const y = seg.y * GRID_SIZE;
      const pad = 1;
      const size = GRID_SIZE - pad * 2;

      if (isHead) {
        ctx.fillStyle = '#1db954';
        ctx.shadowColor = 'rgba(29, 185, 84, 0.5)';
        ctx.shadowBlur = 6;
      } else {
        ctx.fillStyle = '#1ed760';
        ctx.shadowBlur = 0;
      }
      ctx.fillRect(x + pad, y + pad, size, size);

      if (isHead) {
        ctx.fillStyle = '#0d2d1a';
        const eyeSize = 3;
        const eyeOffset = 5;
        let ex1 = x + eyeOffset, ey1 = y + eyeOffset;
        let ex2 = x + GRID_SIZE - eyeOffset - eyeSize, ey2 = y + eyeOffset;
        if (direction === DIR.LEFT) { ex1 = x + pad + 2; ex2 = x + GRID_SIZE - eyeOffset - eyeSize; }
        else if (direction === DIR.RIGHT) { ex1 = x + eyeOffset; ex2 = x + GRID_SIZE - pad - eyeSize - 2; }
        else if (direction === DIR.UP) { ey1 = y + pad + 2; ey2 = y + pad + 2; }
        else if (direction === DIR.DOWN) { ey1 = y + GRID_SIZE - eyeSize - 2; ey2 = y + GRID_SIZE - eyeSize - 2; }
        ctx.fillRect(ex1, ey1, eyeSize, eyeSize);
        ctx.fillRect(ex2, ey2, eyeSize, eyeSize);
      }
    });
    ctx.shadowBlur = 0;
  }

  function drawFood() {
    const x = food.x * GRID_SIZE;
    const y = food.y * GRID_SIZE;
    const pad = 2;
    const size = GRID_SIZE - pad * 2;
    ctx.fillStyle = '#ff6b6b';
    ctx.shadowColor = 'rgba(255, 107, 107, 0.6)';
    ctx.shadowBlur = 8;
    ctx.fillRect(x + pad, y + pad, size, size);
    ctx.shadowBlur = 0;
  }

  function tick() {
    if (gameOver || paused || !started) return;

    direction = nextDirection;
    const [dx, dy] = direction;
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
      endGame();
      return;
    }
    if (snake.some((s) => s.x === head.x && s.y === head.y)) {
      endGame();
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      updateScore();
      spawnFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function draw() {
    drawGrid();
    drawFood();
    drawSnake();
  }

  function updateScore() {
    els.score.textContent = score;
    if (score > highScore) {
      highScore = score;
      localStorage.setItem('snakeHighScore', String(highScore));
      els.highScore.textContent = highScore;
    }
  }

  function showOverlay(id) {
    [els.overlayStart, els.overlayPause, els.overlayGameOver].forEach((el) => el.classList.add('d-none'));
    if (id) document.getElementById(id).classList.remove('d-none');
  }

  function startGame() {
    gameOver = false;
    paused = false;
    started = true;
    score = 0;
    updateScore();
    els.highScore.textContent = highScore;
    initSnake();
    spawnFood();
    showOverlay(null);
    els.btnStart.classList.add('d-none');
    els.btnPause.classList.remove('d-none');
    els.btnPause.innerHTML = '<i class="bi bi-pause-fill me-1"></i> Pause';
    draw();
  }

  function endGame() {
    gameOver = true;
    started = false;
    els.finalScore.textContent = score;
    showOverlay('overlay-game-over');
    els.btnStart.classList.remove('d-none');
    els.btnPause.classList.add('d-none');
    els.btnStart.innerHTML = '<i class="bi bi-arrow-repeat me-1"></i> Play Again';
  }

  function togglePause() {
    if (gameOver || !started) return;
    paused = !paused;
    if (paused) {
      showOverlay('overlay-pause');
      els.btnPause.innerHTML = '<i class="bi bi-play-fill me-1"></i> Resume';
    } else {
      showOverlay(null);
      els.btnPause.innerHTML = '<i class="bi bi-pause-fill me-1"></i> Pause';
    }
  }

  function gameLoop(now) {
    gameLoopId = requestAnimationFrame(gameLoop);
    if (!lastTick) lastTick = now;
    const elapsed = now - lastTick;
    if (elapsed >= MS_PER_TICK) {
      lastTick = now;
      tick();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (gameOver) startGame();
      else if (!started) {
        startGame();
      } else togglePause();
      return;
    }
    if (e.code === 'KeyP' && started && !gameOver) {
      e.preventDefault();
      togglePause();
      return;
    }
    if (!started || paused || gameOver) return;

    const keyDir = {
      ArrowUp: DIR.UP, ArrowDown: DIR.DOWN, ArrowLeft: DIR.LEFT, ArrowRight: DIR.RIGHT,
      KeyW: DIR.UP, KeyS: DIR.DOWN, KeyA: DIR.LEFT, KeyD: DIR.RIGHT,
    };
    const d = keyDir[e.code];
    if (!d) return;
    e.preventDefault();
    const [dx, dy] = d;
    const [odx, ody] = direction;
    if (dx !== -odx || dy !== -ody) nextDirection = d;
  });

  els.btnStart.addEventListener('click', () => {
    if (gameOver) startGame();
    else if (!started) startGame();
  });

  els.btnPause.addEventListener('click', () => togglePause());

  els.highScore.textContent = highScore;
  initSnake();
  spawnFood();
  draw();
  showOverlay('overlay-start');
  gameLoopId = requestAnimationFrame(gameLoop);
})();
