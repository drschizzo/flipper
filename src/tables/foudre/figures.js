// Sculptures de la Créature : le corbeau (proie), Lui debout (colosse), et l'outillage commun.
// Repère Three : x à droite, y en haut, z vers le joueur.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { fuse, tube, turned } from '../../view/geo.js';

export const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1, n = 24) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)).scale(sx, sy, sz).translate(x, y, z);
export const rod = (a, b, r0, r1 = r0, n = 12) => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), n);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray());
};
export const cube = (x, y, z, a, b, c) => new THREE.BoxGeometry(a, b, c).translate(x, y, z);
export const lathe = (profile, n = 32) => turned(profile, null, n);
export const bend = (pts, r, o = {}) => tube(pts.map(([x, y, z]) => [x + AXIS, -z, y]), r, { sides: 10, step: 0.002, ...o });
export const ringAt = (x, y, z, R, r, turn = 0, n = 28) => new THREE.TorusGeometry(R, r, 10, n).rotateX(turn).translate(x, y, z);

/** Toile peinte, prête à envelopper une pièce. */
export function cloth(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
}
/** Sa peau : jaune et mince, des veines dessous, jamais deux morceaux du même ton. */
export const skins = (s) => (s.skins ??= ['#c9bb86', '#b7ab83', '#cdb78c', '#a8a583'].map((base, k) => s.mat('#fff', { rough: 0.42, map: cloth(256, 256, (q, W, H) => {
  q.fillStyle = base; q.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { const x = (i * 97.3 + k * 40) % W, y = (i * 61.7) % H; q.fillStyle = ['rgba(120,104,80,.16)', 'rgba(232,218,170,.2)', 'rgba(96,110,104,.14)'][i % 3]; q.beginPath(); q.ellipse(x, y, 6 + (i % 9), 4 + (i % 5), i, 0, 7); q.fill(); }
  q.strokeStyle = 'rgba(72,86,112,.38)'; for (let i = 0; i < 7; i++) { let x = (i * 71 + k * 30) % W, y = 0; q.lineWidth = 1.6; q.beginPath(); q.moveTo(x, y); while (y < H) q.lineTo((x += 7 * Math.sin(y * 0.05 + i * 3)), (y += 9)); q.stroke(); }
}) })));
/** Couture : un fil sombre et ses points, posés le long de `pts`. */
export const stitch = (pts, up = [0, 1, 0], n = 7, w = 0.0016) => {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), u = new THREE.Vector3(...up), out = [bend(pts, 0.00032, { sides: 6, step: 0.0012 })];
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = c.getPoint(t), d = c.getTangent(t).cross(u).normalize().multiplyScalar(w), k = u.clone().multiplyScalar(0.0002); out.push(rod(p.clone().sub(d).add(k).toArray(), p.clone().add(d).add(k).toArray(), 0.00038, 0.00038, 5)); }
  return fuse(...out);
};

/** Sa tête, face vers +y, sommet vers -z : longs cheveux noirs, lèvres droites, paupières. Centre à l'origine. */
export function visage(s, parent, k = 1) {
  const g = s.group(new THREE.Vector3(), parent), [a, b, c] = skins(s), ink = s.mat('#17131a', { rough: 0.35 }), hair = s.mat('#0c0b10', { rough: 0.28 }), lip = s.mat('#2a2024', { rough: 0.3 });
  g.scale.setScalar(k);
  s.add(ball(0, 0, 0, 0.0108, 0.82, 0.9, 1.14, 40), a, g);
  s.add(ball(0, 0.0012, 0.0078, 0.0062, 0.92, 1, 0.82, 26), b, g); // mâchoire
  s.add(ball(0, 0.0068, -0.0038, 0.0062, 1.12, 0.52, 0.72, 26), c, g); // front
  s.add(rod([0, 0.0088, -0.0014], [0, 0.0118, 0.0036], 0.0011, 0.0017, 14), a, g);
  s.add(ball(0, 0.0112, 0.0038, 0.0019, 1.15, 0.85, 0.85, 14), a, g);
  s.add(ball(0, 0.0086, 0.0074, 0.0031, 1.15, 0.36, 0.3, 16), lip, g);
  const lids = [], eyes = [];
  for (const x of [-1, 1]) {
    s.add(ball(x * 0.0052, 0.0058, 0.0028, 0.0034, 0.9, 0.85, 1.1, 18), x < 0 ? b : a, g); // pommettes
    s.add(ball(x * 0.0089, 0, 0.0004, 0.0023, 0.5, 0.9, 1.3, 14), c, g);
    s.add(bend([[x * 0.0018, 0.0096, -0.0024], [x * 0.0044, 0.0098, -0.0032], [x * 0.0068, 0.0076, -0.0026]], 0.0007, { sides: 7, step: 0.001 }), hair, g);
    const e = s.lamp(ball(x * 0.0037, 0.0066, -0.0004, 0.0021, 1, 1, 1, 18), [0.95, 0.85, 0.32], g, 0.3);
    s.add(ball(x * 0.0037, 0.0085, -0.0003, 0.0007, 1, 0.5, 1, 10), ink, g);
    const lid = s.group(new THREE.Vector3(x * 0.0037, 0.0066, -0.0004), g);
    s.add(new THREE.SphereGeometry(0.00238, 20, 12, 0, Math.PI * 2, 0, 1.45), x < 0 ? a : b, lid);
    lids.push(lid); eyes.push(e.level);
  }
  s.add(stitch([[-0.0072, 0.0052, -0.007], [-0.002, 0.0094, -0.0058], [0.0034, 0.0092, -0.0066]], [0, 1, 0], 6, 0.0012), ink, g);
  s.add(stitch([[0.0072, 0.005, 0.0006], [0.0064, 0.0062, 0.0052], [0.0042, 0.0062, 0.0098]], [0.6, 0.7, 0], 5, 0.0012), ink, g);
  // Cheveux : des mèches qui coulent sur la table.
  const locks = [];
  // Couché ou assis, ils encadrent le visage et tombent sur les épaules.
  for (let i = 0; i < 54; i++) { const x = i % 2 ? 1 : -1, u = i / 53, w = Math.sin(i * 7.3), y = 0.0072 - 0.0155 * u; locks.push(bend([[x * 0.0008, 0.0075 - 0.012 * u, -0.0098 + 0.0015 * Math.abs(u - 0.4)], [x * (0.0074 + 0.0006 * w), y * 0.85, -0.0072], [x * (0.0099 + 0.0007 * w), y * 0.7 - 0.0012, 0.0015], [x * (0.0104 + 0.0016 * w), y * 0.5 - 0.0035, 0.0105], [x * (0.0128 + 0.0026 * w), -0.0035 + 0.0028 * Math.sin(i * 2.9), 0.0195 + 0.003 * w]], (t) => 0.0014 * (1.12 - 0.85 * t), { sides: 6, step: 0.0024 })); }
  s.add(ball(0, 0.001, -0.0035, 0.0104, 0.92, 0.86, 1.02, 26), hair, g);
  for (const l of locks) s.add(l, hair, g);
  return { g, lids, eyes };
}

export const figures = {
  /** Un corbeau, de profil, qui court et bat des ailes. */
  prey(s, g, i) {
    const black = s.mat('#14131c', { rough: 0.26 }), sheen = s.mat([0.05, 0.06, 0.16], { metal: true, rough: 0.34 }), beak = s.mat('#2c2a2c', { rough: 0.3 }), body = s.group(new THREE.Vector3(0, 0.0165, 0), g);
    s.add(ball(0, 0, 0, 0.0088, 1.5, 0.95, 0.92), black, body);
    s.add(ball(0.0118, 0.0072, 0, 0.0058, 1.08, 0.98, 0.92), black, body);
    s.add(new THREE.ConeGeometry(0.0026, 0.0105, 12).rotateZ(-Math.PI / 2 - 0.12).translate(0.0212, 0.0062, 0), beak, body);
    for (const z of [-1, 1]) { s.add(ball(0.0145, 0.0088, z * 0.0046, 0.0011), s.ivory, body); s.add(ball(0.015, 0.0089, z * 0.0051, 0.0006), black, body); }
    for (let q = -2; q <= 2; q++) s.add(ball(0, 0, 0, 0.0085, 1.3, 0.13, 0.26, 12).translate(-0.0085, 0, 0).rotateY(q * 0.17).translate(-0.0085, 0.0008, 0), q % 2 ? sheen : black, body);
    const wings = [-1, 1].map((z) => { const w = s.group(new THREE.Vector3(0.002, 0.004, z * 0.0062), body); for (let q = 0; q < 5; q++) s.add(ball(0, 0, 0, 0.0078, 1, 0.13, 0.3, 12).translate(-0.007, 0, 0).rotateY(z * (0.25 + q * 0.27)).translate(-0.001 * q, 0, z * 0.0018 * q), q % 2 ? sheen : black, w); return w; });
    const legs = [-1, 1].map((z) => { const l = s.group(new THREE.Vector3(0.001, 0.0105, z * 0.0035), g); s.add(rod([0, 0, 0], [0.0008, -0.0095, 0], 0.0009, 0.0007), beak, l); for (const q of [-0.5, 0, 0.5]) s.add(rod([0.0008, -0.0095, 0], [0.0058, -0.0099, 0.0045 * q], 0.0007, 0.0004, 6), beak, l); return l; });
    return (t) => { const q = t * 14 + i * 2; legs.forEach((l, k) => (l.rotation.z = 0.7 * Math.sin(q + k * Math.PI))); wings.forEach((w, k) => (w.rotation.x = (k ? -1 : 1) * (0.35 + 0.75 * Math.max(0, Math.sin(t * 9 + i))))); body.position.y = 0.0165 + 0.003 * Math.abs(Math.sin(q / 2)); body.rotation.z = 0.08 * Math.sin(q); };
  },
  /** Lui, debout, en longue redingote. */
  colossus(s, g) {
    const coat = s.mat('#2d2833', { rough: 0.7 }), dark = s.mat('#1a171e', { rough: 0.6 }), shirt = s.mat('#bdb39a', { rough: 0.7 }), ink = s.mat('#17131a', { rough: 0.35 }), [a, b] = skins(s), body = s.group(new THREE.Vector3(), g);
    const legs = [-1, 1].map((x) => { const l = s.group(new THREE.Vector3(x * 0.006, 0.024, 0), g); s.add(rod([0, 0, 0], [x * 0.001, -0.021, 0], 0.0052, 0.0043, 18), dark, l); s.add(ball(x * 0.001, -0.021, 0.003, 0.0052, 0.85, 0.55, 1.6), ink, l); return l; });
    s.add(lathe([[0.0158, 0.012], [0.0142, 0.022], [0.0122, 0.032], [0.0155, 0.043], [0.0165, 0.049], [0.0095, 0.0535], [0, 0.0545]], 40).scale(1.12, 1, 0.74), coat, body);
    s.add(ball(0, 0.043, 0.0082, 0.008, 0.62, 1.35, 0.55, 22), shirt, body);
    for (const x of [-1, 1]) s.add(bend([[x * 0.0085, 0.0525, 0.0055], [x * 0.0062, 0.044, 0.0118], [x * 0.0022, 0.034, 0.0106]], 0.0019, { sides: 9 }), dark, body);
    s.add(rod([0, 0.052, 0], [0, 0.0585, 0.001], 0.0046, 0.0042, 18), b, body);
    const head = s.group(new THREE.Vector3(0, 0.066, 0.001), body), face = visage(s, head, 0.95);
    face.g.rotation.x = Math.PI / 2;
    const arms = [-1, 1].map((x) => { const r = s.group(new THREE.Vector3(x * 0.0178, 0.0485, 0), body); s.add(ball(0, 0, 0, 0.0058, 1, 1, 1, 18), coat, r); s.add(rod([0, 0, 0], [x * 0.003, -0.0125, 0.002], 0.0054, 0.0044, 18), coat, r); s.add(rod([x * 0.003, -0.0125, 0.002], [x * 0.0015, -0.0165, 0.0125], 0.0046, 0.004, 18), coat, r); s.add(ball(x * 0.0014, -0.017, 0.0148, 0.0038, 1, 0.75, 1.15, 16), x < 0 ? a : b, r); for (let q = 0; q < 4; q++) s.add(rod([x * 0.0014 + (q - 1.5) * 0.0018, -0.0168, 0.0175], [x * 0.0014 + (q - 1.5) * 0.0022, -0.0182, 0.0232], 0.001, 0.0008, 8), x < 0 ? a : b, r); return r; });
    s.add(stitch([[-0.0043, 0.0565, 0.001], [0, 0.0555, 0.0052], [0.0043, 0.0565, 0.001]], [0, 0, 1], 6, 0.0013), ink, body);
    return (t, k) => { body.rotation.z = 0.05 * Math.sin(t * 2.6) + 0.22 * k * Math.sin(t * 22); body.rotation.x = 0.06 - 0.26 * k; legs.forEach((l, i) => (l.rotation.x = 0.28 * Math.sin(t * 2.6 + i * Math.PI))); arms.forEach((r, i) => (r.rotation.x = -0.55 + 0.16 * Math.sin(t * 2.1 + i * 2) - 1.1 * k)); face.lids.forEach((l) => (l.rotation.x = -1.25)); face.eyes.forEach((e) => (e.value = 0.55 + 0.7 * k)); head.rotation.y = 0.3 * Math.sin(t * 0.9); };
  },
  look: { gun: '#7a4a2c', mirror: [[0.62, 0.42, 1], [0.35, 1, 0.5]], claw: ['#c9bb86', '#7d8f9a'] },
};
