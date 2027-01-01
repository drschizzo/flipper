// Côté page de `tools/objets.mjs` : les objets du salon, photographiés une fois pour toutes. Un millimètre = `PX` points.
import * as THREE from 'three/webgpu';
import { useBakery } from '../src/view/bakery.js';

const PX = 4;
export async function shoot() {
  const renderer = new THREE.WebGPURenderer({ antialias: true, alpha: true });
  await renderer.init(); useBakery(renderer);
  renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.75;
  const out = {}, V3 = (...a) => new THREE.Vector3(...a);
  const take = async (scene, camera, w, h, q = 0.9) => {
    renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    for (let i = 0; i < 3; i++) { renderer.render(scene, camera); await new Promise((r) => setTimeout(r, 400)); }
    renderer.render(scene, camera);
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); c.getContext('2d').drawImage(renderer.domElement, 0, 0);
    // Même pellicule que le jeu (main.js) : un peu plus de couleur, un peu plus de contraste.
    const g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data, lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), sr = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const p = [0, 1, 2].map((k) => lin(d[i + k] / 255)), l = 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]; for (let k = 0; k < 3; k++) { const v = Math.max(0, Math.min(1, l + (p[k] - l) * 1.22)), t = v * v * (3 - 2 * v); d[i + k] = 255 * sr(v + (t - v) * 0.6); } }
    g.putImageData(im, 0, 0);
    return q ? c.toDataURL('image/webp', q) : c;
  };
  const probe = new THREE.PMREMGenerator(renderer);
  // ── Le petit atelier : mêmes reflets, une lampe chaude en haut à gauche, une froide à droite.
  const hall = new THREE.Scene(), panel = (w, h, color, k, at) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicNodeMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...at); m.lookAt(0, 0, 0); hall.add(m); };
  hall.add(new THREE.Mesh(new THREE.BoxGeometry(12, 12, 12), new THREE.MeshBasicNodeMaterial({ color: 0x54483e, side: THREE.BackSide })));
  panel(3.4, 2, 0xffdcae, 9, [-3.2, 4, 3.4]); panel(0.8, 5, 0xbfd0f2, 3, [5, 0.5, 1.5]); panel(9, 3, 0xb5622a, 0.9, [0, -5, 1]); panel(7, 0.5, 0xffc27a, 5, [0, 1.6, -5]); panel(1.2, 1.2, 0xffb869, 12, [-4.6, -1.6, 2]);
  const light = probe.fromScene(hall, 0.01, 0.1, 30, { size: 256 });
  // La bille est un miroir : un ciel clair, un horizon noir, un sol chaud, comme au-dessus d'un plateau.
  const dome = new THREE.Scene(), sky = new THREE.SphereGeometry(8, 64, 64), tone = new Float32Array(sky.attributes.position.count * 3);
  for (let i = 0; i < tone.length / 3; i++) { const h = sky.attributes.position.getY(i) / 8, up = THREE.MathUtils.smoothstep(h, 0.08, 0.75), low = THREE.MathUtils.smoothstep(-h, 0.1, 0.8); tone.set([0.02 + 1.5 * up + 0.62 * low, 0.018 + 1.48 * up + 0.3 * low, 0.016 + 1.5 * up + 0.13 * low], 3 * i); }
  sky.setAttribute('color', new THREE.BufferAttribute(tone, 3)); dome.add(new THREE.Mesh(sky, new THREE.MeshBasicNodeMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const p of hall.children.filter((q) => q.geometry.type === 'PlaneGeometry').slice(0, 2)) dome.add(p.clone());
  const mirror = probe.fromScene(dome, 0, 0.1, 30, { size: 512 });
  const studio = (k) => { const s = new THREE.Scene(); s.environment = light.texture; s.environmentIntensity = k; const a = new THREE.DirectionalLight(0xffe2bd, 1.7), b = new THREE.DirectionalLight(0xa9bfe8, 0.5); a.position.set(-60, 90, 110); b.position.set(120, -20, 40); s.add(a, b); return s; };
  const metal = (color, roughness = 0.2) => new THREE.MeshStandardNodeMaterial({ color, metalness: 1, roughness }), paint = (color) => new THREE.MeshPhysicalNodeMaterial({ color, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12 });
  const YAW = 0.12;
  /** Photographie `list` ([géométrie, matière]…) ; `w` × `h` en millimètres, centrés sur l'origine. */
  const still = async (name, list, w, h, yaw = YAW, pitch = 0, k = 0.9, env = null) => {
    const s = studio(k), c = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 1, 600); for (const [q, m] of list) s.add(new THREE.Mesh(q, m));
    if (env) s.environment = env.texture;
    c.position.set(300 * Math.sin(yaw) * Math.cos(pitch), 300 * Math.sin(pitch), 300 * Math.cos(yaw) * Math.cos(pitch)); c.lookAt(0, 0, 0); out[name] = await take(s, c, w * PX, h * PX);
  };
  const wire = (pts, r, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)), closed, 'catmullrom', 0.1), 90, r, 14, closed), red = paint(0xa81509), steel = metal(0xc9c6c0, 0.16), nickel = metal(0xb9b2a4, 0.26), black = new THREE.MeshStandardNodeMaterial({ color: 0x15110f, roughness: 0.55 });
  await still('bille', [[new THREE.SphereGeometry(12.6, 64, 48), metal(0xf2f2f2, 0.04)]], 28, 28, YAW, 0, 1, mirror);
  await still('butee', [[wire([[-17, 0, 14], [-15, -1, 8], [0, -1.5, 3], [15, -1, 8], [17, 0, 14]], 1), steel], [new THREE.CylinderGeometry(2.1, 2.1, 5, 20).translate(17, 0, 14), nickel], [new THREE.CylinderGeometry(2.1, 2.1, 5, 20).translate(-17, 0, 14), nickel]], 48, 12, YAW, 0.25, 1, mirror);
  // Voyant : bague de métal, lentille moulée en rayons.
  const lens = new THREE.LatheGeometry([[7, 0.8], [6.5, 1.1], [6, 1.45], [5.5, 1.75], [5, 2.05], [4.5, 2.3], [4, 2.5], [3.5, 2.66], [3, 2.8], [2.5, 2.9], [2, 2.98], [1.5, 3.04], [1, 3.08], [0.5, 3.1], [0, 3.1]].map((p) => new THREE.Vector2(...p)), 64).rotateX(Math.PI / 2), n = lens.attributes.position;
  for (let i = 0; i < n.count; i++) { const x = n.getX(i), y = n.getY(i), r = Math.hypot(x, y); n.setZ(i, n.getZ(i) + 0.42 * Math.cos(Math.atan2(y, x) * 16) * Math.min(1, r / 3) + 0.3 * Math.cos(r * 2.4)); }
  lens.computeVertexNormals();
  const bezel = new THREE.LatheGeometry([[9.1, 0], [9, 1], [8.6, 1.8], [8.1, 2.2], [7.7, 2.3], [7.3, 2.1], [7, 1.6], [6.9, 0]].map((p) => new THREE.Vector2(...p)), 72).rotateX(Math.PI / 2);
  await still('bague', [[bezel, metal(0xc8a566, 0.25)], [new THREE.CircleGeometry(7.1, 48), black]], 22, 22, 0.1, 0.1);
  await still('lentille', [[lens, new THREE.MeshPhysicalNodeMaterial({ color: 0xffffff, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 })]], 22, 22, 0.1, 0.1);
  // Lance-bille : la tige (bout de caoutchouc en haut, pommeau en bas), son ressort, sa platine.
  const lathe = (pts) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(60), 64);
  await still('tige', [[new THREE.CylinderGeometry(2.5, 2.5, 104, 28), steel], [lathe([[3.2, 43], [4.6, 44], [4.7, 47], [4.6, 51], [3.4, 52.6], [0.01, 53]]), black], [new THREE.CylinderGeometry(5.4, 5.4, 1.4, 36).translate(0, 42, 0), nickel], [lathe([[2.5, -41], [4, -42], [4.6, -44], [7.6, -46], [9.4, -50], [9.2, -54], [6.8, -57.4], [3, -58.9], [0, -59.2]].reverse()), red]], 24, 122, YAW, 0, 0.9, mirror);
  const coil = []; for (let i = 0; i <= 420; i++) { const a = (i / 420) * 11 * 2 * Math.PI; coil.push(V3(5.6 * Math.cos(a), -20 + (40 * i) / 420, 5.6 * Math.sin(a))); }
  await still('ressort', [[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 900, 0.85, 10), steel]], 24, 42, YAW, 0, 1, mirror);
  const round = (w, h, r) => { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, 1.5 * Math.PI); s.absarc(a, -b, r, 1.5 * Math.PI, 2 * Math.PI); return s; }, slab = (s, d, bev) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 5, curveSegments: 16 });
  const screw = (x, y, a, r = 2.3) => [[new THREE.SphereGeometry(r, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1).rotateX(Math.PI / 2).translate(x, y, 2.2), nickel], [new THREE.BoxGeometry(r * 1.9, 0.55, 0.5).rotateZ(a).translate(x, y, 2.2 + r * 0.4), black]];
  await still('platine', [[slab(round(44, 13, 3), 1.6, 0.5), nickel], ...screw(-17, 0, 0.6), ...screw(17, 0, 1.9), [new THREE.TorusGeometry(4.6, 1.2, 14, 40).translate(0, 0, 2.2), steel]], 48, 16, 0.12, 0.12, 1, mirror);
  // Plaque émaillée, blanche : le salon la teinte. Ses vis à part, pour rester en métal.
  await still('plaque', [[slab(round(150, 40, 6), 2, 1.3), paint(0xffffff)]], 154, 44, 0.02, 0.05);
  await still('vis', screw(0, 0, 0.7), 8, 8, 0.02, 0.05);
  return out;
}
