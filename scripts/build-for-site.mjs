// Builds the copy of the arcade that lives inside the Friendly Robots site.
//
//   npm run build:site
//
// Output goes to dist-site/. Copy everything in dist-site/ into
// play/spudfest/ in the friendly_robots repo (replace what is there).
// The game's art paths and the "More games" button point at that location.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = '/play/spudfest/';
const out = path.join(root, 'dist-site');

fs.rmSync(out, { recursive: true, force: true });
execSync(`npx vite build --base ${BASE} --outDir dist-site --emptyOutDir`, {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, SPUDFEST_BASE: BASE, VITE_HOME_URL: '/play/' },
});

// Source art the game never loads. Keep it in this repo, not on the site.
for (const dir of ['assets/aistudio', 'assets/originals']) {
  fs.rmSync(path.join(out, dir), { recursive: true, force: true });
}

// Site icons and the canonical address, so the page fits in with the rest of
// friendlyrobots.online.
const htmlPath = path.join(out, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
html = html.replace(
  '</head>',
  [
    '    <link rel="canonical" href="https://www.friendlyrobots.online/play/spudfest/" />',
    '    <meta property="og:url" content="https://www.friendlyrobots.online/play/spudfest/" />',
    '    <meta property="og:image" content="https://www.friendlyrobots.online/play/img/spudfest-800.jpg" />',
    '    <meta name="theme-color" content="#153fd0" />',
    '    <link rel="icon" href="/favicon.ico" sizes="any" />',
    '    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />',
    '    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />',
    '  </head>',
  ].join('\n'),
);
fs.writeFileSync(htmlPath, html);

const size = execSync(`du -sh ${out}`).toString().trim();
console.log(`\nSite build ready: ${size}`);
