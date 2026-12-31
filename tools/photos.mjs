// Photos du salon : les six tables, même caméra (`src/ui/pose.js`), détourées, en WebP.   node tools/photos.mjs [table…]
// Il faut le serveur de développement (npm run dev) et Google Chrome.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { POSE } from '../src/ui/pose.js';
import { COUNTER, TABLES } from '../src/tables/list.js';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', BASE = process.env.SALON ?? 'http://localhost:5310/';
const OUT = process.env.OUT ?? new URL('../public/vignettes/', import.meta.url).pathname, list = process.argv.slice(2);
const nap = (s) => new Promise((r) => setTimeout(r, s * 1000)), dir = mkdtempSync(path.join(os.tmpdir(), 'photos-')), port = 9700 + (process.pid % 200);
const chrome = spawn(CHROME, ['--headless=new', '--no-first-run', '--enable-unsafe-webgpu', '--window-size=1000,1087', `--user-data-dir=${dir}`, `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' });
let n = 0, ws;
const wait = new Map(), cmd = (method, params = {}) => new Promise((r) => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const run = async (code) => { const r = await cmd('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
try {
  let tab;
  for (let i = 0; i < 60 && !tab; i++) { await nap(0.25); tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((q) => q.type === 'page')).catch(() => null); }
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (e) => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result); };
  for (const { id } of [COUNTER, ...TABLES].filter((t) => !list.length || list.includes(t.id))) {
    await cmd('Page.navigate', { url: `${BASE}?${id === 'comptoir' ? 'descente' : `table=${id}&libre`}` });
    for (let i = 0; i < 180; i++) { await nap(0.5); if (await run(`return !!globalThis.jeu && document.querySelector('#wait').className === 'done'`).catch(() => false)) break; }
    const url = await run(`
      jeu.play.start(); await new Promise((r) => setTimeout(r, 1200));
      const { renderer, post } = jeu, m = jeu.machines[0], P = ${JSON.stringify(POSE)}, X = 0.28, c = m.camera, V = (p) => [p[0] - X, p[2], -p[1]];
      renderer.setAnimationLoop(null); await new Promise((r) => setTimeout(r, 300));
      const S = P.size * 2; renderer.setPixelRatio(1); renderer.setSize(S, S, false);
      m.room.visible = false; m.pane.removeFromParent();
      m.board.children.forEach((o) => { if (o.position.y > 0.5 && o.position.z < -1.4) o.visible = false; }); // le fronton
      c.position.set(...V(P.eye)); c.up.set(0, 1, 0); c.lookAt(...V(P.look)); c.fov = P.fov; c.aspect = 1; c.near = 0.5; c.updateProjectionMatrix(); c.updateMatrixWorld();
      const grab = () => { const k = document.createElement('canvas'); k.width = k.height = P.size; const g = k.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(renderer.domElement, 0, 0, P.size, P.size); return g; };
      jeu.exposure.value *= 1.45; // Le Comptoir passe par la Descente : elle seule dessine la fenêtre et la table qu'on y voit.
      const well = jeu.dive?.passages[0]; if (well) well.low.camera.aspect = 1;
      const shoot = () => (well ? well.draw(post, {}, 0, false, true) : (m.wear(), post.render()));
      shoot(); shoot(); await new Promise((r) => setTimeout(r, 1000)); shoot(); shoot(); const a = grab();
      // Détourage : la même vue, tout en blanc sur fond noir.
      const white = new (m.room.children[0].material.constructor)({ color: 0xffffff, side: 2 });
      m.board.traverse((o) => { if (!o.isMesh) return; if (o.material.transparent) o.visible = false; o.material = white; /* ni faisceaux ni halos */ });
      renderer.setClearColor(0x000000, 1); renderer.render(m.scene, c);
      await new Promise((r) => setTimeout(r, 1500)); renderer.render(m.scene, c); const b = grab(); // le temps que ses programmes soient prêts
      const A = a.getImageData(0, 0, P.size, P.size), B = b.getImageData(0, 0, P.size, P.size).data;
      for (let i = 3; i < B.length; i += 4) A.data[i] = B[i - 3];
      a.putImageData(A, 0, 0);
      return a.canvas.toDataURL('image/webp', 0.86);`);
    writeFileSync(path.join(OUT, `${id}.webp`), Buffer.from(url.split(',')[1], 'base64'));
    console.log(id, Math.round((url.length * 0.75) / 1024), 'ko');
  }
} finally {
  chrome.kill();
  await nap(0.5);
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
}
