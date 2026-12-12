 <div align="center">

# 🌌 MazeVerse 3D

### EXPLORE · NAVIGATE · SOLVE

**An Immersive 3D Maze Exploration & Algorithm Visualization Game**

Discover procedurally generated mazes, navigate challenging paths, experiment with pathfinding algorithms, and explore a futuristic 3D world.

<br/>

[![React](https://img.shields.io/badge/React-2026-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-3D%20Graphics-black?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-Build%20Tool-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

<br/>

**[Explore Repository](https://github.com/Misbah1l/MazeVerse-3D)**

</div>

---

## 📖 Table of Contents

- [About the Project](#-about-the-project)
- [Project Objectives](#-project-objectives)
- [Game Modes](#-game-modes)
- [Core Features](#-core-features)
- [Maze Generation Algorithms](#-maze-generation-algorithms)
- [Pathfinding Algorithms](#-pathfinding-algorithms)
- [3D Environment and Gameplay](#-3d-environment-and-gameplay)
- [Visual Themes](#-visual-themes)
- [Camera System](#-camera-system)
- [Game Controls](#-game-controls)
- [Technology Stack](#-technology-stack)
- [Project Architecture](#-project-architecture)
- [Getting Started](#-getting-started)
- [How to Play](#-how-to-play)
- [Screenshots](#-screenshots)
- [Computer Science Concepts](#-computer-science-concepts)
- [Future Enhancements](#-future-enhancements)
- [Developer](#-developer)

---

## 🌠 About the Project

**MazeVerse 3D** is an interactive browser-based 3D maze game developed using React, TypeScript, and Three.js.

The project combines procedural maze generation, graph traversal, pathfinding algorithms, 3D graphics, animation, and interactive gameplay into a single application.

Players can explore different game modes, complete campaign levels, generate custom mazes, and visualize how popular pathfinding algorithms search for a route through a maze.

Unlike a conventional maze game, MazeVerse 3D also provides an **Algorithm Lab**, where users can observe the behavior of BFS, DFS, and A* through step-by-step visual execution.

The game is designed to make computer science concepts more interactive while providing an engaging maze-solving experience.

---

## 🎯 Project Objectives

The primary objectives of MazeVerse 3D are:

- Develop an interactive 3D maze exploration game.
- Implement procedural maze generation techniques.
- Apply graph theory to represent and process maze structures.
- Implement and visualize different pathfinding algorithms.
- Provide customizable maze generation.
- Demonstrate dynamic maze modifications while preserving connectivity.
- Create an engaging user interface with responsive gameplay controls.
- Combine theoretical computer science concepts with practical game development.

---

## 🎮 Game Modes

MazeVerse 3D provides four main gameplay modes.

### 🏆 1. Campaign Mode

Campaign Mode offers a structured progression through **8 challenging levels**.

Each level introduces a larger maze and increases the complexity of navigation.

**Features:**
- Eight progressively challenging levels.
- Sequential level unlocking.
- Campaign progress tracking.
- Saved level progress using browser local storage.
- Level completion and victory flow.
- Replay and next-level functionality.

The campaign begins with a smaller maze and gradually progresses toward larger maze environments.

| Level | Maze Dimensions |
|:---:|:---:|
| 01 | 5 × 5 |
| 02 | 7 × 7 |
| 03 | 9 × 9 |
| 04 | 11 × 11 |
| 05 | 13 × 13 |
| 06 | 15 × 15 |
| 07 | 18 × 18 |
| 08 | 21 × 21 |

### 📅 2. Daily Challenge

Daily Challenge provides a date-based maze experience.

The maze is generated using a date-based seed, making the generation deterministic for the selected date.

**Features:**
- Date-based maze generation.
- 15 × 15 maze dimensions.
- Procedurally generated maze layout.
- A separate challenge experience from the campaign.

### 🧩 3. Free Play

Free Play allows players to create and explore their own maze configurations.

**Customization options:**
- Select maze width and height.
- Choose between DFS and Prim's maze generation.
- Use a random seed or enter a custom seed.
- Generate rectangular or square mazes.
- Select from predefined maze sizes.

**Available presets:**

- 5 × 5
- 10 × 10
- 16 × 16
- 24 × 24

Custom dimensions are supported from 2 × 2 up to 30 × 30.

This mode provides greater control over maze complexity and generation.

### 🔬 4. Algorithm Lab

Algorithm Lab is an educational mode designed to demonstrate how pathfinding algorithms explore a maze.

Instead of simply showing the final route, it visualizes the algorithm's execution step by step.

**Supported algorithms:**
- Breadth-First Search (BFS)
- Depth-First Search (DFS)
- A* Search

**Available controls:**
- Start algorithm execution.
- Pause and resume playback.
- Move to the next step.
- Return to the previous step.
- Reset the visualization.
- Adjust playback speed.

**Algorithm metrics:**
- Visited nodes.
- Path length.
- Explored route.
- Search progress.

This mode helps users understand how different algorithms navigate the same maze.

---

## ✨ Core Features

### 🌀 Procedural Maze Generation

MazeVerse 3D generates maze layouts algorithmically rather than relying on predefined maze designs.

- Randomized Depth-First Search.
- Randomized Prim's Algorithm.
- Seed-based deterministic generation.
- Customizable maze dimensions.
- Connected maze structures.
- Perfect maze generation with unique routes between cells.

### 🧱 Dynamic Wall Shifting

The game includes a dynamic wall-shifting mechanic that modifies the maze structure during gameplay.

The shifting system:
- Opens a previously closed connection.
- Closes another connection to maintain the maze structure.
- Preserves connectivity.
- Maintains a solvable maze.
- Animates the wall transition in the 3D environment.

### 🧭 Real-Time Gameplay HUD

The Heads-Up Display provides useful information while navigating the maze.

It includes:

- Move counter.
- Maze information.
- Gameplay timer.
- Distance to the exit.
- Shortest-route progress.
- Exit direction indicator.
- Gameplay task information.

The exit distance and route progress are calculated using pathfinding logic.

### ⚽ Animated Player

The player is represented by a glowing 3D sphere.

Its visual behavior includes:

- Smooth movement.
- Rolling animation.
- Subtle squash and stretch effects.
- Point lighting.
- Floor glow.

### 🚪 Interactive Exit Beacon

The maze exit is represented by a glowing beacon.

Its visual elements include:

- Pink exit ring.
- Beacon column.
- Central glowing core.
- Spiral particle effects.
- Animated victory effect.

The beacon increases its pulsing activity as the player approaches the exit.

### ⏸️ Pause and Victory Systems

Gameplay includes dedicated pause and completion interfaces.

**Pause functionality:**
- Resume gameplay.
- Restart the current maze.
- Return to the main menu.
- Change selected visual theme.
- Change camera perspective.

**Victory functionality:**
- Display completion statistics.
- Show moves and completion time.
- Compare actual moves with the optimal route.
- Display efficiency and wall-shift statistics.
- Replay or return to the main menu.

### 📱 Responsive Controls

MazeVerse 3D supports keyboard navigation and on-screen directional controls for mobile devices.

The interface adapts to desktop and mobile screen layouts.

---

## 🧠 Maze Generation Algorithms

Maze generation algorithms determine how the maze's passages and walls are created.

MazeVerse 3D currently implements two randomized generation techniques.

### 1. Randomized Depth-First Search (DFS)

Randomized DFS uses a depth-first traversal strategy to generate a maze.

**How it works:**

1. Select a starting cell.
2. Mark the cell as visited.
3. Select a randomly chosen unvisited neighboring cell.
4. Remove the wall between the current cell and the selected neighbor.
5. Move to the neighboring cell.
6. Continue until no unvisited neighboring cells remain.
7. Backtrack to a previous cell and continue exploring.

The process continues until every cell has been visited.

### 2. Randomized Prim's Algorithm

Randomized Prim's Algorithm generates a maze by expanding from an existing set of connected cells.

**How it works:**

1. Select a starting cell.
2. Add its neighboring walls to a frontier list.
3. Randomly select a wall from the frontier.
4. Check the cell on the opposite side.
5. If the cell has not been visited, remove the wall and connect it to the maze.
6. Add its neighboring walls to the frontier.
7. Continue until the maze is complete.

Both algorithms generate connected perfect mazes.

---

## 🔎 Pathfinding Algorithms

Pathfinding algorithms are responsible for finding routes from the starting position to the exit.

MazeVerse 3D implements three widely used algorithms.

### 1. Breadth-First Search (BFS)

BFS explores neighboring cells level by level.

It uses a queue to process nodes in the order they are discovered.

**Characteristics:**
- Explores nodes systematically.
- Finds the shortest path in an unweighted graph.
- Uses a queue data structure.
- Useful for understanding level-based exploration.

### 2. Depth-First Search (DFS)

DFS explores one path as deeply as possible before backtracking.

It uses a stack-based traversal approach.

**Characteristics:**
- Explores deeper paths first.
- Uses a stack-based strategy.
- Backtracks when it reaches a dead end.
- Does not guarantee the shortest path in general graphs.

### 3. A* Search

A* combines the actual cost of reaching a node with a heuristic estimate of the remaining distance.

Its evaluation function is:

**f(n) = g(n) + h(n)**

Where:

- `g(n)` represents the cost from the starting node to the current node.
- `h(n)` estimates the remaining cost to the goal.
- `f(n)` represents the total estimated cost.

**Characteristics:**
- Uses heuristic-based search.
- Prioritizes promising routes.
- Uses a priority queue.
- Can find an optimal path when the heuristic is admissible and the search is implemented correctly.

### Algorithm Comparison

| Algorithm | Data Structure | Search Strategy | Shortest Path |
|---|---|---|---|
| BFS | Queue | Level by level | Yes, for unweighted graphs |
| DFS | Stack | Depth first | Not guaranteed |
| A* | Priority Queue | Heuristic-based | Yes, with an admissible heuristic |

**Note:** Perfect mazes have a unique path between any two cells. Therefore, BFS, DFS, and A* can return the same final route in these mazes, even though their exploration order and number of visited nodes may differ.

---

## 🌐 3D Environment and Gameplay

The 3D environment is built using Three.js and React Three Fiber.

It provides an interactive environment where players can move through maze corridors and observe animated objects.

**Environment components:**
- 3D maze walls and floor.
- Instanced maze geometry.
- Animated player sphere.
- Glowing start and exit markers.
- Point lighting.
- Environment reflections.
- Atmospheric background and fog.
- Animated wall transitions.
- Particle-based exit effects.

The environment uses theme-dependent materials, lighting, and visual properties.

---

## 🎨 Visual Themes

Players can switch between three visual themes.

### 🌃 Neon Cyber

A futuristic environment with dark surfaces and neon-inspired lighting.

### 🌌 Aurora

An atmospheric visual theme with colorful lighting and environmental effects.

### ☀️ Light

A brighter environment with a cleaner visual appearance.

Theme changes are integrated with the game environment and interface.

---

## 🎥 Camera System

MazeVerse 3D provides three camera perspectives.

| Camera Mode | Description |
|---|---|
| First Person | Experience the maze from the player's perspective. |
| Third Person | Follow the player from behind. |
| Overhead | View the maze from above. |

Camera transitions are animated to provide smooth perspective changes.

---

## 🎮 Game Controls

Use the following keyboard controls to navigate the maze.

| Action | Keyboard |
|---|---|
| Move Forward | W / ↑ |
| Move Backward | S / ↓ |
| Move Left | A / ← |
| Move Right | D / → |

**Mobile Controls:** Use the on-screen directional pad to move through the maze.

**Additional Actions:** Pause, restart, camera selection, and other gameplay actions are available through the in-game interface.

---

## 🛠️ Technology Stack

MazeVerse 3D is developed using modern frontend and 3D development technologies.

| Technology | Role |
|---|---|
| React | Component-based user interface |
| TypeScript | Type-safe application development |
| Vite | Development server and build tooling |
| Three.js | 3D graphics rendering |
| React Three Fiber | React integration for Three.js |
| Zustand | Centralized game state management |
| Framer Motion | Interface animations |
| Lucide React | Interface icons |

---

## 🏗️ Project Architecture

The project follows a modular structure that separates game logic, rendering, state management, and user interface components.

```text
MazeVerse-3D/
│
├── public/
│
├── src/
│   ├── game/
│   │   ├── core/
│   │   │   ├── grid.ts
│   │   │   ├── rng.ts
│   │   │   ├── generate.ts
│   │   │   ├── solve.ts
│   │   │   ├── mazeEngine.ts
│   │   │   └── wallShift.ts
│   │   │
│   │   └── gameStore.ts
│   │
│   ├── components/
│   │
│   ├── scenes/
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

*The tree above highlights the known game-core modules. Additional component and scene filenames may differ in the current repository.*

### Main Game Modules

| Module | Responsibility |
|---|---|
| `grid.ts` | Grid and cell representation |
| `rng.ts` | Deterministic random number generation |
| `generate.ts` | Procedural maze generation |
| `solve.ts` | BFS, DFS, and A* pathfinding |
| `mazeEngine.ts` | Core maze operations and gameplay logic |
| `wallShift.ts` | Dynamic wall modification |
| `gameStore.ts` | Centralized game state management |
| `MazeScene.tsx` | 3D maze rendering and environment |

---

## 💻 Getting Started

Follow the instructions below to run MazeVerse 3D on your local machine.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)
- [Git](https://git-scm.com/)
- A modern web browser with WebGL support

### Installation

**Step 1: Clone the repository**

```bash
git clone https://github.com/Misbah1l/MazeVerse-3D.git
```

**Step 2: Navigate to the project folder**

```bash
cd MazeVerse-3D
```

**Step 3: Install dependencies**

```bash
npm install
```

**Step 4: Start the development server**

```bash
npm run dev
```

**Step 5: Open the application**

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

You can now explore MazeVerse 3D in your browser.

### Production Build

To generate an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## 🕹️ How to Play

1. Launch MazeVerse 3D.
2. Select a game mode from the main menu.
3. Start a campaign level, daily challenge, or custom maze.
4. Use the keyboard or mobile controls to navigate.
5. Observe the HUD to track your moves, time, and distance to the exit.
6. Find the exit beacon.
7. Complete the maze and review your performance statistics.

**Want to understand the algorithms?**

Open Algorithm Lab, select BFS, DFS, or A*, and use the playback controls to observe how the algorithm explores the maze.

---

## 📸 Screenshots

Explore the different parts of MazeVerse 3D through the screenshots below.

### Main Menu

<!-- Add the main menu screenshot here -->

### Campaign Mode

<!-- Add the campaign selection screenshot here -->

### 3D Gameplay

<!-- Add an in-game maze screenshot here -->

### Algorithm Lab

<!-- Add the algorithm visualization screenshot here -->

### Free Play

<!-- Add the custom maze configuration screenshot here -->

### Visual Themes

<!-- Add Neon Cyber, Aurora, and Light theme screenshots here -->

---

## 📚 Computer Science Concepts

MazeVerse 3D demonstrates the practical application of several computer science concepts.

| Concept | Application in MazeVerse 3D |
|---|---|
| Graph Theory | Represents maze cells and their connections |
| Graph Traversal | Explores connected maze nodes |
| Breadth-First Search | Finds shortest paths in unweighted mazes |
| Depth-First Search | Generates and explores maze structures |
| A* Search | Uses heuristic-based pathfinding |
| Randomized Algorithms | Generates varied maze layouts |
| Data Structures | Uses queues, stacks, arrays, and priority queues |
| State Management | Maintains game and campaign state |
| 3D Graphics | Renders the interactive maze environment |
| Animation | Creates movement and visual transitions |

---

## 🔮 Future Enhancements

Potential future improvements for MazeVerse 3D include:

- Additional player abilities and gameplay mechanics.
- Scan and force-shift abilities.
- Automatic timed wall-shifting challenges.
- More advanced camera perspectives.
- Expanded game settings.
- Audio effects and background music.
- Improved performance for larger maze environments.
- Daily challenge completion tracking and streaks.
- Shareable maze configurations.
- Additional customization options.

---

## 👩‍💻 Developer

**Misbah Saeed**

BS Computer Science Student

GitHub: [@Misbah1l](https://github.com/Misbah1l)

Project: [MazeVerse 3D](https://github.com/Misbah1l/MazeVerse-3D)

---

<div align="center">

### 🌌 MazeVerse 3D

**Every maze has a path. Find yours.**

Built with React, TypeScript, and Three.js.

</div>