// Le compteur, un vrai bloc de flipper électromécanique. Tôle laquée et vissée, neuf tambours derrière leur vitre,
// éclairés par des ampoules cachées sous la tôle, et un verre dépoli où un projecteur affiche les annonces. Il a sa scène, ses lampes,
// et reflète la machine qui l'entoure ; il n'est redessiné que lorsqu'il bouge. Une unité = un point de l'afficheur.
import * as THREE from 'three/webgpu';
import { Fn, abs, agxToneMapping, attribute, cameraPosition, clamp, dot, float, fract, length, max, min, mix, normalWorld, normalize, pmremTexture, positionLocal, positionWorld, reflect, renderOutput, screenCoordinate, screenUV, sin, smoothstep, texture, uniform, uniformArray, uv, vec2, vec3, vec4 } from 'three/tsl';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { surface } from './bakery.js';
import { glyphs } from './lettres.js';
import { atOnce } from './warm.js';

const N = 9, BODY = [164, 63], REEL = { y: 15.5, w: 139, h: 19.5, r: 1.6 }, GLASS = { y: -13.2, w: 148, h: 27.5, r: 2.2 };
const R = 22, PITCH = 17, WIDE = 13.4, FRONT = -3.6; // tambour : rayon, hauteur d'un chiffre, largeur ; recul de son point le plus proche
const SIDE = 9, TOP = 15, FOOT = 9; // marge de l'image autour du bloc
export const SIZE = [BODY[0] + 2 * SIDE, BODY[1] + TOP + FOOT];

const path = (w, h, r, y = 0, Kind = THREE.Shape) => { const p = new Kind(), a = w / 2, b = h / 2; p.moveTo(-a + r, y - b); p.lineTo(a - r, y - b); p.absarc(a - r, y - b + r, r, -Math.PI / 2, 0); p.lineTo(a, y + b - r); p.absarc(a - r, y + b - r, r, 0, Math.PI / 2); p.lineTo(-a + r, y + b); p.absarc(-a + r, y + b - r, r, Math.PI / 2, Math.PI); p.lineTo(-a, y - b + r); p.absarc(-a + r, y - b + r, r, Math.PI, Math.PI * 1.5); return p; };
const slab = (outer, holes, z, depth, bevel) => { outer.holes.push(...holes); return new THREE.ExtrudeGeometry(outer, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, z + bevel); };
const ring = ({ y, w, h, r }, e, z, depth) => slab(path(w + 2 * e, h + 2 * e, r + e, y), [path(w, h, r, y, THREE.Path)], z, depth, 0.42);
/** Distance au bord d'un rectangle arrondi, négative dedans. */
const edge = (p, { y = 0, w, h, r }) => { const q = abs(p.sub(vec2(0, y))).sub(vec2(w / 2 - r, h / 2 - r)); return length(max(q, 0)).add(min(max(q.x, q.y), 0)).sub(r); };
const seat = (i) => (i - (N - 1) / 2) * 14.4 + (Math.floor(i / 3) - 1) * 3.1;

/** Les neuf tambours, d'une pièce : chaque sommet sait lequel il habille. */
function drums() {
  const bands = [], rims = [];
  for (let i = 0; i < N; i++) {
    const g = new THREE.PlaneGeometry(WIDE, 1, 1, 40), p = g.attributes.position, n = g.attributes.normal, which = new Float32Array(p.count).fill(i), arc = new Float32Array(p.count);
    for (let k = 0; k < p.count; k++) { const a = p.getY(k) * 2.1; p.setXYZ(k, p.getX(k) + seat(i), REEL.y + R * Math.sin(a), FRONT - R + R * Math.cos(a)); n.setXYZ(k, 0, Math.sin(a), Math.cos(a)); arc[k] = (a * R) / PITCH; }
    g.setAttribute('which', new THREE.BufferAttribute(which, 1)); g.setAttribute('arc', new THREE.BufferAttribute(arc, 1)); bands.push(g);
    for (const s of [-1, 1]) rims.push(new THREE.CylinderGeometry(R + 0.55, R + 0.55, 0.5, 96).rotateZ(Math.PI / 2).translate(seat(i) + s * (WIDE / 2 + 0.05), REEL.y, FRONT - R));
  }
  return [mergeGeometries(bands), mergeGeometries(rims)];
}
/** Vis à tête bombée, fendue. */
function screws() {
  const heads = [], slots = [];
  for (const [x, y, a] of [[-77, 26.6, 0.5], [77, 26.6, 1.9], [-77, -26.6, 2.6], [77, -26.6, 1.1]]) {
    heads.push(new THREE.CylinderGeometry(2.55, 2.55, 0.3, 32).rotateX(Math.PI / 2).translate(x, y, 0.15), new THREE.SphereGeometry(2.3, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.42, 1).rotateX(Math.PI / 2).translate(x, y, 0.25));
    slots.push(new THREE.BoxGeometry(4.3, 0.55, 0.3).rotateZ(a).translate(x, y, 1.1));
  }
  return [mergeGeometries(heads), mergeGeometries(slots)];
}

class Compteur {
  constructor(renderer) {
    this.renderer = renderer;
    this.canvas = Object.assign(document.createElement('canvas'), { className: 'bloc' });
    this.target = new THREE.CanvasTarget(this.canvas);
    this.shot = new THREE.RenderTarget(8, 8, { type: THREE.HalfFloatType, samples: 4 });
    this.scene = new THREE.Scene();
    this.spin = { at: new Float64Array(N), to: new Float64Array(N), v: new Float64Array(N), digits: null };
    this.turns = uniformArray(new Array(N).fill(0), 'float');
    this.ink = { plate: uniform(new THREE.Color()), line: uniform(new THREE.Color()), lamp: uniform(1), hum: uniform(1) };
    this.strip = this.sheet(128, 1760); this.strip.texture.wrapT = THREE.RepeatWrapping; this.slide = this.sheet(800, 160);
    this.camera = new THREE.PerspectiveCamera(13, SIZE[0] / SIZE[1], 50, 2000);
    this.build();
    this.camera.position.set(0, (TOP - FOOT) / 2, (SIZE[1] / 2 + 1) / Math.tan((13 * Math.PI) / 360)); this.camera.updateMatrixWorld();
    this.post = new THREE.RenderPipeline(renderer); this.post.outputColorTransform = false;
    const shot = texture(this.shot.texture), seed = this.seed = uniform(0);
    this.post.outputNode = Fn(() => { // même pellicule que la table (main.js)
      const c = shot.sample(screenUV).toVar(), a = clamp(c.a, 0, 1).toVar(), film = agxToneMapping(c.rgb.div(a.max(0.001)), float(1.75)).toVar(), l = dot(film, vec3(0.2126, 0.7152, 0.0722)).toVar();
      film.assign(mix(vec3(l), film, 1.22)); film.assign(mix(film, film.mul(film).mul(vec3(3).sub(film.mul(2))), 0.6).max(0));
      const grain = fract(sin(dot(screenCoordinate.xy.add(seed), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5).mul(l.sqrt().oneMinus().mul(0.012).add(0.006));
      return vec4(renderOutput(vec4(film.add(grain), 1), THREE.NoToneMapping, THREE.SRGBColorSpace).rgb.clamp(0, 1).mul(a), a);
    })();
  }
  sheet(w, h) { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), t = new THREE.CanvasTexture(c); Object.assign(t, { colorSpace: THREE.SRGBColorSpace, anisotropy: 8, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); return { canvas: c, g: c.getContext('2d'), texture: t }; }
  build() {
    const { scene, ink } = this, body = (this.body = new THREE.Group()), grime = texture(surface(), positionLocal.xy.mul(0.013)), fine = texture(surface(), positionLocal.xy.mul(0.045).add(0.37));
    const put = (g, m, order = 0) => { const q = new THREE.Mesh(g, m); q.renderOrder = order; q.frustumCulled = false; body.add(q); return q; };
    const metal = (hex, rough) => Object.assign(new THREE.MeshStandardNodeMaterial({ color: hex, metalness: 1 }), { roughnessNode: float(rough).add(fine.a.sub(0.5).mul(0.08)).clamp(0.08, 1) });
    // Façade : laque tendue sur la tôle, filets imprimés, éclats au bord.
    const p = positionLocal.xy, paint = new THREE.MeshPhysicalNodeMaterial({ clearcoat: 0.6, clearcoatRoughness: 0.16 });
    const rim = edge(p, { w: BODY[0], h: BODY[1], r: 5 }), [dr, dg] = [edge(p, REEL), edge(p, GLASS)], line = (d, at, half) => smoothstep(half + 0.12, half - 0.12, abs(d.sub(at)));
    const chip = smoothstep(0.02, 0.1, rim.mul(0.55).add(fine.a.mul(0.9)).sub(0.52)), near = min(dr, dg), dirt = smoothstep(4.5, 1.2, near).mul(0.45).add(grime.a.mul(0.25)), keyline = line(rim, -2.6, 0.24).mul(smoothstep(0.3, 0.42, fine.a.add(0.1)));
    paint.colorNode = mix(mix(ink.plate.mul(0.6), ink.line, keyline).mul(dirt.oneMinus()), vec3(0.42, 0.4, 0.37), chip);
    paint.roughnessNode = float(0.42).add(grime.a.sub(0.5).mul(0.3)); paint.metalnessNode = chip;
    put(slab(path(...BODY, 5), [path(REEL.w, REEL.h, REEL.r, REEL.y, THREE.Path), path(GLASS.w, GLASS.h, GLASS.r, GLASS.y, THREE.Path)], -2.2, 2.2, 0.5), paint);
    // Caisse de tôle, et le noir dedans.
    put(slab(path(BODY[0] - 2, BODY[1] - 2, 4), [path(BODY[0] - 5, BODY[1] - 5, 3, 0, THREE.Path)], -30, 28, 0.3), metal(0x6f6a62, 0.42));
    put(new THREE.PlaneGeometry(BODY[0] - 4, BODY[1] - 4).translate(0, 0, -29), new THREE.MeshStandardNodeMaterial({ color: 0x0b0908, roughness: 0.9 }));
    put(new THREE.BoxGeometry(BODY[0] - 4, 0.6, 27).translate(0, 3.4, -15.5), new THREE.MeshStandardNodeMaterial({ color: 0x2a211a, roughness: 0.8 }));
    const nickel = metal(0xb9b2a4, 0.24);
    put(mergeGeometries([ring(REEL, 1.5, -0.3, 1.5), ring(GLASS, 1.5, -0.3, 1.5)]), nickel);
    const [heads, slots] = screws(); put(heads, nickel); put(slots, new THREE.MeshStandardNodeMaterial({ color: 0x070605, roughness: 1 }));
    for (const i of [2.5, 5.5]) put(new THREE.BoxGeometry(2.4, 25, 10).translate((i - 4) * 15.43, REEL.y, FRONT - 7.5), new THREE.MeshStandardNodeMaterial({ color: 0x0a0807, roughness: 0.9 })); // cloisons entre les groupes de trois
    // Tiges filetées : le bloc pend de la caisse, au-dessus de l'image.
    for (const x of [-58, 58]) { put(new THREE.CylinderGeometry(1.15, 1.15, 40, 20).translate(x, 50, -12), nickel); put(new THREE.CylinderGeometry(3.1, 3.1, 2.4, 6).translate(x, 32.6, -12), nickel); put(new THREE.CylinderGeometry(4, 4, 0.5, 28).translate(x, 31.3, -12), nickel); }
    for (const [x, hue] of [[-8, 0xa8231a], [-4.6, 0xd9ccab], [-1.2, 0xc9921a]]) put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x * 0.5, 29, -15], [x * 0.7, 36, -15], [x + 3, 46, -13], [x + 8, 62, -14]].map((v) => new THREE.Vector3(...v))), 30, 1.15, 10), new THREE.MeshStandardNodeMaterial({ color: hue, roughness: 0.75 }));
    // Tambours : bande imprimée, un peu salie, plus sombre sous les bords de la fenêtre.
    const [bands, rims] = drums(), dy = positionLocal.y.sub(REEL.y), inside = edge(p, REEL).negate(), cave = smoothstep(-0.5, 5.5, float(REEL.h / 2).sub(dy)).mul(0.72).add(0.28).mul(smoothstep(-1, 3.5, dy.add(REEL.h / 2)).mul(0.5).add(0.5)).mul(smoothstep(-0.5, 2.5, inside).mul(0.35).add(0.65));
    const which = attribute('which', 'float'), v = this.turns.element(which.add(0.5).toInt()).sub(attribute('arc', 'float')), print = texture(this.strip.texture, vec2(uv().x, float(1).sub(v.add(0.5).div(10)))), smear = texture(surface(), vec2(uv().x.mul(0.11).add(which.mul(0.23)), v.mul(0.13)));
    const band = new THREE.MeshStandardNodeMaterial(); band.colorNode = print.rgb.mul(smear.a.mul(0.34).add(0.78)).mul(smoothstep(0, 0.06, uv().x).mul(smoothstep(1, 0.94, uv().x)).mul(0.35).add(0.65)).mul(max(cave, smoothstep(27, 31, positionLocal.y).mul(0.4))); band.roughnessNode = float(0.46).add(smear.a.sub(0.5).mul(0.3));
    put(bands, band);
    const ivory = new THREE.MeshStandardNodeMaterial({ roughness: 0.5 }); ivory.colorNode = vec3(0.3, 0.24, 0.16).mul(max(cave, smoothstep(27, 31, positionLocal.y))); put(rims, ivory);
    // Verre dépoli : l'image est projetée par derrière, plus vive au centre, un peu bavée par le grain du verre.
    const at = uv(), film = this.slide.texture, sharp = texture(film, at).rgb, halo = texture(film, at).bias(3.2).rgb.mul(0.6).add(texture(film, at).bias(5).rgb.mul(0.4)), q = at.sub(vec2(0.5, 0.52)).mul(vec2(1.25, 1)), spot = smoothstep(0.85, 0, length(q)).mul(0.75).add(0.32), lip = smoothstep(-0.3, 2.6, edge(p, GLASS).negate()).mul(0.6).add(0.4), ground = texture(surface(), p.mul(0.19)).a.sub(0.5).mul(0.32).add(1);
    const glass = new THREE.MeshStandardNodeMaterial({ roughness: 0.7 }); glass.envMapIntensity = 0.3; glass.colorNode = vec3(0.022, 0.021, 0.02).mul(lip);
    glass.emissiveNode = sharp.mul(0.74).add(halo.mul(0.3)).add(vec3(0.012, 0.009, 0.006)).mul(vec3(1.06, 0.95, 0.78)).mul(spot).mul(lip).mul(ground).mul(ink.hum).mul(0.95);
    put(new THREE.PlaneGeometry(GLASS.w + 1, GLASS.h + 1).translate(0, GLASS.y, -1.5), glass);
    // Vitre des tambours : presque rien, le reflet de la machine et deux traînées de chiffon.
    const pane = (this.pane = new THREE.MeshBasicNodeMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); put(new THREE.PlaneGeometry(REEL.w, REEL.h).translate(0, REEL.y, -0.9), pane, 4);
    const streak = (c, w) => smoothstep(w, 0, abs(p.x.add(p.y.mul(0.55)).sub(c)));
    this.sheen = vec3(1, 0.9, 0.76).mul(streak(-38, 9).mul(0.022).add(streak(-22, 3).mul(0.016)).add(streak(47, 6).mul(0.014)).add(smoothstep(0.55, 0.8, fine.a).mul(0.006)));
    // Ombre du bloc sur la machine.
    const dark = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false }); dark.colorNode = vec3(0); dark.opacityNode = smoothstep(9, -7, edge(p, { w: BODY[0] - 6, h: BODY[1] - 6, r: 6 })).mul(0.72);
    const veil = put(new THREE.PlaneGeometry(SIZE[0] + 30, SIZE[1] + 30), dark, -1); veil.position.set(3, -5, -34);
    // Lumières : une chaude du haut, une froide à droite, et les trois ampoules des tambours.
    const key = new THREE.DirectionalLight(0xffeedd, 1.9), cold = new THREE.DirectionalLight(0xa9bfe8, 0.35); key.position.set(-60, 120, 105); cold.position.set(140, -10, 60); scene.add(key, cold, body);
    this.lamps = [-48, 0, 48].map((x) => { const l = new THREE.PointLight(0xffb469, 1, 90, 1.6); l.position.set(x, REEL.y + 10.6, 1.2); body.add(l); return l; });
    body.rotation.set(0.085, -0.075, 0);
  }
  /** Aux couleurs d'une table, et dans sa lumière. */
  wear(hex, trim, sky) {
    if (sky && this.scene.environment !== sky) { this.scene.environment = sky; this.scene.environmentIntensity = 1.3; const n = normalize(normalWorld), e = normalize(positionWorld.sub(cameraPosition)); this.pane.colorNode = pmremTexture(sky, reflect(e, n), float(0.1)).rgb.mul(0.05).add(this.sheen); this.pane.needsUpdate = true; this.dirty = true; }
    if (this.hex === hex) return; this.hex = hex; this.dirty = true;
    this.ink.plate.value.set(trim); this.ink.line.value.set(trim === hex.or ? hex.nuit : hex.or ?? hex.creme);
    const { g, canvas, texture: t } = this.strip, h = canvas.height / 10; g.fillStyle = hex.creme; g.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = -1; i < 11; i++) glyphs(g, String((i + 10) % 10), canvas.width / 2 + [0, 1, -1, 0, 2, -1, 1, 0, -2, 1][(i + 10) % 10], h * (i + 0.5), h * 0.62, hex.nuit, { down: true, weight: 0.23 });
    t.needsUpdate = true;
  }
  size(css, ratio) {
    const w = Math.round(css * ratio), h = Math.round((w * SIZE[1]) / SIZE[0]);
    if (this.canvas.width === w && this.canvas.height === h) return;
    // Three n'oublie les anciens tampons que de la toile en cours : il faut que ce soit celle-ci.
    const { renderer: r } = this, was = r.getCanvasTarget();
    r.setCanvasTarget(this.target); this.target.setPixelRatio(1); this.target.setSize(w, h, false); r.setCanvasTarget(was);
    this.shot.setSize(w, h); this.dirty = true;
  }
  /** Les tambours vont à leur chiffre, entraînés par leur électro-aimant : ils se lancent, butent, et se calent. */
  count(score, dt) {
    const { spin } = this, digits = String(Math.min(10 ** N - 1, Math.max(0, Math.round(score)))).padStart(N, '0');
    if (!spin.digits) for (let i = 0; i < N; i++) spin.at[i] = spin.to[i] = +digits[i];
    else if (digits !== spin.digits) for (let i = 0; i < N; i++) spin.to[i] += (+digits[i] - +spin.digits[i] + 10) % 10;
    if (digits !== spin.digits) { spin.digits = digits; this.dirty = true; }
    for (let i = 0; i < N; i++) { spin.to[i] -= 10 * Math.floor(Math.max(0, spin.to[i] - spin.at[i]) / 10); const lap = 10 * Math.floor(Math.min(spin.at[i], spin.to[i]) / 10); spin.at[i] -= lap; spin.to[i] -= lap; } // jamais plus d'un tour de retard
    let busy = 0;
    for (let i = 0; i < N; i++) {
      if (spin.at[i] === spin.to[i]) continue;
      for (let left = Math.min(dt, 0.05); left > 0; left -= 1 / 240) { const h = Math.min(left, 1 / 240); spin.v[i] = Math.min(22, spin.v[i] + (1100 * (spin.to[i] - spin.at[i]) - 44 * spin.v[i]) * h); spin.at[i] += spin.v[i] * h; }
      if (Math.abs(spin.to[i] - spin.at[i]) < 0.002 && Math.abs(spin.v[i]) < 0.05) { spin.to[i] %= 10; spin.at[i] = spin.to[i]; spin.v[i] = 0; } else busy++;
      this.dirty = true;
    }
    for (let i = 0; i < N; i++) this.turns.array[i] = spin.at[i] + [0.012, -0.02, 0.016, 0.004, -0.014, 0.022, -0.008, 0.014, -0.018][i]; // aucun n'est calé tout à fait droit
    const want = 1 - 0.035 * busy, k = this.ink.lamp; // les électro-aimants tirent sur le transformateur : les ampoules faiblissent
    if (Math.abs(want - k.value) > 0.002) { k.value += (want - k.value) * Math.min(1, dt * 18); this.dirty = true; }
  }
  draw(now = false) {
    if (!this.dirty) return; this.dirty = false;
    const { renderer: r } = this, was = { target: r.getRenderTarget(), canvas: r.getCanvasTarget(), alpha: r.getClearAlpha(), clear: r.getClearColor(new THREE.Color()).clone() }, lamp = this.ink.lamp.value;
    for (const l of this.lamps) l.intensity = 95 * lamp; this.ink.hum.value = 0.5 + 0.5 * lamp; this.seed.value = (this.seed.value + 7) % 997;
    const go = () => { r.setClearColor(0, 0); r.setRenderTarget(this.shot); r.render(this.scene, this.camera); r.setRenderTarget(null); r.setCanvasTarget(this.target); this.post.render(); };
    try { now ? atOnce(go) : go(); } finally { r.setCanvasTarget(was.canvas); r.setRenderTarget(was.target); r.setClearColor(was.clear, was.alpha); }
  }
}
let one = null;
/** Un seul bloc, que les tables d'une partie se passent. */
export const compteur = (renderer) => (one ??= new Compteur(renderer));
