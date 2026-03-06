const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestScoreEl = document.getElementById('best-score');
const restartBtn = document.getElementById('restart');

const gridSize = 20;
const tileSize = canvas.width / gridSize;
const updateInterval = 110;

const bestKey = 'snake-best-score';
let bestScore = Number(localStorage.getItem(bestKey)) || 0;
bestScoreEl.textContent = bestScore;

let snake;
let direction;
let nextDirection;
let food;
let score;
let gameOver;
let lastTickTime;

function resetGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { ...direction };
  food = randomFood();
  score = 0;
  gameOver = false;
  lastTickTime = performance.now();
  scoreEl.textContent = score;
}

function randomFood() {
  let position;
  do {
    position = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize),
    };
  } while (snake?.some((segment) => segment.x === position.x && segment.y === position.y));
  return position;
}

function handleDirectionInput(key) {
  const mapping = {
    ArrowUp: { x: 0, y: -1 },
    KeyW: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    KeyS: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    KeyA: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    KeyD: { x: 1, y: 0 },
  };

  const selected = mapping[key];
  if (!selected) return;

  if (selected.x === -direction.x && selected.y === -direction.y) {
    return;
  }

  nextDirection = selected;
}

function update() {
  if (gameOver) return;

  direction = nextDirection;
  const head = snake[0];
  const newHead = { x: head.x + direction.x, y: head.y + direction.y };

  const hitWall =
    newHead.x < 0 || newHead.y < 0 || newHead.x >= gridSize || newHead.y >= gridSize;
  const hitSelf = snake.some((segment) => segment.x === newHead.x && segment.y === newHead.y);

  if (hitWall || hitSelf) {
    gameOver = true;
    return;
  }

  snake.unshift(newHead);

  if (newHead.x === food.x && newHead.y === food.y) {
    score += 1;
    scoreEl.textContent = score;
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem(bestKey, String(bestScore));
      bestScoreEl.textContent = bestScore;
    }
    food = randomFood();
  } else {
    snake.pop();
  }
}

function drawGrid() {
  ctx.strokeStyle = 'rgba(130, 157, 203, 0.15)';
  for (let i = 1; i < gridSize; i += 1) {
    const p = i * tileSize;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(canvas.width, p);
    ctx.stroke();
  }
}

function draw() {
  ctx.fillStyle = '#0f1a2d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawGrid();

  ctx.fillStyle = '#ff9f43';
  ctx.fillRect(food.x * tileSize + 2, food.y * tileSize + 2, tileSize - 4, tileSize - 4);

  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? '#79f2a3' : '#42d37e';
    ctx.fillRect(segment.x * tileSize + 2, segment.y * tileSize + 2, tileSize - 4, tileSize - 4);
  });

  if (gameOver) {
    ctx.fillStyle = 'rgba(6, 11, 22, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f6f8ff';
    ctx.textAlign = 'center';
    ctx.font = '700 34px sans-serif';
    ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 16);
    ctx.font = '500 20px sans-serif';
    ctx.fillText('点击“重新开始”再来一局', canvas.width / 2, canvas.height / 2 + 24);
  }
}

function loop(now) {
  if (now - lastTickTime >= updateInterval) {
    update();
    lastTickTime = now;
  }
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', (event) => {
  handleDirectionInput(event.code);
});

restartBtn.addEventListener('click', resetGame);

resetGame();
requestAnimationFrame(loop);
