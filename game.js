const COLS = 10,
  ROWS = 20,
  CELL = 30;
const SHAPES = {
  I: {
    color: "#00f0f0",
    cells: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  O: {
    color: "#f0f000",
    cells: [
      [1, 1],
      [1, 1],
    ],
  },
  T: {
    color: "#a000f0",
    cells: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  S: {
    color: "#00f000",
    cells: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
  },
  Z: {
    color: "#f00000",
    cells: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
  },
  J: {
    color: "#0000f0",
    cells: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  L: {
    color: "#f0a000",
    cells: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
};
const PIECES = Object.keys(SHAPES);
const LINE_SCORES = [0, 100, 300, 500, 800];
const HS_KEY = "tetris-highscore";

export function createGame({
  boardCanvas,
  holdCanvas,
  nextCanvas,
  onStats = () => {},
  onMessage = () => {},
  onPaused = () => {},
}) {
  const ctx = boardCanvas.getContext("2d");
  const hctx = holdCanvas.getContext("2d");
  const nctx = nextCanvas.getContext("2d");

  let grid, piece, nextQueue, holdPiece, canHold, score, lines, level;
  let dropCounter, dropInterval, lastTime, paused, gameOver;
  let highScore = parseInt(localStorage.getItem(HS_KEY) || "0", 10) || 0;
  let animationFrame = 0;
  let active = true;

  function rotateMatrix(m) {
    const N = m.length;
    const r = Array.from({ length: N }, () => Array(N).fill(0));
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) r[x][N - 1 - y] = m[y][x];
    return r;
  }

  function randomPiece() {
    const type = PIECES[Math.floor(Math.random() * PIECES.length)];
    return { type, matrix: SHAPES[type].cells.map((r) => r.slice()) };
  }

  function spawn() {
    piece = nextQueue.length ? nextQueue.shift() : randomPiece();
    while (nextQueue.length < 5) nextQueue.push(randomPiece());
    piece.x = Math.floor((COLS - piece.matrix[0].length) / 2);
    piece.y = 0;
    if (collides(piece.matrix, piece.x, piece.y)) {
      gameOver = true;
      saveHighScore();
      showMessage("GAME OVER");
    }
  }

  function collides(matrix, px, py) {
    for (let y = 0; y < matrix.length; y++)
      for (let x = 0; x < matrix[y].length; x++) {
        if (!matrix[y][x]) continue;
        const bx = px + x,
          by = py + y;
        if (bx < 0 || bx >= COLS || by >= ROWS) return true;
        if (by >= 0 && grid[by][bx]) return true;
      }
    return false;
  }

  function merge() {
    for (let y = 0; y < piece.matrix.length; y++)
      for (let x = 0; x < piece.matrix[y].length; x++) {
        if (!piece.matrix[y][x]) continue;
        const by = piece.y + y;
        if (by >= 0) grid[by][piece.x + x] = SHAPES[piece.type].color;
      }
  }

  function clearLines() {
    let cleared = 0;
    for (let y = ROWS - 1; y >= 0; y--) {
      if (grid[y].every((c) => c)) {
        grid.splice(y, 1);
        grid.unshift(Array(COLS).fill(0));
        cleared++;
        y++;
      }
    }
    if (cleared) {
      score += LINE_SCORES[cleared] * level;
      lines += cleared;
      level = Math.floor(lines / 10) + 1;
      dropInterval = Math.max(80, 800 - (level - 1) * 70);
    }
    updateStats();
  }

  function hardDrop() {
    let dist = 0;
    while (!collides(piece.matrix, piece.x, piece.y + 1)) {
      piece.y++;
      dist++;
    }
    score += dist * 2;
    lockPiece();
  }

  function softDropStep() {
    if (collides(piece.matrix, piece.x, piece.y + 1)) return false;
    piece.y++;
    score++;
    updateStats();
    return true;
  }

  function lockPiece() {
    merge();
    clearLines();
    canHold = true;
    spawn();
  }

  function tryMove(dx) {
    if (!collides(piece.matrix, piece.x + dx, piece.y)) piece.x += dx;
  }

  function tryRotate() {
    const r = rotateMatrix(piece.matrix);
    const kicks = [0, -1, 1, -2, 2];
    for (const k of kicks) {
      if (!collides(r, piece.x + k, piece.y)) {
        piece.matrix = r;
        piece.x += k;
        return;
      }
    }
  }

  function hold() {
    if (!canHold) return;
    const cur = piece.type;
    piece = holdPiece
      ? {
          type: holdPiece,
          matrix: SHAPES[holdPiece].cells.map((r) => r.slice()),
        }
      : null;
    holdPiece = cur;
    if (!piece) {
      spawn();
    } else {
      piece.x = Math.floor((COLS - piece.matrix[0].length) / 2);
      piece.y = 0;
      if (collides(piece.matrix, piece.x, piece.y)) {
        gameOver = true;
        saveHighScore();
        showMessage("GAME OVER");
      }
    }
    canHold = false;
    drawHold();
  }

  function drawCell(c, x, y, color, size) {
    const pad = Math.max(1, size * 0.06);
    c.fillStyle = color;
    c.fillRect(x + pad, y + pad, size - pad * 2, size - pad * 2);
    // top-left highlight
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.fillRect(x + pad, y + pad, size - pad * 2, (size - pad * 2) * 0.28);
    c.fillRect(x + pad, y + pad, (size - pad * 2) * 0.28, size - pad * 2);
    // bottom-right shadow
    c.fillStyle = "rgba(0,0,0,0.28)";
    c.fillRect(x + pad, y + size - pad * 1.6, size - pad * 2, pad * 0.6);
    c.fillRect(x + size - pad * 1.6, y + pad, pad * 0.6, size - pad * 2);
    c.strokeStyle = "rgba(0,0,0,0.35)";
    c.strokeRect(
      x + pad + 0.5,
      y + pad + 0.5,
      size - pad * 2 - 1,
      size - pad * 2 - 1,
    );
  }

  function drawMatrix(c, matrix, ox, oy, cell, color) {
    for (let y = 0; y < matrix.length; y++)
      for (let x = 0; x < matrix[y].length; x++)
        if (matrix[y][x])
          drawCell(c, ox + x * cell, oy + y * cell, color, cell);
  }

  function themeColors() {
    const s = getComputedStyle(document.documentElement);
    return {
      board: s.getPropertyValue("--board-bg").trim() || "#000",
      grid:
        s.getPropertyValue("--grid-line").trim() || "rgba(255,255,255,0.05)",
    };
  }

  function draw() {
    const t = themeColors();
    ctx.fillStyle = t.board;
    ctx.fillRect(0, 0, boardCanvas.width, boardCanvas.height);

    // grid lines
    ctx.strokeStyle = t.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 1; x < COLS; x++) {
      ctx.moveTo(x * CELL + 0.5, 0);
      ctx.lineTo(x * CELL + 0.5, ROWS * CELL);
    }
    for (let y = 1; y < ROWS; y++) {
      ctx.moveTo(0, y * CELL + 0.5);
      ctx.lineTo(COLS * CELL, y * CELL + 0.5);
    }
    ctx.stroke();

    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++)
        if (grid[y][x]) drawCell(ctx, x * CELL, y * CELL, grid[y][x], CELL);

    if (piece && !gameOver) {
      const color = SHAPES[piece.type].color;
      // ghost piece
      let gy = piece.y;
      while (!collides(piece.matrix, piece.x, gy + 1)) gy++;
      if (gy !== piece.y) {
        ctx.globalAlpha = 0.25;
        drawMatrix(ctx, piece.matrix, piece.x * CELL, gy * CELL, CELL, color);
        ctx.globalAlpha = 1;
      }
      drawMatrix(
        ctx,
        piece.matrix,
        piece.x * CELL,
        piece.y * CELL,
        CELL,
        color,
      );
    }

    drawNext();
  }

  function drawHold() {
    hctx.fillStyle = themeColors().board;
    hctx.fillRect(0, 0, 80, 80);
    if (holdPiece) {
      const m = SHAPES[holdPiece].cells;
      const color = SHAPES[holdPiece].color;
      const cell = 16;
      const w = m[0].length * cell,
        h = m.length * cell;
      drawMatrix(hctx, m, (80 - w) / 2, (80 - h) / 2, cell, color);
    }
  }

  function drawNext() {
    nctx.fillStyle = themeColors().board;
    nctx.fillRect(0, 0, 80, 240);
    nextQueue.slice(0, 4).forEach((p, i) => {
      const m = SHAPES[p.type].cells;
      const color = SHAPES[p.type].color;
      const cell = 14;
      const w = m[0].length * cell,
        h = m.length * cell;
      drawMatrix(nctx, m, (80 - w) / 2, i * 56 + (56 - h) / 2, cell, color);
    });
  }

  function saveHighScore() {
    if (score > highScore) {
      highScore = score;
      localStorage.setItem(HS_KEY, String(highScore));
    }
    updateStats();
  }

  function updateStats() {
    onStats({ score, level, lines, highScore });
  }

  function showMessage(message) {
    onMessage(message);
  }
  function hideMessage() {
    onMessage(null);
  }

  function reset() {
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    nextQueue = [];
    holdPiece = null;
    canHold = true;
    score = 0;
    lines = 0;
    level = 1;
    dropInterval = 800;
    dropCounter = 0;
    paused = false;
    gameOver = false;
    onPaused(false);
    hideMessage();
    updateStats();
    drawHold();
    spawn();
  }

  function update(time = 0) {
    if (!active) return;
    const delta = time - lastTime;
    lastTime = time;
    if (!paused && !gameOver) {
      dropCounter += delta;
      if (dropCounter > dropInterval) {
        if (!collides(piece.matrix, piece.x, piece.y + 1)) {
          piece.y++;
        } else {
          lockPiece();
        }
        dropCounter = 0;
      }
    }
    draw();
    animationFrame = requestAnimationFrame(update);
  }

  function setPaused(v) {
    paused = v;
    onPaused(paused);
    paused ? showMessage("PAUSED") : hideMessage();
  }

  function handleKeyDown(e) {
    if (e.key.startsWith("Arrow")) e.preventDefault();
    if (e.repeat && ["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    if (gameOver) {
      if (e.key === "Enter") reset();
      return;
    }
    if (e.key === "p" || e.key === "P") {
      setPaused(!paused);
      return;
    }
    if (paused) return;

    switch (e.key) {
      case "ArrowLeft":
        tryMove(-1);
        break;
      case "ArrowRight":
        tryMove(1);
        break;
      case "ArrowDown":
        softDropStep();
        break;
      case "ArrowUp":
      case "x":
      case "X":
        tryRotate();
        break;
      case " ":
        e.preventDefault();
        hardDrop();
        break;
      case "c":
      case "C":
      case "Shift":
        hold();
        break;
    }
  }

  function togglePause() {
    if (!gameOver) setPaused(!paused);
  }

  const canAct = () => !paused && !gameOver && active;

  const actions = {
    move: (dx) => {
      if (canAct()) tryMove(dx);
    },
    rotate: () => {
      if (canAct()) tryRotate();
    },
    softDrop: () => {
      if (canAct()) softDropStep();
    },
    hardDrop: () => {
      if (canAct()) hardDrop();
    },
    hold: () => {
      if (canAct()) hold();
    },
  };

  document.addEventListener("keydown", handleKeyDown);
  reset();
  animationFrame = requestAnimationFrame((t) => {
    lastTime = t;
    animationFrame = requestAnimationFrame(update);
  });

  return {
    reset,
    togglePause,
    ...actions,
    redraw() {
      draw();
      drawHold();
    },
    destroy() {
      active = false;
      cancelAnimationFrame(animationFrame);
      document.removeEventListener("keydown", handleKeyDown);
    },
  };
}
