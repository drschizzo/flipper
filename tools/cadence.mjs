// Banc de cadence : ce que coûte une image, étage par étage, et ce que prend le chargement.   node tools/cadence.mjs [route] [dossier de photos]
// Il faut le serveur de développement (npm run dev) et Google Chrome. Horloge et hasard sont figés : deux passages montrent la même partie.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', BASE = process.env.SALON ?? 'http://localhost:5310/';
const [route = 'foire,casino', photos] = process.argv.slice(2), N = Number(process.env.N ?? 120);
const late = setTimeout(() => { console.log('!! trop long, arrêt'); chrome.kill(); process.exit(1); }, 1000 * Number(process.env.LIMITE ?? 75));
const nap = (s) => new Promise((r) => setTimeout(r, s * 1000)), dir = mkdtempSync(path.join(os.tmpdir(), 'cadence-')), port = 9900 + (process.pid % 90);
const chrome = spawn(CHROME, ['--headless=new', '--no-first-run', '--enable-unsafe-webgpu', '--mute-audio', '--window-size=1728,1000', '--force-device-scale-factor=2', '--enable-precise-memory-info', '--js-flags=--expose-gc', `--user-data-dir=${dir}`, `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' });
let n = 0, ws;
const wait = new Map(), cmd = (method, params = {}) => new Promise((r) => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const run = async (code) => { const r = await cmd('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
const seeded = `{ let s = 12345; Math.random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }`;
/** Dans la page : horloge à la main, une image à la fois, carte graphique attendue. */
const bench = `
  const { renderer, play, machines, frame } = jeu, real = globalThis.__real ??= performance.now.bind(performance);
  renderer.setAnimationLoop(null);
  if (!globalThis.__t) { globalThis.__t = real(); performance.now = () => globalThis.__t; }
  const done = () => renderer.backend.device.queue.onSubmittedWorkDone(), step = () => { globalThis.__t += 1000 / 120; frame(globalThis.__t); };
  const mid = (l, p = 0.5) => +[...l].sort((a, b) => a - b)[Math.floor(l.length * p)].toFixed(2);
`;
/** Où passe le temps du processeur. */
const report = (profile, images) => {
  const own = new Map(), all = new Map(), byId = new Map(profile.nodes.map((q) => [q.id, q])), up = new Map();
    for (const q of profile.nodes) for (const c of q.children ?? []) up.set(c, q.id);
    profile.samples.forEach((id, i) => {
      const dt = profile.timeDeltas[i] / (1000 * images), seen = new Set(), name = (q) => `${q.callFrame.functionName || '(anonyme)'} ${q.callFrame.url.split('/').at(-1).split('?')[0]}:${q.callFrame.lineNumber + 1}`;
      own.set(name(byId.get(id)), (own.get(name(byId.get(id))) ?? 0) + dt);
      for (let q = id; q; q = up.get(q)) { const k = name(byId.get(q)); if (!seen.has(k)) seen.add(k), all.set(k, (all.get(k) ?? 0) + dt); }
    });
    for (const [t, m] of [['propre', own], ['total', all]]) console.log(`— ${t} (ms par image)\n` + [...m].sort((a, b) => b[1] - a[1]).slice(0, 45).map(([k, v]) => `${v.toFixed(3)} ${k}`).join('\n'));
};
const load = async () => {
  const t = Date.now();
  await cmd('Page.navigate', { url: `${BASE}?${process.env.QUERY ?? `descente&libre&route=${route}`}` });
  await nap(0.3);
  for (let i = 0; i < 1200; i++) { if (await run(`return !!globalThis.jeu && document.querySelector('#wait').className === 'done'`).catch(() => false)) break; await nap(0.1); }
  return (Date.now() - t) / 1000;
};
try {
  let tab;
  for (let i = 0; i < 60 && !tab; i++) { await nap(0.25); tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((q) => q.type === 'page')).catch(() => null); }
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('!!', m.params.exceptionDetails.exception?.description); wait.get(m.id)?.(m.result); };
  ws.onclose = (e) => console.log('!! page perdue', e.code, e.reason);
  await cmd('Page.enable'); await cmd('Runtime.enable');
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: seeded });
  if (process.env.FROID) await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `{ // le système garde les programmes compilés d'une fois sur l'autre : un chiffre changé, et il doit tout refaire
    const q = (1 + ${(Date.now() % 9000) + 500} * 1e-7), make = GPUDevice.prototype.createShaderModule, seen = (globalThis.__modules = new Set());
    GPUDevice.prototype.createShaderModule = function (d) { seen.add(d.code); return make.call(this, { ...d, code: d.code.replace(/\\b(\\d+\\.\\d*[1-9]\\d*)\\b/g, (m) => (Number(m) * q).toPrecision(9).replace(/e.*/, '') === '' ? m : Math.abs(m) < 1e-3 ? m : (Number(m) * q).toFixed(9)) }); };
  }` });
  if (process.env.PROFIL_CHARGE) { await cmd('Profiler.enable'); await cmd('Profiler.start'); }
  console.log('chargement, première fois :', (await load()).toFixed(1), 's');
  if (process.env.PROFIL_CHARGE) report((await cmd('Profiler.stop')).profile, 1);
  if (!process.env.FROID && !process.env.VITE) console.log('chargement, page revue    :', (await load()).toFixed(1), 's');
  console.log(await run(`return performance.getEntriesByType('measure').map((m) => m.name + ' ' + (m.duration / 1000).toFixed(2) + ' s').join('\\n')`));
  if (process.env.FROID) console.log(await run('return `${__modules.size} programmes écrits, ${jeu.programs?.asked} demandés`'));
  if (process.env.FROID && process.env.ESSAI) console.log(await run(readFileSync(process.env.ESSAI, 'utf8')));
  const floors = process.env.FROID ? [] : await run('return jeu.machines.map((m) => m.entry.id)');
  if (photos) mkdirSync(photos, { recursive: true });
  const last = floors.indexOf(process.env.PROFIL) + 1 || floors.length;
  for (let k = 0; k < last; k++) {
    const r = await run(`${bench}
      const chute = [];
      if (!${k}) play.start();
      else { // une vraie chute, mesurée elle aussi
        const { well } = play.game.table;
        play.dive(play.game.world.addBall(well.x, well.y, 0.0135));
        for (let i = 0; play.state !== 'jeu' && i < 900; i++) { const a = real(); step(); await done(); chute.push(real() - a); }
      }
      const g = play.game;
      if (!g.playing.length) g.world.addBall(0.28, 0.75, 0.0135);
      const w = g.world, hold = () => { if (!g.playing.length) return; const b = g.playing[0]; if (b.y < 0.2 || b.x > 0.56) Object.assign(b, { x: 0.28, y: 0.75, vx: 0.2, vy: 0.1 }); };
      for (let i = 0; i < 90; i++) { hold(); step(); if (i % 4 === 0) await done(); }
      const info = renderer.info, cpu = [], all = []; let calls = 0, tris = 0;
      for (let i = 0; i < ${N}; i++) {
        hold();
        const c0 = info.render.calls, a = real(); info.autoReset = false; info.reset?.();
        step(); const b = real(); await done(); const c = real();
        calls += info.render.drawCalls; tris += info.render.triangles; cpu.push(b - a); all.push(c - a);
      }
      const t = real(); for (let i = 0; i < ${N}; i++) { hold(); step(); if (i % 2) await done(); } const ips = 1000 * ${N} / (real() - t);
      let meshes = 0; machines[${k}].scene.traverseVisible((o) => (meshes += !!o.isMesh));
      return { table: machines[${k}].entry.id, billes: g.playing.length, ipsMax: Math.round(ips), image: mid(all), pire5: mid(all, 0.95), ...(chute.length && { chute: mid(chute), chutePire: mid(chute, 0.98) }), processeur: mid(cpu), cpu95: mid(cpu, 0.95), dessins: Math.round(calls / ${N}), ktriangles: Math.round(tris / ${N} / 1000), pieces: meshes, taille: jeu.renderer.domElement.width + 'x' + jeu.renderer.domElement.height };`);
    console.log(JSON.stringify(r));
    if (photos) {
      const size = await run(`${bench} // partie arrêtée, une bille posée toujours au même endroit : la caméra se fige, deux versions se comparent
        const g = play.game, b = g.playing[0] ?? g.world.addBall(0.28, 0.75, 0.0135); globalThis.__stop = true;
        for (const o of g.playing) if (o !== b) g.world.removeBall(o);
        Object.assign(b, { x: 0.3, y: 0.62, z: 0.0135, vx: 0, vy: 0, vz: 0, held: null }); for (let i = 0; i < 240; i++) { step(); if (i % 2) await done(); } step(); const k = document.createElement('canvas'), c = renderer.domElement; k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); globalThis.__stop = false; return (globalThis.__png = k.toDataURL('image/png').split(',')[1]).length;`);
      let data = '';
      for (let i = 0; i < size; i += 4e5) data += await run(`return __png.slice(${i}, ${i + 4e5})`); // par morceaux : d'un seul tenant, le message se perd
      writeFileSync(path.join(photos, `${k}-${r.table}.png`), Buffer.from(data, 'base64'));
    }
  }
  if (process.env.ESSAI && !process.env.FROID) console.log(await run(`${bench}${readFileSync(process.env.ESSAI, 'utf8')}`)); // un essai à soi, dans la page
  if (process.env.PROFIL) { // où passe le temps du processeur, sur la table PROFIL
    await cmd('Profiler.enable'); await cmd('Profiler.setSamplingInterval', { interval: 200 }); await cmd('Profiler.start');
    await run(`${bench} for (let i = 0; i < 300; i++) { step(); if (i % 2) await done(); }`);
    report((await cmd('Profiler.stop')).profile, 300);
  }
  if (process.env.ENDURANCE) for (let k = 0; k < 5; k++) console.log(JSON.stringify(await run(`${bench} // ce qui grossit au fil de la partie
    const cpu = []; for (let i = 0; i < ${Number(process.env.ENDURANCE)}; i++) { const g = play.game, b = g.playing[0]; for (const f of g.world.flippers) f.pressed = i % 40 < 10; if (!b || b.y < 0.15 || b.x > 0.56) { if (b) Object.assign(b, { x: 0.2 + (i % 7) * 0.03, y: 0.8, vx: 0.4, vy: 0.6 }); else g.world.addBall(0.28, 0.75, 0.0135); } const a = real(); step(); cpu.push(real() - a); if (i % 2) await done(); }
    globalThis.gc?.(); const { uniformBuffers, textures, geometries, renderTargets, programs, attributes } = renderer.info.memory;
    return { processeur: mid(cpu), tas: Math.round(performance.memory.usedJSHeapSize / 1e6), uniformBuffers, textures, geometries, renderTargets, programs, attributes, dom: document.querySelectorAll('*').length };`)));
  console.log(JSON.stringify(await run(`globalThis.gc?.(); return { tas: Math.round(performance.memory.usedJSHeapSize / 1e6) + ' Mo', ...jeu.renderer.info.memory }`)));
} finally {
  clearTimeout(late);
  chrome.kill();
  await nap(0.5);
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
}
