// Twin Lanterns hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/ — plain HTML, CSS and ES
// modules with no build step and no network requests. This program copies
// game/ and screenshots/ beside it into the output directory (/output in
// the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json there
// with the vendored make.fun library, which is what the judge reads.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Local play:   node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(here, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's: dossier text budget, at most four screenshots
// of 256 KiB, and the game tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log(`Twin Lanterns: game, screenshots and dossier.json written to ${outputDir}`);
} catch (error) {
  console.error(`Twin Lanterns: dossier refused — ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
