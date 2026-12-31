// Pièces fixes communes, construites d'après le plan de la table (kit/plan.js) ; le thème ajoute les siennes.
import * as THREE from 'three';
import { ARCH, AXIS, BACK, H, LANE, LEFT, W, mirror } from '../kit/cabinet.js';
import { SLING } from '../kit/plan.js';
import { WIRE } from '../physics/track.js';
import { Parts, V, arc, box, dense, fence, flatFrames, hull, line, plate, ring, sweep, tube, turned } from './geo.js';

const area = (o) => o.reduce((t, [x, y], i) => { const q = o[(i + 1) % o.length]; return t + x * q[1] - q[0] * y; }, 0);
export const ccw = (o) => (area(o) > 0 ? o : [...o].reverse());
/** Ouvertures du plateau : trous visibles et découpes du thème. */
export const openings = (table) => [...(table.cutouts ?? []), ...table.holes.filter((h) => !h.deck).map(({ x, y, r }) => ({ x, y, r }))];

export const slingPlate = (side) => {
  const P = SLING.map(([x, y]) => [side > 0 ? x : mirror(x), y, 0.0085]);
  return hull(side > 0 ? P : [...P].reverse());
};
/** Vis à tête bombée. */
export const screw = (k, x, y, z, r = 0.0046) => k.add('steel', turned([[r, 0], [r, 0.0012], [r * 0.78, 0.003], [r * 0.26, 0.0036], [0, 0.0036]], [x, y, z], 18));
/** Poteau à bague de caoutchouc. */
export const post = (k, x, y, top = 0.03, band = 'rubber') => {
  k.add(band, turned([[0.0036, 0.004], [0.0046, 0.0045], [0.0049, 0.007], [0.0049, 0.0205], [0.0046, 0.0225], [0.0036, 0.023]], [x, y, 0], 24));
  k.add('steel', turned([[0.0042, 0], [0.0042, 0.003], [0.0034, 0.004], [0.0034, top - 0.004], [0.0042, top - 0.003], [0.0042, top], [0.003, top + 0.002], [0, top + 0.0024]], [x, y, 0], 20));
};
/** Plaque imprimée vissée sur colonnettes. */
export const cover = (k, o, screws, z = 0.036) => {
  k.add('printed', plate(ccw(o), z, 0.003, { bevel: 0.001 }));
  for (const [x, y] of screws) {
    k.add('steel', turned([[0.003, 0], [0.003, z]], [x, y, 0], 14));
    screw(k, x, y, z + 0.0032);
  }
};
export const bulb = (k, x, y, z = 0) => {
  k.add('bulb', turned([[0.0024, 0.011], [0.004, 0.016], [0.0045, 0.0205], [0.0036, 0.0245], [0.0016, 0.027], [0, 0.0276]], [x, y, z], 14));
  k.add('steel', turned([[0.0042, 0], [0.0042, 0.0022], [0.0029, 0.0028], [0.0029, 0.0116]], [x, y, z], 14));
};

export function staticParts(theme) {
  const k = new Parts();
  const table = theme.build();
  cabinet(k);

  // Tôles de guidage.
  for (const r of table.rails) {
    if (r.kind === 'side' || r.kind === 'none') continue;
    const kind = { lane: 'walnut', felt: 'felt', steel: 'steel' }[r.kind] ?? r.kind;
    k.add(kind, fence(line(r.a, r.b), r.kind === 'felt' ? 0.03 : r.h, r.r ?? (r.kind === 'felt' ? 0.002 : 0.001), r.z ?? 0));
  }
  for (const a of table.arcs) k.add('steel', fence(arc(a.center, a.radius, a.a0, a.a1), a.kind === 'arch' ? 0.046 : a.h ?? 0.034, 0.001, a.z ?? 0));
  for (const [a, b, c] of table.shoulders) {
    k.add('walnut', plate(ccw([a, c, b]), 0, 0.028, { bevel: 0.0016 }));
    k.add('printed', plate(ccw([[a[0], a[1] + Math.sign(a[1] - c[1]) * 0.004], [c[0], c[1] - Math.sign(a[1] - c[1]) * 0.004], [b[0] + Math.sign(b[0] - a[0]) * 0.003, b[1]]]), 0.034, 0.0022, { bevel: 0.0008 }));
    k.add('steel', turned([[0, 0.004], [0.003, 0.0034], [0.0045, 0.001], [0.0045, 0]], [(a[0] * 0.6 + b[0] * 0.4), b[1], 0.0362], 18));
  }
  for (const [x, y, top] of table.posts) post(k, x, y, top);
  slings(k);
  for (const c of table.covers) cover(k, c.outline, c.screws ?? []);

  ramps(k, table);
  const bumper = theme.bumper ?? plainBumper;
  table.bumpers.forEach((b, i) => bumper(k, [b.ax, b.ay], i, b.z));
  for (const { at: [x, y, z], bare } of theme.LAMPS.general) if (!bare) bulb(k, x, y, z - 0.024);
  apron(k, table);
  rims(k, theme, table);
  // Portillon et ressort du couloir de lancement.
  k.add('steel', tube([[LANE.wall, LANE.top + 0.001, 0.036], [LANE.right, LANE.top + 0.019, 0.036]], 0.0011));
  k.add('steel', tube([[LANE.wall + 0.004, LANE.top + 0.003, 0.036], [LANE.wall + 0.004, LANE.top + 0.003, 0.006], [LANE.right - 0.006, LANE.top + 0.016, 0.006], [LANE.right - 0.006, LANE.top + 0.016, 0.036]], 0.0008));
  theme.parts(k, table);
  return { parts: k.merged(), table };
}

/** Meuble : flancs, fond, façade ; joncs d'acier brossé sur les flancs ; pavés de bois hors de l'arche. */
function cabinet(k) {
  k.add('cabinet', box(LEFT - 0.024, -0.05, -0.09, LEFT - 0.0005, BACK, 0.1), box(LANE.right + 0.0005, -0.05, -0.09, LANE.right + 0.024, BACK, 0.1));
  k.add('cabinet', box(LEFT - 0.024, -0.078, -0.09, LANE.right + 0.024, -0.045, 0.088));
  k.add('cabinet', box(LEFT - 0.024, BACK, -0.09, LANE.right + 0.024, BACK + 0.02, 0.3));
  for (const x of [LEFT - 0.0125, LANE.right + 0.0125]) k.add('steel', sweep(flatFrames(line([x, -0.05], [x, BACK]), 0.1), [{ points: [[0.0135, -0.006], [0.0135, 0.002]] }, ring(0.0135, 14, [0, -0.0035], 0.42, Math.PI - 0.42), { points: [[-0.0135, 0.002], [-0.0135, -0.006]] }]));
  k.add('steel', sweep(flatFrames(line([LEFT - 0.026, -0.0615], [LANE.right + 0.026, -0.0615]), 0.088), [{ points: [[0.019, -0.012], [0.019, 0.004]] }, ring(0.03, 16, [0, -0.0195], 0.89, Math.PI - 0.89), { points: [[-0.019, 0.004], [-0.019, -0.012]] }]));
  for (const [a0, a1, cx] of [[Math.PI / 2, Math.PI, LEFT], [Math.PI / 2, 0, LANE.right]]) {
    const o = [...arc([ARCH.x, ARCH.y], ARCH.r + 0.0012, a0, a1), [cx, H], [ARCH.x, H]];
    k.add('walnut', plate(a1 > a0 ? o : o.reverse(), 0, 0.036, { bevel: 0.001 }));
  }
  k.add('walnut', box(LEFT, H, -0.02, LANE.right, BACK, 0.036));
}

/** Contre-pentes : élastique tendu, plaque imprimée vissée au-dessus. */
function slings(k) {
  for (const side of [1, -1]) {
    const P = SLING.map(([x, y]) => [side > 0 ? x : mirror(x), y]);
    const loop = dense(hull((side > 0 ? P : [...P].reverse()).map((p) => [...p, 0.0028]), 0.004));
    k.add('rubber', sweep(flatFrames(loop, 0.0135, true).concat(flatFrames(loop, 0.0135, true)[0]), [ring(0.0025, 10)]));
    for (const [x, y] of P) {
      k.add('steel', turned([[0.0042, 0], [0.0042, 0.003], [0.0028, 0.004], [0.0028, 0.036]], [x, y, 0], 18));
      screw(k, x, y, 0.0392);
    }
    k.add('printed', plate(slingPlate(side), 0.036, 0.003, { bevel: 0.001 }));
  }
}

function frame(track, i) {
  const at = (a) => [a[3 * i], a[3 * i + 1], a[3 * i + 2]];
  const turn = ([x, y, z]) => new THREE.Vector3(x, z, -y);
  return { p: V(...at(track.p)), s: turn(at(track.s)), u: turn(at(track.u)), i, track };
}

function ramps(k, table) {
  for (const track of table.tracks) {
    const wire = Math.floor(track.wireAt);
    const pl = Array.from({ length: wire + 1 }, (_, i) => frame(track, i));
    const t = 0.0016;
    const grow = (i) => 0.021 * Math.min(1, 0.35 + i / 12);
    // Gouttière moulée : fond, flancs, lèvres. Demi-largeur et jupe varient, d'où une section par repère.
    const wall = (sign) => {
      const inner = [], outer = [];
      for (const f of pl) {
        const h = track.halfAt(f.i);
        inner.push({ ...f, p: f.p.clone().addScaledVector(f.s, sign * h) });
        outer.push({ ...f, p: f.p.clone().addScaledVector(f.s, sign * (h + t)), skirt: track.skirtAt(f.i) });
      }
      return [inner, outer];
    };
    const strip = (list, a, b, n) => custom(list, a, b, n);
    if (wire > 0) {
    for (const sign of [1, -1]) {
      const [inner, outer] = wall(sign);
      k.add('clear', strip(inner, () => 0, (f) => grow(f.i), -sign), strip(outer, (f) => -f.skirt - t, (f) => grow(f.i), sign));
      k.add('edge', lip(inner, (f) => grow(f.i), sign * t));
    }
    k.add('clear', floor(pl, track, 0, 1), floor(pl, track, -t, -1));
    if (track.roof) { // capot transparent, sur ses étriers
      const top = pl.filter((f) => f.i >= track.roof.from * (track.n - 1)), H0 = track.roof.h;
      k.add('clear', floor(top, track, H0, -1), floor(top, track, H0 + t, 1));
      for (const f of [top[1], top[top.length >> 1], top.at(-2)]) { const h = track.halfAt(f.i) + t, q = (a, b) => f.p.clone().addScaledVector(f.s, a).addScaledVector(f.u, b); k.add('chrome', tube([q(-h, 0), q(-h, H0), q(h, H0), q(h, 0)], 0.0011, { sides: 7 })); }
    }
    // Entrée : volet de laiton riveté.
    const flap = pl.slice(0, 9);
    k.add('brass', floor(flap, track, 0.0003, 1));
    for (const [i, side] of [[6, 0.6], [6, 0], [6, -0.6]]) {
      const f = flap[i];
      const p = f.p.clone().addScaledVector(f.s, side * track.halfAt(i));
      k.add('steel', new THREE.SphereGeometry(0.0022, 12, 8).scale(1, 0.4, 1).translate(p.x, p.y + 0.0003, p.z));
    }
    }
    if (wire >= track.n - 2) continue;
    // Rail de fils, cerclé tous les 34 mm, et bride à la jonction.
    const w = Array.from({ length: track.n - wire }, (_, i) => frame(track, wire + i));
    const R = 0.0135;
    const base = R - Math.sqrt((R + WIRE.r) ** 2 - WIRE.low ** 2);
    const wires = [[-WIRE.low, base], [WIRE.low, base], [-WIRE.side, WIRE.high], [WIRE.side, WIRE.high]];
    for (const [a, b] of wires) k.add('chrome', sweep(w, [ring(WIRE.r, 9, [a, b])]));
    for (let i = 2; i < w.length; i += 8) {
      const f = w[Math.min(i, w.length - 1)];
      const cradle = [];
      for (let j = 0; j <= 14; j++) {
        const a = Math.PI * (1.08 + (0.84 * j) / 14) - Math.PI * 0;
        const rr = WIRE.side + WIRE.r * 1.9;
        cradle.push(f.p.clone().addScaledVector(f.s, rr * Math.cos(a)).addScaledVector(f.u, WIRE.high + (rr + 0.0005) * Math.sin(a)));
      }
      k.add('chrome', tube(cradle, 0.0011, { sides: 8 }));
    }
    if (wire > 2) {
    const j = [pl.at(-3), pl.at(-2), pl.at(-1), w[1]];
    k.add('brass', sweep(j, [{ points: [[track.exitHalf + 0.003, 0.022], [track.exitHalf + 0.003, -0.0035], [-track.exitHalf - 0.003, -0.0035], [-track.exitHalf - 0.003, 0.022]].reverse() }]));
    }
    // Bras de fixation vers la paroi la plus proche, et colonnettes sous la partie moulée.
    for (const q of [0.08, 0.3, 0.52, 0.72, 0.9]) {
      const f = w[Math.round(q * (w.length - 1))];
      const [x, y, z] = track.point(f.i);
      let to;
      if (y > ARCH.y) {
        const a = Math.atan2(y - ARCH.y, x - ARCH.x);
        to = [ARCH.x + (ARCH.r + 0.006) * Math.cos(a), ARCH.y + (ARCH.r + 0.006) * Math.sin(a)];
        const far = Math.hypot(to[0] - x, to[1] - y);
        if (far > 0.1) continue;
        const g = Math.min(0.5, 0.02 / far);
        k.add('steel', tube([[x + (to[0] - x) * g, y + (to[1] - y) * g, z - 0.002], [to[0], to[1], z - 0.004], [to[0], to[1], 0.036]], 0.0018));
        k.add('brass', turned([[0.006, 0], [0.006, 0.002], [0.003, 0.004]], [to[0], to[1], 0.036], 18));
      } else {
        const wallX = x < AXIS ? LEFT : LANE.wall;
        if (Math.abs(wallX - x) > 0.07) continue;
        const s = Math.sign(wallX - x);
        const top = 0.04;
        k.add('steel', wallX === LEFT ? tube([[x + s * 0.018, y, z + 0.004], [wallX, y, z + 0.004]], 0.0018) : tube([[x + s * 0.018, y, z + 0.004], [wallX, y, z + 0.004], [wallX, y, top - 0.006]], 0.0018));
        if (wallX === LEFT) k.add('brass', box(wallX, y - 0.006, z - 0.004, wallX + 0.0016, y + 0.006, z + 0.012));
      }
    }
    const out = track.p[0] < AXIS ? -1 : 1;
    for (const q of [0.52, 0.8]) {
      const f = pl[Math.round(q * wire)];
      const [x, y, z] = track.point(f.i);
      if (y > 0.8 || !wire) continue;
      k.add('steel', turned([[0.0045, 0], [0.0045, 0.002], [0.0026, 0.003], [0.0026, z + 0.004]], [x + out * 0.0285, y, 0], 16));
      k.add('brass', turned([[0.0046, 0], [0.0046, 0.003], [0, 0.0034]], [x + out * 0.0285, y, z + 0.004], 6));
    }
  }
}
function custom(list, a, b, n) {
  const mid = (f) => (a(f) + b(f)) / 2;
  const half = (f) => (b(f) - a(f)) / 2;
  const g = sweep(list.map((f) => ({ p: f.p.clone().addScaledVector(f.u, mid(f)), s: f.s, u: f.u.clone().multiplyScalar(half(f)) })), [{ points: n > 0 ? [[0, -1], [0, 0], [0, 1]] : [[0, 1], [0, 0], [0, -1]] }]);
  return g;
}
function lip(list, up, t) {
  return sweep(list.map((f) => ({ p: f.p.clone().addScaledVector(f.u, up(f)), s: f.s, u: f.u })), [ring(Math.abs(t) / 2, 4, [t / 2, 0], 0, Math.PI)]);
}
function floor(list, track, v, n) {
  return sweep(list.map((f) => ({ p: f.p.clone().addScaledVector(f.u, v), s: f.s.clone().multiplyScalar(track.halfAt(f.i)), u: f.u })), [{ points: [[1, 0], [0.5, 0], [0, 0], [-0.5, 0], [-1, 0]].map((p) => (n > 0 ? p : p)).sort((p, q) => (q[0] - p[0]) * n) }]);
}


/** Bouée simple : socle, jupe bicolore, jonc de laiton et son dôme (posé par le jeu). */
export function plainBumper(k, [x, y], i = 0, z = 0, { low = 'paint#b0241a', high = 'paint#ead9ae', metal = 'brass' } = {}) {
  void i;
  k.add(high, turned([[0.031, 0], [0.031, 0.0012], [0.027, 0.0026], [0.019, 0.0032]], [x, y, z], 40));
  k.add(low, turned([[0.0185, 0.003], [0.0205, 0.008], [0.0205, 0.02]], [x, y, z], 40));
  k.add(high, turned([[0.0205, 0.02], [0.021, 0.037]], [x, y, z], 40));
  k.add(metal, turned([[0.021, 0.037], [0.0295, 0.038], [0.0305, 0.0395], [0.0305, 0.0425], [0.0295, 0.044], [0.024, 0.0445]], [x, y, z], 44));
}
/** Dômes de verre des bouées, rangés par bouée. */
export const domes = (table) => {
  const k = new Parts();
  for (const [i, b] of table.bumpers.entries()) k.add(`dome-${i}`, turned(Array.from({ length: 13 }, (_, j) => [0.0232 * Math.cos((j / 12) * (Math.PI / 2)), 0.0445 + 0.0215 * Math.sin((j / 12) * (Math.PI / 2))]), [b.ax, b.ay, b.z], 36));
  return k.merged();
};

/** Tablier : la bille perdue passe dessous. Tôle de laiton gravée, et deux cartes de règles. */
export const CARDS = [[0.05, -0.03, 0.17, 0.04], [0.395, -0.03, 0.515, 0.04]];
function apron(k, table) {
  const z = 0.036;
  k.add('apron', plate([[LEFT + 0.001, -0.044], [LANE.wall - 0.004, -0.044], [LANE.wall - 0.004, 0.112], [AXIS + 0.075, 0.048], [AXIS - 0.075, 0.048], [LEFT + 0.001, 0.112]], z, 0.003, { bevel: 0.0014 }));
  k.add('walnut', box(LANE.wall + 0.003, -0.044, 0.02, LANE.right, 0.0, 0.036));
  for (const [x0, y0, x1, y1] of CARDS) k.add('card', plate([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z + 0.003, 0.0009, { bevel: 0.0002 }));
  for (const [x, y] of [[LEFT + 0.012, 0.09], [LANE.wall - 0.015, 0.09], [LEFT + 0.012, -0.03], [LANE.wall - 0.015, -0.03], [AXIS - 0.08, 0.036], [AXIS + 0.08, 0.036]]) k.add('steel', turned([[0.0042, 0], [0.0042, 0.001], [0.003, 0.0024], [0, 0.003]], [x, y, z + 0.003], 18));
  // Charnières de batteur.
  for (const f of table.flippers) if (f.z0 > -0.02) k.add('steel', turned([[0.013, 0], [0.013, 0.0006], [0.012, 0.001], [0.006, 0.001]].map(([r, h]) => [Math.min(r, f.r0 * 1.05), h]), [f.px, f.py, Math.max(0, f.z0 - 0.0035)], 30));
}

/** Bords des trous : puits sombre, collerette de laiton vissée ; noyaux d'aimant, équerres de tourniquet. */
function rims(k, theme, table) {
  for (const h of table.holes) {
    const { x, y, r } = h, z = h.z ?? 0;
    k.add('iron', turned([[r, -0.0004], [r, -0.11]], [x, y, z], 40));
    k.add('brass', turned([[r + 0.0042, 0], [r + 0.0037, 0.0004], [r, 0.0005], [r, 0]], [x, y, z], 48));
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + 0.2; k.add('steel', turned([[0.0011, 0], [0.0009, 0.0002], [0, 0.0003]], [x + (r + 0.0021) * Math.cos(a), y + (r + 0.0021) * Math.sin(a), z + 0.0004], 8)); }
  }
  for (const m of table.magnets) if (!m.buried) k.add('steel', turned([[0.0125, 0], [0.0122, 0.0002], [0, 0.0002]], [m.x, m.y, 0], 36));
  for (const q of table.spinners) for (const s of [1, -1]) k.add('steel', tube([[q.x + s * q.half, q.y, 0.03], [q.x + s * q.half, q.y, 0.04]], 0.0014));
}
void W; void V;

/** Empreinte de la géométrie : la lumière calculée n'est valable que pour elle. */
export function signature(parts) {
  let h = 2166136261;
  for (const [kind, g] of parts) {
    for (const c of kind) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 7) h = Math.imul(h ^ Math.round(p[i] * 1e5), 16777619);
  }
  return (h >>> 0).toString(16);
}
