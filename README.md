# TETRIS

A polished, lightweight Tetris game built with vanilla HTML, CSS, and JavaScript.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=0A0A0A)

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

No build tools or dependencies are required.

1. Clone or download this repository.
2. Open `index.html` in a modern browser.

For a local server, run:

```bash
# Python 3
python -m http.server 8000
```

Then visit `http://localhost:8000`.

Alternatively, open the project folder in VS Code and use the Live Server extension.

## Deploy with GitHub Pages

The included GitHub Actions workflow deploys the game whenever changes are pushed
to the `main` branch. In the repository settings, set **Pages → Build and
deployment → Source** to **GitHub Actions**. You can also start a deployment
manually from the **Actions** tab.

## Project structure

```text
.
|-- .github/workflows/deploy.yml # GitHub Pages deployment workflow
|-- index.html   # Page structure and game panels
|-- style.css    # Layout, themes, and visual styling
|-- game.js      # Game logic, controls, rendering, and scoring
|-- .gitignore   # Local and generated files excluded from Git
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
