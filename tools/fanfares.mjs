// Fanfares du jeu : quelques secondes composées ici, note à note, et jouées par l'orchestre de chaque table → public/musique/fanfare-<table>.opus
// Toutes tiennent dans un seul fichier par table, à la suite ; `src/kit/fanfares.js` dit où commence chacune.
//   node tools/fanfares.mjs <banque .sf3> <dossier spessasynth_core> [table…]
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const RATE = 48000, [BANK, CORE, ...want] = process.argv.slice(2);
// Pupitres : chant, nappe, basse, étincelle (instruments General MIDI, à partir de 0) ; percussions au canal 9.
const BANDS = {
  comptoir: [21, 21, 32, 14], foire: [61, 16, 58, 9], automate: [60, 48, 43, 8], leviathan: [57, 52, 58, 14], volcan: [61, 48, 58, 12], titan: [56, 48, 57, 11],
  etoiles: [60, 48, 43, 8], vague: [77, 48, 58, 107], delices: [109, 19, 58, 75], opera: [61, 19, 58, 14], terrier: [68, 48, 70, 13],
  foudre: [57, 19, 58, 14], noir: [59, 48, 57, 11], neon: [81, 90, 38, 98], pixel: [80, 80, 87, 80], venise: [56, 6, 43, 46],
  quichotte: [56, 24, 43, 13], melies: [56, 3, 58, 10], calavera: [56, 24, 43, 12], casino: [60, 0, 43, 9], orient: [56, 48, 58, 14],
  yaga: [58, 48, 70, 13], nuits: [68, 48, 43, 15], babel: [56, 19, 58, 14], pharaon: [57, 52, 58, 46], dessau: [56, 11, 32, 12],
};
const L = 0, P = 1, B = 2, S = 3, D = 9;
const run = (at, notes, gap, long, v, c) => notes.map((n, i) => [at + i * gap, n, long, v, c]);
const chord = (at, notes, long, v, c = P) => notes.map((n) => [at, n, long, v, c]);
const roll = (at, n, hits, gap, v0, v1) => Array.from({ length: hits }, (_, i) => [at + i * gap, n, 0.2, v0 + ((v1 - v0) * i) / hits, D]);
/** [départ (s), note, durée, force, pupitre] ; en ré majeur, sauf les mauvaises nouvelles. */
const SCORES = {
  jackpot: [1.9, [...run(0, [62, 66, 69], 0.09, 0.1, 118, L), ...chord(0.27, [74, 69, 66], 1, 124, L), ...chord(0.27, [50, 57, 62, 66], 1.1, 112), [0.27, 38, 1.1, 122, B], [0, 49, 1, 96, D], [0.27, 49, 1, 122, D], [0.27, 36, 0.4, 124, D], ...run(0.27, [86, 90, 93, 98], 0.07, 0.4, 104, S), [0.27, 41, 0.5, 118, D]]],
  super: [3.2, [...roll(0, 41, 8, 0.06, 60, 124), ...run(0.1, [62, 66, 69, 74], 0.1, 0.12, 118, L), ...chord(0.52, [74, 78, 69], 0.4, 124, L), ...chord(0.95, [76, 79, 71], 0.35, 122, L), ...chord(1.35, [78, 81, 74], 1.5, 127, L), ...chord(0.52, [50, 57, 62], 0.4, 112), ...chord(0.95, [52, 55, 59], 0.35, 112), ...chord(1.35, [50, 57, 62, 66, 69], 1.6, 120), [0.52, 38, 0.4, 122, B], [0.95, 45, 0.35, 122, B], [1.35, 38, 1.6, 127, B], [0.52, 49, 1, 110, D], [1.35, 49, 1.5, 127, D], [1.35, 57, 1.5, 120, D], [1.35, 36, 1, 127, D], ...run(1.35, [86, 90, 93, 98, 102, 98, 93, 98], 0.08, 0.4, 110, S)]],
  mode: [2, [...chord(0, [57, 62], 0.12, 112, L), ...chord(0.18, [57, 62], 0.12, 112, L), ...chord(0.36, [62, 65, 69], 1, 122, L), ...chord(0.36, [50, 53, 57], 1.2, 104), [0, 38, 0.12, 116, B], [0.18, 38, 0.12, 116, B], [0.36, 38, 1.1, 122, B], [0, 41, 0.2, 110, D], [0.18, 41, 0.2, 110, D], [0.36, 41, 0.6, 124, D], [0.36, 49, 1.2, 96, D]]],
  ready: [1.3, [...run(0, [81, 81, 86], 0.11, 0.3, 112, S), ...run(0, [69, 69, 74], 0.11, 0.14, 100, L), ...chord(0.22, [62, 66], 0.6, 90), [0.22, 51, 0.5, 80, D]]],
  lock: [1.8, [[0, 36, 0.5, 124, D], [0, 38, 0.9, 122, B], ...chord(0, [50, 57], 0.9, 100), ...run(0.12, [69, 74, 76, 81], 0.13, 0.3, 112, L), ...run(0.12, [81, 86, 88, 93], 0.13, 0.5, 104, S)]],
  fanfare: [2.4, [...run(0, [62, 62, 62, 67], 0.12, 0.12, 116, L), ...run(0.6, [71, 74], 0.14, 0.14, 120, L), ...chord(0.88, [79, 74, 71], 1.1, 126, L), ...chord(0.88, [55, 59, 62, 67], 1.2, 112), [0.88, 43, 1.2, 122, B], ...roll(0.4, 38, 6, 0.07, 50, 110), [0.88, 49, 1.3, 122, D], [0.88, 36, 0.5, 122, D], ...run(0.88, [91, 95, 98], 0.08, 0.5, 104, S)]],
  dive: [2.6, [...run(0, [98, 93, 90, 86, 81, 78, 74, 69, 66, 62], 0.12, 0.3, 104, S), ...run(0, [74, 73, 72, 71, 70, 69, 68, 67, 66, 65], 0.12, 0.16, 96, P), ...roll(0, 41, 14, 0.09, 30, 118), ...chord(1.32, [38, 45], 1, 124, B), ...chord(1.32, [50, 53, 57], 1, 108, L), [1.32, 49, 1.2, 110, D], [1.32, 36, 0.6, 127, D]]],
  drain: [1.8, [...run(0, [69, 65, 62], 0.2, 0.22, 104, L), ...chord(0.62, [61, 57, 52], 0.9, 108, L), ...chord(0.62, [45, 49], 0.9, 90), [0.62, 33, 0.9, 112, B], [0.62, 41, 0.6, 104, D]]],
  over: [3.4, [...run(0, [74, 72, 70, 69], 0.26, 0.28, 106, L), ...run(1.1, [65, 64], 0.28, 0.3, 104, L), ...chord(1.72, [62, 57, 53], 1.4, 110, L), ...chord(0, [50, 53, 57], 1, 84), ...chord(1.1, [45, 49, 52], 0.55, 88), ...chord(1.72, [38, 50, 53, 57], 1.4, 96), [0, 38, 1, 100, B], [1.1, 33, 0.55, 104, B], [1.72, 38, 1.4, 116, B], ...roll(1.3, 41, 6, 0.07, 40, 110), [1.72, 41, 0.6, 122, D]]],
  warning: [1, [...chord(0, [56, 62], 0.16, 122, L), ...chord(0.24, [56, 62], 0.16, 122, L), ...chord(0.48, [55, 61], 0.4, 124, L), [0, 41, 0.2, 116, D], [0.24, 41, 0.2, 116, D], [0.48, 41, 0.3, 124, D]]],
  groan: [2.4, [...chord(0, [26, 27, 33], 1.7, 120, B), ...chord(0, [38, 39, 44], 1.7, 96, P), ...chord(0.1, [38, 44], 1.2, 104, L), [0, 41, 0.8, 124, D], [0, 36, 0.8, 124, D], ...roll(0.5, 41, 12, 0.08, 90, 30)]],
};
const core = await import(pathToFileURL(path.join(CORE, 'dist/index.js'))), data = readFileSync(BANK), bank = core.SoundBankLoader.fromArrayBuffer(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
const cues = {};
let start = 0;
for (const [k, [span]] of Object.entries(SCORES)) (cues[k] = [Math.round(start * 1000) / 1000, span + 0.5]), (start += span + 0.7);
for (const [table, band] of Object.entries(BANDS)) {
  if (want.length && !want.includes(table)) continue;
  const synth = new core.SpessaSynthProcessor(RATE, { eventsEnabled: false });
  synth.soundBankManager.addSoundBank(bank, 'main');
  await synth.ready;
  synth.setSystemParameter('autoAllocateVoices', true);
  const acts = [];
  band.forEach((p, c) => acts.push([0, -1, () => { synth.programChange(c, p); synth.controllerChange(c, 91, 60); synth.controllerChange(c, 7, [118, 84, 112, 96][c]); }]));
  acts.push([0, -1, () => synth.controllerChange(9, 91, 50)]);
  for (const [k, [, notes]] of Object.entries(SCORES)) for (const [t, n, long, v, c] of notes) {
    const at = cues[k][0] + t;
    acts.push([at, 1, () => synth.noteOn(c, n, Math.min(127, v))], [at + long, 0, () => synth.noteOff(c, n)]);
  }
  acts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const size = Math.round(start * RATE), l = new Float32Array(size), r = new Float32Array(size);
  for (let i = 0, k = 0; i < size; i += 64) { while (k < acts.length && acts[k][0] * RATE <= i) acts[k++][2](); synth.process(l, r, i, Math.min(64, size - i)); }
  // Chaque fanfare au même niveau, fondue avant la suivante.
  const raw = Buffer.alloc(size * 8);
  for (const [at, span] of Object.values(cues)) {
    const a = Math.round(at * RATE), n = Math.round(span * RATE);
    let top = 1e-6;
    for (let i = a; i < a + n; i++) top = Math.max(top, Math.abs(l[i]), Math.abs(r[i]));
    for (let i = 0; i < n; i++) { const k = Math.min(1, (n - i) / (0.35 * RATE)), f = (v) => Math.tanh((v / top) * 1.5) * 0.9 * k; raw.writeFloatLE(f(l[a + i]), (a + i) * 8); raw.writeFloatLE(f(r[a + i]), (a + i) * 8 + 4); }
  }
  const tmp = path.join(os.tmpdir(), `musique-fanfare-${table}.f32`), out = new URL(`../public/musique/fanfare-${table}.opus`, import.meta.url).pathname;
  writeFileSync(tmp, raw);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(RATE), '-ac', '2', '-i', tmp, '-c:a', 'libopus', '-b:a', '96k', out]);
  rmSync(tmp);
  console.log(table, (statSync(out).size / 1024) | 0, 'Ko', start.toFixed(1), 's');
}
writeFileSync(new URL('../src/kit/fanfares.js', import.meta.url), `// Écrit par tools/fanfares.mjs : { fanfare: [départ (s), durée (s)] } dans public/musique/fanfare-<table>.opus.\nexport const CUES = ${JSON.stringify(cues)};\n`);
