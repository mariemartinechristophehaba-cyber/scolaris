import { build } from 'esbuild';
import { cpSync, rmSync, mkdirSync, renameSync, copyFileSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });
// L'application est servie par app.html ; l'adresse principale (/) montre le site de présentation, lisible par Google et les IA.
renameSync('dist/index.html', 'dist/app.html');
copyFileSync('dist/bienvenue/index.html', 'dist/index.html');
await build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  minify: true,
  jsx: 'automatic',
  target: 'es2020',
  outfile: 'dist/app.js',
  define: { 'process.env.NODE_ENV': '"production"' },
});
console.log('Scolaris construit dans dist/');
