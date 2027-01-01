# Gel Garden

An original, dependency-free browser mini-game and reusable JavaScript soft-body playground. Guide a flexible gel blob through a small obstacle garden and collect eight seeds.

**[Play the live demo](https://kramgranit.github.io/gel-garden/)**

## Run locally

Requires Python 3 for the static server; Node.js 20+ for the test suite.

```sh
npm test
npm start
# Open http://localhost:8080
```

Click or touch inside the garden to guide the blob. Keyboard: focus the canvas and use arrows or WASD. Restart resets the level.

## Reuse the solver

```js
import { createBlob, step, center, fixedStepper } from './src/soft-body.js';
const jelly = createBlob(120, 100, 28, 24);
const advance = fixedStepper(dt => step(jelly, dt, {
  ax: 200,
  bounds: { left: 0, right: 640, top: 0, bottom: 480 },
  obstacles: [{ x: 250, y: 200, r: 40 }]
}));
// In your animation loop, pass elapsed seconds to advance.
advance(1 / 60);
console.log(center(jelly));
```

The solver uses Verlet integration, perimeter and cross-body distance constraints,
a signed polygon area constraint, and point-vs-circle/bounds collision projection.
The game and simulation are separated so the simulation can run without a DOM.
It uses fixed steps with a catch-up cap. The visual uses Canvas, not a texture pack.
All code and graphics are original to this prototype; no private game source, account
data, external assets, API keys or network calls are required.

## Limitations

This is an educational 2D position-based solver, not a full rigid-body, fluid or
multiplayer engine. Circle contacts are perimeter-point projections; extremely
fast bodies or thin obstacles can tunnel. No inter-blob collision or
self-intersection recovery, and frame rates depend on device. Physical mobile
device testing and accessibility improvements are planned; keyboard and pointer
input are provided now.

## Roadmap

- Continuous obstacle collision and adaptive substeps.
- Multiple interacting soft bodies with deterministic replay.
- Reusable TypeScript declarations and browser examples.
- Automated browser input and mobile-device compatibility tests.

Bug reports and contributions are welcome. See CONTRIBUTING.md and the MIT license.
This is an initial public prototype; no claim of third-party adoption is made.
The local test suite includes eleven tests, including a simulated full game run. GitHub Actions passed; the deployed demo was tested in desktop Chrome: all eight seeds collected, restart and arrow-key input verified, no console errors. Physical mobile testing remains pending.
