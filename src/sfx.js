// Bruits mécaniques, calculés à l'avance. Un claquement de flipper n'est pas une note : c'est un noyau d'acier qui frappe
// sa butée, une secousse dans le bois du plateau, puis la caisse qui répond. Chaque bruit empile ces couches, en quatre variantes.
export const RATE = 48000;
const TAU = 2 * Math.PI;
/** Tirage régulier : les mêmes bruits à chaque visite. */
function dice(seed) { let s = seed * 2654435761 >>> 0; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 >>> 0), ((s ^ (s >>> 13)) >>> 0) / 2 ** 32); }

/** Une prise : des couches ajoutées dans le même tampon. Temps en secondes. */
class Take {
  constructor(length, seed) { this.d = new Float32Array(Math.round(length * RATE)); this.r = dice(seed); }
  jit(v, k = 0.04) { return v * (1 + k * (2 * this.r() - 1)); }
  /** Coup sourd : la hauteur tombe de `f0` à `f1`. */
  thump(at, f0, f1, fall, decay, gain) {
    let ph = 0;
    const k = this.jit(1);
    for (let i = Math.round(at * RATE), t = 0; i < this.d.length && t < decay * 9; i++, t += 1 / RATE) {
      ph += (TAU * k * (f1 + (f0 - f1) * Math.exp(-t / fall))) / RATE;
      this.d[i] += gain * Math.sin(ph) * Math.exp(-t / decay) * Math.min(1, t * 2500);
    }
    return this;
  }
  /** Résonances d'une pièce : [fréquence, gain, durée]. L'attaque est immédiate : c'est elle qui claque. */
  ring(at, modes, gain = 1, spread = 0.035) {
    for (const [f, g, decay] of modes) {
      const w = (TAU * this.jit(f, spread)) / RATE, ph = this.r() * 0.6, e = Math.exp(-1 / (RATE * this.jit(decay, 0.15)));
      let a = gain * this.jit(g, 0.2);
      for (let i = Math.round(at * RATE), k = 0; i < this.d.length && Math.abs(a) > 1e-5; i++, k++, a *= e) this.d[i] += a * Math.cos(ph + w * k);
    }
    return this;
  }
  /** Bruit bref, filtré entre `low` et `high`. */
  snap(at, low, high, decay, gain, attack = 0.0002) {
    const a = 1 - Math.exp((-TAU * high) / RATE), b = 1 - Math.exp((-TAU * low) / RATE);
    let l = 0, h = 0;
    for (let i = Math.round(at * RATE), t = 0; i < this.d.length && t < decay * 9; i++, t += 1 / RATE) {
      l += (2 * this.r() - 1 - l) * a;
      h += (l - h) * b;
      this.d[i] += gain * (l - h) * Math.exp(-t / decay) * Math.min(1, t / attack);
    }
    return this;
  }
  /** Le bois du plateau et la caisse, frappés avec la force `g`. */
  body(at, g, big = 1) {
    this.thump(at, 150 * big, 62 * big, 0.014, 0.05, 0.9 * g);
    return this.ring(at, [[96, 0.5, 0.075], [163, 0.42, 0.055], [238, 0.34, 0.042], [342, 0.24, 0.03], [517, 0.18, 0.02], [742, 0.1, 0.013]].map(([f, a, d]) => [f * big, a, d]), g);
  }
  /** Sature puis ramène la pointe à 1 : dense, sans perdre l'attaque. */
  done(drive = 1.6) {
    const { d } = this;
    let top = 1e-6;
    for (const v of d) top = Math.max(top, Math.abs(v));
    const k = drive / top, n = Math.tanh(drive);
    for (let i = 0; i < d.length; i++) d[i] = (Math.tanh(d[i] * k) / n) * Math.min(1, (d.length - i) / 400);
    return d;
  }
}
const CLACK = [[1130, 0.5, 0.011], [1870, 0.6, 0.009], [2740, 0.5, 0.008], [3960, 0.42, 0.006], [5630, 0.3, 0.004], [7900, 0.2, 0.003]]; // noyau contre butée
const PLATE = [[2380, 0.5, 0.06], [3910, 0.4, 0.045], [6120, 0.3, 0.03], [8300, 0.16, 0.02]];

/** [durée, saturation, recette] */
const KINDS = {
  // Bobines
  coil: [0.12, 1.4, (q) => q.snap(0, 1500, 9000, 0.0012, 0.7).thump(0, 210, 90, 0.008, 0.018, 0.9).ring(0, [[820, 0.25, 0.008], [1640, 0.2, 0.006]])], // le courant arrive, le batteur décolle
  up: [0.42, 2.3, (q) => q.snap(0, 1800, 14000, 0.0016, 1.7).ring(0, CLACK, 1.05).body(0, 1.25).snap(0.0006, 250, 1500, 0.009, 0.9).ring(0.006, CLACK, 0.3)],
  down: [0.25, 1.5, (q) => q.snap(0, 900, 6000, 0.002, 0.5).ring(0, CLACK, 0.3).body(0, 0.6, 1.12).ring(0.021, CLACK, 0.12)],
  sling: [0.34, 2.4, (q) => q.snap(0, 2200, 15000, 0.0014, 1.6).ring(0, CLACK, 1.2, 0.05).body(0, 0.85, 1.25).snap(0.001, 500, 2600, 0.01, 0.8).ring(0.004, PLATE, 0.18)],
  bumper: [0.42, 2.6, (q) => q.snap(0, 1400, 12000, 0.002, 1.5).thump(0, 260, 74, 0.012, 0.055, 1.5).ring(0, CLACK, 0.85).body(0.0015, 1).ring(0.013, CLACK, 0.55).ring(0, PLATE, 0.25)], // l'anneau descend, puis remonte
  kick: [0.6, 2.4, (q) => q.snap(0, 700, 9000, 0.003, 1.4).thump(0, 190, 48, 0.02, 0.085, 1.9).ring(0, CLACK, 0.8).body(0, 1.4, 0.88).ring(0.017, CLACK, 0.35)],
  knocker: [0.7, 3, (q) => q.snap(0, 1200, 16000, 0.0022, 2.4).ring(0, CLACK, 1.6).body(0, 2.2, 0.92).thump(0, 230, 52, 0.012, 0.09, 1.7).snap(0.001, 200, 1200, 0.02, 1.2)], // le « TOC » des parties gagnées
  relay: [0.05, 1.2, (q) => q.snap(0, 2500, 12000, 0.0009, 1).ring(0, [[3300, 0.4, 0.003], [1900, 0.3, 0.004]])],
  // Pièces
  drop: [0.4, 2, (q) => q.snap(0, 1000, 10000, 0.002, 1.2).ring(0, [[610, 0.6, 0.018], [1340, 0.6, 0.012], [2210, 0.4, 0.009], [3480, 0.3, 0.006]]).body(0.026, 0.8, 1.15).snap(0.026, 600, 5000, 0.004, 1).ring(0.026, CLACK, 0.4)], // frappée, puis tombée
  target: [0.3, 1.9, (q) => q.snap(0, 1100, 9000, 0.0018, 1.2).ring(0, [[480, 0.6, 0.026], [1130, 0.55, 0.017], [1990, 0.35, 0.011], [3150, 0.25, 0.008]]).body(0, 0.5, 1.3).ring(0.012, [[1500, 0.2, 0.01], [2600, 0.15, 0.007]])],
  spin: [0.09, 1.4, (q) => q.snap(0, 2000, 11000, 0.0013, 1).ring(0, [[2150, 0.4, 0.009], [3700, 0.35, 0.007], [980, 0.3, 0.01]])],
  gate: [0.16, 1.2, (q) => q.ring(0, [[2900, 0.4, 0.03], [4300, 0.3, 0.022], [6700, 0.2, 0.015]]).snap(0, 2500, 12000, 0.001, 0.5)],
  hole: [0.5, 1.8, (q) => q.body(0, 1, 0.95).snap(0, 200, 2500, 0.008, 0.8).body(0.055, 0.6, 1.1).ring(0.055, PLATE, 0.1).body(0.098, 0.3, 1.2)], // elle tombe, rebondit au fond
  bell: [1.3, 1.1, (q) => q.ring(0, [[1318, 0.5, 0.42], [1323, 0.3, 0.38], [2637, 0.28, 0.26], [3951, 0.2, 0.16], [5510, 0.14, 0.09], [7340, 0.08, 0.05]], 1, 0.001).snap(0, 2500, 12000, 0.001, 0.5)],
  chime: [1.6, 1.1, (q) => q.ring(0, [[523, 0.6, 0.55], [1569, 0.3, 0.3], [2930, 0.25, 0.16], [4710, 0.12, 0.08]], 1, 0.001).snap(0, 900, 7000, 0.0015, 0.7).body(0, 0.18)], // barre de métal des flippers de café
  // La bille contre…
  rubber: [0.18, 1.5, (q) => q.thump(0, 310, 150, 0.01, 0.018, 1).snap(0, 200, 1600, 0.004, 0.7).ring(0, [[420, 0.3, 0.012], [890, 0.16, 0.007]])],
  wood: [0.24, 1.8, (q) => q.body(0, 0.8, 1.35).snap(0, 500, 5200, 0.0022, 0.9).ring(0, [[610, 0.4, 0.014], [1180, 0.3, 0.008]])],
  playfield: [0.26, 1.8, (q) => q.body(0, 1, 1.2).snap(0, 500, 6500, 0.0022, 0.9).ring(0, [[980, 0.25, 0.009], [2100, 0.12, 0.005]])],
  metal: [0.36, 1.5, (q) => q.snap(0, 2200, 14000, 0.0009, 1).ring(0, PLATE, 0.75, 0.08).ring(0, [[620, 0.2, 0.02], [1250, 0.25, 0.018]]).body(0, 0.25, 1.4)],
  wire: [0.4, 1.3, (q) => q.snap(0, 2800, 14000, 0.0008, 0.7).ring(0, [[3080, 0.4, 0.09], [4750, 0.3, 0.07], [7350, 0.2, 0.045], [1480, 0.15, 0.03]], 1, 0.07)],
  plastic: [0.18, 1.5, (q) => q.snap(0, 1200, 8000, 0.0016, 0.9).ring(0, [[740, 0.45, 0.014], [1510, 0.4, 0.01], [2680, 0.25, 0.007]])],
  steel: [0.2, 1.4, (q) => q.snap(0, 4000, 16000, 0.0005, 1.2).ring(0, [[5150, 0.5, 0.022], [8050, 0.4, 0.014], [11200, 0.2, 0.008]])], // bille contre bille
  tentacle: [1, 1.6, (q) => q.body(0, 0.8).ring(0, [[196, 0.5, 0.4], [318, 0.4, 0.3], [527, 0.3, 0.22], [1130, 0.2, 0.12]]).snap(0, 300, 3000, 0.01, 0.6)],
  felt: [0.2, 1.3, (q) => q.thump(0, 170, 80, 0.012, 0.024, 1).snap(0, 80, 700, 0.008, 0.5)],
  shake: [0.7, 1.8, (q) => q.body(0, 1.6, 0.72).snap(0, 100, 900, 0.03, 1).ring(0.03, PLATE, 0.1).body(0.09, 0.5, 0.8)], // on pousse le meuble
  boom: [1.8, 1.9, (q) => q.thump(0, 130, 34, 0.05, 0.42, 1.6).snap(0, 60, 900, 0.16, 0.8).snap(0, 2500, 14000, 0.35, 0.16)],
};
export const TAKES = 4;
/** { nom: [variantes] } */
export const bank = () => Object.fromEntries(Object.entries(KINDS).map(([k, [length, drive, make]], i) => [k, Array.from({ length: TAKES }, (_, n) => make(new Take(length, 17 + i * 31 + n * 7)).done(drive))]));

/** Réponse de la caisse : premières réflexions du bois et de la vitre, puis les panneaux qui sonnent. */
export function cabinet(seed, length = 0.42) {
  const q = new Take(length, seed), { d } = q;
  for (let i = 0; i < 26; i++) { const t = 0.0011 + 0.03 * q.r() ** 1.6; d[Math.round(t * RATE)] += (q.r() < 0.5 ? -1 : 1) * 0.8 * Math.exp(-t / 0.014); }
  q.ring(0.001, Array.from({ length: 34 }, () => { const f = 85 * 2 ** (5.2 * q.r()); return [f, 0.11 * (300 / (f + 200)), 0.03 + 9 / f + 0.05 * q.r()]; }));
  q.snap(0.002, 200, 5200, 0.045, 0.16);
  let e = 0;
  for (const v of d) e += v * v;
  for (let i = 0; i < d.length; i++) d[i] /= Math.sqrt(e);
  return d;
}
