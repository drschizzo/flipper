// Ce que l'on entend de la bille : rejoue les prises, date chaque bruit dans le film, et écrit la banque de bruits du jeu.   node tools/film/bruits.mjs <dossier>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { RATE, bank, cabinet } from '../../src/sfx.js';
import { VOICES } from '../../src/audio.js';
import { Crossing, Visit } from './dedans.js';
import TAKES from './prises.js';
import { BEATS, END, MELODY, PHRASES, chord, shown, STAGES, time } from './partition.js';
import { Take, make } from './simule.js';
const out = process.argv[2], src = readFileSync(new URL('../../src/audio.js', import.meta.url), 'utf8');
mkdirSync(out, { recursive: true });
const pick = (name) => Function(`return ${src.match(new RegExp(`const ${name} = (\\{[\\s\\S]*?\\n?\\});`))[1]}`)();
const TOUCH = pick('TOUCH'), HITS = pick('HITS'), sounds = [], struck = [], dives = [];
for (const q of STAGES) {
  if (!q.glide) dives.push({ from: q.t1, to: q.t2 });
  if (q.glide) continue;
  const shot = TAKES.plays[q.id], take = new Take((await make(q.id))(), shot.shot);
  take.to(shot.secs);
  for (const e of take.events) {
    if (e.s < 0) continue; const t = shown(q, e.s), pan = e.x === undefined ? 0 : (e.x - 0.28) * 2.6, k = e.strength ?? 1;
    if (e.type === 'hit') { const [n, g] = TOUCH[e.material] ?? TOUCH.plastic, s = Math.min(1.25, k / 2.6); if (k > 0.12) sounds.push([t, n, g * s ** 1.15, 0.94 + 0.12 * s, pan]); }
    else if (e.type === 'stop') sounds.push([t, e.up ? 'up' : 'down', e.up ? 1 : 0.4, 1, pan]);
    else for (const [n, g, r] of (e.type === 'mec' ? VOICES[e.voice] : HITS[e.type]) ?? []) sounds.push([t, n, g, r, pan]);
  }
}
const glide = STAGES.filter((q) => q.glide);
dives.push({ from: glide[0].t0, to: END, long: true, windows: glide.map((q) => q.t0) }); // un seul souffle pour toute la chute libre
// Dans les objets et dans la machine : les bruits que le jeu y fait.
const FEAT = pick('FEAT');
const exploit = Function('FEAT', `return ${src.match(/const exploit = (\(a, [\s\S]*?\n\});/)[1]}`)(FEAT);
/** Les cloches du jeu ont leur propre ton : à leur place, la note que joue l'orchestre à cet instant. */
const ring = (t, kind) => { let b = 0; for (let k = 0; k <= 2 * BEATS; k++) if (Math.abs(time(k / 2) - t) < Math.abs(time(b) - t)) b = k / 2; const m = MELODY.filter((o) => o.b <= b + 1e-6).at(-1); struck.push({ t, n: m.n, on: true, kind }); };
const desk = (t) => ({ play: (n, g, { pan = 0, rate = 1, at = 0 } = {}) => n !== 'bell' && sounds.push([t + at, n, g * 0.8, rate, pan]), run(l, gap, g, base) { l.forEach((n, i) => this.play('bell', g, { rate: base * 2 ** (n / 12), at: (i * gap) / 1000 })); } });
for (const q of STAGES) {
  if (q.dedans) {
    const v = new Visit(q);
    for (let t = v.T[0]; t <= v.T[3]; t += 1 / 480) v.at(t);
    for (const s of v.scenes) for (const e of s.log) if (e.kind === 'exploit' && e.level.what !== 'gagne') { exploit(desk(e.t), e.level); if (['coup', 'note', 'bon'].includes(e.level.what)) ring(e.t, s.id); }
    for (const t of [v.T[0], v.T[2]]) dives.push({ from: t, to: t + (t === v.T[0] ? v.T[1] - v.T[0] : v.T[3] - v.T[2]) });
  }
  if (q.envers) {
    const c = new Crossing(q);
    for (let t = c.t0; t <= q.t2; t += 1 / 480) c.to(t);
    for (const e of c.log) {
      const a = desk(e.t);
      if (e.kind === 'bobine') a.play('coil', 0.5, { pan: e.level ? 0.6 : -0.6 });
      else if (e.kind === 'contact') a.play('relay', 1.3), a.play('bumper', 0.5), ring(e.t, 'bobine');
    }
  }
}
const names = {}, B = bank(); let at = 0; const all = [];
for (const [k, l] of Object.entries(B)) names[k] = l.map((d) => { const r = [at, d.length]; at += d.length; all.push(d); return r; });
for (const s of [3, 8]) { const d = cabinet(s); (names.caisse ??= []).push([at, d.length]); at += d.length; all.push(d); }
const flat = new Float32Array(at); { let p = 0; for (const d of all) flat.set(d, p), (p += d.length); }
writeFileSync(path.join(out, 'banque.f32'), Buffer.from(flat.buffer));
writeFileSync(path.join(out, 'bruits.json'), JSON.stringify({ RATE, END, names, sounds, struck, dives, coda: time(BEATS),  melody: MELODY.map((m) => ({ ...m, t: time(m.b), end: time(m.b + m.d) })), beats: Array.from({ length: 2 * BEATS + 1 }, (_, i) => time(i / 2)), chords: Array.from({ length: 2 * BEATS }, (_, i) => chord(i / 2)), keys: PHRASES.map((p) => p[2]) }));
console.log(sounds.length, 'bruits,', struck.length, 'notes frappées');
