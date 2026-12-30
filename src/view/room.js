// La salle : pénombre, parquet, plafonniers (ceux du calcul de lumière), et les lueurs floues des machines voisines.
// Elle donne son fond à l'image, et ses reflets à l'acier et au vernis.
import * as THREE from 'three/webgpu';
import { Fn, abs, float, length, max, mix, normalize, positionLocal, positionWorld, pow, smoothstep, texture, uv, vec2, vec3 } from 'three/tsl';
import { AXIS } from '../kit/cabinet.js';
import { timber } from './bakery.js';

const SIGNS = [
  [-2.3, 0.35, -1.9, 0x35d0c0, 0.62], [2.3, 0.35, -1.9, 0xff8a3c, 0.62], [3.0, 0.4, 0.2, 0xff4060, 0.6], [-3.0, 0.4, 0.2, 0x5a7dff, 0.6],
  [0.4, 1.1, 3.1, 0xffc070, 0.6], [-1.2, 1.5, 3.0, 0xffa050, 0.35], [-1.35, 0.3, -2.9, 0xffb050, 0.55], [1.5, 0.3, -2.9, 0xb060ff, 0.55],
];
/** `dusk` : 0, le salon ouvert ; 1, la nuit, plafonniers éteints. */
export function buildRoom(LAMPS, dusk = float(0)) {
  const g = new THREE.Group();
  const dome = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide });
  dome.colorNode = Fn(() => {
    const d = normalize(positionLocal);
    const wall = mix(vec3(0.012, 0.01, 0.012), vec3(0.055, 0.04, 0.045), smoothstep(-0.25, 0.25, d.y));
    return mix(wall, vec3(0.02, 0.018, 0.022), smoothstep(0.3, 0.9, d.y)).mul(mix(vec3(1), vec3(0.3, 0.4, 1), dusk));
  })();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(7, 48, 24), dome));
  // Parquet, volontairement un peu flou : le regard est sur la table.
  const floor = new THREE.MeshBasicNodeMaterial();
  floor.colorNode = Fn(() => {
    const p = positionWorld.xz.toVar();
    const plank = p.x.div(0.13).floor();
    const t = texture(timber(), vec2(p.y.mul(0.42).add(plank.mul(0.37)), p.x.mul(1.6).add(plank.mul(0.21)))).bias(1.6);
    const gap = smoothstep(0.02, 0.07, p.x.div(0.13).fract()).mul(smoothstep(0.98, 0.93, p.x.div(0.13).fract()));
    const wood = vec3(0.2, 0.085, 0.035).mul(t.r.mul(1.1).add(0.1)).mul(gap.mul(0.75).add(0.25));
    // Nappe de lumière des plafonniers, coupée par l'ombre du meuble ; taches de couleur des enseignes.
    const box = max(abs(p.x.sub(0.02)).sub(0.33), abs(p.y.add(0.66)).sub(0.8));
    const shadow = smoothstep(-0.02, 0.75, box).mul(0.93).add(0.07);
    const light = vec3(1, 0.8, 0.58).mul(pow(smoothstep(3.6, 0, length(p.sub(vec2(0, -0.4)))), 1.7)).mul(0.62).toVar();
    for (const [x, , z, c, s] of SIGNS) {
      const k = new THREE.Color(c);
      light.addAssign(vec3(k.r, k.g, k.b).mul(s).mul(0.5).div(length(p.sub(vec2(x * 0.88, z * 0.88))).pow(2).mul(5).add(0.5)));
    }
    return wood.mul(light).mul(shadow).mul(mix(vec3(1), vec3(0.2, 0.34, 0.95), dusk));
  })();
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2).translate(0, -0.86, 0), floor));
  for (const l of LAMPS.room) {
    const u = new THREE.Vector3(l.u[0], l.u[2], -l.u[1]), v = new THREE.Vector3(l.v[0], l.v[2], -l.v[1]);
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    m.colorNode = Fn(() => {
      const q = abs(uv().sub(0.5)).mul(2);
      const soft = smoothstep(1, 0.9, q.x).mul(smoothstep(1, 0.75, q.y));
      return vec3(...l.color).mul(l.power * 1.25).mul(soft.mul(0.95).add(0.05)).mul(mix(vec3(1), vec3(0.01, 0.016, 0.034), dusk));
    })();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
    mesh.userData.ceiling = true;
    mesh.matrixAutoUpdate = false;
    mesh.matrix.makeBasis(u, v, u.clone().cross(v).normalize()).setPosition(l.at[0] - AXIS, l.at[2], -l.at[1]);
    g.add(mesh);
  }
  for (const [x, y, z, c, s] of SIGNS) {
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false });
    const k = new THREE.Color(c);
    m.colorNode = vec3(k.r, k.g, k.b).mul(2.2);
    m.opacityNode = Fn(() => { const q = abs(uv().sub(0.5)).mul(2); return smoothstep(1.0, 0.0, length(q)).pow(1.6).mul(0.6); })();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(s * 1.15, s), m);
    p.position.set(x, y, z);
    p.lookAt(0, 0.4, -0.5);
    g.add(p);
  }
  return g;
}
