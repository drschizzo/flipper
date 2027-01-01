// Le décor autour de chaque table (`public/decors`), deux photos chacune.   node tools/decor.mjs [table…]   (ESSAI=8 : ébauche)
// Il faut le serveur de développement (npm run dev) et Google Chrome.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', BASE = process.env.SALON ?? 'http://localhost:5310/';
const OUT = process.env.OUT ?? new URL('../public/decors/', import.meta.url).pathname;
const nap = (s) => new Promise((r) => setTimeout(r, s * 1000)), dir = mkdtempSync(path.join(os.tmpdir(), 'decor-')), port = 9800 + (process.pid % 40);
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
  mkdirSync(OUT, { recursive: true });
  const tables = new URL('../src/tables/', import.meta.url), ids = process.argv.slice(2);
  for (const id of readdirSync(tables)) {
    let ink; try { ink = readFileSync(new URL(`${id}/encre.js`, tables), 'utf8'); } catch { continue; } // le Comptoir garde son café
    if (ids.length && !ids.includes(id)) continue;
    const hex = Object.fromEntries([...ink.matchAll(/(\w+): \{ hex: '(#\w+)'/g)].map((q) => [q[1], q[2]]));
    const r = await cmd('Runtime.evaluate', { expression: `import('/tools/decor.js').then((m) => m.shoot('${id}', ${JSON.stringify(hex)}${process.env.ESSAI ? `, ${Number(process.env.ESSAI)}` : ''}))`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(`${id} : ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
    const { clarte, ...photos } = r.result.value;
    for (const [name, url] of Object.entries(photos)) { const b = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(path.join(OUT, `${id}-${name}.webp`), b); console.log(id, name, Math.round(b.length / 1024), 'ko', name === 'eteint' ? `clarté × ${clarte.toFixed(2)}` : ''); }
  }
} finally { chrome.kill(); await nap(0.5); rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
