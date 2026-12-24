// Hand-in program for Emberbrook Vale.
// Copies the static game and its screenshots into the output
// directory (MAKEFUN_OUTPUT_DIR outside the grader, else /output)
// and writes dossier.json with the kit's buildDossier, so the
// grader's byte-for-byte comparison holds. Node 22, stdlib only.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name: string): void {
  const destination = join(outputDir, name);
  rmSync(destination, { recursive: true, force: true });
  cpSync(join(repoRoot, name), destination, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree('game');
if (existsSync(join(repoRoot, 'screenshots'))) copyTree('screenshots');

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('Emberbrook Vale: game, screenshots and dossier.json written to ' + outputDir);
