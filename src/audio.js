// Sons entièrement synthétisés : chocs (modes propres de chaque matière), bobines, roulement, musique d'événements.
import { Music } from './music.js';

const RATE = 48000;

/** Choc : quelques résonances amorties et une attaque de bruit. */
function strike(modes, noise, length, tone = 1) {
  const n = Math.round(length * RATE);
  const out = new Float32Array(n);
  let low = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let v = 0;
    for (const [f, gain, decay] of modes) v += gain * Math.sin(2 * Math.PI * f * tone * t) * Math.exp(-t / decay);
    low += ((Math.random() * 2 - 1) - low) * noise[2];
    v += low * noise[0] * Math.exp(-t / noise[1]);
    out[i] = v * Math.min(1, i / 12);
  }
  return out;
}
const BANK = {
  playfield: () => strike([[190, 0.5, 0.02], [420, 0.3, 0.012], [980, 0.12, 0.008]], [0.8, 0.006, 0.3], 0.14),
  wood: () => strike([[240, 0.6, 0.025], [610, 0.35, 0.015]], [0.7, 0.006, 0.35], 0.15),
  metal: () => strike([[2350, 0.32, 0.05], [3900, 0.22, 0.035], [6100, 0.14, 0.02], [310, 0.3, 0.015]], [0.6, 0.004, 0.7], 0.25),
  wire: () => strike([[3100, 0.3, 0.06], [4700, 0.2, 0.05], [7400, 0.12, 0.03]], [0.4, 0.003, 0.8], 0.25),
  rubber: () => strike([[135, 0.7, 0.022], [290, 0.25, 0.012]], [0.5, 0.007, 0.12], 0.12),
  plastic: () => strike([[760, 0.4, 0.016], [1500, 0.25, 0.01], [2700, 0.12, 0.007]], [0.6, 0.004, 0.5], 0.12),
  target: () => strike([[540, 0.5, 0.02], [1720, 0.3, 0.014]], [0.7, 0.005, 0.5], 0.14),
  tentacle: () => strike([[410, 0.5, 0.35], [667, 0.35, 0.28], [1130, 0.25, 0.2], [1890, 0.18, 0.12]], [0.5, 0.005, 0.5], 1.1),
  steel: () => strike([[5200, 0.35, 0.03], [8100, 0.25, 0.02]], [0.5, 0.002, 0.9], 0.12),
  up: () => strike([[88, 0.9, 0.03], [172, 0.5, 0.022], [1250, 0.12, 0.012]], [0.9, 0.009, 0.25], 0.18),
  down: () => strike([[130, 0.5, 0.02], [310, 0.25, 0.012]], [0.4, 0.006, 0.2], 0.12),
  coil: () => strike([[105, 1, 0.035], [230, 0.6, 0.025], [1500, 0.2, 0.012]], [1.1, 0.012, 0.35], 0.2),
  felt: () => strike([[95, 0.6, 0.02]], [0.4, 0.01, 0.08], 0.1),
  tick: () => strike([[2600, 0.3, 0.008], [900, 0.3, 0.01]], [0.6, 0.002, 0.8], 0.05),
  fall: () => strike([[150, 0.7, 0.04], [330, 0.35, 0.03]], [0.5, 0.012, 0.2], 0.25),
  bell: () => strike([[1046, 0.4, 0.5], [2093, 0.25, 0.35], [3140, 0.15, 0.2], [5230, 0.08, 0.12]], [0.2, 0.002, 0.9], 1.2),
};

export class Sound {
  constructor(songs) {
    this.songs = songs;
    this.ready = false;
    this.last = new Map();
  }
  /** À appeler au premier geste du joueur. */
  start() {
    if (this.ready) return void this.ctx.resume();
    const ctx = (this.ctx = new AudioContext({ latencyHint: 'interactive', sampleRate: RATE }));
    this.master = ctx.createDynamicsCompressor();
    this.master.threshold.value = -14;
    this.master.ratio.value = 5;
    this.master.attack.value = 0.002;
    const volume = (this.volume = ctx.createGain());
    volume.gain.value = 0.8;
    this.master.connect(volume).connect(ctx.destination);
    // Caisse du meuble : une courte réverbération de bois.
    const box = ctx.createConvolver();
    const tail = ctx.createBuffer(2, RATE * 0.35, RATE);
    for (let c = 0; c < 2; c++) {
      const d = tail.getChannelData(c);
      let l = 0;
      for (let i = 0; i < d.length; i++) d[i] = (l += (Math.random() * 2 - 1 - l) * 0.35) * Math.exp(-i / (RATE * 0.06));
    }
    box.buffer = tail;
    this.send = ctx.createGain();
    this.send.gain.value = 0.22;
    this.send.connect(box).connect(this.master);
    this.bank = Object.fromEntries(Object.entries(BANK).map(([k, make]) => {
      const data = make();
      const b = ctx.createBuffer(1, data.length, RATE);
      b.copyToChannel(data, 0);
      return [k, b];
    }));
    // Roulement : un bruit continu par surface, dont vitesse et force suivent la bille.
    const hiss = ctx.createBuffer(1, RATE * 3, RATE);
    const h = hiss.getChannelData(0);
    for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
    const roll = (type, f, q) => {
      const s = ctx.createBufferSource();
      s.buffer = hiss;
      s.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = f;
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      s.connect(filter).connect(gain).connect(this.master);
      s.start();
      return { gain, filter, f };
    };
    this.rolls = { wood: roll('bandpass', 210, 0.8), plastic: roll('bandpass', 620, 1.1), wire: roll('bandpass', 2600, 2.5) };
    this.music = new Music(ctx, this.master, this.songs);
    this.ready = true;
  }
  setMusic(name, songs = this.songs) {
    if (!this.ready) return;
    if (songs !== this.music.songs) Object.assign(this.music, { songs, style: null });
    this.music.set(name);
    this.music.tick();
  }
  toggleMusic() {
    if (this.ready) this.music.toggle();
  }
  play(name, gain = 1, { rate = 1, pan = 0 } = {}) {
    if (!this.ready || gain < 0.004) return;
    const now = this.ctx.currentTime;
    if (now - (this.last.get(name) ?? -1) < 0.012) return;
    this.last.set(name, now);
    const s = this.ctx.createBufferSource();
    s.buffer = this.bank[name];
    s.playbackRate.value = rate * (0.97 + 0.06 * Math.random());
    const g = this.ctx.createGain();
    g.gain.value = Math.min(1.4, gain);
    const p = this.ctx.createStereoPanner();
    p.pan.value = Math.max(-0.8, Math.min(0.8, pan));
    s.connect(g).connect(p);
    p.connect(this.master);
    p.connect(this.send);
    s.start();
  }
  event(e) {
    const pan = e.x === undefined ? 0 : (e.x - 0.28) * 3;
    if (e.type === 'hit') return this.play(e.material === 'flipper' ? 'rubber' : e.material, Math.min(1, (e.strength / 2.6) ** 1.35) * 0.8, { pan, rate: 0.95 + Math.min(0.2, e.strength * 0.05) });
    if (e.type === 'stop') return this.play(e.up ? 'up' : 'down', e.up ? 0.75 : 0.35, { pan: e.flipper.side * -0.35 });
    if (e.type === 'sling') return this.play('coil', 0.7, { pan, rate: 1.25 });
    if (e.type === 'bumper') { this.play('coil', 0.8, { pan, rate: 1.05 }); return this.play('bell', 0.12, { pan, rate: [1, 1.19, 1.5, 1.33][e.shape.index % 4] }); }
    if (e.type === 'spin') return this.play('tick', 0.45, { pan });
    if (e.type === 'drop') { this.play('coil', 0.35, { pan, rate: 1.9 }); return this.play('bell', 0.16, { pan, rate: 1.35 }); }
    if (e.type === 'board') return this.play('tick', 0.8, { pan, rate: 0.6 });
    if (e.type === 'hole') return this.play('fall', 0.8, { pan });
    if (e.type === 'kick') return this.play('coil', 0.95, { pan, rate: 0.8 });
    if (e.type === 'target') return this.play('bell', 0.14, { pan, rate: 1.8 });
  }
  game(s) {
    if (!this.ready) return;
    const run = (notes, gap, gain, base) => notes.forEach((n, i) => setTimeout(() => this.play('bell', gain, { rate: base * 2 ** (n / 12) }), i * gap));
    if (s.kind === 'jackpot') return run([0, 4, 7, 12, 7, 12, 16, 19, 24], 62, 0.34, 0.75);
    if (s.kind === 'mode') return run([0, 3, 7, 3, 7, 10, 12], 95, 0.28, 0.6);
    if (s.kind === 'ready') return run([12, 12, 19], 90, 0.3, 0.9);
    if (s.kind === 'step') return run([0, 7], 70, 0.28, 0.8 * 2 ** (Math.min(12, s.level * 2) / 12));
    if (s.kind === 'lock') { this.play('fall', 0.9, { rate: 0.7 }); return run([0, 5, 9, 12], 120, 0.28, 0.55 + 0.1 * s.level); }
    if (s.kind === 'dive') return run([24, 19, 15, 12, 7, 3, 0], 130, 0.26, 0.6);
    if (s.kind === 'over') return run([12, 7, 3, 0, -5, 0], 210, 0.26, 0.5);
    if (s.kind === 'serve') return run([0, 7], 110, 0.16, 0.7);
    if (s.kind === 'warning') return run([1, 0, 1, 0], 90, 0.4, 0.35);
    if (s.kind === 'magnet') return this.buzz();
    if (s.kind === 'shot') [0, 4, 7].forEach((n, i) => setTimeout(() => this.play('bell', 0.24, { rate: 0.75 * 2 ** ((n + (s.level - 1) * 2) / 12) }), i * 75));
    if (s.kind === 'fanfare') [0, 0, 7, 12, 16, 19].forEach((n, i) => setTimeout(() => this.play('bell', 0.3, { rate: 0.6 * 2 ** (n / 12) }), i * 110));
    if (s.kind === 'drain') [7, 4, 0, -5].forEach((n, i) => setTimeout(() => this.play('bell', 0.22, { rate: 0.5 * 2 ** (n / 12) }), i * 170));
    if (s.kind === 'groan') {
      const { ctx } = this;
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(92, t);
      o.frequency.exponentialRampToValueAtTime(41, t + 0.9);
      f.frequency.setValueAtTime(700, t);
      f.frequency.exponentialRampToValueAtTime(120, t + 0.9);
      f.Q.value = 6;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.3, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1);
      o.connect(f).connect(g).connect(this.master);
      o.start();
      o.stop(t + 1.05);
    }
  }
  /** Ronflement de l'aimant sous tension. */
  buzz() {
    const { ctx } = this, o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = 'square';
    o.frequency.value = 100;
    g.gain.setValueAtTime(0.07, t);
    g.gain.setValueAtTime(0.07, t + 0.8);
    g.gain.linearRampToValueAtTime(0, t + 0.9);
    o.connect(g).connect(this.master);
    o.start();
    o.stop(t + 0.95);
  }
  roll(balls) {
    if (!this.ready) return;
    const v = { wood: 0, plastic: 0, wire: 0 };
    for (const b of balls) {
      if (!b.contacts) continue;
      const on = b.track ? (b.at >= b.track.wireAt && b.track.wireAt < b.track.n - 1 ? 'wire' : 'plastic') : b.floor ? 'wood' : null;
      if (on) v[on] = Math.max(v[on], b.speed);
    }
    for (const [k, r] of Object.entries(this.rolls)) {
      const s = Math.min(1, v[k] / 2.5);
      r.gain.gain.setTargetAtTime({ wood: 0.5, plastic: 0.32, wire: 0.2 }[k] * s ** 1.2, this.ctx.currentTime, 0.02);
      r.filter.frequency.setTargetAtTime(r.f * (0.7 + 0.8 * s), this.ctx.currentTime, 0.03);
    }
  }
}
