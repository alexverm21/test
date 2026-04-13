const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const scoreNode = document.getElementById('score');
const levelNode = document.getElementById('level');
const restartButton = document.getElementById('restart');

const SHAPES = {
  I: [[1, 1, 1, 1]],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
  ],
  L: [
    [1, 0, 0],
    [1, 1, 1],
  ],
  J: [
    [0, 0, 1],
    [1, 1, 1],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
  ],
};

const COLORS = {
  I: '#00f0f0',
  O: '#f0f000',
  T: '#a000f0',
  L: '#f0a000',
  J: '#0000f0',
  S: '#00f000',
  Z: '#f00000',
};

let board = [];
let piece = null;
let score = 0;
let lines = 0;
let level = 1;
let dropCounter = 0;
let lastTime = 0;
let gameOver = false;

function createBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function randomPiece() {
  const names = Object.keys(SHAPES);
  const name = names[Math.floor(Math.random() * names.length)];
  return {
    name,
    matrix: SHAPES[name].map((row) => [...row]),
    color: COLORS[name],
    x: Math.floor((COLS - SHAPES[name][0].length) / 2),
    y: 0,
  };
}

function rotate(matrix) {
  return matrix[0].map((_, i) => matrix.map((row) => row[i]).reverse());
}

function collides(targetBoard, targetPiece) {
  return targetPiece.matrix.some((row, y) =>
    row.some((value, x) => {
      if (!value) return false;
      const px = x + targetPiece.x;
      const py = y + targetPiece.y;
      return px < 0 || px >= COLS || py >= ROWS || (py >= 0 && targetBoard[py][px]);
    })
  );
}

function merge() {
  piece.matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        board[y + piece.y][x + piece.x] = piece.color;
      }
    });
  });
}

function clearLines() {
  let cleared = 0;

  for (let y = ROWS - 1; y >= 0; y -= 1) {
    if (board[y].every(Boolean)) {
      board.splice(y, 1);
      board.unshift(Array(COLS).fill(null));
      cleared += 1;
      y += 1;
    }
  }

  if (cleared > 0) {
    const lineScores = [0, 100, 300, 500, 800];
    score += lineScores[cleared] * level;
    lines += cleared;
    level = Math.floor(lines / 10) + 1;
    scoreNode.textContent = String(score);
    levelNode.textContent = String(level);
  }
}

function spawnPiece() {
  piece = randomPiece();
  if (collides(board, piece)) {
    gameOver = true;
  }
}

function drop() {
  if (gameOver) return;
  piece.y += 1;
  if (collides(board, piece)) {
    piece.y -= 1;
    merge();
    clearLines();
    spawnPiece();
  }
  dropCounter = 0;
}

function move(dir) {
  if (gameOver) return;
  piece.x += dir;
  if (collides(board, piece)) {
    piece.x -= dir;
  }
}

function hardDrop() {
  if (gameOver) return;
  while (!collides(board, { ...piece, y: piece.y + 1 })) {
    piece.y += 1;
  }
  drop();
}

function rotatePiece() {
  if (gameOver) return;
  const previous = piece.matrix;
  piece.matrix = rotate(piece.matrix);
  if (collides(board, piece)) {
    piece.x += 1;
    if (collides(board, piece)) {
      piece.x -= 2;
      if (collides(board, piece)) {
        piece.x += 1;
        piece.matrix = previous;
      }
    }
  }
}

function drawCell(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * BLOCK, y * BLOCK, BLOCK, BLOCK);
  ctx.strokeStyle = '#1e1e3c';
  ctx.strokeRect(x * BLOCK, y * BLOCK, BLOCK, BLOCK);
}

function draw() {
  ctx.fillStyle = '#0e0e1d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  board.forEach((row, y) => {
    row.forEach((color, x) => {
      if (color) drawCell(x, y, color);
    });
  });

  if (piece) {
    piece.matrix.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value) {
          drawCell(piece.x + x, piece.y + y, piece.color);
        }
      });
    });
  }

  if (gameOver) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Игра окончена', canvas.width / 2, canvas.height / 2 - 8);
    ctx.font = '16px sans-serif';
    ctx.fillText('Нажмите «Новая игра»', canvas.width / 2, canvas.height / 2 + 22);
  }
}

function update(time = 0) {
  const delta = time - lastTime;
  lastTime = time;

  const speed = Math.max(1000 - (level - 1) * 100, 100);
  dropCounter += delta;
  if (dropCounter > speed) {
    drop();
  }

  draw();
  requestAnimationFrame(update);
}

function restart() {
  board = createBoard();
  score = 0;
  lines = 0;
  level = 1;
  dropCounter = 0;
  lastTime = 0;
  gameOver = false;
  scoreNode.textContent = '0';
  levelNode.textContent = '1';
  spawnPiece();
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') move(-1);
  if (event.key === 'ArrowRight') move(1);
  if (event.key === 'ArrowDown') drop();
  if (event.key === 'ArrowUp') rotatePiece();
  if (event.code === 'Space') {
    event.preventDefault();
    hardDrop();
  }
});

restartButton.addEventListener('click', restart);

restart();
update();
