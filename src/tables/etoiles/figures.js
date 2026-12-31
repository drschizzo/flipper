// Les corbeaux du champ de blé, et le grand tournesol.
import * as THREE from 'three/webgpu';
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 22, 16).scale(sx, sy, sz).translate(x, y, z);
const rod = (a, b, r0, r1 = r0) => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), 10);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray());
};
export const figures = {
  prey(s, g, i) {
    const coat = s.mat(['#141a34', '#1c2348', '#10142a', '#232a52', '#181c38'][i % 5], { rough: 0.22 }), beak = s.mat('#e0a21c', { rough: 0.3 });
    s.add(ball(0, 0.0185, 0, 0.0088, 1.55, 0.9, 0.9), coat, g);
    s.add(ball(0.0128, 0.0275, 0, 0.0061), coat, g);
    s.add(rod([0.0172, 0.0275, 0], [0.0275, 0.0255, 0], 0.0025, 0.0004), beak, g);
    s.add(rod([-0.01, 0.018, 0], [-0.0255, 0.0135, 0], 0.0044, 0.0018).scale(1, 1, 1.2), coat, g);
    for (const z of [-1, 1]) { s.add(ball(0.0152, 0.0295, z * 0.0045, 0.0013), s.ivory, g); s.add(rod([0.001, 0.012, z * 0.0035], [0.003, 0.0006, z * 0.0045], 0.0011), beak, g); }
    const wings = [-1, 1].map((z) => { const w = s.group(new THREE.Vector3(0.001, 0.023, z * 0.0058), g); for (let k = 0; k < 4; k++) s.add(rod([0.003 - k * 0.0025, 0, 0], [-0.004 - k * 0.0042, 0.0005, z * (0.019 - k * 0.0032)], 0.0034, 0.0014).scale(1, 0.45, 1), coat, w); return { w, z }; });
    return (t) => { const b = Math.sin(t * 15 + i); wings.forEach(({ w, z }) => (w.rotation.x = -z * (0.45 + 0.7 * b))); g.position.y += 0.004 + 0.0035 * Math.sin(t * 15 + i + 2); };
  },
  colossus(s, g) {
    const leaf = s.mat('#2f7a3c', { rough: 0.35 }), gold = [s.mat('#ffc81e', { rough: 0.25 }), s.mat('#e8960e', { rough: 0.25 })], seed = [s.mat('#5a2c10', { rough: 0.5 }), s.mat('#a8641c', { rough: 0.4 })];
    // Le vase, signé d'un trait bleu.
    s.add(new THREE.LatheGeometry([[0, 0], [0.0125, 0], [0.0175, 0.008], [0.0185, 0.016], [0.0145, 0.0245], [0.0105, 0.0285], [0.0125, 0.031], [0.0098, 0.031]].map(([r, y]) => new THREE.Vector2(r, y)), 40), s.mat('#f0c24a', { rough: 0.15 }), g);
    s.add(new THREE.TorusGeometry(0.0184, 0.0011, 8, 44).rotateX(Math.PI / 2).translate(0, 0.0165, 0), s.mat('#1d3f9c', { rough: 0.2 }), g);
    const stem = s.group(new THREE.Vector3(0, 0.029, 0), g);
    s.add(rod([0, -0.004, 0], [0, 0.026, 0.002], 0.0032, 0.0024), leaf, stem);
    const leaves = [-1, 1].map((m) => { const l = s.group(new THREE.Vector3(0, 0.008, 0), stem); s.add(ball(m * 0.0135, 0.003, 0.001, 0.0095, 1.45, 0.24, 0.8), leaf, l); return { l, m }; });
    const head = s.group(new THREE.Vector3(0, 0.032, 0.004), stem);
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 16; i++) { const a = ((i + ring / 2) / 16) * Math.PI * 2; s.add(ball(0, 0, 0, 0.0074, 0.42, 1.3, 0.3).translate(0, 0.0215 - ring * 0.0025, ring * 0.0026).rotateZ(a), gold[ring ? 0 : 1], head); }
    s.add(ball(0, 0, 0.0022, 0.0148, 1, 1, 0.42), seed[0], head);
    for (let i = 0; i < 48; i++) { const r = 0.0136 * Math.sqrt((i + 0.5) / 48), a = i * 2.39996; s.add(ball(r * Math.cos(a), r * Math.sin(a), 0.0022 + 0.0062 * Math.sqrt(1 - (r / 0.0152) ** 2), 0.00115), seed[i % 2], head); }
    const eyes = [-1, 1].map((m) => { const e = s.group(new THREE.Vector3(m * 0.0056, 0.0032, 0.0078), head); s.add(ball(0, 0, 0, 0.0031), s.ivory, e); s.add(ball(0, 0, 0.0024, 0.0014), s.dark, e); return e; });
    return (t, pain) => {
      stem.rotation.z = 0.12 * Math.sin(t * 1.7) + 0.35 * pain * Math.sin(t * 34);
      head.rotation.set(0.12 * Math.sin(t * 2.3) - 0.5 * pain, 0.22 * Math.sin(t * 1.1), 0.08 * Math.sin(t * 1.4));
      leaves.forEach(({ l, m }) => (l.rotation.z = m * (0.35 + 0.35 * Math.sin(t * 3 + m) + 0.8 * pain)));
      eyes.forEach((e) => e.scale.set(1, pain > 0.2 || t % 3.7 < 0.12 ? 0.2 : 1, 1));
    };
  },
  look: { gun: '#1d3f9c', mirror: [[0.25, 0.55, 1.6], [1.6, 1.0, 0.2]] },
};
