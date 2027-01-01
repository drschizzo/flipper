// Ce qui entoure la table : un panneau de bois peint au pochoir à son motif, dans la pénombre et à peine
// hors du point net. Deux photos par table, prises d'avance depuis l'œil du joueur (`tools/decor.mjs`) : éteint, puis éclairé
// par la seule table. Le jeu les mélange : rien de plus à dessiner, et la lumière déborde de la table quand on marque.
import * as THREE from 'three/webgpu';
import { Fn, positionWorld, smoothstep, texture, uniform, vec2, vec4 } from 'three/tsl';
import { frugal } from './regime.js';

export const PX = [1600, 900], EYE = [0.012, 1.06, 0.62], LOOK = [0.012, 0, -0.52], FOV = 74, GAIN = 4; // `GAIN` : photos éclaircies pour garder leurs nuances sur 8 bits
const shots = new Map();
/** Demande les photos d'une table ; à faire avant `nest`. */
export const fetchNest = (id) => {
  if (!shots.has(id)) shots.set(id, Promise.all(['eteint', 'allume'].map(async (n) => {
    const img = new Image(); img.src = `decors/${id}-${n}.webp`; await img.decode();
    if (!frugal) return img;
    const c = Object.assign(document.createElement('canvas'), { width: img.width / 2, height: img.height / 2 }); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  })).then((pair) => { shots.set(id, pair); return pair; }));
  return shots.get(id);
};
/** Le sol à poser sous la table, et l'éclat de la table sur lui. */
export function nest(id) {
  const maps = shots.get(id).map((img) => Object.assign(new THREE.Texture(img), { colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4, needsUpdate: true }));
  shots.delete(id);
  const camera = new THREE.PerspectiveCamera(FOV, PX[0] / PX[1], 0.05, 12);
  camera.coordinateSystem = THREE.WebGPUCoordinateSystem; camera.updateProjectionMatrix();
  camera.position.set(...EYE); camera.lookAt(...LOOK); camera.updateMatrixWorld();
  const eye = uniform(camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse)), level = uniform(1), m = new THREE.MeshBasicNodeMaterial();
  m.colorNode = Fn(() => {
    const p = eye.mul(vec4(positionWorld, 1)), at = vec2(p.x.div(p.w).mul(0.5).add(0.5), p.y.div(p.w).mul(0.5).add(0.5)).toVar(), q = at.sub(0.5).abs().mul(2);
    const edge = smoothstep(1, 0.8, q.x).mul(smoothstep(1, 0.84, q.y)).mul(smoothstep(-0.05, 0.05, p.w));
    return texture(maps[0], at).rgb.add(texture(maps[1], at).rgb.mul(level)).mul(1 / GAIN).mul(edge);
  })();
  return { floor: new THREE.Mesh(new THREE.PlaneGeometry(7, 7).rotateX(-Math.PI / 2).translate(0, -0.12, -1), m), level };
}
