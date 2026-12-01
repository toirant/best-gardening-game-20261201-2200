// Mossgrove — the program that hands the game in.
//
// It copies the playable game and its screenshots from this repository into
// the output directory and writes the dossier the make.fun gate checks,
// using the kit's own library to build it. It runs twice in the grader and
// must write the same bytes both times, so it copies files in a fixed order
// and never writes timestamps or anything else that varies between runs.
//
// Usage: node main.ts
//   The output directory is $MAKEFUN_OUTPUT_DIR, or /output when unset.
//   The repository root is the directory this file lives in.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The caps the bounty's scorer hands to buildDossier, from the kit.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main() {
  const repoRoot = dirname(fileURLToPath(import.meta.url));
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir)) {
    throw new Error(`game/ not found in ${repoRoot}`);
  }
  if (!existsSync(shotsDir)) {
    throw new Error(`screenshots/ not found in ${repoRoot}`);
  }

  // The output directory is mounted by the grader: create it if needed, but
  // never remove it — deleting a mounted directory fails the run.
  mkdirSync(outputDir, { recursive: true });

  // Clear only what this program wrote on a previous run, so a stale file
  // from an earlier entry can never ride along.
  for (const name of ['game', 'screenshots', 'dossier.json']) {
    const target = join(outputDir, name);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }

  cpSync(gameDir, join(outputDir, 'game'), { recursive: true });
  cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });

  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  // buildDossier returns the dossier as canonical JSON bytes; normalize to
  // a Buffer so the write and the size report agree on every Node version.
  const dossierBytes = typeof dossier === 'string' ? Buffer.from(dossier, 'utf8') : dossier;
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes);

  // A last sanity check before reporting success: the page the gate opens
  // and the dossier it compares must both be where they belong.
  if (!existsSync(join(outputDir, 'game', 'index.html'))) {
    throw new Error('game/index.html did not reach the output directory');
  }
  if (!existsSync(dossierPath)) {
    throw new Error('dossier.json was not written');
  }
  console.log(`Mossgrove handed in: ${dossierPath} (${dossierBytes.length} bytes)`);
}

main();
