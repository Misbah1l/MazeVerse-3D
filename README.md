<div align="center">

# 🌌 MazeVerse 3D

### EXPLORE · NAVIGATE · SOLVE

**An Interactive 3D Maze Exploration & Pathfinding Experience**

[![React](https://img.shields.io/badge/React-2026-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-3D_Rendering-black?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-Powered-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

<br/>

**Procedural Mazes • Intelligent Pathfinding • Immersive 3D Gameplay**

</div>

---

## 🧩 About The Project

**MazeVerse 3D** is an interactive browser-based 3D maze game developed as an academic project for **Human-Computer Interaction (HCI)** and **Computer Graphics**.

It transforms traditional maze-solving into an interactive three-dimensional experience where players can explore procedurally generated environments, navigate through challenging layouts, and experiment with different pathfinding algorithms.

The project combines algorithmic problem-solving with real-time 3D rendering, interactive controls, ambient audio, and a responsive user interface.

> **The goal:** Make maze exploration interactive while demonstrating how graph algorithms and 3D graphics work together.

---

## 🎯 Project Objectives

| Objective | Description |
|:--|:--|
| 🧱 Procedural Generation | Generate maze layouts using randomized algorithms. |
| 🧠 Pathfinding | Implement and visualize BFS, DFS, and A*. |
| 🎮 Interactive Gameplay | Provide responsive movement and collision-aware navigation. |
| 🌐 3D Environment | Build an immersive environment using Three.js. |
| 🎨 User Experience | Apply HCI principles through clear controls and visual feedback. |
| 📱 Accessibility | Support responsive layouts and mobile controls. |

---

## 🎮 Game Modes

### 🏆 01 — Campaign Mode

Progress through a structured series of **8 maze levels**, with difficulty increasing as the player advances.

- Eight progressive levels.
- Sequential level unlocking.
- Saved campaign progress.
- Victory feedback.
- Replay and next-level options.

### 🧭 02 — Free Play

Create and explore custom maze configurations.

- Custom maze dimensions.
- Preset maze sizes.
- Random or custom seeds.
- DFS and Prim generation options.
- Different maze layouts.

### 📅 03 — Daily Challenge

Explore a daily maze generated using the current date as its seed.

The date-based seed makes the maze reproducible for the same date.

### 🔬 04 — Algorithm Lab

Explore how different pathfinding algorithms navigate through a maze.

- BFS, DFS, and A* selection.
- Step-by-step visualization.
- Play and pause controls.
- Forward and backward navigation.
- Playback speed adjustment.
- Reset functionality.
- Visited-cell and path visualization.
- Algorithm performance metrics.

---

## ⚡ Core Features

| Feature | Description |
|:--|:--|
| Procedural Generation | Randomized DFS and Prim algorithms |
| Pathfinding | BFS, DFS, and A* |
| 3D Gameplay | Interactive player movement |
| Collision Detection | Prevents movement through closed walls |
| Wall Shifting | Dynamic maze wall manipulation |
| Campaign | Eight-level progression |
| Free Play | Custom maze configuration |
| Daily Challenge | Date-seeded maze |
| Algorithm Lab | Interactive algorithm visualization |
| Camera System | Three camera perspectives |
| Theme System | Three visual themes |
| Animations | Player movement and exit effects |
| Ambient Music | Procedurally generated background music |
| Music Controls | Playback toggle and adjustable volume |
| Mobile Controls | On-screen directional controls |
| PWA Support | Installable application experience |

---

## 🧱 Maze Generation Algorithms

MazeVerse 3D uses procedural generation to create connected maze structures.

### Depth-First Search (DFS)

DFS explores neighboring cells and continues along an available path until it reaches a dead end. It then backtracks to explore remaining unvisited cells.

### Randomized Prim's Algorithm

Randomized Prim's algorithm expands the maze by selecting frontier cells and connecting them while maintaining connectivity.

### Deterministic Generation

Maze generation supports seeded randomization. The same generation method and seed can reproduce the same maze layout.

**Maze Property:** Both implemented generators produce perfect mazes. Every cell is reachable, and there is exactly one unique path between any two cells.

---

## 🧠 Pathfinding Algorithms

MazeVerse 3D demonstrates three important graph-search algorithms.

| Algorithm | Approach | Key Characteristic |
|:--|:--|:--|
| **BFS** | Level-by-level exploration | Finds the shortest path in an unweighted graph |
| **DFS** | Depth-oriented exploration | Explores deeply before backtracking |
| **A*** | Cost + heuristic | Uses estimated distance to guide exploration |

### Algorithm Lab Experience

Users can observe how each algorithm explores the maze and reaches the destination.

**Important:** Since the generated mazes have unique paths, BFS, DFS, and A* may return the same final solution path. Their exploration order and visited-cell counts can still differ.

---

## 🌐 3D Environment

The game environment is powered by **Three.js** and **React Three Fiber**.

### Visual Elements

- Instanced maze walls and floor.
- Interactive player representation.
- Animated exit beacon.
- Dynamic lighting and fog.
- Particle effects.
- Theme-aware materials.
- Animated wall-shifting effects.
- Smooth camera transitions.

The 3D scene provides real-time visual feedback as the player explores the maze.

---

## 🎥 Camera System

MazeVerse 3D provides three different camera perspectives.

| Camera Mode | Experience |
|:--|:--|
| **First Person** | Player-level view for navigating corridors and upcoming paths |
| **Third Person** | Player visible within a centered, adaptively framed maze view |
| **Overhead** | Top-down perspective for viewing the maze layout |

Camera transitions are smoothly animated to maintain a consistent gameplay experience.

---

## 🎨 Visual Themes

Choose between three available visual environments.

| Theme | Visual Style |
|:--|:--|
| 🌌 **Neon Cyber** | Dark environment with vibrant neon accents |
| 🌈 **Aurora** | Colorful atmosphere inspired by aurora lighting |
| ☀️ **Light** | Bright and lighter visual environment |

Theme selection is available through the game's interface.

---

## 🎵 Ambient Background Music

MazeVerse 3D includes soft ambient background music to create a more immersive maze exploration experience.

### Audio Features

- Programmatically generated ambient music using the **Web Audio API**.
- Soft atmospheric chords and subtle melodic notes.
- Continuous background playback across different game modes.
- Smooth fade-in and fade-out transitions.
- User-controlled music playback.
- Adjustable music volume through a slider.
- Music controls available in both the Main Menu and Pause Menu.
- Music preferences saved locally using `localStorage`.
- Audio context managed efficiently to avoid unnecessary duplicate instances.

### Music Controls

Users can:

- Enable or disable background music using the music toggle.
- Adjust the music volume using the slider.
- Access music settings from the Main Menu or Pause Menu.

**Note:** Music playback begins after the user's first interaction with the application to comply with browser audio autoplay restrictions.

The music is generated through Web Audio API rather than loaded from external audio files.

---

## ⌨️ Controls

### Keyboard Controls

| Action | Key |
|:--|:--|
| Move Forward | `W` / `↑` |
| Move Backward | `S` / `↓` |
| Move Left | `A` / `←` / `End` |
| Move Right | `D` / `→` / `Home` |
| Pause / Pause Menu | `Esc` |

### Mobile Controls

Mobile users can navigate using the on-screen directional controls.

### In-Game Controls

Camera selection, theme selection, music settings, and Algorithm Lab playback controls are available through the game interface.

---

## 🛠️ Technology Stack

<div align="center">

| Technology | Role |
|:--|:--|
| ⚛️ React | User interface |
| 🔷 TypeScript | Type-safe development |
| ⚡ Vite | Development server and build tool |
| 🌐 Three.js | 3D rendering |
| 🧩 React Three Fiber | React integration for Three.js |
| 🗃️ Zustand | State management |
| 🎞️ Framer Motion | UI animations |
| ✨ Lucide React | Interface icons |
| 🎵 Web Audio API | Programmatic ambient audio generation and playback |
| 🎨 CSS | Styling and responsive layouts |

</div>

---

## 🏗️ Project Architecture

The application uses a modular structure to separate game logic, rendering, audio, state management, and interface components.

```text
MazeVerse-3D/
│
├── public/
│   ├── icons/
│   ├── manifest.webmanifest
│   └── ...
│
├── src/
│   ├── game/
│   │   ├── audio/
│   │   │   ├── ambientMusic.ts
│   │   │   └── musicSettings.ts
│   │   │
│   │   ├── core/
│   │   │   ├── grid.ts
│   │   │   ├── generate.ts
│   │   │   ├── rng.ts
│   │   │   ├── solve.ts
│   │   │   ├── mazeEngine.ts
│   │   │   └── wallShift.ts
│   │   │
│   │   ├── scene/
│   │   │   ├── CameraRig.tsx
│   │   │   ├── MazeScene.tsx
│   │   │   └── ...
│   │   │
│   │   ├── ui/
│   │   │   ├── useKeyboardControls.ts
│   │   │   ├── MusicControls.tsx
│   │   │   └── ...
│   │   │
│   │   └── ...
│   │
│   ├── App.tsx
│   └── ...
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

*The structure above is a simplified overview; some files and directories are omitted.*

---

## 🚀 Installation & Setup

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/Misbah1l/MazeVerse-3D.git
```

### 2. Navigate to the Project

```bash
cd MazeVerse-3D
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open in Browser

Visit the local address displayed in the terminal. By default:

```text
http://localhost:5173/
```

### Production Build

Create an optimized production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

---

## 🕹️ How to Play

1. Launch MazeVerse 3D in your browser.
2. Select a game mode from the main menu.
3. Configure your maze if the selected mode supports customization.
4. Use keyboard or mobile controls to navigate.
5. Explore the maze and locate the exit beacon.
6. Reach the exit to complete the maze.

In **Algorithm Lab**, select an algorithm and use the playback controls to observe its exploration process.

To manage background music, use the music controls in the Main Menu or Pause Menu. Toggle playback or adjust the volume using the slider.

---

## 📚 Computer Science Concepts

The project demonstrates practical applications of several computer science concepts:

- Graph representation and traversal.
- Breadth-First Search.
- Depth-First Search.
- A* search and heuristic functions.
- Procedural content generation.
- Randomized algorithms.
- Deterministic random number generation.
- Collision detection.
- State management.
- Real-time 3D rendering.
- Camera transformations.
- Animation and interpolation.
- Web Audio API and programmatic audio generation.

---

## 🔮 Future Improvements

Potential areas for further development include:

- Additional maze-generation algorithms.
- More advanced maze environments.
- Expanded campaign content.
- Additional player customization.
- New gameplay challenges.
- Further performance optimization.

---

## 👩‍💻 Developer

<div align="center">

### Misbah Saeed

<strong>BS Computer Science Student</strong><br>
Institute of Space Technology

[![GitHub](https://img.shields.io/badge/GitHub-Misbah1l-181717?style=for-the-badge&logo=github)](https://github.com/Misbah1l)

</div>

---

<div align="center">

### 🌌 MazeVerse 3D

**Explore. Navigate. Solve.**

*Built with React, TypeScript, and Three.js.*

</div>