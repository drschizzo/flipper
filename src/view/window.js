// La fenêtre d'une table sur la suivante, à l'image : l'œil de verre, les quartiers qui s'écartent, les lumières orange.
import * as THREE from 'three/webgpu';
import { AXIS, H } from '../kit/cabinet.js';
import { texture, uniform, uv } from 'three/tsl';
import { Draw } from './draw.js';
import { poolMaterial, portalMaterial } from './materials.js';
import { V, turned } from './geo.js';
import { ENGINE_SPOT } from './engines.js';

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
  const sheet = stage.theme.sheet; // les quartiers sont découpés dans le plateau lui-même
  if (sheet) { const px = sheet.height / H, u = x * px, v = sheet.height - y * px, q = r * px; d.g.setTransform(1, 0, 0, 1, 0, 0); d.g.drawImage(sheet, u - q, v - q, 2 * q, 2 * q, 0, 0, N, N); } else paint(d);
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

/** Repères des tirs demandés : un petit projecteur éclaire le plateau à leur pied, et de rien d'autre. `spots` : [tir, x, y, , hauteur]. */
export function markers(stage, spots) {
  const { bumpers } = stage.world.table, mid = (k) => bumpers.reduce((a, b) => a + b[k], 0) / (bumpers.length || 1);
  const { engine } = stage.world.table;
  const all = [...spots, ...(engine ? [ENGINE_SPOT[engine.kind] ?? [engine.kind, ...engine.at]] : []), ...(bumpers.length ? [['bouee', mid('ax'), mid('ay'), 0, 0.03]] : [])];
  const disc = new THREE.CircleGeometry(0.036, 40).rotateX(-Math.PI / 2);
  const list = all.map(([key, x, y, , lift = 0]) => {
    // Le sol sous le repère : le plateau, l'étage du dessous (-0.07) ou celui du haut (0.088).
    const u = Math.max(0.034, Math.min(0.5265, x)), floor = Math.abs(lift) > 0.05 ? lift : 0, wall = u < 0.05 || u > 0.51;
    const g = stage.group(V(u, key === 'bouee' ? y : y - 0.012, floor + 0.0016)), lamp = uniform(0);
    const pool = stage.add(disc, poolMaterial(lamp), g);
    pool.renderOrder = 4;
    if (wall) pool.scale.set(0.72, 1, 1.25);
    return { key, g, lift, x, lamp, pool };
  });
  // Éclairs : un ruban brisé, du choc à la lumière frappée, le temps de quatre images.
  const N = 9, bolts = Array.from({ length: 5 }, () => {
    const b = new THREE.BufferGeometry(), idx = Array.from({ length: N }, (_, i) => [2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2]).flat();
    for (const k of ['position', 'normal']) b.setAttribute(k, new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3));
    b.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((N + 1) * 4), 2));
    b.setIndex(idx);
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), heat = uniform(0);
    m.colorNode = uniform(new THREE.Vector3(1.6, 3.2, 9)).mul(heat);
    const mesh = stage.add(b, m);
    Object.assign(mesh, { frustumCulled: false, renderOrder: 9 });
    return { mesh, heat, at: -9 };
  });
  const place = (key) => {
    const spot = list.find((q) => q.key === key);
    if (spot) return spot.g.position.clone().setY(spot.lift + 0.045);
    const s = key === 'proie' && stage.world.table.toys.prey.find((q) => q.out);
    return s ? V(s.x, s.y, 0.02) : null;
  };
  const strike = (p, q) => {
    const b = bolts.reduce((a, o) => (o.at < a.at ? o : a)), { position } = b.mesh.geometry.attributes, w = 0.0011;
    for (let i = 0; i <= N; i++) {
      const u = i / N, off = i && i < N ? 0.014 : 0, x = p.x + (q.x - p.x) * u + off * (Math.random() * 2 - 1), y = p.y + (q.y - p.y) * u + 0.05 * Math.sin(Math.PI * u) + off * (Math.random() - 0.5), z = p.z + (q.z - p.z) * u + off * (Math.random() * 2 - 1);
      position.setXYZ(2 * i, x - w, y, z); position.setXYZ(2 * i + 1, x + w, y + w, z);
    }
    position.needsUpdate = true;
    b.at = stage.time;
  };
  const seen = new WeakSet();
  /** Chaque dégât se voit : la lumière frappée sursaute et crache ; un éclair y court. */
  const wounds = (game) => {
    for (const w of game.wounds ?? []) {
      if (seen.has(w)) continue;
      seen.add(w);
      const from = w.from?.key ? place(w.from.key) : w.from ? V(w.from.x ?? w.from.ball?.x ?? AXIS, w.from.y ?? w.from.ball?.y ?? 0.6, 0.03) : null, to = place(w.key) ?? (stage.portal ? stage.portal.mesh.position.clone() : null);
      if (!to) continue;
      if (w.zap && from) strike(from, to);
      const spot = list.find((q) => q.key === w.key);
      if (spot) spot.jolt = 1;
      stage.shake.burst(to.x + AXIS, -to.z, to.y, Math.min(14, 3 + 2 * w.d), 0.35 + 0.05 * w.d, w.zap ? [1.5, 3, 9] : [9, 4, 0.8]);
    }
  };
  return (game, dt) => {
    for (const b of bolts) { b.heat.value = Math.max(0, 1 - (stage.time - b.at) / 0.16); b.mesh.visible = b.heat.value > 0; }
    for (const o of list) {
      const { key, g, lamp } = o, on = !!game.nested && game.posted(key);
      o.up = (o.up ?? 0) + ((on ? 1 : 0) - (o.up ?? 0)) * (1 - Math.exp(-dt * (on ? 9 : 14)));
      o.jolt = (o.jolt ?? 0) * Math.exp(-dt * 9);
      g.visible = o.up > 0.03;
      if (!g.visible) continue;
      const beat = Math.sin(stage.time * 5 + o.x * 9);
      g.scale.setScalar(0.8 + 0.2 * o.up + 0.05 * beat + 0.4 * o.jolt);
      lamp.value = o.up * (key === 'bouee' ? 0.25 : 0.85 + 0.4 * beat) + 1.5 * o.jolt;
    }
    wounds(game);
  };
}
