// Entre les tours, sous la pluie : un drone à deux rotors porte la bille d'anneau en anneau.
import * as THREE from 'three/webgpu';
import { Kit, disc, lathe, slab, tube } from '../guts-parts.js';
import { frugal } from '../regime.js';
import { Stage, clamp, ease } from './stage.js';

const PI = Math.PI, U = 0.27, V = 0.85, LEN = 0.62, N = 9, WALL = 0.66, FLOOR = -0.72;
const canvas = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** Une façade : béton mouillé, fenêtres allumées çà et là, climatiseurs, tuyaux. */
function facade(r) {
  const W = 512, H = 1024, cols = 7, rows = 15, cells = Array.from({ length: cols * rows }, () => ({ lit: r() < 0.34, hue: ['#ffd9a0', '#ffe9c8', '#bfe4ff', '#ffb878', '#d8fff2'][Math.floor(r() * 5)], k: 0.35 + 0.65 * r(), blind: r() }));
  const each = (f) => cells.forEach((c, i) => f(c, (i % cols) * (W / cols) + 9, Math.floor(i / cols) * (H / rows) + 12, W / cols - 18, H / rows - 27));
  const map = canvas(W, H, (g) => { g.fillStyle = '#3b3f49'; g.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() < 0.6 ? '12,14,20' : '120,124,134'},${0.03 + 0.07 * r()})`; g.fillRect(r() * W, r() * H, 2 + 14 * r(), 20 + 160 * r()); } for (let y = 0; y <= rows; y++) { g.fillStyle = '#23262e'; g.fillRect(0, y * (H / rows) - 4, W, 8); } each((c, x, y, w, h) => { g.fillStyle = '#14161c'; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.fillStyle = '#1e2836'; g.fillRect(x, y, w, h); g.fillStyle = '#5c616c'; g.fillRect(x - 4, y + h + 3, w + 8, 4); }); });
  const glow = canvas(W, H, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); each((c, x, y, w, h) => { if (!c.lit) return; const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, c.hue); q.addColorStop(1, '#4a2c14'); g.globalAlpha = c.k; g.fillStyle = q; g.fillRect(x, y, w, h); g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.75)'; if (c.blind < 0.4) for (let j = 0; j < 7; j++) g.fillRect(x, y + j * 4, w, 2); else if (c.blind < 0.6) { g.beginPath(); g.arc(x + w * 0.6, y + h * 0.55, 6, 0, 7); g.fill(); g.fillRect(x + w * 0.6 - 9, y + h * 0.66, 18, h * 0.34); } g.fillRect(x + w / 2 - 1, y, 2, h); }); });
  return new THREE.MeshStandardNodeMaterial({ map, emissiveMap: glow, emissive: 0xffffff, emissiveIntensity: 0.85, roughness: 0.55 });
}
const WORDS = [['ラーメン', '#ff3d6e'], ['ホテル', '#36d6ff'], ['電気街', '#ffd23c'], ['酒場', '#ff5a2c'], ['薬', '#4dff9a'], ['カラオケ', '#c35bff'], ['夜市', '#ff3d9a'], ['喫茶', '#58c8ff']];
const sign = ([word, hue]) => canvas(128, 128 * word.length + 32, (g) => { const h = 128 * word.length + 32; g.fillStyle = '#0b0a10'; g.fillRect(0, 0, 128, h); g.strokeStyle = hue; g.lineWidth = 5; g.shadowColor = hue; g.shadowBlur = 14; g.strokeRect(9, 9, 110, h - 18); g.font = '700 88px "Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let k = 0; k < 2; k++) [...word].forEach((c, i) => { g.shadowBlur = 20; g.fillStyle = hue; g.fillText(c, 64, 84 + i * 124); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '300 88px "Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif'; g.fillText(c, 64, 84 + i * 124); g.font = '700 88px "Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif'; }); });

export default function () {
  const s = new Stage({ sky: 0.16, far: 9, env: 1, back: 0x0a0d1c, fov: 54, wide: 0.52 }), { r } = s;
  s.fog(0x121631, 1.1, 5.4);
  const fronts = Array.from({ length: frugal ? 2 : 4 }, () => facade(r)), signs = WORDS.map((w) => { const t = sign(w); return { m: new THREE.MeshBasicNodeMaterial({ map: t }), n: w[0].length, c: new THREE.Color(w[1]) }; }), row = [];
  for (const e of [-1, 1]) for (let i = 0; i < N; i++) {
    const g = new THREE.Group(), deep = 0.14 * r(); s.scene.add(g); g.position.x = e * (WALL + deep);
    const q = s.mesh(new THREE.BoxGeometry(0.5, 2.9, LEN * 0.97), fronts[(i * 3 + (e > 0 ? 1 : 0)) % fronts.length], g, { receiveShadow: true }); q.position.set(e * 0.25, 0.6, 0);
    const k = new Kit(), face = -e * 0.0;
    for (let j = 0; j < 5; j++) k.add('#8b8f98 .5 .2', slab(0.05, 0.05, 0.075, 0.004), face - e * 0.02, -0.5 + 0.4 * j + 0.1 * r(), (r() - 0.5) * 0.45);
    for (let j = 0; j < 2; j++) { const z = (r() - 0.5) * 0.5; k.add('#4d5159 .45 .7', tube([[-e * 0.012, FLOOR, z], [-e * 0.012, 0.4, z], [-e * 0.012, 2, z]], 0.008, 4, 8)); }
    for (let j = 0; j < 3; j++) k.add('#23252c .6', slab(0.1, 0.012, 0.2, 0.002), -e * 0.05, -0.28 + 0.52 * j, 0.14), k.add('#3c4049 .5 .6', tube([[-e * 0.097, -0.215 + 0.52 * j, 0.045], [-e * 0.097, -0.215 + 0.52 * j, 0.235]], 0.003, 2, 6));
    const a = signs[(i * 2 + (e > 0 ? 3 : 0)) % 8], h = 0.1 * a.n + 0.02, y = -0.15 + 0.5 * r(); k.add('#15161c .4 .4', slab(0.112, h + 0.012, 0.028, 0.004), -e * 0.085, y, -0.2); s.put(k, g, { cast: false });
    for (const z of [-0.184, -0.2155]) { const p = s.mesh(new THREE.PlaneGeometry(0.1, h), a.m, g); p.position.set(-e * 0.085, y, z); if (z < -0.2) p.rotation.y = PI; }
    const b = s.mesh(new THREE.PlaneGeometry(0.34, 0.085), signs[(i * 3 + 5) % 8].m, g); b.rotation.set(0, -e * PI / 2, 0); b.position.set(-e * 0.004, -0.49, 0.05); b.visible = false;
    const bar = s.mesh(new THREE.CylinderGeometry(0.005, 0.005, LEN * 0.9, 8).rotateX(PI / 2), s.lit(a.c, 1.5), g); bar.position.set(-e * 0.012, -0.42 + 0.9 * r(), 0);
    const halo = s.halo([a.c.r, a.c.g, a.c.b], 0.62, 2, g); halo.h.position.set(-e * 0.09, y, -0.15); halo.level.value = 0.26; row.push({ g, e, i, c: a.c });
  }
  // La rue mouillée : les enseignes y coulent.
  const wet = canvas(512, 1024, (g) => { g.fillStyle = '#05060c'; g.fillRect(0, 0, 512, 1024); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const c = ['255,61,110', '54,214,255', '255,210,60', '195,91,255', '255,180,110'][Math.floor(r() * 5)], x = r() < 0.5 ? 150 * r() : 512 - 150 * r(), y = r() * 1024, h = 60 + 220 * r(), q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.4, `rgba(${c},.3)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; for (let j = 0; j < 9; j++) { const X = x + 12 * (r() - 0.5), w = 2 + 9 * r(); g.fillRect(X, y, w, h); if (y + h > 1024) { g.save(); g.translate(0, -1024); g.fillRect(X, y, w, h); g.restore(); } } } g.globalCompositeOperation = 'source-over'; for (let j = 0; j < 8; j++) { g.fillStyle = 'rgba(190,200,210,.25)'; g.fillRect(250, j * 128, 12, 70); } }); wet.wrapS = wet.wrapT = THREE.RepeatWrapping; wet.repeat.set(1, 3);
  const road = s.mesh(new THREE.PlaneGeometry(1.7, 7.5).rotateX(-PI / 2), new THREE.MeshStandardNodeMaterial({ color: 0x11131b, roughness: 0.22, emissiveMap: wet, emissive: 0xffffff, emissiveIntensity: 0.9 }));
  const cable = new Kit(); for (let i = 0; i < 5; i++) { const z = -i * 1.1, y = 0.62 + 0.25 * r(); cable.add('#08090c .6', tube([[-0.8, y, z], [0, y - 0.1, z + 0.1], [0.8, y + 0.06, z + 0.2]], 0.0035, 20, 5)); } const wires = s.put(cable);
  // Les anneaux : un tube de néon dans sa monture, tenu par deux câbles.
  const HUES = [0x35e0ff, 0xff3f8e, 0xffc83a], hoops = Array.from({ length: 8 }, (_, i) => { const g = new THREE.Group(), lit = s.lit(HUES[i % 3], 2), R = 0.128; s.scene.add(g); s.mesh(new THREE.TorusGeometry(R, 0.0042, 12, 70), lit, g); const k = new Kit(); k.add('#2a2d36 .35 .8', new THREE.TorusGeometry(R + 0.009, 0.0045, 10, 70), 0, 0, -0.004); for (let j = 0; j < 8; j++) { const a = (j / 8) * 2 * PI; k.add('steel', slab(0.008, 0.016, 0.014, 0.002), (R + 0.005) * Math.cos(a), (R + 0.005) * Math.sin(a), 0, 0, 0, a - PI / 2); } for (const e of [-1, 1]) k.add('#08090c .6', tube([[e * (R + 0.01), 0.02, 0], [e * 0.8, 0.32, 0]], 0.002, 4, 5)); s.put(k, g, { cast: false }); const c = new THREE.Color(HUES[i % 3]), h = s.halo([c.r, c.g, c.b], 0.46, 1.6, g); return { g, lit, h }; }), ringL = s.point(0xffffff, 1.2, 1.4);
  // Le drone.
  const drone = new THREE.Group(), k = new Kit(); s.scene.add(drone); const C = '#1a1c22 .32 .25';
  k.add(C, new THREE.TorusGeometry(0.0225, 0.0052, 12, 40), 0, -0.002, 0, PI / 2); k.add('#d7dbe0 .3 .1', new THREE.TorusGeometry(0.0225, 0.0024, 10, 40), 0, 0.0035, 0, PI / 2); k.add(C, lathe([[0, -0.021], [0.012, -0.0195], [0.019, -0.0135], [0.0215, -0.004], [0.0185, -0.004], [0.0155, -0.0125], [0, -0.0165]], 36));
  for (const e of [-1, 1]) { k.add(C, tube([[e * 0.025, 0, 0], [e * 0.05, 0.006, 0], [e * 0.075, 0.008, 0]], 0.0055, 14, 10)); k.add('#c9482f .35', slab(0.018, 0.0016, 0.006, 0.0006), e * 0.048, 0.0118, 0, 0, 0, e * 0.08); k.add('steel', disc(0.0068, 0.014, 20), e * 0.079, 0.003, 0); k.add(C, new THREE.TorusGeometry(0.046, 0.0028, 10, 54), e * 0.079, 0.013, 0, PI / 2); for (let j = 0; j < 3; j++) { const a = (j / 3) * 2 * PI + 0.5; k.add(C, tube([[e * 0.079, 0.006, 0], [e * 0.079 + 0.046 * Math.cos(a), 0.0125, 0.046 * Math.sin(a)]], 0.0017, 6, 6)); } k.add(C, tube([[e * 0.014, -0.014, 0.012], [e * 0.024, -0.034, 0.016], [e * 0.024, -0.036, -0.03]], 0.0017, 16, 6)); }
  s.put(k, drone);
  const rotors = [-1, 1].map((e) => { const g = new THREE.Group(), b = new Kit(); g.position.set(e * 0.079, 0.0185, 0); for (const a of [0, PI]) b.add('#101116 .3', slab(0.038, 0.0011, 0.007, 0.0005), 0.021 * Math.cos(a), 0, 0, 0.16, a); b.add('steel', disc(0.0042, 0.004, 14), 0, -0.002, 0); s.put(b, g); drone.add(g); const m = new THREE.MeshBasicNodeMaterial({ color: 0x9fb4d8, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }), d = s.mesh(new THREE.CircleGeometry(0.041, 36).rotateX(-PI / 2), m, g); d.renderOrder = 6; const led = s.halo(e < 0 ? [1, 0.15, 0.1] : [0.2, 1, 0.5], 0.03, 2, drone); led.h.position.set(e * 0.079, -0.002, 0.008); return { g, m, led, w: 1 }; });
  const beam = s.spot(0xdfe8ff, { power: 1.6, angle: 0.42, far: 2.2, decay: 1.1, shadow: false }), key = s.spot(0xbfd0ff, { power: 2.6, angle: 0.5, far: 3, decay: 0.5 }), side = [s.point(0xff3d7a, 1.6, 1.2), s.point(0x34c8ff, 1.6, 1.2)]; s.ambient(0x7f92d8, 0x43305a, 0.9);
  // La pluie : un même rideau, répété, qui tombe sans fin.
  const drops = frugal ? 130 : 420, rainM = new THREE.MeshBasicNodeMaterial({ color: 0xa9c0ea, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), rain = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.0009, 0.042), rainM, drops * 3), d = new THREE.Object3D(); for (let i = 0; i < drops; i++) { const x = (r() - 0.5) * 1.5, y = r(), z = 0.25 - 2 * r(); for (let j = 0; j < 3; j++) { d.position.set(x, y + j - 1, z); d.rotation.z = 0.05; d.updateMatrix(); rain.setMatrixAt(i * 3 + j, d.matrix); } } Object.assign(rain, { frustumCulled: false, renderOrder: 6 }); s.scene.add(rain);
  let tilt = 0, pitch = 0;
  return {
    stage: s,
    set(m, dt, fresh) {
      const go = V * m.t + (m.won ? 0.5 * ease(m.since) * m.since : 0), z = -go, over = m.mode === 'perdu' ? ease(m.since / 0.9) : 0, rate = fresh ? 1 : 1 - Math.exp(-dt * 9), [l, h] = m.held;
      tilt += ((h ? 1 : 0) - (l ? 1 : 0) - tilt) * rate; pitch += ((l && h ? 1 : 0) - pitch) * rate;
      const x = m.x * U, y = m.y * U - 0.5 * over * over; drone.position.set(x, y, z); drone.rotation.set(-0.1 - 0.05 * pitch + 0.015 * Math.sin(m.t * 9), 0, -0.32 * tilt + 2.2 * over);
      s.ball.position.set(0, 0.0075, 0).applyEuler(drone.rotation).add(drone.position);
      rotors.forEach((q, i) => { const on = m.held[i] && m.live ? 1 : 0; q.w += ((over ? 0.15 : on ? 1.5 : 0.8) - q.w) * rate; q.g.rotation.y += (i ? -1 : 1) * q.w * 46 * dt; q.m.opacity = 0.05 + 0.1 * q.w; q.led.level.value = 0.6 + 1.1 * on; });
      for (const b of row) { const span = N * LEN, base = b.i * LEN; b.g.position.z = -(base + Math.ceil((go - 0.9 - base) / span) * span); }
      const near = row.filter((b) => b.g.position.z < z + 0.1).sort((a, b) => b.g.position.z - a.g.position.z); side.forEach((p, i) => { const b = near.find((q) => q.e === (i ? 1 : -1)); p.color.copy(b.c); p.position.set(b.e * (WALL - 0.16), 0.08, b.g.position.z); p.intensity = 0.34; });
      road.position.set(0, FLOOR, z - 3); wet.offset.y = ((go / 2.5) % 1); wires.position.z = -Math.floor(go / 1.1) * 1.1;
      let next = null; hoops.forEach((q, i) => { const c = m.marks[i], at = -V * c.at; q.g.position.set(c.x * U, c.y * U, at); const done = c.hit !== null, ago = done ? m.t - c.hitAt : 9, mine = !done && !next; if (mine) next = q; q.g.visible = ago > 0.25 || done; q.lit.level.value = done ? (c.hit ? 2 + 5 * Math.exp(-ago * 5) : 0.15) : mine ? 2 : 0.75; q.h.level.value = done ? (c.hit ? 0.45 * Math.exp(-ago * 4) : 0) : mine ? 0.1 + 0.03 * Math.sin(m.t * 7) : 0.05; q.g.scale.setScalar(1); });
      if (next) ringL.position.copy(next.g.position), ringL.color.copy(next.h.h.material.userData.c ?? ringL.color); ringL.intensity = next ? 0.16 : 0;
      beam.position.set(x, y - 0.01, z - 0.03); beam.target.position.set(x, y - 0.25, z - 1); key.position.set(x - 0.3, y + 0.6, z + 0.45); key.target.position.set(x, y, z); rain.position.set(x * 0.6, -((m.t * 2.6) % 1), z); rain.instanceMatrix.needsUpdate = false;
      const bad = m.t - m.badAt, sh = bad < 0.4 ? 0.01 * Math.exp(-bad * 9) * Math.sin(bad * 70) : 0;
      s.look(x * 0.8 + sh, clamp(y * 0.8 + 0.095, -0.5, 0.7), z + 0.4, x * 0.72, y * 0.72 + 0.02, z - 0.7, -0.05 * tilt);
    },
  };
}
