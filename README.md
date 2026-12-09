# TETRIS

A polished Tetris game built with React, Material UI, and a canvas-based game engine.

![React](https://img.shields.io/badge/React-149ECA?style=for-the-badge&logo=react&logoColor=white)
![Material UI](https://img.shields.io/badge/Material_UI-007FFF?style=for-the-badge&logo=mui&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

<p align="center">
  <img src="https://placehold.co/900x560/0d1117/e6edf3?text=TETRIS" alt="Tetris game preview" width="900">
</p>

## Features

- All seven classic tetrominoes
- Hold and next-piece previews
- Ghost piece for easier placement
- Soft drop and hard drop
- Wall-kick rotation
- Score, high score, level, and cleared-line tracking
- Increasing speed as levels advance
- Persistent high score using browser storage
- Dark and light themes
- Responsive desktop and mobile layout
- Pause, restart, and keyboard controls

## Controls

| Action | Key |
|---|---|
| Move left / right | `Left` / `Right` |
| Soft drop | `Down` |
| Rotate | `Up`, `X` |
| Hard drop | `Space` |
| Hold piece | `C`, `Shift` |
| Pause / resume | `P` |
| Restart | Restart button or `Enter` after game over |

## Run locally

1. Install [Node.js](https://nodejs.org/).
2. Install dependencies and start the development server:

```bash
npm ci
npm run dev
```

Vite prints the local URL after the server starts. To create a production build, run `npm run build`.

## Deploy with GitHub Pages

The included GitHub Actions workflow deploys the game whenever changes are pushed
to the `main` branch. In the repository settings, set **Pages → Build and
deployment → Source** to **GitHub Actions**. You can also start a deployment
manually from the **Actions** tab.

## Project structure

```text
.
|-- .github/workflows/deploy.yml # Build and deploy to GitHub Pages
|-- src/main.jsx # React and Material UI interface
|-- game.js      # Canvas game engine
|-- style.css    # Responsive layout and canvas styling
|-- vite.config.js
|-- package.json
|-- package-lock.json
|-- index.html
`-- README.md
```

## Scoring

| Cleared lines | Points (level multiplier) |
|---|---:|
| 1 | 100 |
| 2 | 300 |
| 3 | 500 |
| 4 | 800 |

Soft drop adds 1 point per row. Hard drop adds 2 points per row.

## License

This project is provided for educational and personal use.
