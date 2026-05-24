# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

The actual application lives in `tgat-spatial/`. The repository root (`NSc/`) is otherwise empty. All commands below must be run from `tgat-spatial/`.

## Commands

```bash
cd tgat-spatial
npm install          # first-time setup
npm run dev          # Vite dev server with HMR
npm run build        # production build to dist/
npm run preview      # serve the built bundle
npm run lint         # ESLint over **/*.{js,jsx}
```

There is no test runner configured.

## Architecture

A Thai-language web app for practicing the TGAT "นิติสัมพันธ์" (spatial reasoning) exam. Four independent practice modes are exposed as routes under `/part/1..4`, each rendering an interactive 3D question with multiple-choice answers.

### Stack
- **React 19** + **Vite 8** (JSX, no TypeScript).
- **React Router 7** with `createBrowserRouter` in [src/router/routes.jsx](tgat-spatial/src/router/routes.jsx).
- **Zustand** for cross-page game state ([src/store/useGameStore.js](tgat-spatial/src/store/useGameStore.js)).
- **three** + **@react-three/fiber** + **@react-three/drei** for all 3D rendering.

### Data flow per question

1. A `Part{N}Page.jsx` mounts and calls `generatePart{N}Question()` from `src/generators/`.
2. The generator returns a question object (`{ net, facePatterns, answers, correctIndex, … }` shape varies by part) which is pushed into the Zustand store via `setQuestion`.
3. The page renders the question scene (in a `SceneWrapper` `<Canvas>`) plus an answer grid of `AnswerOption` cards, each containing its own mini-scene.
4. `submitAnswer(partId, idx)` updates `scores`/`attempts` (per-part), sets `selectedAnswer`, and flips `phase` to `'explanation'`.
5. Pages watch `phase === 'explanation'` to reveal the animated explanation scene (e.g. fold animation for Part 1).

The store holds only the *current* question, not history — navigating between parts replaces it. `scores`/`attempts` are keyed by part id (`1..4`) and persist for the session only (no localStorage).

### The four parts

| Part | What the user solves | Key generator | Key 3D component |
|---|---|---|---|
| 1 | Which cube results from folding a given net? | [part1Generator.js](tgat-spatial/src/generators/part1Generator.js) | [FoldingCube.jsx](tgat-spatial/src/components/three/FoldingCube.jsx) |
| 2 | Which 3D block shape is different from the others? | [part2Generator.js](tgat-spatial/src/generators/part2Generator.js) | [BlockStructure.jsx](tgat-spatial/src/components/three/BlockStructure.jsx) |
| 3 | Which rotation of the given shape matches? | [part3Generator.js](tgat-spatial/src/generators/part3Generator.js) | [RotationAnimation.jsx](tgat-spatial/src/components/three/RotationAnimation.jsx) |
| 4 | Which composite shape is assembled from these parts? | [part4Generator.js](tgat-spatial/src/generators/part4Generator.js) | (uses `BlockStructure`) |

### Cube nets & folding (Part 1)

[src/data/cubeNets.js](tgat-spatial/src/data/cubeNets.js) lists the 11 distinct hexomino cube nets. Each net carries:
- `cells: [{col,row}]` — 2D grid positions of the 6 faces.
- `foldTree[i] = { parent, sharedEdge }` — face 0 is the root; every other face folds about a shared edge of its parent. `sharedEdge` is `'right'|'left'|'top'|'bottom'` of the **parent** face.
- `cubeFaceMapping[i]` — which world-space cube face direction (`+X/-X/+Y/-Y/+Z/-Z`) each net face lands on. At startup [part1Generator.js](tgat-spatial/src/generators/part1Generator.js) recomputes these via `computeCubeFaceMapping` in [foldTree.js](tgat-spatial/src/utils/foldTree.js) and filters out any net whose mapping doesn't yield a valid cube — if you change `cubeNets.js`, run the app and check the console for "No valid cube nets found".

`buildFoldTree(net)` in [foldTree.js](tgat-spatial/src/utils/foldTree.js) converts net cells into pivot positions, fold axes, and target angles consumed by `FoldingCube` as a recursive hierarchy of `<group>` pivots. The folding animation is driven by a `progress` prop (0–1) computed by `requestAnimationFrame` in the page, not by `useFrame`, so the user can scrub it via a `<input type="range">`.

### Voxel utilities (Parts 2–4)

[src/utils/voxelUtils.js](tgat-spatial/src/utils/voxelUtils.js) provides `allOrientations`, `voxelKey`, `isConnected`, and `shuffle` over voxel arrays of shape `[{x,y,z,color?}]`. Generators use `allOrientations` to deduplicate rotation-equivalent shapes and to construct distractor answers that are guaranteed *not* equivalent to the correct one.

### Face patterns

[src/data/facePatterns.js](tgat-spatial/src/data/facePatterns.js) draws 8 pattern types onto a 128×128 canvas and caches the canvas — `FaceMesh` wraps the canvas in a `CanvasTexture`. Adding a new pattern means extending `PATTERN_TYPES` and the `drawPattern` switch.

### UI / 3D scene conventions

- Every 3D viewport is mounted via [SceneWrapper.jsx](tgat-spatial/src/components/three/SceneWrapper.jsx), which sets up `Canvas`, lights, and an optional `OrbitControls`. Don't instantiate `<Canvas>` directly — use this wrapper to keep lighting consistent.
- Cameras: question scenes typically use a top-down `[0, 5, 0.001]` (the tiny Z prevents an OrbitControls gimbal lock) and explanation scenes use `[3, 3, 3]`.
- All user-facing strings are in Thai and live in [src/data/thaiText.js](tgat-spatial/src/data/thaiText.js) as the `UI` object — add new strings there rather than inlining.
- Global styles are a single hand-written [src/index.css](tgat-spatial/src/index.css); there is no CSS-in-JS or Tailwind.

### Vite config note

[vite.config.js](tgat-spatial/vite.config.js) explicitly pre-bundles `three`, `@react-three/fiber`, and `@react-three/drei` via `optimizeDeps.include` — needed because three.js is large and slow to cold-load otherwise. Keep this if you touch the config.
