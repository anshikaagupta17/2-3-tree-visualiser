# 2-3 Tree Algorithm Visualizer

A full-stack interactive educational web application designed to visualize the self-balancing **2-3 Tree** data structure. Built for an Algorithms & Data Structures (ADA) course project.

Theme: **"Dark Academic Tech"** — deep navy and charcoal background, electric cyan and amber accents, with a monospaced terminal styling and elegant serif typography.

---

## Technical Stack

- **Backend:** Node.js + Express (REST API in-memory tree state)
- **Frontend:** React + Vite + Tailwind CSS + Framer Motion
- **Visualization:** D3.js (custom coordinate calculations and SVG-based rendering)

---

## Features

- **Step-by-Step Animations:** Every insert, delete, or search operation is animated frame-by-frame with human-readable logs of transitions (compares, splits, merges, and sibling rotations).
- **Subtree Selection:** Click on any node to select and highlight its entire subtree.
- **Interactive Tooltips:** Hover on nodes to inspect structural details (keys, node depth, children count).
- **Interactive Playback:** Auto-play animations with speed control (Slow, Medium, Fast) or step manually (Prev, Next).
- **Keyboard Shortcuts:** Use `Space` to Play/Pause, `ArrowLeft` / `ArrowRight` to step, `K` to toggle shortcuts, and `Enter` to run inputs.
- **Preset Scenarios:** Load pre-configured trees ("Load Sample Tree", "Worst Case Splits") to observe cascading operations and height structural transitions.

---

## Folder Structure

```
/
├── backend/
│   ├── server.js           # Express API Server
│   ├── twoThreeTree.js     # 2-3 Tree Algorithm & Step Logger
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # UI Components (Canvas, Controls, Stats, Info)
│   │   ├── hooks/          # useTreeAPI, useAnimationPlayer
│   │   ├── utils/          # treeLayout (D3 coordinate mapper)
│   │   ├── styles/         # globals.css (theme styling and animations)
│   │   ├── App.jsx         # Main Layout and keyboard shortcuts
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

---

## Installation & Running Guide

Ensure Node.js (v18+) is installed.

### 1. Run the Backend

In a terminal, navigate to the `/backend` directory:
```bash
cd backend
npm install
npm start
```
The API server will run on `http://localhost:5000`.

### 2. Run the Frontend

Open a second terminal, and navigate to the `/frontend` directory:
```bash
cd frontend
npm install
npm run dev
```
Open your browser to the local address provided by Vite (typically `http://localhost:5173`).

---

## Algorithm Operations Summary

1. **Insert:**
   - Elements are always inserted at the leaves.
   - Overfilled nodes (3 keys, 4 children) are split into two 2-nodes, promoting the middle key to the parent.
   - Splits cascade upwards. If the root splits, tree height increases.

2. **Delete:**
   - Internal keys are swapped with their in-order successor to reduce deletion to a leaf node.
   - Underflowed leaves (0 keys) are resolved by borrowing keys from a sibling (rotation) or merging with a sibling and a parent key.
   - Merges cascade upwards. If the root becomes empty, tree height decreases.
