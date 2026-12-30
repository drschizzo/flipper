// La fenêtre d'une table sur la suivante, à l'image : l'œil de verre, les quartiers qui s'écartent, les lumières orange.
import * as THREE from 'three/webgpu';
import { AXIS } from '../kit/cabinet.js';
import { texture, uniform, uv } from 'three/tsl';
import { Draw } from './draw.js';
import { portalMaterial } from './materials.js';
import { V, cyl, fuse, hoop, tube, turned } from './geo.js';

/** Quartier : un secteur plat, en `mats` matières alternées. Ouvert, il a glissé tout entier sous la jante, dessin compris. */
function quarter(from, span, r0, r1, mats) {
  const NA = 6, sets = mats.map(() => []);
  const g = mats.map((_, c) => {
    const pos = [], idx = [];
    for (let k = c; k < 4; k += mats.length) for (let i = 0; i <= NA; i++) for (let j = 0; j < 2; j++) {
      const a = from + ((k + i / NA) * span) / 4;
      sets[c].push([Math.cos(a), Math.sin(a), j]);
      pos.push(0, 0.0004, 0);
      if (i < NA && !j) { const n = sets[c].length - 1; idx.push(n, n + 1, n + 3, n, n + 3, n + 2); }
    }
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    b.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    b.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
    b.setIndex(idx);
    b.boundingSphere = new THREE.Sphere(new THREE.Vector3(), r1);
    return b;
  });
  const set = (open) => g.forEach((b, c) => {
    const { position: p, uv } = b.attributes, slide = (r1 - r0) * open;
    sets[c].forEach(([x, y, j], i) => {
      const r = j ? r1 : r0 + slide, q = (j ? r1 - slide : r0) / (2 * r1);
      p.setXYZ(i, r * x, 0.0004, -r * y);
      uv.setXY(i, 0.5 + q * x, 0.5 + q * y);
    });
    p.needsUpdate = uv.needsUpdate = true;
  });
  set(0);
  return { g, set, k: 0 };
}

/** Matière des quartiers : le dessin du plateau (`paint`, le même que l'affiche), et la lueur d'en bas, `glow`, dans les fentes. */
export function printed(stage, { x, y, r }, need, paint, glow) {
  const N = 1024, k = N / 2 / r, d = new Draw({ height: 64 });
  d.canvas.width = d.canvas.height = N;
  d.g.setTransform(k, 0, 0, -k, N / 2 - x * k, N / 2 + y * k);
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = c.height = N;
  paint(d);
  const slits = (q, w, color) => { q.beginPath(); for (let i = 0; i < need; i++) { const a = -Math.PI / 2 - (i * 2 * Math.PI) / need; q.moveTo(N / 2, N / 2); q.lineTo(N / 2 + N * Math.cos(a), N / 2 + N * Math.sin(a)); } q.lineWidth = w; q.strokeStyle = color; q.stroke(); };
  d.g.setTransform(1, 0, 0, 1, 0, 0);
  slits(d.g, 11, '#120a08');
  g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
  slits(g, 26, glow[0]); slits(g, 11, glow[1]);
  const [map, light] = [d.canvas, c].map((q) => Object.assign(new THREE.CanvasTexture(q), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 })), heat = uniform(0);
  return { mats: [stage.mat('#fff', { rough: 0.2, map, glow: texture(light, uv()).rgb.mul(heat) })], heat };
}

/** La fenêtre. `hub` : rayon de l'œil de verre ; `parent` : groupe qui porte les quartiers, s'il tourne ; `rim` : matière des cercles ; `need` : nombre de quartiers. */
export function hatchway(stage, { x, y, r, z = 0 }, { hub, mats, parent, rim = stage.brass, need = 4 }) {
  const portal = (stage.portal = portalMaterial());
  portal.mesh = stage.add(new THREE.CircleGeometry(r - 0.0006, 72).rotateX(-Math.PI / 2), portal.material);
  portal.mesh.position.copy(V(x, y, z + 0.0002));
  const split = parent ? stage.group(new THREE.Vector3(), parent) : stage.group(V(x, y, z)), ring = stage.group(V(x, y, z)), eye = stage.group(new THREE.Vector3(), split);
  const quarters = Array.from({ length: need }, (_, i) => { const span = (2 * Math.PI) / need, q = quarter(Math.PI / 2 - (i + 1) * span, span, hub, r, mats); mats.forEach((m, c) => stage.add(q.g[c], m, split)); return q; });
  stage.add(turned([[r + 0.0022, 0.0001], [r + 0.0018, 0.0009], [r - 0.0008, 0.0009], [r - 0.0014, 0.0001]], null, 72), rim, ring);
  stage.add(turned([[hub + 0.0016, 0.0002], [hub + 0.0013, 0.001], [hub - 0.0004, 0.001], [hub - 0.0008, 0.0002]], null, 48), rim, eye);
  return (game, dt) => {
    split.visible = ring.visible = portal.mesh.visible = !!game.nested;
    if (!game.nested) return;
    quarters.forEach((q, i) => {
      const goal = Math.max(0, Math.min(1, game.panels - i)), was = q.k;
      q.k += (goal - q.k) * (1 - Math.exp(-dt * (goal >= q.k ? 6 : 9)));
      if (Math.abs(q.k - was) > 1e-5) q.set(q.k);
      for (const m of q.g) m.drawRange.count = q.k > 0.995 ? 0 : Infinity;
    });
    eye.visible = !quarters.every((q) => q.k > 0.9);
  };
}

const PAPER = [[0.004, 0.036], [0.0105, 0.04], [0.0142, 0.0475], [0.0142, 0.0515], [0.0105, 0.059], [0.004, 0.063]];
/** Une lumière orange par tir : [tir, x, y, demi-largeur de l'arceau]. `shade` : profil de l'abat-jour.
 *  `dark` : celles des tours de nuit ; sans largeur, sur un mât, `lift` plus haut que d'ordinaire. */
export function lanterns(stage, spots, shade = PAPER, dark = []) {
  const [low, top] = [shade[0], shade.at(-1)], glass = turned(shade, null, 28);
  const list = [...spots.map((q) => [q, false]), ...dark.map((q) => [q, true])].map(([[key, x, y, half = 0.0255, lift = 0], night]) => {
    const g = stage.group(V(x, y, lift));
    const arch = Array.from({ length: 13 }, (_, i) => { const t = (Math.PI * i) / 12; return [AXIS - half * Math.cos(t), 0, 0.046 + 0.02 * Math.sin(t)]; });
    const feet = half ? [tube(arch, 0.0009, { sides: 7 }), ...[-1, 1].map((s) => cyl(AXIS + s * half, 0, 0.023 - lift / 2, 0.0009, 0.0009, 0.046 + lift, { n: 8 }))] : [cyl(AXIS, 0, (low[1] - lift) / 2, 0.0013, 0.0013, low[1] + lift, { n: 10 })];
    stage.add(fuse(...feet), stage.brass, g);
    stage.add(fuse(...[low, top].map(([r, z]) => hoop(AXIS, 0, z, r, 0.0009, 'z', { n: 20 }))), stage.dark, g);
    return { key, g, night, lamp: stage.lamp(glass, [1, 0.2, 0.012], g, 0.4).level };
  });
  return (game, dt) => {
    for (const { key, g, lamp, night } of list) {
      // La nuit, seules restent des lumières du jour celles où l'on choisit son bonus.
      g.visible = !!game.nested && (night ? !!game.night : !game.night || game.hatch.choices.includes(key));
      if (!g.visible) continue;
      const goal = game.tilted ? 0 : game.isOrange(key) ? 0.3 + 0.13 * Math.sin(stage.time * (game.offer ? 8 : 4)) : 0.012;
      lamp.value += (goal - lamp.value) * (1 - Math.exp(-dt * 14));
    }
  };
}
