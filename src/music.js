// La musique d'une table : ses airs enregistrés, en boucle. Le temps qu'un air arrive, un petit orchestre synthétisé joue
// la partition de la table (`songs`), note à note.
// Partition : { speed (cases par minute), per (cases par mesure), tune (demi-tons, null : silence), chords ([racine, 'm'|'M'|'d']),
//   lead, up, air, bass, bassOn, comp, compOn, drum, kick, snare, hat }
import { AIRS } from './kit/airs.js';

const KEEP = 7; // airs gardés en mémoire : une minute décodée pèse une vingtaine de mégaoctets
const LEVEL = 0.62;
export const _ = null;
const hz = (n) => 293.66 * 2 ** (n / 12);
const TRIAD = { m: [0, 3, 7], M: [0, 4, 7], d: [0, 3, 6], s: [0, 5, 7] };
/** Timbres : harmoniques, filtre, et façon de tenir la note. */
const VOICES = {
  reed: { wave: [0, 1, 0.55, 0.62, 0.2, 0.3, 0.1, 0.12, 0.05], cut: 3200, gain: 0.13, twin: 0.0035 },
  organ: { wave: [0, 1, 0.8, 0.1, 0.5, 0.02, 0.1, 0, 0.35, 0, 0, 0, 0.15], cut: 5200, gain: 0.11, twin: 0.0022 },
  brass: { wave: [0, 1, 0.9, 0.75, 0.6, 0.45, 0.32, 0.22, 0.15, 0.1], cut: 1900, gain: 0.13, twin: 0.002 },
  growl: { type: 'sawtooth', cut: 620, gain: 0.34, sub: true },
  bell: { bell: true, gain: 0.16 },
  marimba: { type: 'sine', cut: 4000, gain: 0.3, short: 0.22, over: 3.93 },
  pluck: { wave: [0, 1, 0.6, 0.45, 0.3, 0.25, 0.15, 0.12], cut: 2600, gain: 0.22, short: 0.35 },
  theremin: { type: 'sine', cut: 2600, gain: 0.2, vibrato: 7, glide: true },
  flute: { wave: [0, 1, 0.25, 0.08, 0.03], cut: 3000, gain: 0.2, vibrato: 4 },
};

export class Music {
  constructor(ctx, out, songs, id = null) {
    Object.assign(this, { ctx, out, songs, id, style: null, on: true, at: 0, next: 0, waves: {}, lastF: 0, discs: new Map(), playing: null });
    this.gain = ctx.createGain();
    this.gain.gain.value = 0;
    this.gain.connect(out);
    const n = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = n;
  }
  /** Change de table : ses airs se chargent, le plus utile d'abord. */
  table(id, songs, below = null) {
    this.below = below; // table du dessous : fenêtre ouverte, son air monte en boîte à musique
    if (id === this.id && songs === this.songs) return;
    Object.assign(this, { id, songs, style: null });
  }
  /** Nom du fichier pour l'air `style` ; à défaut, l'air calme de la table. */
  file(style) { if (style === 'ouvert' && AIRS[this.below]?.includes('boite')) return `${this.below}-boite`; const l = AIRS[this.id]; return l ? `${this.id}-${l.includes(style) ? style : 'calme'}` : null; }
  /** L'air `name`, décodé ; null tant qu'il n'est pas arrivé. */
  disc(name) {
    let d = this.discs.get(name);
    if (d) { this.discs.delete(name); this.discs.set(name, d); return d; } // le plus récent en dernier
    d = { buffer: null, from: 0 };
    this.discs.set(name, d);
    fetch(`musique/${name}.opus`).then((r) => r.arrayBuffer()).then((b) => this.ctx.decodeAudioData(b)).then((b) => (d.buffer = b)).catch(() => (d.lost = true));
    for (const k of this.discs.keys()) if (this.discs.size > KEEP && k !== this.playing?.name && k !== name) this.discs.delete(k);
    return d;
  }
  set(name) {
    if (name && !this.songs[name]) name = 'calme';
    if (name === this.style) return;
    this.style = name;
    this.at = 0;
    this.next = this.ctx.currentTime + 0.12;
    this.wanted = name ? this.file(name) : null;
    if (!name || this.wanted !== this.playing?.name) this.stop(name ? 0.18 : 0.12);
    this.live();
  }
  stop(fade) {
    const p = this.playing, now = this.ctx.currentTime;
    if (!p) return;
    p.g.gain.setTargetAtTime(0, now, fade);
    p.s.stop(now + fade * 6);
    p.disc.from = (p.disc.from + now - p.since) % p.disc.buffer.duration; // l'air reprendra où il en était
    this.playing = null;
  }
  /** Volume de l'orchestre de secours : muet dès que le vrai joue. */
  live() { this.gain.gain.setTargetAtTime(this.style && this.on && !this.playing && (!this.wanted || this.waited > 1.5) ? 0.2 : 0, this.ctx.currentTime, 0.12); }
  toggle() {
    this.on = !this.on;
    if (!this.on) this.stop(0.05);
    this.live();
  }
  spin(now) {
    if (this.playing || !this.wanted) return;
    const disc = this.disc(this.wanted);
    if (disc.lost) return void (this.wanted = null, this.live());
    if (!disc.buffer) { this.waited ??= 0; this.since ??= now; this.waited = now - this.since; return void this.live(); }
    this.since = null; this.waited = 0;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = disc.buffer; s.loop = true;
    g.gain.setValueAtTime(0, now);
    g.gain.setTargetAtTime(LEVEL, now, 0.12);
    s.connect(g).connect(this.out);
    if (!/-calme$/.test(this.wanted)) disc.from = 0; // seul l'air calme se reprend ; les autres commencent
    s.start(now, disc.from);
    this.playing = { name: this.wanted, s, g, disc, since: now };
    this.live();
    // Les airs que cette table demandera bientôt.
    for (const k of ['mission', 'multi']) if (AIRS[this.id]?.includes(k)) this.disc(`${this.id}-${k}`);
  }
  /** À appeler souvent : écrit les notes du prochain quart de seconde. */
  tick() {
    const now = this.ctx.currentTime;
    if (!this.style || !this.on) return;
    this.spin(now);
    if (this.playing) return;
    if (this.next < now - 0.3) this.next = now + 0.05;
    const song = this.songs[this.style];
    while (this.next < now + 0.25) {
      this.step(song, this.at++, this.next);
      this.next += 60 / song.speed;
    }
  }
  tone(f, t, length, gain, { type = 'sine', wave = null, cut = 3000, vibrato = 0, from = 0 } = {}) {
    const { ctx } = this;
    const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createBiquadFilter();
    if (wave) o.setPeriodicWave((this.waves[wave.join()] ??= ctx.createPeriodicWave(new Float32Array(wave.length), new Float32Array(wave))));
    else o.type = type;
    o.frequency.setValueAtTime(from || f, t);
    if (from) o.frequency.exponentialRampToValueAtTime(f, t + 0.07);
    if (vibrato) {
      const v = ctx.createOscillator(), a = ctx.createGain();
      v.frequency.value = 5.6;
      a.gain.value = f * vibrato * 0.0022;
      v.connect(a).connect(o.frequency);
      v.start(t); v.stop(t + length * 1.9);
    }
    l.type = 'lowpass';
    l.frequency.value = cut;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.setTargetAtTime(0, t + length * 0.55, length * 0.22);
    o.connect(l).connect(g).connect(this.gain);
    o.start(t);
    o.stop(t + length * 1.9);
  }
  hit(t, gain, f, q, length) {
    const { ctx } = this;
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = this.noise;
    b.type = 'bandpass';
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + length);
    s.connect(b).connect(g).connect(this.gain);
    s.start(t);
    s.stop(t + length);
  }
  voice(v, f, t, length, k) {
    if (v.bell) return (this.tone(f * 2, t, 1.6, v.gain * k, { cut: 6000 }), this.tone(f * 5.4, t, 0.5, 0.03 * k, { cut: 9000 }));
    const l = v.short ?? length;
    for (const d of v.twin ? [1 - v.twin, 1 + v.twin] : [1]) this.tone(f * d, t, l, v.gain * k, { type: v.type, wave: v.wave, cut: v.cut, vibrato: v.vibrato, from: v.glide ? this.lastF : 0 });
    if (v.sub) this.tone(f / 2, t, l, v.gain * 0.9 * k, { type: 'square', cut: 300 });
    if (v.over) this.tone(f * v.over, t, 0.06, v.gain * 0.35 * k, { cut: 8000 });
    this.lastF = f;
  }
  step(s, i, t) {
    const beat = 60 / s.speed, up = s.up ?? 0, per = s.per ?? 6;
    const k = i % s.tune.length, note = s.tune[k], bar = Math.floor(i / per), c = i % per;
    const [root, mood] = s.chords[bar % s.chords.length];
    if (note !== _ && note !== undefined) {
      let hold = 1;
      while (hold < 6 && s.tune[(k + hold) % s.tune.length] === _) hold++;
      this.voice(VOICES[s.lead ?? 'reed'], hz(note + up), t, beat * hold, s.air ?? 0.6);
      if (s.second) this.voice(VOICES[s.second], hz(note + up + (s.secondUp ?? -12)), t, beat * hold, (s.air ?? 0.6) * 0.5);
    }
    const bass = (s.bassOn ?? { 0: 0, 3: 7 })[c];
    if (s.bass && bass !== undefined) this.tone(hz(root + up - 24 + bass), t, beat * 2.2, 0.48 * s.bass, { type: 'triangle', cut: s.bassCut ?? 700 });
    if (s.comp && (s.compOn ?? [2, 5]).includes(c)) for (const n of TRIAD[mood]) this.voice(VOICES[s.compVoice ?? 'reed'], hz(root + up + n - 12), t, beat * 0.8, 0.55 * s.comp);
    if (s.drum) {
      if ((s.kick ?? [0]).includes(c)) this.tone(62, t, 0.16, 0.75 * s.drum, { cut: 400 });
      if ((s.snare ?? [3]).includes(c)) this.hit(t, 0.4 * s.drum, 1500, 0.8, 0.11);
      if ((s.hat ?? [0, 1, 2, 3, 4, 5, 6, 7]).includes(c)) this.hit(t, (c % 2 ? 0.07 : 0.13) * s.drum, 7200, 1.2, 0.045);
      if (s.tom?.includes(c)) this.tone(120, t, 0.2, 0.5 * s.drum, { cut: 600 });
    }
  }
}
