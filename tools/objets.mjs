// Objets du salon et du jeu (bille, voyants, lance-bille, plaque), en WebP.   node tools/objets.mjs
// Il faut le serveur de développement (npm run dev) et Google Chrome.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', BASE = process.env.SALON ?? 'http://localhost:5310/';
const OUT = process.env.OUT ?? new URL('../public/objets/', import.meta.url).pathname;
const nap = (s) => new Promise((r) => setTimeout(r, s * 1000)), dir = mkdtempSync(path.join(os.tmpdir(), 'objets-')), port = 9950 + (process.pid % 40);
const chrome = spawn(CHROME, ['--headless=new', '--no-first-run', '--enable-unsafe-webgpu', `--user-data-dir=${dir}`, `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' });
let n = 0, ws;
const wait = new Map(), cmd = (method, params = {}) => new Promise((r) => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
try {
  let tab;
  for (let i = 0; i < 60 && !tab; i++) { await nap(0.25); tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((q) => q.type === 'page')).catch(() => null); }
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (e) => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result); };
  await cmd('Page.navigate', { url: `${BASE}?salon` });
  await nap(2);
  const r = await cmd('Runtime.evaluate', { expression: `import('/tools/objets.js').then((m) => m.shoot())`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  mkdirSync(OUT, { recursive: true });
  for (const [name, url] of Object.entries(r.result.value)) { const b = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(path.join(OUT, `${name}.webp`), b); console.log(name, Math.round(b.length / 1024), 'ko'); }
} finally { chrome.kill(); await nap(0.5); rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
