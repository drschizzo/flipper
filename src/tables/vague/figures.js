// Les pluviers de l'écume, et le daruma de laque rouge.
import * as THREE from 'three/webgpu';
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 24, 18).scale(sx, sy, sz).translate(x, y, z);
const rod = (a, b, r0, r1 = r0) => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), 10);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray());
};
export const figures = {
  prey(s, g, i) {
    const white = s.mat('#f6efdc', { rough: 0.3 }), cap = s.mat(['#12305a', '#2f6496', '#12305a', '#a8231a', '#2f6496'][i % 5], { rough: 0.22 }), beak = s.mat('#d8902c', { rough: 0.3 });
    s.add(ball(0, 0.0165, 0, 0.0102, 1.2, 0.98, 1), white, g);
    s.add(ball(-0.0014, 0.0195, 0, 0.0098, 1.2, 0.86, 0.98), cap, g);
    s.add(ball(0.0098, 0.0245, 0, 0.0066), white, g); s.add(ball(0.0088, 0.0267, 0, 0.0063, 1, 0.86, 1), cap, g);
    s.add(rod([0.0152, 0.0245, 0], [0.0222, 0.0232, 0], 0.0017, 0.0004), beak, g); s.add(rod([-0.0105, 0.0185, 0], [-0.0205, 0.0215, 0], 0.0036, 0.0015), cap, g);
    for (const z of [-1, 1]) s.add(ball(0.0132, 0.0252, z * 0.0048, 0.0013), s.dark, g);
    const legs = [-1, 1].map((z) => { const l = s.group(new THREE.Vector3(0, 0.009, z * 0.0036), g); s.add(rod([0, 0, 0], [0.001, -0.0085, 0], 0.001), beak, l); s.add(rod([0.001, -0.0085, 0], [0.005, -0.0085, 0], 0.0009, 0.0006), beak, l); return l; });
    const wings = [-1, 1].map((z) => { const w = s.group(new THREE.Vector3(0.001, 0.0205, z * 0.0088), g); s.add(ball(-0.004, -0.001, z * 0.0022, 0.0076, 1.35, 0.72, 0.36), cap, w); s.add(ball(-0.0088, -0.0024, z * 0.0026, 0.0042, 1.6, 0.6, 0.4), white, w); return { w, z }; });
    return (t) => { legs.forEach((l, k) => (l.rotation.z = 0.7 * Math.sin(t * 24 + k * Math.PI))); wings.forEach(({ w, z }) => (w.rotation.x = -z * (0.12 + 0.3 * Math.max(0, Math.sin(t * 9 + i))))); g.position.y += 0.002 * Math.abs(Math.sin(t * 12)); };
  },
  colossus(s, g) {
    const red = s.mat('#b0241a', { rough: 0.14 }), gold = s.brass, face = s.mat('#f0d8b4', { rough: 0.3 }), ink = s.mat('#16120f', { rough: 0.3 });
    const body = s.group(new THREE.Vector3(0, 0, 0), g);
    s.add(new THREE.LatheGeometry([[0, 0], [0.011, 0.0004], [0.019, 0.004], [0.0245, 0.013], [0.0258, 0.024], [0.0245, 0.038], [0.021, 0.051], [0.0155, 0.061], [0.008, 0.0672], [0, 0.069]].map(([r, y]) => new THREE.Vector2(r, y)), 48), red, body);
    s.add(ball(0, 0.0445, 0.0075, 0.0165, 1, 0.92, 1.0), face, body);
    // Le capuchon passe par-dessus le visage : un bourrelet de laque et son filet d'or.
    s.add(new THREE.TorusGeometry(0.0162, 0.0026, 12, 48).scale(1, 0.95, 1).rotateX(-0.12).translate(0, 0.0445, 0.0155), red, body); s.add(new THREE.TorusGeometry(0.0142, 0.0011, 8, 48).scale(1, 0.94, 1).rotateX(-0.12).translate(0, 0.0445, 0.0178), gold, body);
    const eyes = [-1, 1].map((m) => { const e = s.group(new THREE.Vector3(m * 0.0057, 0.0468, 0.0222), body); s.add(ball(0, 0, 0, 0.0044, 1, 1, 0.5), s.ivory, e); s.add(ball(0, 0, 0.0018, 0.0021, 1, 1, 0.5), ink, e); return e; });
    for (const m of [-1, 1]) { for (let k = 0; k < 3; k++) s.add(rod([m * (0.002 + k * 0.0032), 0.0522 + k * 0.0009, 0.0226 - k * 0.0013], [m * (0.0056 + k * 0.0032), 0.0541 - k * 0.0008, 0.0216 - k * 0.0022], 0.0015, 0.0011), ink, body); for (let k = 0; k < 2; k++) s.add(rod([m * 0.0018, 0.0398, 0.0232], [m * (0.0098 - k * 0.002), 0.0372 - k * 0.0032, 0.0192 + k * 0.001], 0.0013, 0.0005), ink, body); }
    s.add(ball(0, 0.0428, 0.0238, 0.0021, 1, 1.2, 0.8), face, body); s.add(rod([-0.0034, 0.0362, 0.0226], [0.0034, 0.0362, 0.0226], 0.001), red, body);
    // Volutes d'or sur le ventre.
    for (const m of [-1, 1]) for (let k = 0; k < 2; k++) s.add(new THREE.TorusGeometry(0.0046 - k * 0.0021, 0.0009, 7, 26, 4.4).rotateZ(m > 0 ? 0.6 : 1.3).rotateY(m * 0.42).translate(m * 0.0102, 0.0195, 0.0232), gold, body);
    s.add(new THREE.CylinderGeometry(0.0009, 0.0009, 0.016, 8).rotateZ(Math.PI / 2).translate(0, 0.0205, 0.0262), gold, body);
    return (t, pain) => {
      // Un culbuto : il penche, revient, ne tombe jamais.
      const a = 0.1 * Math.sin(t * 2.2) + 0.55 * pain * Math.sin(t * 13);
      body.rotation.set(0.05 * Math.sin(t * 1.7) - 0.25 * pain, 0.16 * Math.sin(t * 0.9), a); body.position.set(-a * 0.02, 0, 0);
      eyes.forEach((e) => e.scale.set(1, t % 4.1 < 0.1 ? 0.15 : 1 + 0.25 * pain, 1));
    };
  },
  look: { gun: '#12305a', mirror: [[0.3, 0.9, 1.5], [1.6, 0.4, 0.2]], claw: ['#a8482c', '#f0c8a0'] },
};
