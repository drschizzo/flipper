// Pièces mobiles : la lame articulée, les barques et leurs rameurs, le castelet de vagues, le moulin, le flotteur de marée.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { beamMaterial } from '../../view/materials.js';
import { V, ball3, cyl, fuse, hoop, slab, standing, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { seal } from './art.js';
import { GAUGE } from './look.js';
import { FOOT, lame } from './lame.js';
import { BUMPERS, FUJI, HOLLOW, MILL, RAMPS, SEAL } from './plan.js';
import { BLEU, CLAIR, ECUME, ENCRE, NUIT, PAPIER, PRUSSE, ROUGE, column, dice, foam, fuji, skiff, smooth, wash, water } from './estampe.js';

const O = AXIS;
/** Surface tendue entre des sections : f(u, v) → [x, y, z] du repère de la table, autour de (O, 0, 0). */
function loft(nu, nv, f) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [x, y, z] = f(i / nu, j / nv); pos.push(x - AXIS, z, -y); uv.push(i / nu, j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const flip = (g) => { const i = g.index.array; for (let k = 0; k < i.length; k += 3) [i[k + 1], i[k + 2]] = [i[k + 2], i[k + 1]]; g.computeVertexNormals(); return g; };

/** Cibles : l'écume, la mire de marée, trois petites vues encadrées, le cachet. */
export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), key = s.name.replace(/-\d$/, ''), n = Number(s.name.at(-1)) || 0;
  stage.add(slab(w, 0.0265, 0.003), stage.mat({ ecume: '#12305a', maree: '#2f6496', vue: '#16120f', cachet: '#a8231a' }[key], { rough: 0.18 }), g);
  const p = stage.panel(w - 0.0026, 0.0238, (c, W, H) => {
    const k = H / 0.024, L = W / k, rnd = dice(5 + n * 9);
    c.setTransform(k, 0, 0, -k, 0, H);
    c.fillStyle = PAPIER; c.fillRect(0, 0, L, 0.03);
    if (key === 'ecume') { const A = smooth([[-0.003, 0.007], [L * 0.25, 0.0125], [L * 0.6, 0.0105], [L * 0.85, 0.013], [L + 0.003, 0.009]], 50); water(c, A, A.map(([x]) => [x, -0.004]), { n: 5 }); foam(c, A, 0.0062, n === 1 ? -1 : 1, rnd, { spray: 1 }); }
    if (key === 'maree') { for (let i = 0; i < 4; i++) { const y = 0.0035 + i * 0.0052; c.strokeStyle = [PRUSSE, BLEU, CLAIR, ROUGE][i]; c.lineWidth = 0.0021; c.beginPath(); for (let j = 0; j <= 30; j++) c.lineTo((j / 30) * L, y + 0.0011 * Math.sin(j * 0.75 + i)); c.stroke(); } }
    if (key === 'cachet') { c.fillStyle = ROUGE; c.fillRect(0, 0, L, 0.03); c.strokeStyle = PAPIER; c.lineWidth = 0.0009; c.strokeRect(0.0022, 0.0022, L - 0.0044, 0.0196); column(c, '印', L / 2, 0.012, 0.0165, PAPIER); }
    if (key === 'vue') {
      wash(c, 0, L, 0.024, 0.013, ['18,48,90', '181,42,28', '60,111,158'][n - 1]);
      fuji(c, L * [0.5, 0.36, 0.66][n - 1], 0.0085, L * [0.42, 0.26, 0.3][n - 1], [0.0125, 0.008, 0.01][n - 1]);
      const A = smooth([[-0.002, 0.0085], [L * 0.3, 0.0075], [L * 0.7, 0.009], [L + 0.002, 0.008]], 24); water(c, A, A.map(([x]) => [x, -0.003]), { n: 4 });
      if (n === 2) skiff(c, L * 0.68, 0.007, 0.006, 0.1);
      if (n === 3) foam(c, A, 0.003, 1, rnd);
      if (n === 1) for (const u of [0.12, 0.9]) { c.strokeStyle = ENCRE; c.lineWidth = 0.0009; c.beginPath(); c.moveTo(L * u, 0.004); c.lineTo(L * u, 0.017); c.stroke(); for (let q = 0; q < 4; q++) { c.fillStyle = '#2c5a44'; c.beginPath(); c.ellipse(L * u, 0.01 + q * 0.0023, 0.0036 - q * 0.0006, 0.0011, 0, 0, 7); c.fill(); } }
    }
  }, { px: 260, parent: g, level: 0.55 });
  p.mesh.position.set(0, 0, 0.0017);
  return true;
}

/** Toile du fond : l'estampe elle-même, avec son cartouche. */
function print_(c, Wd, H, w, h) {
  const k = Wd / w, rnd = dice(1833);
  c.setTransform(k, 0, 0, -k, 0, H);
  c.fillStyle = PAPIER; c.fillRect(0, 0, w, h);
  wash(c, 0, w, h, h * 0.45, '86,94,104', 0.8); wash(c, 0, w, 0.03, h * 0.6, '150,142,124', 0.8);
  c.fillStyle = 'rgba(246,239,220,.75)';
  for (const [x, y, a] of [[0.36, 0.165, 0.09], [0.45, 0.19, 0.07], [0.3, 0.2, 0.05]]) { c.beginPath(); c.ellipse(x, y, a, 0.0075, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + a * 0.3, y - 0.009, a * 0.7, 0.006, 0, 0, 7); c.fill(); }
  fuji(c, 0.355, 0.05, 0.095, 0.075);
  const far = smooth([[-0.02, 0.05], [0.15, 0.06], [0.33, 0.052], [0.48, 0.062], [0.62, 0.056]], 60); water(c, far, far.map(([x]) => [x, -0.02]), { n: 6, base: '#7fa4b2', bands: [CLAIR, BLEU] });
  const A = smooth([[-0.03, 0.12], [0.03, 0.165], [0.09, 0.205], [0.15, 0.213], [0.2, 0.19], [0.225, 0.15]], 80), B = smooth([[-0.03, -0.02], [0.04, 0.02], [0.09, 0.07], [0.125, 0.11], [0.15, 0.125], [0.175, 0.122]], 80);
  water(c, A, B, { n: 11, bands: [BLEU, ECUME, NUIT, CLAIR] });
  foam(c, A.slice(14), 0.021, -1, rnd, { spray: 2, lean: -0.4 }); foam(c, A.slice(50), 0.014, -1, rnd, { spray: 3, lean: -1 });
  const R = smooth([[0.4, 0.02], [0.46, 0.06], [0.52, 0.1], [0.6, 0.12]], 50); water(c, R, R.map(([x]) => [x, -0.02]), { n: 7 }); foam(c, R, 0.014, 1, rnd, { spray: 2, lean: 0.4 });
  // Cartouche.
  c.fillStyle = PAPIER; c.strokeStyle = ENCRE; c.lineWidth = 0.0009; c.fillRect(0.4385, 0.128, 0.0275, 0.108); c.strokeRect(0.4385, 0.128, 0.0275, 0.108);
  column(c, '富嶽三十六景', 0.4585, 0.2265, 0.0118, ENCRE); column(c, '神奈川沖浪裏', 0.4455, 0.2235, 0.0108, ENCRE);
  column(c, '北斎改為一筆', 0.479, 0.222, 0.0098, ENCRE);
}
const BEACONS = [['orbite-g', 0.034, 0.672], ['crete', RAMPS.crete[0][0], 0.634], ['fuji', FUJI.x, 0.7], ['vent', RAMPS.vent[0][0], 0.634], ['orbite-d', 0.5265, 0.672]];
const PETITS = [['ecume', HOLLOW.x, 0.73], ['barque', FUJI.x, 0.676], ['moulin', X(0.193), 0.69], ['maree', X(-0.201), 0.634, 0, 0.014], ['vue', 0.032, 0.5, 0, 0.012], ['cachet', 0.528, 0.519, 0, 0.012], ['tourniquet', 0.034, 0.745], ['tourniquet', X(0.193), 0.77]];

export function live(stage) {
  const t = stage.table, { brass } = stage;
  const paint = (c, rough = 0.18) => stage.mat(c, { rough }), prusse = paint('#12305a'), bleu = paint('#2f6496'), clair = paint('#8fb6c4'), mousse = paint('#f6efdc', 0.4), rouge = paint('#a8231a'), noir = paint('#16120f'), miel = paint('#c89250', 0.35);

  const w = LANE.right - LEFT - 0.026, h = 0.238, back = stage.panel(w, h, (c, a, b) => print_(c, a, b, w, h), { px: 2048, level: 0.72 });
  back.mesh.position.copy(V((LEFT + LANE.right) / 2, 1.4085, 0.039 + h / 2));

  // ── La lame, et l'écume qui bat son pied.
  const body = stage.group(V(X(FOOT[0]), FOOT[1], 0)), wave = lame(stage, body, { prusse, bleu, clair, mousse, nuit: paint('#0b1f42') }), spark = wave.level, rnd = dice(17);
  const foot = [];
  for (let i = 0; i < 120; i++) { const a = 2 * Math.PI * rnd(), thick = 0.5 + 0.5 * Math.sin(a * 3 + 1), k = 0.98 + 0.11 * rnd() * thick, r = (0.0011 + 0.003 * rnd() * rnd()) * (0.55 + 0.6 * thick); foot.push(ball3(X(-0.124) + 0.088 * k * Math.cos(a), 0.9 + 0.0385 * k * Math.sin(a), 0.4 * r, r, { sz: 0.8, n: 9 })); }
  for (let i = 0; i < 34; i++) { const a = -0.1 - (Math.PI - 0.2) * ((i + 0.6 * rnd()) / 34), L = 0.006 + 0.008 * rnd(), pts = []; let q = [X(-0.124) + 0.087 * Math.cos(a), 0.9 + 0.038 * Math.sin(a), 0.002]; for (let j = 0; j <= 8; j++) { const e = 1.15 - 2.5 * (j / 8) ** 1.1; pts.push(q); q = [q[0] + (L / 8) * Math.cos(e) * Math.cos(a), q[1] + (L / 8) * Math.cos(e) * Math.sin(a), Math.max(0.0008, q[2] + (L / 8) * Math.sin(e))]; } foot.push(tube(pts, (u) => 0.0003 + L * 0.13 * (1 - u) ** 0.8, { sides: 6 })); }
  stage.add(fuse(...foot), mousse, stage.group(V(AXIS, 0, 0)));

  // ── Les barques : coque de bois clair, plats-bords de laque, quatre rameurs en bleu.
  const hull = (k, z0) => (u, v) => { const x = -1 + 2 * u, a = Math.PI * v, W = 0.0066 * k * (1 - Math.abs(x) ** 2.6) ** 0.8 + 0.0003, sheer = 0.0115 + 0.0085 * Math.abs(x) ** 2.6 * (x > 0 ? 1.25 : 0.9); return [O + 0.0205 * x * (1 - 0.13 * Math.sin(a)) * k, W * Math.cos(a), sheer - z0 - (sheer - 0.0015 - 0.0125 * Math.abs(x) ** 2.4) * Math.sin(a) ** 0.7 * k]; };
  const boats = t.boats.map((s, i) => {
    const g = stage.group(V(s.x, s.y, 0)), tilt = stage.group(new THREE.Vector3(0, 0.003, 0), g);
    stage.add(loft(30, 16, hull(1, 0)), miel, tilt); stage.add(flip(loft(26, 12, hull(0.86, -0.0006))), paint('#6e4522', 0.5), tilt);
    for (const m of [0, 1]) stage.add(tube(Array.from({ length: 25 }, (_, j) => hull(1.02, -0.0004)(j / 24, m)), 0.0009, { sides: 8 }), rouge, tilt);
    const crew = [-0.009, -0.003, 0.003, 0.009].map((x) => { const r = stage.group(new THREE.Vector3(x, 0.0062, 0), tilt); stage.add(ball3(O, 0, 0.0035, 0.0034, { sz: 1.15, n: 14 }), bleu, r); stage.add(ball3(O + 0.0008, 0, 0.0088, 0.0022, { n: 14 }), paint('#e6c08e', 0.4), r); stage.add(ball3(O + 0.0004, 0, 0.0101, 0.0019, { sz: 0.55, n: 12 }), noir, r); for (const m of [-1, 1]) stage.add(tube([[O, m * 0.002, 0.005], [O + 0.004, m * 0.0125, 0.0015]], 0.0006, { sides: 6 }), miel, r); return r; });
    void i;
    return { s, g, tilt, crew };
  });

  // ── Le castelet : quatre rangs de vagues découpées, qui glissent en sens contraires, et deux barques au loin.
  const row = (y, z0, A, lam, lean, tone, edge) => {
    const g = stage.group(V(AXIS, y, 0)), L = LEFT + 0.038, R = LANE.right - 0.038, n = Math.ceil((R - L) / lam), pts = [], caps = [], K = 22;
    for (let j = 0; j <= n * K; j++) { const a = (j / K) * Math.PI * 2, c = (1 + Math.cos(a)) / 2; const x = L + (lam / (2 * Math.PI)) * (a - 0.82 * Math.sin(a)) + lean * A * c ** 3, z = z0 + A * (2 * c - 1); pts.push([Math.max(L, Math.min(R, x)), z]); }
    stage.add(standing([...pts, [R, z0 - A - 0.012], [L, z0 - A - 0.012]].reverse(), 0, 0.0042, { bevel: 0.0008 }), tone, g);
    for (let q = 0; q <= n; q++) { const x = L + q * lam + lean * A, z = z0 + A; if (x < L || x > R) continue; for (let j = 0; j < 5; j++) { const r = 0.0042 - 0.00045 * j; caps.push(ball3(x - lean * j * 0.0042, -0.0008, z - 0.0008 - j * j * 0.0007, r, { sy: 0.8, n: 12 })); } for (const [dx, a0, l] of [[0.001, 0.5, 0.0085], [0, 1.2, 0.0075], [-0.004, 1.7, 0.007]]) { const p = []; let X1 = x + lean * dx, Z1 = z + 0.001; for (let j = 0; j <= 9; j++) { const e = a0 - 2.8 * (j / 9) ** 1.2; p.push([X1, -0.0014, Z1]); X1 += lean * (l / 8) * Math.cos(e); Z1 += (l / 8) * Math.sin(e); } caps.push(tube(p, (u) => 0.0004 + 0.0017 * (1 - u), { sides: 7 })); } }
    stage.add(fuse(...caps), mousse, g);
    for (let j = 1; j < 3; j++) stage.add(tube(pts.filter((_, i) => i % 2 === 0).map(([x, z]) => [x, -0.0006, z - j * 0.0062 - 0.001]), 0.0011, { sides: 7 }), edge, g);
    return g;
  };
  const rows = [row(1.262, 0.047, 0.0085, 0.066, 1, prusse, clair), row(1.294, 0.0585, 0.0105, 0.078, -1, bleu, mousse), row(1.33, 0.07, 0.0125, 0.088, 1, prusse, bleu), row(1.366, 0.079, 0.012, 0.096, -1, clair, bleu)];
  const fleet = [[0.13, 1.278, 0.056, 1.7], [-0.02, 1.312, 0.068, 1.35], [0.22, 1.348, 0.077, 1.05]].map(([u, y, z, k]) => { const g = stage.group(V(X(u), y, z)), b = stage.group(new THREE.Vector3(), g); b.scale.setScalar(k); stage.add(loft(26, 12, hull(1, 0)), miel, b); stage.add(flip(loft(22, 10, hull(0.86, -0.0006))), noir, b); stage.add(fuse(...[-0.01, -0.005, 0, 0.005, 0.01].map((x) => ball3(O + x, 0, 0.0115, 0.0024, { n: 12 }))), bleu, b); stage.add(fuse(...[-0.01, -0.005, 0, 0.005, 0.01].map((x) => ball3(O + x + 0.0008, 0, 0.0148, 0.0016, { n: 10 }))), paint('#e6c08e', 0.4), b); return { g, b, z, u }; });

  // ── Le moulin : cinq pales de laque, sur leur axe.
  const wheel = stage.group(V(MILL.x, MILL.y, 0));
  for (let i = 0; i < 5; i++) { const g = stage.group(new THREE.Vector3(), wheel); g.rotation.y = (i * 2 * Math.PI) / 5; stage.add(slab(MILL.length - 0.002, 0.019, 0.0034).translate(MILL.length / 2 + 0.003, 0.0135, 0), i % 2 ? rouge : miel, g); stage.add(slab(0.0034, 0.02, 0.0062).translate(MILL.length - 0.0002, 0.0135, 0), noir, g); }
  stage.add(fuse(turned([[0.0064, 0.0015], [0.0064, 0.0245], [0.0052, 0.0265], [0, 0.0275]], null, 28)), noir, wheel); stage.add(fuse(hoop(O, 0, 0.0246, 0.0066, 0.0011, 'z', { n: 30 }), ball3(O, 0, 0.0285, 0.0022, { n: 14 })), brass, wheel);
  // Le flotteur de l'échelle.
  const float = stage.group(V(GAUGE.x, GAUGE.y, 0.01));
  stage.add(turned([[0.0062, -0.0018], [0.0076, 0], [0.0062, 0.0018], [0.0056, 0.0018], [0.0056, -0.0018], [0.0062, -0.0018]], null, 32), rouge, float);
  // Pompons des lanternes.
  const tassels = BUMPERS.map(([x, y]) => { const g = stage.group(V(x, y, 0.066)); stage.add(fuse(cyl(O, 0, 0.0035, 0.0012, 0.0012, 0.007, { n: 10 }), ball3(O, 0, 0.0085, 0.0026, { n: 14 })), rouge, g); return g; });
  const dawn = uniform(0), glow = stage.add(new THREE.CylinderGeometry(0.014, 0.026, 0.06, 32, 1, true).translate(0, 0.03, 0), beamMaterial(dawn, [2.4, 0.9, 0.5]), stage.group(V(FUJI.x, FUJI.y, 0))); glow.renderOrder = 8;

  const print = printed(stage, SEAL, 6, (d) => { d.disc(SEAL.x, SEAL.y, 0.08).fill(ROUGE); seal(d.g); }, ['#3a0502', '#ff7a30']), open = hatchway(stage, SEAL, { need: 6, hub: 0.0125, mats: print.mats, rim: brass });
  const light = markers(stage, [...BEACONS, ...PETITS]), choose = signs(stage, [[RAMPS.crete[0][0], 0.607], [HOLLOW.x, 0.607], [RAMPS.vent[0][0], 0.607]]);

  return (game, dt) => {
    open(game, dt); light(game, dt); choose(game, dt);
    const now = stage.time, off = game.tilted ? 0 : 1, E = t.engine, S = t.swell, sea = S.tilt * (0.5 + 2.4 * S.power);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(now * 2.4);
    // La lame : au repos elle respire avec la houle ; réveillée, elle se dresse ; la bille prise, elle se referme ; lâchée, elle s'abat.
    const hit = Math.exp(-Math.max(0, game.now - (game.foamAt ?? -9)) * 5) * (game.foamAt > 0 ? 1 : 0), wild = game.multi?.kind === 'deferle' || game.mode?.final ? 1 : 0;
    const up = stage.ease('up', E.rise, 4), rage = stage.ease('rage', wild, 2);
    const since = game.now - E.broke, slam = E.broke > 0 && since < 2.4 ? Math.min(1, since * 6) * Math.min(1, (2.4 - since) / 1.3) : 0;
    const calm = 0.09 + 0.09 * Math.sin(now * 1.15) + 0.05 * sea + 0.18 * hit, tall = 0.94 + 0.06 * Math.sin(now * 1.6), roll = 1.35 + 0.95 * Math.sin(now * 2.1);
    const rise = stage.ease('pose', E.ball ? 1 + E.level : up > 0.02 ? up * tall : calm, 6), pose = rise + (roll - rise) * rage;
    wave.set(pose + (3 - pose) * slam);
    body.rotation.z = -0.02 * sea; body.rotation.x = 0.012 * Math.sin(now * 1.15 + 0.7) + 0.02 * rage * Math.sin(now * 2.6);
    spark.value = off * (E.ball && E.ripe ? (Math.floor(now * 14) % 2 ? 2.2 : 0.5) : 0.18 + 0.5 * up + 0.5 * rage + 0.8 * hit);
    // Les barques.
    boats.forEach(({ s, g, tilt, crew }, i) => {
      g.position.y = -0.034 * s.dip * s.dip * (3 - 2 * s.dip) + 0.0009 * Math.sin(now * 1.9 + i * 1.7);
      g.visible = s.dip < 0.97; g.rotation.y = s.angle;
      tilt.rotation.set(s.roll * 0.5 + 0.12 * sea + 0.05 * Math.sin(now * 1.6 + i * 2), 0, 0.09 * Math.sin(now * 1.3 + i * 1.9) + 0.35 * s.dip);
      crew.forEach((r, k) => (r.rotation.z = -0.28 * Math.sin(now * 2.6 + k * 0.25 + i)));
    });
    // Le castelet : la houle pousse les rangs l'un contre l'autre.
    rows.forEach((g, i) => { const m = i % 2 ? -1 : 1, q = now * (0.55 + 0.1 * i) * (1 + 0.6 * rage) + i * 1.3; g.position.x = m * (0.017 * Math.sin(q) + 0.012 * sea); g.position.y = 0.0032 * Math.cos(q * 1.3) * (1 + rage); });
    fleet.forEach(({ g, b, z, u }, i) => { const r = rows[i]; g.position.x = u + r.position.x * 0.8; g.position.y = z + r.position.y + 0.002 * Math.sin(now * 1.4 + i); b.rotation.z = 0.2 * Math.sin(now * 0.9 + i * 2) + 0.1 * rage * Math.sin(now * 3 + i); });
    wheel.rotation.y = t.mill.angle;
    float.position.y = 0.0105 + stage.ease('maree', game.now < (game.highUntil ?? 0) ? 0.034 : 0.0095 * (game.tide ?? 0), 3) + 0.0008 * Math.sin(now * 2);
    tassels.forEach((g, i) => { const f = t.bumpers[i].fire; g.rotation.z = 0.12 * Math.sin(now * 2 + i) + 0.7 * f * Math.sin(now * 40); });
    const full = Math.exp(-Math.max(0, game.now - (game.fujiAt ?? -9)) * 1.6) * (game.fujiAt > 0 ? 1 : 0);
    dawn.value = off * (stage.ease('dawn', game.wanted('fuji') ? 0.22 : 0, 4) + 0.5 * full); glow.visible = dawn.value > 0.01;
    back.level.value = off * (0.66 + 0.1 * rage) + 0.08;
  };
}
