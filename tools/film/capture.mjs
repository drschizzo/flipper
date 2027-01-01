// Filme : node tools/film/capture.mjs <dossier> <première image> <dernière> [pas] [w=1080] [h=1350] [fin=1.5] [subs]
// Il faut le serveur de développement (npm run dev) et Google Chrome.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const [out, a, b, by = 1, w = 1080, h = 1350, fin = 1.5, subs] = process.argv.slice(2), CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const nap = (s) => new Promise((r) => setTimeout(r, s * 1000)), dir = mkdtempSync(path.join(os.tmpdir(), 'film-')), port = 9900 + (process.pid % 90);
mkdirSync(out, { recursive: true });
const server = createServer((req, res) => { const l = []; res.setHeader('Access-Control-Allow-Origin', '*'); if (req.method !== 'POST') return res.end(); req.on('data', (c) => l.push(c)); req.on('end', () => { writeFileSync(path.join(out, path.basename(req.url)), Buffer.concat(l)); res.end(); }); }).listen(0, '127.0.0.1');
await new Promise((r) => server.on('listening', r));
const chrome = spawn(CHROME, ['--headless=new', '--no-first-run', '--enable-unsafe-webgpu', '--force-color-profile=srgb', '--js-flags=--max-old-space-size=8192', `--user-data-dir=${dir}`, `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' });
let n = 0, ws; const wait = new Map(), cmd = (method, params = {}) => new Promise((r) => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const run = async (code) => { const r = await cmd('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
try {
  let tab; for (let i = 0; i < 80 && !tab; i++) { await nap(0.25); tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((q) => q.type === 'page')).catch(() => null); }
  ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) return wait.get(m.id)?.(m.result); if (m.method === 'Runtime.exceptionThrown') console.log('!', m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) console.log(m.params.type, m.params.args.map((q) => q.value ?? q.description).join(' ').slice(0, 400)); };
  await cmd('Runtime.enable');
  await cmd('Page.navigate', { url: `http://localhost:5310/tools/film/index.html?port=${server.address().port}&w=${w}&h=${h}&fin=${fin}&de=${a / 60}&a=${(Number(b) + 1) / 60}` });
  let was = '';
  for (let i = 0; i < 1200; i++) { await nap(0.5); const [s, p] = JSON.parse(await run('return JSON.stringify([globalThis.etat, globalThis.panne])').catch(() => '[]')) ; if (p) console.log('PANNE', p); if (s != null && s !== was) console.log((was = s), new Date().toISOString().slice(14, 19)); if (s === 'prêt') break; if (was !== '' && s == null) throw new Error('la page a planté au chargement : trop de tables à la fois, rendre un morceau plus court'); }
  await run(`film.wake(${a})`);
  const t0 = performance.now();
  for (let k = Number(a); k <= Number(b); k += Number(by)) { await run(`await film.shoot(${k}, ${subs ?? 'null'})`); if ((k - a) % 60 === 0) console.log(k, ((performance.now() - t0) / 1000).toFixed(1)); }
} finally { chrome.kill(); server.close(); await nap(0.6); rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
process.exit(0);
