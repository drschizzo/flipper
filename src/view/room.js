// La salle : pénombre, machines voisines, plafonniers (ceux du calcul de lumière), et les lueurs floues des machines voisines.
// Elle donne son fond à l'image, et ses reflets à l'acier et au vernis.
import * as THREE from 'three/webgpu';
import { Fn, abs, float, length, max, mix, normalize, positionLocal, positionWorld, pow, smoothstep, texture, uv, vec2, vec3 } from 'three/tsl';
import { tone3 } from './materials.js';
import { AXIS } from '../kit/cabinet.js';

const SIGNS = [
  [-2.3, 0.35, -1.9, 0x35d0c0, 0.62], [2.3, 0.35, -1.9, 0xff8a3c, 0.62], [3.0, 0.4, 0.2, 0xff4060, 0.6], [-3.0, 0.4, 0.2, 0x5a7dff, 0.6],
  [0.4, 1.1, 3.1, 0xffc070, 0.6], [-1.2, 1.5, 3.0, 0xffa050, 0.35], [-1.35, 0.3, -2.9, 0xffb050, 0.55], [1.5, 0.3, -2.9, 0xb060ff, 0.55],
];
let photo = null;
const neighbours = () => (photo ??= Object.assign(new THREE.TextureLoader().load('salle/voisines.jpg'), { colorSpace: THREE.SRGBColorSpace }));
/** Attendue avant la première image : les reflets la photographient. */
export const roomReady = () => new Promise((ok) => { const t = neighbours(), wait = () => (t.image?.complete ? ok() : setTimeout(wait, 20)); wait(); });
/** `dusk` : 0, le salon ouvert ; 1, la nuit, plafonniers éteints. */
export function buildRoom(LAMPS, dusk = float(0), nest = null) {
  const g = new THREE.Group();
  const dome = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide });
  dome.colorNode = Fn(() => {
    const d = normalize(positionLocal);
    const wall = mix(vec3(0.012, 0.01, 0.012), vec3(0.055, 0.04, 0.045), smoothstep(-0.25, 0.25, d.y));
    return mix(wall, vec3(0.02, 0.018, 0.022), smoothstep(0.3, 0.9, d.y)).mul(mix(vec3(1), vec3(0.3, 0.4, 1), dusk)).mul(nest ? 0.08 : 1);
  })();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(7, 48, 24), dome));
  // La salle d'arcade autour : nos propres tables photographiées de haut, hors du point net, comme sur une vraie photo.
  const floor = new THREE.MeshBasicNodeMaterial();
  floor.colorNode = Fn(() => {
    const c = texture(neighbours(), uv()).rgb, edge = abs(uv().sub(0.5)).mul(2), fade = smoothstep(1, 0.72, edge.x).mul(smoothstep(1, 0.8, edge.y));
    return mix(vec3(0.004, 0.0035, 0.004), c.mul(c.mul(0.9).add(0.55)), fade).mul(mix(vec3(1), vec3(0.42, 0.55, 1), dusk));
  })();
  g.add(nest?.floor ?? new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.2).rotateX(-Math.PI / 2).translate(0, -0.12, -0.6), floor)); // `nest` : la table est encastrée dans la machine (view/nid.js)
  const under = new THREE.MeshBasicNodeMaterial({ color: 0x050405 });
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2).translate(0, -0.13, 0), under));
  for (const l of LAMPS.room) {
    const u = new THREE.Vector3(l.u[0], l.u[2], -l.u[1]), v = new THREE.Vector3(l.v[0], l.v[2], -l.v[1]);
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }), glow = tone3(l.color.map((c) => c * l.power * 1.25));
    m.colorNode = Fn(() => {
      const q = abs(uv().sub(0.5)).mul(2);
      const soft = smoothstep(1, 0.9, q.x).mul(smoothstep(1, 0.75, q.y));
      return glow.mul(soft.mul(0.95).add(0.05)).mul(mix(vec3(1), vec3(0.01, 0.016, 0.034), dusk));
    })();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
    mesh.userData.ceiling = true;
    mesh.matrixAutoUpdate = false;
    mesh.matrix.makeBasis(u, v, u.clone().cross(v).normalize()).setPosition(l.at[0] - AXIS, l.at[2], -l.at[1]);
    g.add(mesh);
  }
  for (const [x, y, z, c, s] of nest ? [] : SIGNS) {
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false });
    const k = new THREE.Color(c);
    m.colorNode = tone3([k.r * 2.2, k.g * 2.2, k.b * 2.2]);
    m.opacityNode = Fn(() => { const q = abs(uv().sub(0.5)).mul(2); return smoothstep(1.0, 0.0, length(q)).pow(1.6).mul(0.6); })();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(s * 1.15, s), m);
    p.position.set(x, y, z);
    p.lookAt(0, 0.4, -0.5);
    g.add(p);
  }
  return g;
}
