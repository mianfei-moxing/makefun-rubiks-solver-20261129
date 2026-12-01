# General Rubik's Cube Solver

Entry for make.fun's `rubiks-cube-solver-01-run-20261129` bounty.

`main.ts` loads the compact solver payload in `b` and solves the ten cubes under
`MAKEFUN_INPUT_DIR`, writing one answer per cube under `MAKEFUN_OUTPUT_DIR`.
The search is deterministic and bounded by node counts, not wall time.

## Local verification

- Official practice set: `843270`, 10/10 solved.
- Three unseen random sets: `858608`, `854507`, and `839090`; 10/10 solved on each.
- Repeated run on the first random set produced byte-identical output files.

Run with Node 22:

```sh
node main.ts
```

Set `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` to override the default
`/input` and `/output` paths.
