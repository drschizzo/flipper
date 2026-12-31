// Le Terrier du lapin : une table à thé qui tourne, un arbre creux par où ressort le terrier, un flamant pour maillet.
import { Rotor } from '../../kit/mecas.js';
import { ARCH, AXIS, LEFT, RIGHT, X, arcThrough, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { The, soldiers } from './the.js';

/** La montre du Lapin, au milieu : cadran, enjeu, et fenêtre dans la Descente. */
export const DIAL = { x: AXIS, y: 0.415, r: 0.05 };
export const TEA = { x: X(0.043), y: 0.885, r: 0.0715, ring: 0.042, cup: 0.0225, wall: 0.103 };
export const POT = { x: X(0.043), y: 1.002, z: 0.132 };
export const SPOUT = [X(0.043), 0.947, 0.112];
export const TREE = { x: X(-0.19), y: 0.765, r: 0.0215, hole: 0.142 };
export const BURROW = { x: X(-0.0565), y: 0.732, r: 0.0205 };
export const CARDS = { x0: X(-0.008), x1: X(0.094), y: 0.712 };
export const CAPTIVE = { x: X(0.1985), y: 0.642, back: 0.742 };
export const FLAMINGO = { x: X(0.257), y: 0.5 };
export const TROUS = ['terrier'];
export const RAMPS = {
  miroir: at([[-0.125, 0.628, 0], [-0.1255, 0.71, 0.018], [-0.121, 0.8, 0.06], [-0.103, 0.89, 0.1], [-0.064, 0.985, 0.124], [0.0, 1.062, 0.132], [0.08, 1.1, 0.132], [0.158, 1.076, 0.125], [0.212, 1.01, 0.112], [0.24, 0.925, 0.092], [0.2475, 0.845, 0.066], [0.2475, 0.79, 0.047]]),
  theiere: at([[0.15, 0.628, 0], [0.152, 0.71, 0.018], [0.156, 0.8, 0.061], [0.155, 0.885, 0.1], [0.136, 0.958, 0.121], [0.1, 0.997, 0.13], [0.064, 1.004, 0.131]]),
  racine: at([[-0.213, 0.75, 0.126], [-0.236, 0.718, 0.119], [-0.248, 0.65, 0.103], [-0.247, 0.55, 0.083], [-0.232, 0.462, 0.064], [-0.202, 0.392, 0.049], [-0.176, 0.348, 0.039], [-0.168, 0.316, 0.034]]),
};

/** La montre : l'aiguille se dresse, la bille la lance, elle s'arrête sur une heure ; un batteur la bloque. */
function watch(p) {
  const hand = new Rotor({ name: 'aiguille', x: DIAL.x, y: DIAL.y, arms: 1, length: 0.041, r: 0.003, hub: 0.0065, z1: 0.026, free: true, drag: 0.55, inertia: 3.2e-5, voice: 'rouage', angle: 1.2 });
  hand.on = false;
  p.add(hand);
  return {
    kind: 'montre', at: [DIAL.x, DIAL.y], r: 0.052, out: false, rise: 0, ball: null, hand, spun: false, held: false,
    get hour() { const h = Math.round((((Math.PI / 2 - hand.angle) * 6) / Math.PI % 12 + 12) % 12); return h || 12; },
    tend(dt, world) {
      const near = world.balls.some((b) => !b.held && b.z < 0.05 && Math.hypot(b.x - DIAL.x, b.y - DIAL.y) < 0.066);
      if (!this.out || this.rise > 0 || !near) this.rise = Math.max(0, Math.min(1, this.rise + (this.out ? dt : -dt) / 0.35));
      hand.on = this.rise > 0.7;
      if (!hand.on) return;
      if (!this.spun && Math.abs(hand.omega) > 1.2) { this.spun = true; world.emit('mec', { name: 'remontee', voice: 'chaine', x: DIAL.x, y: DIAL.y, strength: 1 }); }
      if (this.held) hand.omega *= Math.exp(-14 * dt);
      if (this.spun && Math.abs(hand.omega) < 0.35 && !near) {
        hand.omega = 0;
        Object.assign(this, { spun: false, held: false });
        world.emit('mec', { name: 'heure', voice: 'cloche', hour: this.hour, x: DIAL.x, y: DIAL.y, strength: 1 });
      }
    },
    step() {},
    /** Un batteur pince l'aiguille. */
    brake() { if (this.spun && Math.abs(hand.omega) > 0.35) this.held = true; },
    clear() { Object.assign(this, { out: false, spun: false, held: false }); },
  };
}

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...DIAL, depth: 0.03, scale: 0.086, top: 0.61 });
  p.flipper({ pivot: [FLAMINGO.x, FLAMINGO.y], side: -1, name: 'flamant', rest: -38, up: 16, length: 0.058, r0: 0.0105, r1: 0.0068, inertia: 1.8e-4, power: 0.95, hold: 0.6, spring: 0.15 });

  // La course au caucus : on monte à gauche, on redescend à droite, devant le flamant.
  p.wall([X(-0.222), 0.65], [X(-0.222), 0.92]);
  p.wall([X(0.222), 0.66], [X(0.222), 0.92], { h: 0.06 });
  p.arc({ center: [ARCH.x, ARCH.y], radius: ARCH.x - X(-0.222), a0: Math.PI / 2, a1: Math.PI });
  p.arc(arcThrough([X(0.222), 0.92], [X(0.165), 1.095], [ARCH.x, ARCH.y + ARCH.x - X(-0.222)]));
  p.wall([X(0.222), 0.668], [0.553, 0.652], { kind: 'none', oneWay: [0.35, -0.937], name: 'barriere' });

  // L'arbre du chat, creux : une cible au pied.
  p.target('chat', [X(-0.2095), 0.684], [X(-0.1665), 0.69]);
  p.wall([X(-0.158), 0.654], [X(-0.158), 0.8]);
  p.lid(X(-0.222), 0.688, X(-0.158), 0.88);
  p.wall([X(-0.222), 0.89], [X(-0.15), 0.8], { h: 0.03 });

  // Le terrier, sous sa butte.
  p.wall([X(-0.0905), 0.668], [X(-0.0905), 0.775]);
  p.wall([X(-0.0905), 0.762], [X(-0.0285), 0.762], { kind: 'none' });
  p.makeHole({ name: 'terrier', ...BURROW, out: [0.2, -1.2] });
  p.makeHole({ name: 'arbre', hidden: true, x: TREE.x, y: TREE.y, out: [0, 0], exit: { z: TREE.hole, at: [X(-0.216), 0.745], v: [-0.3, -0.34, 0] } });

  // La table à thé, dans son bosquet : on y entre entre les cartes.
  const A = (38 * Math.PI) / 180, q = [TEA.wall * Math.cos(A), TEA.wall * Math.sin(A)];
  p.arc({ center: [TEA.x, TEA.y], radius: TEA.wall, a0: -A, a1: Math.PI + A });
  p.path([[TEA.x - q[0], TEA.y - q[1]], [X(-0.0285), 0.76], [X(-0.0245), 0.684]]);
  p.path([[TEA.x + q[0], TEA.y - q[1]], [X(0.113), 0.76], [X(0.113), 0.684]]);
  p.track('miroir', RAMPS.miroir, { half: 0.0245, wireFrom: 0.33 });
  p.track('theiere', RAMPS.theiere, { half: 0.0245, wireFrom: 1, roof: { from: 0.55, h: 0.034 } });
  p.track('racine', RAMPS.racine, { wireFrom: 0 });
  const tea = new The({ ...TEA, pot: [POT.x, POT.y, POT.z], spout: SPOUT, track: p.ramps.theiere });
  for (const s of tea.cups) p.add(s);
  p.device((dt, world) => tea.tend(dt, world));
  p.discs.push(tea);
  const guard = { pace: 1, bow: false }, cards = soldiers(CARDS, guard);
  for (const s of cards) p.add(s);

  // Le hérisson du croquet, bille captive ; les trois rosiers à repeindre, face au flamant.
  p.captive(CAPTIVE.x, CAPTIVE.y, CAPTIVE.back);
  p.cover([[X(0.181), 0.69], [X(0.221), 0.7], [X(0.221), 0.87], [X(0.186), 0.85]], [[X(0.213), 0.752], [X(0.213), 0.86], [X(0.191), 0.8]]);
  p.lid(X(0.178), 0.65, X(0.223), 0.87);
  for (let i = 0; i < 3; i++) p.target(`rose-${i + 1}`, [LEFT + 0.0165, 0.4475 + i * 0.033], [LEFT + 0.0165, 0.476 + i * 0.033]);
  p.shoulder([LEFT, 0.607], [LEFT + 0.024, 0.566], [LEFT, 0.556]);
  p.shoulder([LEFT, 0.439], [LEFT + 0.02, 0.418], [LEFT, 0.38]);
  p.shoulder([RIGHT, 0.425], [RIGHT - 0.012, 0.395], [RIGHT, 0.365]);
  p.post([X(-0.222), 0.644], [X(0.222), 0.66], [X(-0.158), 0.648], [X(-0.0905), 0.662], [X(-0.0245), 0.678], [X(0.113), 0.678]);

  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('gouter', X(0.043), 0.775, 0.06, 0.008);
  p.sensor('maillet', X(0.247), 0.6, 0.022, 0.008);
  p.on('miroir-entree', 'miroir', 0.05);
  p.on('miroir', 'miroir', 0.34);
  p.on('theiere-entree', 'theiere', 0.08);
  p.on('theiere', 'theiere', 0.8);
  p.engine = watch(p);
  p.device((dt, world) => p.engine.tend(dt, world));
  p.places = { carte: [X(0.043), 0.712], bouee: [TEA.x, TEA.y], croquet: [X(0.225), 0.52], tasse: [TEA.x, TEA.y] };
  return Object.assign(p, { tea, guard, cards });
}
export const opening = (p) => { p.guard.bow = true; };
