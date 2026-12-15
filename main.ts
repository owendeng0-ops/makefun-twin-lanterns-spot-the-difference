// Twin Lanterns — entry program (Node 22, standard library only).
//
// The game itself is the static page in game/index.html: a spot-the-
// difference night market drawn entirely with canvas shapes, playable
// offline in a desktop browser with mouse or keyboard. This program is
// only the courier. It copies game/ and screenshots/ from beside itself
// into the output folder and asks the vendored make.fun library to build
// dossier.json, the summary the judge reads, from those exact bytes.
//
// Run it locally the way the grader will, with a stand-in output folder:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Both grader runs must write identical bytes, so nothing here reads the
// clock, the network, or anything random: same folder in, same folder out.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/* The three things being handed in, named once so the checks below and
   the copy steps can never drift apart. */
const GAME_DIR = join(here, 'game');
const SHOTS_DIR = join(here, 'screenshots');
const INDEX = join(GAME_DIR, 'index.html');

function requireEntry(): void {
  if (!existsSync(INDEX)) {
    throw new Error('game/index.html is missing — the market has no door');
  }
  if (!existsSync(SHOTS_DIR)) {
    throw new Error('screenshots/ is missing — the judge needs to see the paintings');
  }
}

/* Caps the dossier builder enforces for this competition: at most four
   screenshots of 256 KiB each, a modest game tree, and a text budget for
   the source outline the judge reads alongside the pictures. */
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  requireEntry();
  mkdirSync(out, { recursive: true });
  cpSync(GAME_DIR, join(out, 'game'), { recursive: true });
  cpSync(SHOTS_DIR, join(out, 'screenshots'), { recursive: true });
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      // The grader keeps a run's output from us, so say plainly here, in
      // the local run, which cap refused the entry and by how much.
      console.error('dossier refused: ' + err.message);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log('Twin Lanterns handed in: game/, screenshots/, dossier.json — good hunting');
}

handIn();
