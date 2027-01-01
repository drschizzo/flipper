// Ce que l'on entend de la bille : rejoue les prises, date chaque bruit dans le film, et écrit la banque de bruits du jeu.   node tools/film/bruits.mjs <dossier>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { RATE, bank, cabinet } from '../../src/sfx.js';
import { VOICES } from '../../src/audio.js';
import { END, MELODY, PHRASES, chord, STAGES, time } from './partition.js';
import { Take, make } from './simule.js';
const out = process.argv[2], book = JSON.parse(readFileSync(new URL('./prises.json', import.meta.url))), src = readFileSync(new URL('../../src/audio.js', import.meta.url), 'utf8');
mkdirSync(out, { recursive: true });
const pick = (name) => Function(`return ${src.match(new RegExp(`const ${name} = (\\{[\\s\\S]*?\\n?\\});`))[1]}`)();
const TOUCH = pick('TOUCH'), HITS = pick('HITS'), sounds = [], struck = [], dives = [];
for (const [i, q] of STAGES.entries()) {
  const t0 = time(q.at), quick = q.next - q.at, next = i === STAGES.length - 1 ? END : time(q.next);
  dives.push({ from: quick === 1 ? t0 : time(q.leave), to: next, quick });
  if (quick === 1) continue;
  const take = new Take((await make(q.id))(), book[q.id].shot), { path: way } = book[q.id];
  const film = (s) => { for (let k = 1; k < way.length; k++) if (s <= way[k][0] + 1e-9) { const [a, x] = way[k - 1], [b, y] = way[k]; return x + ((y - x) * (s - a)) / (b - a); } return null; };
  take.to(way.at(-1)[0]);
  for (const e of take.events) {
    if (e.s < 0) continue; const u = film(e.s); if (u === null) continue; const t = t0 + u, pan = e.x === undefined ? 0 : (e.x - 0.28) * 2.6, k = e.strength ?? 1;
    if (e.type === 'hit') { const [n, g] = TOUCH[e.material] ?? TOUCH.plastic, s = Math.min(1.25, k / 2.6); if (k > 0.12) sounds.push([t, n, g * s ** 1.15, 0.94 + 0.12 * s, pan]); }
    else if (e.type === 'stop') sounds.push([t, e.up ? 'up' : 'down', e.up ? 1 : 0.4, 1, pan]);
    else for (const [n, g, r] of (e.type === 'mec' ? VOICES[e.voice] : HITS[e.type]) ?? []) sounds.push([t, n, g, r, pan]);
  }
  for (const [, u, kind] of way.slice(1, -1)) { const b = q.at + [...Array(20).keys()].map((n) => n / 2).reduce((a, n) => (Math.abs(time(q.at + n) - t0 - u) < Math.abs(time(q.at + a) - t0 - u) ? n : a), 0), m = MELODY.filter((o) => o.b <= b + 1e-6).at(-1); const on = m.b === b, l = chord(b).flatMap((n) => [n, n + 12]).filter((n) => n > m.n).sort((p, q) => p - q); struck.push({ t: t0 + u, n: on ? m.n : l[(Math.round((b - m.b) * 2) - 1) % 3], on, kind }); }
}
const names = {}, B = bank(); let at = 0; const all = [];
for (const [k, l] of Object.entries(B)) names[k] = l.map((d) => { const r = [at, d.length]; at += d.length; all.push(d); return r; });
for (const s of [3, 8]) { const d = cabinet(s); (names.caisse ??= []).push([at, d.length]); at += d.length; all.push(d); }
const flat = new Float32Array(at); { let p = 0; for (const d of all) flat.set(d, p), (p += d.length); }
writeFileSync(path.join(out, 'banque.f32'), Buffer.from(flat.buffer));
writeFileSync(path.join(out, 'bruits.json'), JSON.stringify({ RATE, END, names, sounds, struck, dives, coda: time(100), melody: MELODY.map((m) => ({ ...m, t: time(m.b), end: time(m.b + m.d) })), beats: Array.from({ length: 201 }, (_, i) => time(i / 2)), chords: Array.from({ length: 200 }, (_, i) => chord(i / 2)), keys: PHRASES.map((p) => p[2]) }));
console.log(sounds.length, 'bruits,', struck.length, 'notes frappées');
