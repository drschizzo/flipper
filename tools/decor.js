// Côté page de `tools/decor.mjs` : le tour de chaque table, un panneau de bois peint au pochoir à son motif, photographié deux fois
// depuis l'œil du joueur (dans la pénombre, puis éclairé par la seule table). Chaque photo est la moyenne de dizaines de prises, l'œil
// et la lampe un peu déplacés : d'où le léger flou d'objectif et les ombres douces, impossibles en jouant.
import * as THREE from 'three/webgpu';
import { float, texture } from 'three/tsl';
import { noise, paints } from '../src/view/guts-matter.js';
import { EYE, FOV, GAIN, LOOK, PX } from '../src/view/nid.js';
import { POCHOIRS } from './pochoirs.js';

const DEEP = -0.17, SPAN = 3.6, BACK = -2.5, DENS = 850, SIZE = 0.8, SHOTS = 48, MEAN = 0.0078; // (m) ; (points/m) ; taille des motifs ; clarté moyenne, la même partout
const mix = (a, b, k) => `#${new THREE.Color().lerpColors(new THREE.Color(a), new THREE.Color(b), k).getHexString()}`;

/** La peinture : fond, motif des deux côtés, puis l'usure. */
function paint(id, ink) {
  let seed = 7; for (const k of id) seed = (seed * 31 + k.charCodeAt(0)) % 99991;
  const r = noise(seed + 11), W = Math.round(SPAN * DENS), H = Math.round((1 - BACK) * DENS), c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d');
  const cool = ink[Object.keys(ink).find((k) => !['creme', 'nuit', 'or', 'rouge'].includes(k)) ?? 'rouge'], o = mix(ink.nuit, cool, 0.16), tones = { o, a: mix(o, cool, 0.5), b: mix(o, ink.rouge, 0.46), c: mix(o, ink.or ?? ink.creme, 0.34) };
  g.fillStyle = o; g.fillRect(0, 0, W, H);
  for (const s of [-1, 1]) { g.save(); g.beginPath(); g.rect(s < 0 ? 0 : W / 2, 0, W / 2, H); g.clip(); g.transform(s * DENS * SIZE, 0, 0, -DENS * SIZE, W / 2 + s * 0.33 * DENS, (0.22 - BACK) * DENS); POCHOIRS[id](g, tones); g.restore(); }
  // Usure : rayures où le bois revient, poussière dans les creux.
  for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, l = 20 + 160 * r() ** 3, t = r() * 6.3; g.strokeStyle = r() < 0.4 ? 'rgba(206,164,112,.16)' : 'rgba(0,0,0,.2)'; g.lineWidth = 0.6 + 1.6 * r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * Math.cos(t) * 0.5 + 9 * r(), y + l * Math.sin(t) * 0.5, x + l * Math.cos(t), y + l * Math.sin(t)); g.stroke(); }
  for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H, q = 60 + 320 * r(), d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, `rgba(0,0,0,${0.05 + 0.13 * r()})`); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
  return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
}
function build(id, ink) {
  const scene = new THREE.Scene(), board = new THREE.PlaneGeometry(SPAN, 1 - BACK).rotateX(-Math.PI / 2).translate(0, DEEP, (1 + BACK) / 2), coat = new THREE.MeshPhysicalNodeMaterial({ map: paint(id, ink), bumpMap: paints().wood.bump, bumpScale: 0.4, roughness: 0.72, clearcoat: 0.06, clearcoatRoughness: 0.4 });
  const panel = new THREE.Mesh(board, coat); panel.receiveShadow = true;
  // Le meuble de la table, qu'on ne voit pas : il fait de l'ombre.
  const ghost = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 1.66).translate(0, -0.03, -0.62), new THREE.MeshBasicNodeMaterial({ colorWrite: false, depthWrite: false })); ghost.castShadow = true;
  const key = new THREE.SpotLight(0xffe0bd, 2.5, 9, 0.9, 1, 1.2), fill = new THREE.DirectionalLight(0xaebfe0, 0.1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow, { bias: -0.0004, normalBias: 0.002 }); key.shadow.camera.near = 0.5; key.shadow.camera.far = 6; key.target.position.set(0, DEEP, -0.5); fill.position.set(1, 2, 0.5);
  // La table : ses ampoules débordent par-dessus les rails.
  const table = [-1, 1].flatMap((s) => [0, 1, 2, 3, 4].map((i) => { const l = new THREE.PointLight(0xffb469, 0, 0.9, 1.5); l.position.set(s * 0.4, 0.06, 0.1 - i * 0.34); return l; }));
  scene.add(panel, ghost, key, key.target, fill, ...table);
  return { scene, key, fill, table };
}
let renderer = null;
export async function shoot(id, ink, shots = SHOTS) {
  if (!renderer) { renderer = new THREE.WebGPURenderer({ antialias: false }); await renderer.init(); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; }
  const { scene, key, fill, table } = build(id, ink), camera = new THREE.PerspectiveCamera(FOV, PX[0] / PX[1], 0.05, 12);
  const one = new THREE.RenderTarget(...PX, { type: THREE.HalfFloatType, samples: 4 }), sum = new THREE.RenderTarget(...PX, { type: THREE.FloatType, depthBuffer: false }), pile = new THREE.MeshBasicNodeMaterial({ blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true, depthTest: false, depthWrite: false }), quad = new THREE.QuadMesh(pile);
  pile.colorNode = texture(one.texture).rgb; pile.opacityNode = float(1);
  let even = 0;
  const expose = async (half = false) => {
    renderer.setRenderTarget(sum); renderer.setClearColor(0, 0); renderer.clear();
    for (let i = 0; i < shots; i++) {
      const t = i * 2.39996, q = Math.sqrt((i + 0.5) / shots), R = 0.015 * q; // spirale du tournesol : l'œil et la lampe balaient leur disque
      camera.position.set(EYE[0] + R * Math.cos(t), EYE[1], EYE[2] + R * Math.sin(t)); camera.lookAt(...LOOK); camera.updateMatrixWorld();
      key.position.set(-1.1 + 0.34 * q * Math.cos(t * 1.7), 1.9, 0.5 + 0.34 * q * Math.sin(t * 1.7));
      renderer.setRenderTarget(one); renderer.autoClear = true; renderer.render(scene, camera);
      renderer.setRenderTarget(sum); renderer.autoClear = false; quad.render(renderer); renderer.autoClear = true;
    }
    const px = await renderer.readRenderTargetPixelsAsync(sum, 0, 0, ...PX), c = Object.assign(document.createElement('canvas'), { width: PX[0], height: PX[1] }), g = c.getContext('2d'), im = g.createImageData(...PX), d = im.data;
    if (!even) { let t = 0, n = 0; for (let y = 300; y < 850; y += 5) for (let x = 200; x < 1400; x += 5) { const i = 4 * (y * PX[0] + x); t += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]; n++; } even = MEAN / (t / n / shots); }
    for (let i = 0; i < d.length; i += 4) { for (let k = 0; k < 3; k++) { const v = Math.min(1, (px[i + k] / shots) * GAIN * even), e = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; d[i + k] = 255 * e + Math.random() - 0.5; } d[i + 3] = 255; }
    g.putImageData(im, 0, 0);
    if (!half) return c.toDataURL('image/webp', 0.86);
    const small = Object.assign(document.createElement('canvas'), { width: PX[0] / 2, height: PX[1] / 2 }), t = small.getContext('2d'); t.imageSmoothingQuality = 'high'; t.drawImage(c, 0, 0, small.width, small.height);
    return small.toDataURL('image/webp', 0.86); // rien qu'une lueur : la moitié suffit
  };
  const out = { eteint: await expose() }, was = even;
  key.intensity = fill.intensity = 0; for (const l of table) l.intensity = 0.05;
  out.allume = await expose(true); out.clarte = was;
  renderer.setRenderTarget(null); scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); }); key.shadow.dispose?.(); one.dispose(); sum.dispose();
  return out;
}
