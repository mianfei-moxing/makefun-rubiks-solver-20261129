# Rubik's Cube Solver

A deterministic Node.js solver for make.fun's
`rubiks-cube-solver-01-run-20261129` competition.

The solver uses the vendored MIT-licensed min2phase.js implementation. It
spends a fixed search budget on every cube and never reads the clock, so
repeated runs produce identical answers. The deterministic four-stage search
uses a fixed-budget initial solve, primary and secondary axis-filtered
refinements, then a bounded recovery-and-tertiary refinement sweep.

On the published practice set, the official local grader records 823,193
points, all ten instances answered, and byte-identical output across both
grading runs.

## Run

```sh
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Each input cube is read from `<input>/<id>/cube.txt`; the answer is written to
`<output>/<id>/solution.txt`.
