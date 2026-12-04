# Dev simulators

Local tools to try parts of the game alone, one tab each. Never deployed: the root build only bundles the game.

```
npm run simulators      # http://localhost:5303 (fixed port)
```

| Tab | URL | What |
|---|---|---|
| Puzzle lab | `/#/puzzle` | The Daily puzzles the game generates |
| Casino simulator | `/#/casino` | Each Minigame with 100 000 Urbs: `/#/casino/slot-machine`, `/#/casino/blackJack`, `/#/casino/blockMatch`, optional `?tier=` |
| Architect studio | `/#/architect` | House plans and roofs (ADR 0091) |

Each tab is a page of its own (`puzzle/`, `casino/`, `architect/`) shown in a frame by `shell/`, so that their styles and stores never mix.

## Puzzle lab

Looks at the Daily puzzles the game generates. See ADR 0096.

It imports the pure module `src/core/dailyPuzzle`, so what it shows is what the game plays.

- Editing: the Parts of the board are edited like in the game. Point and click: pick a Part under the board, then tap a free cell; tap a Part of the board to lift it, then another cell to move it, or **Take back**. Drag and drop: a Part of the tray onto a cell, a Part of the board onto another cell, or onto the tray to take it back. **Undo**, **Clear** and **Solve** (puts the witness) are under the board.
- Seed and difficulty: the board, its Aims, the inventory and the witness solution (hide it to see the board bare). The board is drawn with the real models of `assets/managed-models/puzzle`, served from their folders, and lit like the glb-viewer. Drag to turn the camera, scroll to zoom, double-click to frame the board again.
- Playback: play, pause, step a quarter of a second, reset, or drag the slider to follow the ball in time. The ball moves along its simulated trajectory and each Part it meets plays its clip (bounce, launch, flip, blow, run, hit); candles light, switches flip, stars are taken and the target pops when the ball is delivered. The slider shows the state of the board at any moment without motion. **Show the path of the ball** draws the whole trajectory over the board.
- Physics: sliders for the constants of the simulation (`PHYSICS` in `src/core/dailyPuzzle/simulate.ts`). A change plays the same puzzle again; copy the values that feel right into the file.
- Batch: generates a fixed batch of seeds for each difficulty, checks that the witness solves each puzzle and that none is solved with no Part, and gives the time per puzzle and the average run length. The same check runs in CI (`src/core/dailyPuzzle/solvability.test.ts`).
- Lighting: `vivid` (the lighting of the puzzle, `src/scene/puzzleLighting.ts`) or `city` (the lighting of the game, to compare). **Measure colours** paints flat swatches of the palette in front of the board and reads back what the screen draws, as a percentage of the brightness it was painted in. The `window.puzzleLab` object lets you change a value of `PUZZLE_LIGHTINGS` in the browser console, call `board.setLighting(name)` and measure again, to tune a lighting live.
