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
            <Chip
              className="edition-chip"
              label="MATERIAL EDITION"
              variant="outlined"
            />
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

              <Panel title="Keyboard">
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
              <Panel title="Scoring">
                <Stack spacing={1}>
                  <KeyHint keys={["1"]} label="Single" />
                  <KeyHint keys={["3"]} label="Double" />
                  <KeyHint keys={["5"]} label="Triple" />
                  <KeyHint keys={["8"]} label="Tetris" />
                  <Divider />
                  <Typography className="scoring-note" variant="caption">
                    Line-clear points scale with your level. Drop points are
                    added per row.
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
