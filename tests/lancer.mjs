// Construit les tests TypeScript avec esbuild puis les lance avec le testeur de Node.
import { build } from 'esbuild';
import { readdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const sortie = 'tests/.build';
rmSync(sortie, { recursive: true, force: true });
const fichiers = readdirSync('tests').filter((f) => f.endsWith('.test.ts')).map((f) => `tests/${f}`);
await build({ entryPoints: fichiers, bundle: true, platform: 'node', format: 'esm', outdir: sortie, outExtension: { '.js': '.mjs' }, logLevel: 'error' });
const construits = readdirSync(sortie).filter((f) => f.endsWith('.mjs')).map((f) => `${sortie}/${f}`);
const r = spawnSync(process.execPath, ['--test', ...construits], { stdio: 'inherit' });
rmSync(sortie, { recursive: true, force: true });
process.exit(r.status ?? 1);
