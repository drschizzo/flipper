// La pesée : la bille tient lieu de cœur sur le fléau d'or ; elle doit y rester en paix, sous le regard d'Anubis.
import * as THREE from 'three/webgpu';
import { Kit, cut, disc, lathe, slab, tube } from '../guts-parts.js';
import { Stage, clamp, ease } from './stage.js';

const PI = Math.PI, L = 0.25;
const GOLD = 'gilt:#eab54c', BLUE = '#1c3f86 .35', BLACK = '#15130f .3 .1', RED = '#9c2f1c .5';
/** Un mur gravé et peint : colonnes de signes, bandeau d'ailes, soubassement. */
function wall(r) {
  const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 }), h = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 }), g = c.getContext('2d'), b = h.getContext('2d');
  g.fillStyle = '#c9a66b'; g.fillRect(0, 0, 1024, 1024); b.fillStyle = '#b4b4b4'; b.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const a = r(), x = r() * 1024, y = r() * 1024, q = 3 + 40 * r(); g.fillStyle = `rgba(${a < 0.5 ? '120,84,44' : '236,208,150'},${0.02 + 0.05 * r()})`; g.beginPath(); g.ellipse(x, y, q, q * 0.6, a * 6, 0, 7); g.fill(); if (i % 9 === 0) { b.fillStyle = `rgba(60,60,60,${0.2 * r()})`; b.beginPath(); b.ellipse(x, y, q * 0.3, q * 0.2, a, 0, 7); b.fill(); } }
  const ink = ['#8f2a18', '#1f4488', '#2a6a4a', '#17130f', '#b9801f'], both = (f, hue) => { g.fillStyle = g.strokeStyle = hue; b.fillStyle = b.strokeStyle = '#3a3a3a'; f(g); f(b); };
  const glyph = (x, y, q, n, hue) => both((k) => { k.save(); k.translate(x, y); k.scale(q / 50, q / 50); k.lineWidth = 5; k.lineCap = 'round'; k.beginPath();
    if (n === 0) { k.ellipse(0, 0, 22, 10, 0, 0, 7); k.moveTo(-26, -10); k.quadraticCurveTo(0, -24, 28, -8); k.moveTo(-6, 11); k.lineTo(-10, 24); k.moveTo(6, 10); k.quadraticCurveTo(14, 26, 24, 20); k.stroke(); k.beginPath(); k.arc(0, 0, 6, 0, 7); k.fill(); }
    else if (n === 1) { k.ellipse(0, -12, 8, 12, 0, 0, 7); k.moveTo(0, 0); k.lineTo(0, 26); k.moveTo(-15, 5); k.lineTo(15, 5); k.stroke(); }
    else if (n === 2) { k.moveTo(-22, 20); k.quadraticCurveTo(-18, -8, 2, -12); k.quadraticCurveTo(4, -26, 16, -20); k.lineTo(24, -14); k.lineTo(14, -12); k.quadraticCurveTo(18, 6, 2, 14); k.lineTo(-22, 20); k.fill(); k.beginPath(); k.moveTo(0, 14); k.lineTo(0, 26); k.lineTo(8, 26); k.moveTo(-6, 15); k.lineTo(-6, 26); k.lineTo(2, 26); k.stroke(); }
    else if (n === 3) { for (let j = -1; j <= 1; j++) { k.moveTo(-24, j * 11); for (let i = 1; i <= 8; i++) k.lineTo(-24 + i * 6, j * 11 + (i % 2 ? -5 : 0)); } k.stroke(); }
    else if (n === 4) { k.arc(0, 0, 15, 0, 7); k.stroke(); k.beginPath(); k.arc(0, 0, 4, 0, 7); k.fill(); }
    else if (n === 5) { k.moveTo(-6, 26); k.quadraticCurveTo(-14, -6, 0, -26); k.quadraticCurveTo(16, -10, 6, 26); k.closePath(); k.stroke(); k.beginPath(); k.moveTo(0, 26); k.lineTo(0, -18); k.stroke(); }
    else if (n === 6) { k.rect(-22, -6, 44, 12); k.stroke(); k.beginPath(); k.arc(0, -6, 12, PI, 0); k.stroke(); }
    else { k.moveTo(-24, 8); k.quadraticCurveTo(-12, -14, 0, 4); k.quadraticCurveTo(10, 20, 22, 0); k.stroke(); k.beginPath(); k.ellipse(24, -5, 5, 4, 0, 0, 7); k.fill(); }
    k.restore(); }, hue);
  for (let x = 0; x < 13; x++) { both((k) => k.fillRect(x * 79 - 1, 150, 3, 730), '#6a3c1c'); for (let y = 0; y < 11; y++) glyph(x * 79 + 40, 190 + y * 64, 47, Math.floor(r() * 8), ink[Math.floor(r() * 5)]); }
  for (let y = 0; y < 4; y++) both((k) => k.fillRect(0, 886 + y * 34, 1024, 17), ['#1f4488', '#8f2a18', '#b9801f', '#2a6a4a'][y]); both((k) => k.fillRect(0, 138, 1024, 8), '#6a3c1c');
  for (const e of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 20; i++) both((k) => { k.beginPath(); k.ellipse(512 + e * (60 + i * 21), 60 + j * 22 + i * 1.2, 8, 24 + j * 5, e * (0.16 + i * 0.03), 0, 7); k.fill(); }, [ink[1], ink[0], ink[2]][(i + j) % 3]);
  both((k) => { k.beginPath(); k.arc(512, 62, 42, 0, 7); k.fill(); }, '#b5331c');
  const t = (q, srgb) => { const m = new THREE.CanvasTexture(q); if (srgb) m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; m.wrapS = THREE.RepeatWrapping; return m; };
  return { map: t(c, true), bump: t(h) };
}
function anubis() {
  const k = new Kit(), ear = new THREE.Shape(); ear.moveTo(-0.02, 0); ear.quadraticCurveTo(-0.03, 0.07, 0, 0.125); ear.quadraticCurveTo(0.028, 0.07, 0.02, 0);
  k.add(BLACK, new THREE.SphereGeometry(0.06, 40, 28).scale(0.86, 0.95, 1), 0, 0.49, 0.01);
  const P = new THREE.CatmullRomCurve3([[0, 0.49, 0.03], [0, 0.476, 0.075], [0, 0.462, 0.118], [0, 0.455, 0.142]].map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(P, 20, 1, 22), p = g.attributes.position;
  for (let i = 0; i <= 20; i++) { const at = P.getPointAt(i / 20), q = 0.042 * (1 - 0.6 * (i / 20)); for (let j = 0; j <= 22; j++) { const n = i * 23 + j; p.setXYZ(n, at.x + (p.getX(n) - at.x) * q, at.y + (p.getY(n) - at.y) * q * 0.9, at.z + (p.getZ(n) - at.z) * q); } } g.computeVertexNormals();
  k.add(BLACK, g); k.add(BLACK, new THREE.SphereGeometry(0.0172, 18, 12), 0, 0.456, 0.143); k.add('#050505 .15', new THREE.SphereGeometry(0.0085, 14, 10).scale(1.3, 0.8, 1), 0, 0.4655, 0.157);
  for (const e of [-1, 1]) {
    k.add(BLACK, cut(ear, 0.014, 0.004), e * 0.036, 0.53, -0.012, 0, -e * 0.25, -e * 0.12); k.add(GOLD, tube([[e * 0.036 - 0.016, 0.535, 0.006], [e * 0.045, 0.64, 0.0], [e * 0.036 + 0.018, 0.535, 0.006]], 0.0022, 24, 7));
    k.add('#efe2c0 .3', new THREE.SphereGeometry(0.0095, 16, 10).scale(1.3, 0.75, 0.6), e * 0.034, 0.5, 0.056, 0, e * 0.5, -e * 0.15); k.add('#0a0705 .1', new THREE.SphereGeometry(0.0052, 12, 8), e * 0.0345, 0.5, 0.0605); k.add(GOLD, tube([[e * 0.018, 0.499, 0.064], [e * 0.034, 0.5105, 0.061], [e * 0.053, 0.502, 0.042], [e * 0.064, 0.498, 0.02]], 0.0019, 20, 7)); k.add(GOLD, tube([[e * 0.018, 0.499, 0.064], [e * 0.034, 0.491, 0.062], [e * 0.05, 0.499, 0.046]], 0.0014, 16, 6));
    for (let i = 0; i < 10; i++) k.add(i % 2 ? GOLD : BLUE, slab(0.0092, 0.2 - 0.004 * i, 0.03, 0.004), e * (0.052 + 0.0086 * i), 0.42 - 0.008 * i, -0.01 + 0.0035 * i, 0, 0, -e * 0.16);
    k.add(BLACK, new THREE.SphereGeometry(0.058, 30, 20).scale(1.1, 0.86, 0.9), e * 0.148, 0.3, 0); k.add(BLACK, tube([[e * 0.165, 0.29, 0], [e * 0.185, 0.19, 0.01], [e * 0.17, 0.1, 0.06], [e * 0.11, 0.075, 0.13]], 0.034, 30, 16)); k.add(GOLD, new THREE.TorusGeometry(0.0375, 0.009, 10, 30), e * 0.1825, 0.19, 0.013, PI / 2); k.add(GOLD, new THREE.TorusGeometry(0.036, 0.007, 10, 30), e * 0.135, 0.083, 0.103, 0.9, e * 0.8);
  }
  k.add(BLACK, lathe([[0.1, -0.02], [0.115, 0.08], [0.15, 0.22], [0.155, 0.28], [0.11, 0.335], [0.055, 0.36], [0.05, 0.44]], 40)); for (let i = 0; i < 6; i++) k.add([GOLD, BLUE, GOLD, RED, GOLD, BLUE][i], new THREE.TorusGeometry(0.066 + 0.0165 * i, 0.0088, 10, 50).scale(1, 0.8, 1), 0, 0.352 - 0.011 * i, 0.012 + 0.004 * i, PI / 2 + 0.16);
  return k;
}
export default function () {
  const s = new Stage({ sky: 0.12, far: 7, env: 0.85, back: 0x080502, fov: 48, wide: 0.46 }), { r } = s, k = new Kit(), { map, bump } = wall(r), stone = new THREE.MeshStandardNodeMaterial({ map, bumpMap: bump, bumpScale: 3, roughness: 0.82 });
  for (const [x, z, a, w] of [[0, -0.95, 0, 2.2], [-1, -0.2, PI / 2, 1.9], [1, -0.2, -PI / 2, 1.9]]) { const q = s.mesh(new THREE.PlaneGeometry(w, 1.5), stone, s.scene, { receiveShadow: true }); q.position.set(x, 0.42, z); q.rotation.y = a; }
  for (let z = 0; z < 6; z++) for (let x = -3; x < 4; x++) k.add(['stone:#8f7450', 'stone:#7c6444', 'stone:#9a8058'][Math.floor(r() * 3)], slab(0.315, 0.04, 0.315, 0.006), x * 0.32, -0.31, -0.8 + z * 0.32);
  for (const e of [-1, 1]) { k.add('stone:#b08e5c', lathe([[0.1, -0.3], [0.105, -0.28], [0.084, -0.25], [0.088, 0.3], [0.08, 0.62], [0.09, 0.66], [0.13, 0.78], [0.14, 0.86]], 36), e * 0.62, 0, -0.68); for (let i = 0; i < 5; i++) k.add([RED, BLUE, GOLD, '#2a6a4a .5', GOLD][i], new THREE.TorusGeometry(0.083, 0.007, 8, 40), e * 0.62, 0.52 + 0.022 * i, -0.68, PI / 2); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; k.add(i % 2 ? '#2a6a4a .5' : BLUE, new THREE.ConeGeometry(0.02, 0.1, 8).rotateX(PI), e * 0.62 + 0.108 * Math.cos(a), 0.73, -0.68 + 0.108 * Math.sin(a)); } }
  s.put(k);
  const god = s.put(anubis()); god.position.set(0, -0.3, -0.56); god.scale.set(1.12, 1.18, 1.18);
  // La balance : colonne de papyrus, fléau d'or, chaînes, plateaux.
  const post = new Kit(); post.add(GOLD, lathe([[0.06, -0.3], [0.062, -0.285], [0.028, -0.26], [0.014, -0.235], [0.012, -0.09], [0.02, -0.07], [0.026, -0.05], [0.014, -0.045], [0.009, -0.03], [0, -0.028]], 36)); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; post.add(BLUE, new THREE.ConeGeometry(0.006, 0.045, 8), 0.016 * Math.cos(a), -0.075, 0.016 * Math.sin(a), 0.25 * Math.sin(a), 0, -0.25 * Math.cos(a)); } s.put(post);
  const beam = new THREE.Group(), b = new Kit(); s.scene.add(beam);
  const gut = new THREE.Shape(); gut.moveTo(-0.013, -0.024); gut.lineTo(0.013, -0.024); gut.lineTo(0.0125, -0.0085); gut.lineTo(0.0095, -0.0085); gut.quadraticCurveTo(0, -0.0195, -0.0095, -0.0085); gut.lineTo(-0.0125, -0.0085); gut.lineTo(-0.013, -0.024); // gouttière où roule la bille
  b.add(GOLD, cut(gut, 2 * L + 0.07, 0.0006), -L - 0.035, 0, 0, 0, PI / 2);
  for (let i = -13; i <= 13; i++) if (Math.abs(i) > 2) b.add([RED, BLUE, '#2a8a78 .35'][Math.abs(i) % 3], slab(0.0128, 0.0085, 0.002, 0.0008), i * 0.0195, -0.0165, 0.0133);
  for (const e of [-1, 1]) { b.add(GOLD, new THREE.SphereGeometry(0.014, 22, 16), e * (L + 0.045), -0.017, 0); b.add(GOLD, new THREE.ConeGeometry(0.01, 0.03, 16), e * (L + 0.066), -0.017, 0, 0, 0, -e * PI / 2); b.add(GOLD, slab(0.004, 0.02, 0.03, 0.0015), e * (L + 0.008), 0.0, 0); }
  s.put(b, beam);
  const calm = s.lit(0xffc65a, 0.5), zone = s.mesh(new THREE.PlaneGeometry(1, 0.0085), calm, beam); zone.position.set(0, -0.0165, 0.0145);
  const aura = s.halo([1, 0.74, 0.3], 0.16, 2, beam); aura.h.position.set(0, -0.0165, 0.016); aura.h.scale.set(0.24, 0.06, 1);
  const pans = [-1, 1].map((e) => { const q = new Kit(), g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = (i / 3) * 2 * PI + 0.5; for (let j = 0; j < 17; j++) q.add(GOLD, new THREE.TorusGeometry(0.0034, 0.0009, 5, 10), 0.046 * Math.cos(a) * (j / 16), -0.006 - 0.009 * j, 0.046 * Math.sin(a) * (j / 16), 0, j % 2 ? a : a + PI / 2); } q.add(GOLD, lathe([[0, -0.172], [0.03, -0.1685], [0.046, -0.158], [0.051, -0.149], [0.0495, -0.1485], [0.044, -0.1555], [0.029, -0.1655], [0, -0.1685]], 40));
    if (e < 0) { q.add('#c9a877 .35', lathe([[0, -0.166], [0.016, -0.165], [0.021, -0.145], [0.0225, -0.122], [0.015, -0.108], [0.0135, -0.104], [0.016, -0.1]], 30)); q.add('#c9a877 .35', new THREE.SphereGeometry(0.0145, 22, 14), 0, -0.094, 0); for (const d of [-1, 1]) q.add('#c9a877 .35', new THREE.ConeGeometry(0.004, 0.015, 8), d * 0.008, -0.08, 0); } // le vase du cœur
    else { const f = new THREE.Shape(); f.moveTo(0, 0); f.bezierCurveTo(-0.022, 0.03, -0.02, 0.085, 0.006, 0.105); f.bezierCurveTo(0.024, 0.08, 0.02, 0.03, 0, 0); q.add('#efe6cf .7', cut(f, 0.0016, 0.0004), 0, -0.166, 0, 0, 0.4); q.add('#b9a98a .6', tube([[0, -0.168, 0.0014], [0.0, -0.12, 0.0014], [0.004, -0.066, 0.0014]], 0.0011, 16, 6), 0, 0, 0, 0, 0.4); } // la plume
    s.put(q, g); s.scene.add(g); return g; });
  const disk = s.mesh(new THREE.CircleGeometry(0.055, 50), s.lit(0xff9a3a, 0.2)); disk.position.set(0, 0.535, -0.64); const rise = s.halo([1, 0.66, 0.26], 0.5, 2.2); rise.h.position.set(0, 0.535, -0.62);
  const torch = [-1, 1].map((e) => { const l = s.point(0xff9a4a, 2, 1.3), h = s.halo([1, 0.55, 0.18], 0.24, 2.3), c = new Kit(); c.add('cast:#6b5138', lathe([[0.008, -0.34], [0.05, -0.33], [0.01, -0.3], [0.008, -0.05], [0.04, -0.02], [0.052, 0.012], [0.047, 0.013], [0.015, -0.01]], 28), e * 0.42, 0.02, -0.3); s.put(c); l.position.set(e * 0.38, 0.12, -0.22); h.h.position.set(e * 0.42, 0.065, -0.3); return { l, h }; }), key = s.spot(0xffe0b0, { at: [0.35, 0.75, 0.5], to: [0, 0.02, -0.25], power: 2.6, angle: 0.6, far: 3, decay: 0.7 }); s.ambient(0xbfcbe0, 0x7a5a38, 0.7);
  s.dust(160, (z) => [(z() - 0.5) * 1, -0.1 + z() * 0.6, -0.6 + z() * 0.9], [1, 0.84, 0.55], 0.1);
  let tilt = 0;
  return {
    stage: s,
    set(m, dt, fresh) {
      const want = clamp(-m.push * 0.1 - m.v * 0.05 - m.x * 0.05, -0.24, 0.24); tilt += (want - tilt) * (fresh ? 1 : 1 - Math.exp(-dt * 9));
      beam.rotation.z = tilt; const x = m.x * L, c = Math.cos(tilt), q = Math.sin(tilt), y0 = -0.0175 + 0.0165;
      const fall = m.mode === 'perdu' ? ease(m.since / 0.6) : 0, side = Math.sign(m.x) || 1;
      s.ball.position.set(x * c - y0 * q + 0.05 * fall * side, x * q + y0 * c - 0.34 * fall ** 2, 0.02 * fall);
      pans.forEach((g, i) => { const e = i ? 1 : -1; g.position.set(e * (L + 0.008) * c, e * (L + 0.008) * q - 0.012, 0); g.rotation.z = -tilt * 0.4 + 0.05 * Math.sin(m.t * 2 + i); });
      const on = m.live && m.inside ? 1 : 0, low = 1 - 0.75 * fall; calm.level.value += ((m.won ? 3 : on ? 1.9 : 0.35) - calm.level.value) * (1 - Math.exp(-dt * 10)); zone.scale.x = 2 * m.o.zone * L; aura.level.value = calm.level.value * 0.13;
      disk.material.level.value = 0.12 + 1.5 * m.share + (m.won ? 1.2 * ease(m.since / 0.4) : 0); rise.level.value = 0.55 * m.share + (m.won ? 0.9 * ease(m.since / 0.4) : 0);
      torch.forEach((t, i) => { const f = 0.86 + 0.14 * Math.sin(m.t * 11 + i * 4) * Math.sin(m.t * 6.3); t.l.intensity = 0.42 * f * low; t.h.level.value = 0.85 * f * low; }); key.intensity = 2.4 * low;
      s.look(0.03 * Math.sin(m.t * 0.4), 0.1, 0.47 - (m.won ? 0.06 * ease(m.since) : 0), 0, 0.075, -0.25);
    },
  };
}
