// Le son de la machine : bruits mécaniques en couches (`sfx.js`), caisse qui résonne, orchestre (`music.js`) et fanfares.
// Trois bus : mécanique, musique, fanfares. La musique s'efface devant un grand coup ; rien n'écrase les claquements.
import { CUES } from './kit/fanfares.js';
import { Music } from './music.js';
import { RATE, TAKES, bank, cabinet } from './sfx.js';

const HARD = 2.6; // (m/s) choc à pleine force
/** [bruit, force] de chaque matière touchée par la bille. */
const TOUCH = { flipper: ['rubber', 0.75], rubber: ['rubber', 0.8], wood: ['wood', 0.85], playfield: ['playfield', 0.8], metal: ['metal', 0.62], wire: ['wire', 0.45], plastic: ['plastic', 0.7], target: ['plastic', 0.5], tentacle: ['tentacle', 0.5], steel: ['steel', 0.9], felt: ['felt', 0.8] };
/** Événements : liste de [bruit, force, vitesse de lecture]. */
const HITS = {
  coil: [['coil', 0.5, 1]], sling: [['sling', 1.05, 1]], bumper: [['bumper', 1.1, 1]], spin: [['spin', 0.5, 1]], drop: [['drop', 0.95, 1], ['bell', 0.1, 1.35]], target: [['target', 0.85, 1], ['bell', 0.1, 1.8]],
  board: [['gate', 0.7, 0.8], ['relay', 0.8, 1]], hole: [['hole', 1, 1]], kick: [['kick', 1.15, 1]], proie: [['target', 0.9, 1.25], ['bell', 0.16, 1.6]], duck: [['target', 1, 0.85], ['bell', 0.2, 0.95]], tic: [['metal', 0.8, 0.7]],
  canon: [['gate', 0.8, 0.6], ['hole', 0.8, 0.8]], griffe: [['kick', 0.8, 0.8], ['metal', 0.6, 0.6]], portail: [['bell', 0.3, 0.5], ['boom', 0.35, 1.7]], colosse: [['kick', 1.1, 0.7], ['tentacle', 0.5, 0.8]], tentacle: [['tentacle', 0.7, 1]],
  shove: [['shake', 0.9, 1]], tilt: [['shake', 1.2, 0.7]], train: [['gate', 0.7, 0.7]], totem: [['target', 1, 0.65], ['playfield', 0.6, 0.8]], cran: [['spin', 0.7, 0.7]], sas: [['kick', 0.7, 0.75], ['boom', 0.3, 1.4]], capture: [['relay', 1, 0.6], ['hole', 0.5, 1.2]],
};
/** Mécanismes propres à une table : `world.emit('mec', { name, voice, x, y, strength })`. */
export const VOICES = {
  cloche: [['bell', 0.6, 0.5], ['metal', 0.4, 0.6]], gong: [['bell', 0.7, 0.25], ['boom', 0.6, 0.7]], cristal: [['bell', 0.4, 2.1], ['wire', 0.3, 1.6]], corde: [['wire', 0.9, 0.5], ['bell', 0.2, 0.75]],
  porte: [['gate', 0.9, 0.6], ['wood', 0.8, 0.6]], verrou: [['relay', 1.2, 0.7], ['metal', 0.6, 0.8]], chaine: [['metal', 0.5, 1.3], ['wire', 0.6, 0.7], ['relay', 0.6, 1.4]], rouage: [['spin', 0.8, 0.6], ['relay', 0.7, 0.9]],
  pierre: [['playfield', 1.1, 0.55], ['boom', 0.5, 0.9]], fracas: [['shake', 1, 0.8], ['boom', 1.1, 0.6], ['metal', 0.8, 0.45]], tonnerre: [['boom', 1.3, 0.45], ['shake', 0.8, 0.5]], arc: [['coil', 0.9, 2.2], ['spin', 0.9, 2.4], ['boom', 0.4, 1.8]],
  eau: [['felt', 1.1, 0.5], ['tentacle', 0.8, 0.6]], vague: [['shake', 0.7, 0.45], ['felt', 1, 0.35], ['boom', 0.5, 0.5]], souffle: [['felt', 0.9, 0.8], ['shake', 0.35, 1.5]], bulle: [['tentacle', 0.6, 1.8], ['bell', 0.12, 2.6]],
  bip: [['relay', 0.8, 2.2], ['bell', 0.3, 2.8]], pixel: [['spin', 0.7, 1.9], ['bell', 0.25, 1.5]], moteur: [['coil', 0.6, 0.5], ['gate', 0.5, 0.5]], lame: [['wire', 0.9, 1.3], ['metal', 0.7, 1.5]],
};
/** Fanfares : [morceau, force, silence de la musique (s), marteau ?] */
const CALLS = { jackpot: ['jackpot', 0.8, 1.9, true], super: ['super', 0.95, 3.4, true], mode: ['mode', 0.7, 1.9], ready: ['ready', 0.6, 1], lock: ['lock', 0.7, 1.8], fanfare: ['fanfare', 0.85, 2.4, true], dive: ['dive', 0.8, 2.8], drain: ['drain', 0.6, 2], over: ['over', 0.75, 3.6], warning: ['warning', 0.6, 0.9], groan: ['groan', 0.75, 2] };

let ready = null; // calculé une fois, derrière le rideau
export const prepare = () => (ready ??= { bank: bank(), box: [cabinet(3), cabinet(8)] });

export class Sound {
  constructor(songs, id = null) { Object.assign(this, { songs, id, ready: false, last: new Map(), turn: 0, calls: new Map() }); }
  /** À appeler au premier geste du joueur. */
  start() {
    if (this.ready) return void (this.ctx.state === 'running' || this.ctx.resume());
    this.wire(new AudioContext({ latencyHint: 'interactive', sampleRate: RATE }));
  }
  wire(ctx) {
    this.ctx = ctx;
    const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    const filter = (type, f, db, to, Q = 0.7) => { const b = ctx.createBiquadFilter(); Object.assign(b, { type }); b.frequency.value = f; b.gain.value = db; b.Q.value = Q; b.connect(to); return b; };
    // Garde-fou : il n'attrape que les pointes, il ne tasse rien.
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -3; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.001; limit.release.value = 0.06;
    limit.connect(gain(0.85, ctx.destination));
    this.out = limit;
    const { bank: takes, box } = prepare(), buffer = (list) => { const b = ctx.createBuffer(list.length, list[0].length, RATE); list.forEach((d, c) => b.copyToChannel(d, c)); return b; };
    this.bank = Object.fromEntries(Object.entries(takes).map(([k, l]) => [k, l.map((d) => buffer([d]))]));
    this.mech = filter('lowshelf', 110, 4, filter('peaking', 3200, 3, gain(0.62, limit), 0.8)); // le ventre et le claquement
    const room = ctx.createConvolver();
    room.normalize = false;
    room.buffer = buffer(box);
    room.connect(gain(0.24, limit));
    this.send = gain(1, room);
    this.duck = gain(1, limit);
    this.brass = gain(0.8, limit);
    // Roulement : un bruit continu par surface, dont vitesse et force suivent la bille.
    const hiss = ctx.createBuffer(1, RATE * 3, RATE), h = hiss.getChannelData(0);
    for (let i = 0, l = 0; i < h.length; i++) h[i] = (l += (Math.random() * 2 - 1 - l) * 0.5) * (1 + 0.5 * Math.sin(i / 700)) * 1.4;
    const roll = (f, Q) => {
      const s = ctx.createBufferSource(), g = gain(0, this.mech), b = ctx.createBiquadFilter();
      s.buffer = hiss; s.loop = true;
      b.type = 'bandpass'; b.frequency.value = f; b.Q.value = Q;
      s.connect(b).connect(g); g.connect(this.send);
      s.start();
      return { gain: g, filter: b, f };
    };
    this.rolls = { wood: roll(170, 0.7), plastic: roll(560, 1), wire: roll(2500, 2.2) };
    this.music = new Music(ctx, this.duck, this.songs, this.id);
    this.ready = true;
    this.band(this.id);
  }
  setMusic(name, songs = this.songs, id = this.id, below = null) {
    if (!this.ready) return;
    if (id !== this.music.id) this.band(id);
    this.music.table(id, songs, below);
    this.music.set(name);
    this.music.tick();
  }
  toggleMusic() { if (this.ready) this.music.toggle(); }
  /** Les fanfares de la table `id`, demandées une fois. */
  band(id) {
    this.id = id;
    if (!id || this.calls.has(id)) return;
    this.calls.set(id, null);
    fetch(`musique/fanfare-${id}.opus`).then((r) => r.arrayBuffer()).then((d) => this.ctx.decodeAudioData(d)).then((b) => this.calls.set(id, b)).catch(() => {});
  }
  play(name, force = 1, { rate = 1, pan = 0, at = 0, dull = 20000 } = {}) {
    if (!this.ready || force < 0.012) return;
    const { ctx } = this, now = ctx.currentTime;
    if (!at && now - (this.last.get(name) ?? -1) < 0.012) return;
    if (!at) this.last.set(name, now);
    const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
    s.buffer = this.bank[name][this.turn++ % TAKES]; // jamais deux fois la même prise
    s.playbackRate.value = rate * (0.97 + 0.06 * Math.random());
    g.gain.value = Math.min(1.6, force);
    p.pan.value = Math.max(-0.75, Math.min(0.75, pan));
    let head = s;
    if (dull < 15000) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = dull; head = s.connect(l); }
    head.connect(g).connect(p);
    p.connect(this.mech);
    p.connect(this.send);
    s.start(now + at);
  }
  event(e) {
    const pan = e.x === undefined ? 0 : (e.x - 0.28) * 2.6;
    if (e.type === 'hit') {
      // Un choc doux est sourd, un choc violent claque.
      const [name, k] = TOUCH[e.material] ?? TOUCH.plastic, s = Math.min(1.25, e.strength / HARD);
      return this.play(name, k * s ** 1.15, { pan, rate: 0.94 + 0.12 * s, dull: 900 + 19000 * s ** 1.3 });
    }
    if (e.type === 'stop') return this.play(e.up ? 'up' : 'down', e.up ? 1 : 0.5, { pan: e.flipper.side * -0.3 });
    if (e.type === 'coil') return this.play('coil', 0.55, { pan: e.flipper.side * -0.3 });
    for (const [name, force, rate] of (e.type === 'mec' ? VOICES[e.voice] : HITS[e.type]) ?? []) this.play(name, force * (e.type === 'target' || e.type === 'drop' ? 0.55 + 0.45 * Math.min(1, (e.strength ?? 1) / 1.6) : 1), { pan, rate });
  }
  /** Une fanfare ; la musique s'efface derrière. */
  call(kind) {
    const [name, force, hush, knock] = CALLS[kind], { ctx } = this, now = ctx.currentTime, b = this.calls.get(this.id), { gain } = this.duck;
    if (knock) { this.play('knocker', 1.4); this.play('boom', 0.8, { at: 0.004 }); }
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(0.22, now, 0.025);
    gain.setTargetAtTime(1, now + hush * 0.8, 0.35);
    if (this.calling && now < this.calling.until) this.calling.g.gain.setTargetAtTime(0, now, 0.03); // la nouvelle chasse l'ancienne
    if (!b) return this.run([0, 7, 12], 80, 0.4, 0.75);
    const s = ctx.createBufferSource(), g = ctx.createGain(), [at, long] = CUES[name];
    s.buffer = b;
    g.gain.value = force;
    s.connect(g).connect(this.brass);
    s.start(now + (knock ? 0.03 : 0), at, long);
    this.calling = { g, until: now + long };
  }
  run(notes, gap, force, base) { notes.forEach((n, i) => this.play(this.id === 'comptoir' ? 'chime' : 'bell', force, { rate: base * 2 ** (n / 12), at: i ? (i * gap) / 1000 : 0 })); }
  game(s) {
    if (!this.ready) return;
    if (CALLS[s.kind]) return this.call(s.kind);
    if (s.kind === 'top') return s.level ? (this.play('bell', 0.62, { rate: 1.6 }), this.play('relay', 1.2, { rate: 1.2 })) : this.play('relay', 1.3, { rate: 0.62 });
    if (s.kind === 'step') return this.run([0, 7], 70, 0.4, 0.8 * 2 ** (Math.min(12, s.level * 2) / 12));
    if (s.kind === 'shot') return this.run([0, 4, 7], 62, 0.34, 0.75 * 2 ** (((s.level - 1) * 2) / 12));
    // Une bille gagnée : le claquement sec, puis elle roule et tinte. La porte : un choc sourd. Le cœur : deux coups étouffés.
    if (s.kind === 'gagne') return this.play('knocker', 1.4), this.play('boom', 0.7, { at: 0.004 }), [0.28, 0.4, 0.5, 0.58].forEach((at, i) => this.play('bell', 0.5 - 0.08 * i, { at, rate: 1.1 + 0.16 * i }));
    // L'envers : la bobine que l'on commande, celle que la bille traverse, la cloison, la paroi.
    if (s.kind === 'bobine') return this.play('coil', 0.9, { pan: s.level ? 0.6 : -0.6 }), this.play('relay', 0.6, { rate: 0.8, pan: s.level ? 0.6 : -0.6 });
    if (s.kind === 'contact') return this.play('relay', 1.3), this.play('bumper', 0.45, { at: 0.004 }), this.play('bell', 0.55, { at: 0.012, rate: 0.75 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 16][Math.min(8, s.level - 1)] / 12) });
    if (s.kind === 'cogne') return this.play('wood', 1.3, { rate: 0.7, pan: 0.4 * s.level }), this.play('shake', 0.7), this.play('wire', 0.4, { at: 0.03, rate: 0.6 });
    if (s.kind === 'paroi') return this.play('playfield', 0.5, { pan: 0.7 * s.level });
    if (s.kind === 'claque') return this.play('gate', 1.2, { rate: 0.55 }), this.play('boom', 1.1, { at: 0.02, rate: 0.8 }), this.play('metal', 0.7, { at: 0.03, rate: 0.5 });
    if (s.kind === 'coeur') return this.play('boom', 0.5, { rate: 0.75, dull: 260 }), this.play('boom', 0.34, { at: 0.17, rate: 0.66, dull: 220 });
    if (s.kind === 'serve') return this.play('kick', 0.7, { pan: 0.6, rate: 1.15 });
    if (s.kind === 'magnet') return this.buzz();
  }
  /** Ronflement de l'aimant sous tension. */
  buzz() {
    const { ctx } = this, o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = 'square';
    o.frequency.value = 100;
    g.gain.setValueAtTime(0.09, t);
    g.gain.setValueAtTime(0.09, t + 0.8);
    g.gain.linearRampToValueAtTime(0, t + 0.9);
    o.connect(g).connect(this.mech);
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
      r.gain.gain.setTargetAtTime({ wood: 0.75, plastic: 0.5, wire: 0.3 }[k] * s ** 1.1, this.ctx.currentTime, 0.02);
      r.filter.frequency.setTargetAtTime(r.f * (0.7 + 0.9 * s), this.ctx.currentTime, 0.03);
    }
  }
}
