import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const min2phase = require('./vendor/min2phase.js');

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SEARCH_BUDGETS = {
  initial: 2500,
  primaryRefine: 16000,
  secondaryRefine: 8000,
  recovery: 3500,
  tertiaryRefine: 4000,
} as const;

min2phase.initFull();

const cubes: { id: string; facelets: string; solution: string; length: number }[] = [];
const lengthOf = (solution: string): number =>
  solution.trim().split(/\s+/).filter(Boolean).length;

const ids = readdirSync(INPUT_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();
for (const id of ids) {
  const facelets = readFileSync(join(INPUT_DIR, id, 'cube.txt'), 'utf8').trim();
  const search = new min2phase.Search();
  let solution = search.solution(facelets, 20, 1e9, SEARCH_BUDGETS.initial, 0);

  if (solution.startsWith('Error ')) {
    solution = new min2phase.Search().solution(
      facelets,
      21,
      1e9,
      SEARCH_BUDGETS.initial * 4,
      0,
    );
  }
  if (solution.startsWith('Error ')) {
    throw new Error(`${id}: ${solution}`);
  }

  cubes.push({
    id,
    facelets,
    solution,
    length: lengthOf(solution),
  });
}

const refine = (
  cube: (typeof cubes)[number],
  probes: number,
  firstAxis: number,
  lastAxis: number,
): void => {
  const shorter = new min2phase.Search().solution(
    cube.facelets,
    cube.length - 1,
    probes,
    probes,
    0,
    firstAxis,
    lastAxis,
  );
  if (shorter.startsWith('Error ')) return;

  const shorterLength = lengthOf(shorter);
  if (shorterLength < cube.length) {
    cube.solution = shorter;
    cube.length = shorterLength;
  }
};

// Spending the first extra pass on the three longest answers has the largest
// expected effect on the score.
for (const cube of cubes
  .filter((cube) => cube.length >= 18)
  .sort((left, right) => right.length - left.length)
  .slice(0, 3)) {
  refine(cube, SEARCH_BUDGETS.primaryRefine, 1, 2);
}

// The first-axis views are complementary: a cube that resists [1, 2] often
// improves under [0, 0], and failed searches stop well before their full cap.
for (const cube of cubes.filter((cube) => cube.length >= 19)) {
  refine(cube, SEARCH_BUDGETS.secondaryRefine, 0, 0);
}

// A slightly larger first-pass window recovers shorter standalone answers for
// a few cubes whose refinement searches cannot reach the next depth.
for (const cube of cubes.filter((cube) => cube.length >= 19)) {
  const recovered = new min2phase.Search().solution(
    cube.facelets,
    20,
    1e9,
    SEARCH_BUDGETS.recovery,
    0,
  );
  if (recovered.startsWith('Error ')) continue;

  const recoveredLength = lengthOf(recovered);
  if (recoveredLength < cube.length) {
    cube.solution = recovered;
    cube.length = recoveredLength;
  }
}

// Use the remaining narrow search budget on 18-move answers.
for (const cube of cubes.filter((cube) => cube.length === 18)) {
  refine(cube, SEARCH_BUDGETS.tertiaryRefine, 0, 0);
}

for (const cube of cubes) {
  const { id, solution } = cube;
  mkdirSync(join(OUTPUT_DIR, id), { recursive: true });
  writeFileSync(join(OUTPUT_DIR, id, 'solution.txt'), `${solution.trim()}\n`);
}
