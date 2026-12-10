import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  CssBaseline,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { createGame } from "../game.js";
import "../style.css";

const highScoreKey = "tetris-highscore";

function readHighScore() {
  return Number.parseInt(localStorage.getItem(highScoreKey) || "0", 10) || 0;
}

function Panel({ title, children, className = "" }) {
  return (
    <Card className={`game-panel ${className}`} variant="outlined">
      <CardContent className="game-panel-content">
        <Typography className="panel-title" component="h2" variant="overline">
          {title}
        </Typography>
        {children}
      </CardContent>
    </Card>
  );
}

function Metric({ label, value, highlight = false }) {
  return (
    <Card className="metric-card" variant="outlined">
      <CardContent className="metric-content">
        <Typography className="metric-label" variant="overline">
          {label}
        </Typography>
        <Typography
          className={
            highlight ? "metric-value metric-highlight" : "metric-value"
          }
          component="p"
          variant="h5"
        >
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

function KeyHint({ keys, label }) {
  return (
    <Stack
      className="key-hint"
      direction="row"
      sx={{ alignItems: "center", justifyContent: "space-between" }}
    >
      <Typography variant="body2">{label}</Typography>
      <Stack direction="row" spacing={0.5}>
        {keys.map((key) => (
          <Chip
            className="key-chip"
            key={key}
            label={key}
            size="small"
            variant="outlined"
          />
        ))}
      </Stack>
    </Stack>
  );
}

const REPEAT_DELAY = 180;
const REPEAT_RATE = 55;

function TouchButton({ label, onPress, repeat = false, ariaLabel }) {
  const timers = useRef({ delay: null, rate: null });

  const stop = () => {
    clearTimeout(timers.current.delay);
    clearInterval(timers.current.rate);
    timers.current.delay = null;
    timers.current.rate = null;
  };

  const start = (event) => {
    event.preventDefault();
    onPress();
    if (!repeat) return;
    timers.current.delay = setTimeout(() => {
      timers.current.rate = setInterval(onPress, REPEAT_RATE);
    }, REPEAT_DELAY);
  };

  useEffect(() => stop, []);

  return (
    <Button
      aria-label={ariaLabel || label}
      className="touch-btn"
      onContextMenu={(event) => event.preventDefault()}
      onPointerCancel={stop}
      onPointerDown={start}
      onPointerLeave={stop}
      onPointerUp={stop}
      variant="outlined"
    >
      {label}
    </Button>
  );
}

function TouchControls({ gameRef }) {
  const game = () => gameRef.current;
  return (
    <Box className="touch-controls">
      <TouchButton
        ariaLabel="Move left"
        label="◀"
        onPress={() => game()?.move(-1)}
        repeat
      />
      <TouchButton
        ariaLabel="Move right"
        label="▶"
        onPress={() => game()?.move(1)}
        repeat
      />
      <TouchButton
        ariaLabel="Rotate"
        label="⟳"
        onPress={() => game()?.rotate()}
      />
      <TouchButton
        ariaLabel="Soft drop"
        label="▼"
        onPress={() => game()?.softDrop()}
        repeat
      />
      <TouchButton
        ariaLabel="Hard drop"
        label="⤓"
        onPress={() => game()?.hardDrop()}
      />
      <TouchButton ariaLabel="Hold piece" label="HOLD" onPress={() => game()?.hold()} />
    </Box>
  );
}

function App() {
  const boardRef = useRef(null);
  const holdRef = useRef(null);
  const nextRef = useRef(null);
  const gameRef = useRef(null);
  const [mode, setMode] = useState(() =>
    window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark",
  );
  const [stats, setStats] = useState(() => ({
    score: 0,
    highScore: readHighScore(),
    level: 1,
    lines: 0,
  }));
  const [message, setMessage] = useState(null);
  const [paused, setPaused] = useState(false);
  const touchRef = useRef(null);

  const onBoardTouchStart = (event) => {
    const touch = event.touches[0];
    touchRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      appliedX: 0,
      appliedY: 0,
      time: Date.now(),
    };
  };

  const onBoardTouchMove = (event) => {
    const start = touchRef.current;
    const canvas = boardRef.current;
    if (!start || !canvas) return;
    const touch = event.touches[0];
    const rect = canvas.getBoundingClientRect();
    const cellW = rect.width / 10;
    const cellH = rect.height / 20;

    const targetX = Math.trunc((touch.clientX - start.x) / cellW);
    const dx = targetX - start.appliedX;
    if (dx !== 0) {
      for (let i = 0; i < Math.abs(dx); i++) gameRef.current?.move(Math.sign(dx));
      start.appliedX = targetX;
    }

    const targetY = Math.max(0, Math.trunc((touch.clientY - start.y) / cellH));
    const dy = targetY - start.appliedY;
    if (dy > 0) {
      for (let i = 0; i < dy; i++) gameRef.current?.softDrop();
      start.appliedY = targetY;
    }
  };

  const onBoardTouchEnd = (event) => {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start || event.touches.length > 0) return;
    const touch = event.changedTouches[0];
    const moved = Math.hypot(touch.clientX - start.x, touch.clientY - start.y);
    if (moved < 24 && Date.now() - start.time < 300) {
      gameRef.current?.rotate();
    }
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: mode === "dark" ? "#b39ddb" : "#6750a4" },
          secondary: { main: mode === "dark" ? "#80deea" : "#006874" },
          background: {
            default: mode === "dark" ? "#11131b" : "#f3f1f8",
            paper: mode === "dark" ? "#1b1d27" : "#ffffff",
          },
        },
        shape: { borderRadius: 16 },
        typography: {
          fontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
          button: { textTransform: "none", fontWeight: 700 },
        },
        components: {
          MuiCard: {
            styleOverrides: {
              root: { backgroundImage: "none" },
            },
          },
        },
      }),
    [mode],
  );

  useEffect(() => {
    gameRef.current = createGame({
      boardCanvas: boardRef.current,
      holdCanvas: holdRef.current,
      nextCanvas: nextRef.current,
      onStats: setStats,
      onMessage: setMessage,
      onPaused: setPaused,
    });

    return () => {
      gameRef.current?.destroy();
      gameRef.current = null;
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    gameRef.current?.redraw();
  }, [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box className="app-shell">
        <Container maxWidth="lg" className="app-container">
          <Stack
            className="page-header"
            direction="row"
            sx={{ alignItems: "center", justifyContent: "space-between" }}
          >
            <Box>
              <Typography className="eyebrow" variant="overline">
                THE BLOCK-STACKING CLASSIC
              </Typography>
              <Typography component="h1" className="brand-title" variant="h3">
                TETRIS<span>.</span>
              </Typography>
            </Box>
          </Stack>

          <Box className="game-layout">
            <Stack className="game-side game-side-left" spacing={2}>
              <Panel title="Hold">
                <canvas
                  aria-label="Held tetromino"
                  className="preview-canvas hold-canvas"
                  height="80"
                  ref={holdRef}
                  width="80"
                />
              </Panel>

              <Box className="metrics-grid">
                <Metric highlight label="Score" value={stats.score} />
                <Metric label="High score" value={stats.highScore} />
                <Metric label="Level" value={stats.level} />
                <Metric label="Lines" value={stats.lines} />
              </Box>

              <Panel title="Game controls">
                <Stack spacing={1}>
                  <Button
                    disabled={message === "GAME OVER"}
                    onClick={() => gameRef.current?.togglePause()}
                    variant="contained"
                  >
                    {paused ? "Resume" : "Pause"}
                  </Button>
                  <Button
                    onClick={() => gameRef.current?.reset()}
                    variant="outlined"
                  >
                    Restart game
                  </Button>
                  <Button
                    onClick={() =>
                      setMode((current) =>
                        current === "dark" ? "light" : "dark",
                      )
                    }
                    variant="text"
                  >
                    Switch to {mode === "dark" ? "light" : "dark"} theme
                  </Button>
                </Stack>
              </Panel>

              <Panel className="keyboard-panel" title="Keyboard">
                <Stack divider={<Divider flexItem />} spacing={1}>
                  <KeyHint keys={["←", "→"]} label="Move" />
                  <KeyHint keys={["↓"]} label="Soft drop" />
                  <KeyHint keys={["↑", "X"]} label="Rotate" />
                  <KeyHint keys={["Space"]} label="Hard drop" />
                  <KeyHint keys={["C"]} label="Hold piece" />
                  <KeyHint keys={["P"]} label="Pause" />
                </Stack>
              </Panel>
            </Stack>

            <Paper className="board-frame" elevation={5}>
              <canvas
                aria-label="Tetris game board"
                className="game-board"
                height="600"
                onTouchCancel={onBoardTouchEnd}
                onTouchEnd={onBoardTouchEnd}
                onTouchMove={onBoardTouchMove}
                onTouchStart={onBoardTouchStart}
                ref={boardRef}
                width="300"
              />
              {message && (
                <Box className="board-message">
                  <Paper className="message-card" elevation={8}>
                    <Typography component="p" variant="overline">
                      {message === "GAME OVER" ? "GAME OVER" : "PAUSED"}
                    </Typography>
                    {message === "GAME OVER" && (
                      <Typography
                        className="message-score"
                        component="p"
                        variant="h4"
                      >
                        {stats.score}
                      </Typography>
                    )}
                    <Typography color="text.secondary" variant="body2">
                      {message === "GAME OVER"
                        ? "Press Enter to play again"
                        : "Press P to resume"}
                    </Typography>
                  </Paper>
                </Box>
              )}
              <TouchControls gameRef={gameRef} />
            </Paper>

            <Stack className="game-side game-side-right" spacing={2}>
              <Panel title="Up next">
                <canvas
                  aria-label="Upcoming tetrominoes"
                  className="preview-canvas next-canvas"
                  height="240"
                  ref={nextRef}
                  width="80"
                />
              </Panel>
              <Panel className="scoring-panel" title="Scoring">
                <Stack spacing={1}>
                  <KeyHint keys={["1"]} label="Single" />
                  <KeyHint keys={["3"]} label="Double" />
                  <KeyHint keys={["5"]} label="Triple" />
                  <KeyHint keys={["8"]} label="Tetris" />
                  <Divider />
                  <Typography className="scoring-note" variant="caption">
                    High score
                  </Typography>
                  <Typography
                    className="metric-value"
                    component="p"
                    variant="h6"
                  >
                    {stats.highScore}
                  </Typography>
                </Stack>
              </Panel>
            </Stack>
          </Box>

          <Typography
            className="footer-note"
            color="text.secondary"
            variant="caption"
          >
            Stack smart. Clear lines. Beat your high score.
          </Typography>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("App root element is missing");

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

if (import.meta.hot) {
  import.meta.hot.dispose(() => root.unmount());
}
