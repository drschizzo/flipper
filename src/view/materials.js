// Matières. Les pièces fixes reçoivent la lumière précalculée (tools/bake.mjs) : aucune lampe ni ombre à calculer
// en jeu, d'où une cadence stable et un éclairage qui rebondit vraiment. Le brillant vient des reflets.

import * as THREE from 'three/webgpu';
import { Fn, cameraProjectionMatrix, dFdx, dFdy, log2, screenSize, Loop, abs, attribute, cameraPosition, clamp, dot, exp, float, floor, fract, fwidth, length, max, min, mix, normalLocal, normalWorld, normalize, positionGeometry, positionLocal, positionWorld, pmremTexture, pow, reflect, reflector, screenUV, select, sin, smoothstep, step, texture, cubeTexture, uniform, uniformArray, uv, vec2, vec3, vec4, faceDirection, varying, modelWorldMatrix, atan } from 'three/tsl';
import { surface, timber } from './bakery.js';
import { tremor } from './shake.js';
import { frugal } from './regime.js';
import { AXIS, H, LANE, LEFT, W } from '../kit/cabinet.js';

/** Le thème de la table en jeu : à fixer avant de créer la moindre matière. */
let theme = null;
export const useTheme = (t) => (theme = t);

export const MAX_BALLS = 8;
export const levels = uniformArray([1, 1, 0.25, 0.4], 'float'); // éclat de chaque groupe de lampes
export const ballSpots = uniformArray(Array.from({ length: MAX_BALLS }, () => new THREE.Vector4(0, -9, 0, 0)));
export const flipperSpots = uniformArray(Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -9, 0)));
export const insertLevels = uniformArray(Array.from({ length: 64 }, () => 0), 'float');
export const moonlight = uniform(0); // la nuit, un liseré froid détache la bille du noir
export const env = { node: null, share: uniform(1) };

const toEye = () => normalize(cameraPosition.sub(positionWorld));
const envAt = (direction, rough) => env.node.context ? pmremTexture(env.texture, direction, rough) : vec3(0);
/** Une couleur est un réglage, pas une constante : toutes les teintes d'une matière partagent alors le même programme. */
export const tone3 = (c) => (c?.isNode ? c : uniform(new THREE.Vector3(...c)));
const lum = (c) => dot(c, vec3(0.2126, 0.7152, 0.0722));
const schlick = (c, f0) => f0.add(f0.oneMinus().mul(pow(clamp(c.oneMinus(), 0, 1), 5)));

/** Éclairement d'une pièce fixe, par sommet. */
const vertexLight = (range) => {
  let sum = vec3(0);
  for (let g = 0; g < 4; g++) {
    const v = attribute(`light${g}`, 'vec4').xyz;
    sum = sum.add(v.mul(v).mul(range).mul(levels.element(g)));
  }
  return varying(sum);
};

/** Ombre de contact des billes et des batteurs sur le plateau (forme exacte pour une sphère). */
const shade = Fn(([p]) => {
  const open = float(1).toVar();
  Loop(frugal ? 4 : MAX_BALLS, ({ i }) => {
    const b = ballSpots.element(i);
    const d = b.xyz.sub(p).toVar();
    const l2 = dot(d, d).toVar();
    open.mulAssign(float(1).sub(clamp(b.w.mul(b.w).mul(d.y).div(l2.mul(l2.sqrt())), 0, 1).mul(0.92)));
  });
  Loop(3, ({ i }) => {
    const a = flipperSpots.element(i.mul(2)), b = flipperSpots.element(i.mul(2).add(1));
    const u = b.xz.sub(a.xz), q = p.xz.sub(a.xz);
    const t = clamp(dot(q, u).div(dot(u, u)), 0, 1);
    const d = length(q.sub(u.mul(t))).sub(mix(a.w, b.w, t));
    open.mulAssign(smoothstep(-0.004, 0.022, d).mul(0.62).add(0.38));
  });
  return open;
});

/** Usure, selon la matière : `use`, les arêtes frottées ; `g`, le grain de la surface. Elle change teinte, poli et vernis. */
const WORN = {
  peinture: ({ a, shine, gloss, use }) => { a.assign(mix(a, a.mul(0.45).add(vec3(0.42, 0.37, 0.3)), use.mul(0.75))); gloss.mulAssign(use.mul(0.7).oneMinus()); shine.assign(mix(shine, float(0.5), use)); },
  laiton: ({ a, shine, edge, g }) => { const fine = texture(surface(), planar(positionGeometry, normalLocal).yx.mul(27).add(0.31)), dull = smoothstep(0.38, 0.85, g.a.mul(0.45).add(fine.a.mul(0.55))).mul(edge.oneMinus()); a.assign(mix(a, a.mul(vec3(0.74, 0.64, 0.52)), dull.mul(0.6))); shine.assign(mix(shine.add(dull.mul(0.1)).add(fine.b.mul(0.08)), float(0.12), edge.mul(0.7))); },
  acier: ({ a, shine, edge, g }) => { a.mulAssign(g.a.sub(0.5).mul(0.3).add(1)); shine.addAssign(g.b.mul(0.14).mul(edge.oneMinus())); },
  bois: ({ a, gloss, use }) => { a.assign(mix(a, a.mul(1.5).add(vec3(0.05, 0.03, 0.015)), use)); gloss.mulAssign(use.mul(0.6).oneMinus()); },
  gomme: ({ a, shine, g }) => { const band = smoothstep(0.007, 0.011, positionGeometry.y).mul(smoothstep(0.02, 0.016, positionGeometry.y)).mul(smoothstep(0.25, 0.6, g.a)); a.mulAssign(band.mul(0.5).oneMinus()); shine.assign(mix(shine, float(0.75), band)); },
  encre: ({ a, shine, edge, g }) => { a.assign(mix(a, vec3(0.75, 0.73, 0.68), edge.mul(0.28))); shine.addAssign(g.b.mul(0.16)); },
};
/** Usure et vibration de la matière en cours de création ; voir `staticMaterial`. */
let finish = {};
const FINISH = {
  brass: ['laiton', 'plaque'], copper: ['laiton', 'plaque'], steel: ['acier', 'plaque'], chrome: [null, 'rampe'], printed: ['encre', 'plaque'], rubber: ['gomme', 'elastique'],
  cabinet: ['bois'], walnut: ['bois'], apron: ['laiton'], cream: ['peinture', 'plaque'], red: ['peinture', 'plaque'], paint: ['peinture', 'plaque'], matte: ['peinture', 'plaque'],
  metal: ['laiton', 'plaque'], aged: ['laiton', 'plaque'], wood: ['bois', 'plaque'], stone: [null, 'plaque'], glow: [null, 'plaque'], eye: [null, 'plaque'], sea1: [null, 'plaque'], sea2: [null, 'plaque'],
};

/** Largeur d'un pixel à la distance de la pièce (m). Lisse, au contraire des écarts entre pixels voisins, qui sautent sur un fil. */
const pixelAt = () => length(cameraPosition.sub(positionWorld)).mul(2).div(cameraProjectionMatrix.element(1).element(1).mul(screenSize.y));
/** Ce que `r` voit en descendant : le plateau peint et sa lumière, là où il est vraiment, et non la photo prise du milieu de la table. */
const floorSeen = (ground, r, shine) => {
  const far = positionWorld.y.max(0.0005).div(r.y.negate().max(0.03)).toVar(), hit = positionWorld.xz.add(r.xz.mul(far.add(0.006))).toVar(); // un peu devant : au pied même d'une paroi, la carte est dans l'ombre
  const at = vec2(hit.x.add(AXIS).div(W), hit.y.negate().div(H)).toVar(), blur = log2(shine.mul(far).add(0.0004).mul(1700)).max(0).toVar();
  const e = vec3(0).toVar();
  ground.lights.forEach((map, g) => e.addAssign(texture(map, at).level(blur.sub(2).max(0)).rgb.mul(levels.element(g))));
  const inside = smoothstep(0, 0.02, at.x).mul(smoothstep(1, 0.98, at.x)).mul(smoothstep(0, 0.02, at.y)).mul(smoothstep(1, 0.96, at.y));
  return { color: texture(ground.art, at).level(blur).rgb.mul(e).div(Math.PI), share: inside.mul(smoothstep(0.03, 0.22, r.y.negate())).mul(smoothstep(0.45, 0.12, far)) };
};
let ground = null;

/** La même matière en mode léger : un seul reflet, celui de la photo de la table ; ni usure, ni plateau renvoyé. */
const plain = ({ E, albedo, rough, f0, metal, normal, lean, coat, extra, shadow }) => Fn(() => {
  const e = E.toVar();
  if (shadow) e.mulAssign(shade(positionWorld));
  const v = toEye().toVar(), n = normalize(vec3(normal).add(lean)).toVar(), nv = clamp(dot(n, v), 0.02, 1).toVar(), a = vec3(albedo).toVar();
  const shine = max(coat ? float(0.1) : float(rough), min(0.55, length(fwidth(normalWorld)).mul(metal ? 0.5 : 0.22))); // une arête plus fine que le pixel scintillerait
  const seen = clamp(lum(e).mul(1.5).add(0.06), 0, 1), image = pmremTexture(env.texture, reflect(v.negate(), n), shine).rgb.mul(seen).mul(moonlight.mul(-0.7).add(1)).toVar();
  const out = vec3(0).toVar();
  if (metal) out.assign(image.div(lum(image).sub(1.6).max(0).mul(0.3).add(1)).mul(mix(a, vec3(1), pow(nv.oneMinus(), 5))).add(a.mul(e).mul(0.11)));
  else out.assign(a.mul(e).div(Math.PI).add(image.mul(schlick(nv, float(f0))).mul(coat ? float(coat) : float(1).sub(float(rough).mul(0.6)))));
  if (extra) out.addAssign(extra({ e, n, v, nv }));
  return out;
})();
/** Matière à lumière précalculée : `albedo` diffus, reflet d'environnement par-dessus. */
function lit({ albedo, rough = 0.5, f0 = 0.04, metal = false, range, normal = normalWorld, coat = 0, extra = null, shadow = false, rod = 0 }) {
  const m = new THREE.MeshBasicNodeMaterial();
  const E = vertexLight(range), { wear, shake } = finish, below = metal || coat === 0.9 ? ground : null;
  let lean = vec3(0);
  if (shake) {
    const { move, tilt } = tremor(shake);
    m.positionNode = positionGeometry.add(move);
    if (tilt) lean = varying(tilt);
  }
  if (frugal) return Object.assign(m, { colorNode: plain({ E, albedo, rough, f0, metal, normal, lean, coat, extra, shadow }) });
  const build = Fn(() => {
    const e = E.toVar();
    if (shadow) e.mulAssign(shade(positionWorld));
    const v = toEye().toVar();
    const n = normalize(vec3(normal).add(lean)).toVar();
    // Fil de rayon `rod` : plus il est fin à l'écran, plus un pixel en couvre le tour entier. Sa normale revient vers l'œil, son reflet s'étale.
    const thin = rod ? pixelAt().div(rod).toVar() : null, cover = rod ? smoothstep(0.15, 1.1, thin).toVar() : null;
    if (rod) n.assign(normalize(n.add(v.mul(cover.mul(0.25)))));
    const nv = clamp(dot(n, v), 0.02, 1).toVar();
    const r = reflect(v.negate(), n).toVar();
    const a = vec3(albedo).toVar();
    // Arête : là où la normale tourne vite. Plus petite que le pixel, elle scintillerait : le reflet s'y étale.
    const turn = length(fwidth(normalWorld)).toVar();
    const shine = float(rough).toVar(), gloss = float(coat).toVar();
    if (wear) {
      const g = grainOf(), edge = smoothstep(320, 900, turn.div(length(fwidth(positionWorld)).max(1e-6)));
      WORN[wear]({ a, shine, gloss, use: edge.mul(smoothstep(0.32, 0.62, g.a.add(g.b.mul(0.25)))).toVar(), edge, g });
    }
    shine.assign(rod ? clamp(thin.mul(0.95), shine, 0.62) : max(shine, metal ? min(0.6, turn.mul(0.5)) : min(0.5, turn.mul(0.22))));
    // Un creux sombre ne reflète pas la salle : le reflet suit la lumière reçue.
    const seen = clamp(lum(e).mul(1.5).add(0.06), 0, 1).toVar();
    const out = vec3(0).toVar();
    if (metal) {
      const image = pmremTexture(env.texture, r, shine).rgb.toVar();
      if (below) { const f = floorSeen(below, r, shine); image.assign(mix(image, f.color.mul(1.6), f.share)); }
      // Un éclat trop vif résiste au lissage des bords : il se tasse, d'autant plus que la pièce est fine.
      const top = lum(image).toVar();
      image.divAssign(top.sub(1.6).max(0).mul(rod ? cover.mul(0.6).add(0.2) : smoothstep(0.25, 1, turn).mul(0.6).add(0.12)).add(1));
      if (rod) image.mulAssign(smoothstep(0.05, 0.95, nv).mul(0.75).add(0.25)); // les flancs d'un fil ne voient que la table, dans l'ombre
      out.assign(image.mul(mix(a, vec3(1), pow(nv.oneMinus(), 5))).mul(seen).add(a.mul(e).mul(0.11)));
    } else out.assign(a.mul(e).div(Math.PI).add(pmremTexture(env.texture, r, shine).rgb.mul(schlick(nv, float(f0))).mul(seen).mul(float(1).sub(shine.mul(0.6)))));
    if (coat) {
      const image = pmremTexture(env.texture, r, float(0.08)).rgb.toVar();
      if (below) { const f = floorSeen(below, r, float(0.1)); image.assign(mix(image, f.color.mul(1.6), f.share)); }
      out.addAssign(image.mul(schlick(nv, float(0.04))).mul(seen).mul(gloss));
    }
    if (extra) out.addAssign(extra({ e, n, v, nv }));
    return out;
  });
  m.colorNode = build();
  return m;
}

/** Projection des cartes selon l'axe dominant de la pièce (mètres). */
const planar = (p, n) => {
  const a = abs(n);
  return select(a.y.greaterThan(a.x).and(a.y.greaterThan(a.z)), p.zx, select(a.x.greaterThan(a.z), p.zy, p.xy));
};
/** Le grain, suivi selon la pièce et non selon l'image : quand l'axe bascule d'un pixel à l'autre, la lecture ne saute pas. */
const grainOf = () => frugal ? vec4(0.5, 0.5, 0.12, 0.5) : texture(surface(), planar(positionGeometry, normalLocal).mul(9)).grad(planar(dFdx(positionGeometry), normalLocal).mul(9), planar(dFdy(positionGeometry), normalLocal).mul(9));
/** Micro-relief d'un métal : la normale tremble un peu, et des rayures l'éraillent. */
const brushed = (amount) => {
  const t = grainOf();
  return normalize(normalWorld.add(vec3(t.r.sub(0.5), t.b.mul(0.2), t.g.sub(0.5)).mul(amount)));
};

const woodAt = (color, { across = false } = {}) => {
  const q = planar(positionGeometry, normalLocal);
  const t = texture(timber(), (across ? q.yx : q).mul(vec2(2.2, 8.5)).add(vec2(0.13, 0.37)));
  const c = color.isNode ? color : vec3(...color);
  return mix(c.mul(c).mul(1.9).add(c.mul(0.12)), c.mul(1.25), smoothstep(0.35, 1.1, t.r.mul(1.4))).mul(t.r.mul(0.7).add(0.5)).mul(t.g.mul(0.25).add(0.75));
};

/** Lueur des ampoules placées sous les plaques, vue à travers l'encre. */
const underGlow = () => {
  const bulbsAt = theme.LAMPS.general.filter((l) => l.at[2] < 0.03).map((l) => new THREE.Vector2(l.at[0] - AXIS, -l.at[1]));
  const spots = uniformArray(bulbsAt);
  return Fn(() => {
    const s = float(0).toVar();
    Loop(bulbsAt.length, ({ i }) => {
      const d = positionWorld.xz.sub(spots.element(i));
      const d2 = dot(d, d);
      s.addAssign(exp(d2.mul(-9000)).mul(1.4).add(exp(d2.mul(-1600)).mul(0.35)));
    });
    return s;
  })();
};

const printed = () => {
  const p = positionWorld.xz.mul(100);
  const wave = sin(p.x.mul(2.1).add(sin(p.y.mul(1.3)).mul(1.2)).add(p.y.mul(3.4)));
  const w = fwidth(wave);
  const lines = smoothstep(w.mul(-1), w, wave.sub(0.35));
  const fine = smoothstep(0.3, 0.9, sin(p.x.mul(14).add(p.y.mul(9))));
  return mix(mix(vec3(0.03, 0.17, 0.2), vec3(0.05, 0.26, 0.27), fine.mul(0.6)), vec3(0.72, 0.55, 0.25), lines.mul(0.85));
};

const ink = (hex) => vec3(...new THREE.Color(hex).toArray());
export function staticMaterial(kind, range, maps) {
  const [wear, shake] = FINISH[kind.split(/[#:]/)[0]] ?? [];
  finish = { wear, shake };
  ground = maps.lights ? maps : null;
  const metal = (albedo, rough, jitter = 0.05) => {
    const t = grainOf();
    return lit({ albedo: (albedo.isNode ? albedo : vec3(...albedo)).mul(t.a.mul(0.16).add(0.88)), rough: float(rough).add(t.a.sub(0.5).mul(0.08)).add(t.b.mul(0.08)).clamp(0.05, 1), metal: true, range, normal: brushed(jitter) });
  };
  // Matières à couleur libre : « sorte#rrggbb ». La même couleur sert au calcul de lumière.
  const [sort, hex, group] = kind.split(/[#:]/);
  if (hex) {
    const tint = attribute('tint', 'vec3'); // les teintes d'une même sorte tiennent dans une seule pièce, voir `families`
    if (sort === 'paint') return lit({ albedo: tint, rough: 0.22, coat: 0.75, range });
    if (sort === 'matte') return lit({ albedo: tint.mul(texture(surface(), planar(positionGeometry, normalLocal).mul(11)).a.mul(0.35).add(0.82)), rough: 0.75, range });
    if (sort === 'metal') return metal(tint, 0.22, 0.025);
    if (sort === 'aged') {
      const t = grainOf(), worn = smoothstep(0.45, 0.72, t.a);
      return lit({ albedo: mix(tint, tint.mul(0.35), worn), rough: mix(float(0.26), float(0.55), worn), metal: true, range, normal: brushed(0.05) });
    }
    if (sort === 'wood') return lit({ albedo: woodAt(tint), rough: 0.42, coat: 0.45, range });
    if (sort === 'stone') {
      const q = planar(positionGeometry, normalLocal), t = texture(surface(), q.mul(7)), u = texture(surface(), q.mul(23).add(0.3));
      const k = t.a.mul(0.7).add(u.a.mul(0.5));
      return lit({ albedo: tint.mul(k.mul(1.5).add(0.15)), rough: 0.8, range, normal: normalize(normalWorld.add(vec3(t.r.sub(0.5), u.g.sub(0.5), t.g.sub(0.5)).mul(0.5))) });
    }
    if (sort === 'glow') {
      const g = Number(group ?? 1);
      return lit({ albedo: tint.mul(0.5), rough: 0.12, coat: 0.6, range, extra: ({ nv }) => tint.mul(tint).add(tint.mul(0.25)).mul(nv.mul(0.8).add(0.35)).mul(levels.element(g)).mul(2.4) });
    }
  }
  switch (kind) {
    case 'card': return lit({ albedo: texture(maps.cards, vec2(positionGeometry.x.add(AXIS), positionGeometry.z.negate().add(0.05)).div(vec2(0.56, 0.1))).rgb, rough: 0.35, coat: 0.4, range });
    case 'brass': return metal([0.9, 0.55, 0.17], 0.2, 0.03);
    case 'copper': {
      const t = grainOf();
      const patina = smoothstep(0.52, 0.8, t.a.add(normalWorld.y.mul(0.12)));
      return lit({ albedo: mix(vec3(0.86, 0.3, 0.13), vec3(0.1, 0.4, 0.33), patina.mul(0.5)), rough: mix(float(0.22), float(0.5), patina), metal: true, range, normal: brushed(0.035) });
    }
    case 'steel': {
      if (!maps.rails) return metal([0.6, 0.6, 0.6], 0.2, 0.018);
      const p = positionGeometry, edge = max(step(p.x, LEFT - AXIS + 0.002), step(LANE.right - AXIS - 0.002, p.x)).max(step(0.04, p.z)).mul(step(0.07, p.y)); // le cadre du meuble, pas la visserie
      return metal(mix(vec3(0.6, 0.6, 0.6), ink(maps.rails.trim), edge), 0.2, 0.018);
    }
    case 'chrome': if (maps.rails) return lit({ albedo: ink(maps.rails.wire), rough: 0.28, coat: 0.7, range, rod: 0.0015 }); // fil laqué, dans une encre de la table
      return lit({ albedo: vec3(0.76, 0.77, 0.79), rough: 0.05, metal: true, range, rod: 0.0015 }); // fil étiré, poli : aucun grain
    case 'iron': return lit({ albedo: vec3(0.02, 0.05, 0.05), rough: 0.7, range });
    case 'cabinet': return lit({ albedo: woodAt([0.3, 0.115, 0.05]).mul(vec3(0.6, 0.5, 0.42)), rough: 0.35, coat: 0.9, range });
    case 'walnut': return lit({ albedo: woodAt([0.42, 0.22, 0.1]), rough: 0.4, coat: 0.6, range });
    case 'rubber': return lit({ albedo: vec3(0.8, 0.77, 0.68), rough: 0.55, range });
    case 'wall': return lit({ albedo: vec3(0.05, 0.05, 0.06), rough: 0.7, range });
    case 'felt': return lit({ albedo: vec3(0.05, 0.17, 0.11), rough: 0.95, range });
    case 'sand': {
      const p = positionGeometry.xz.mul(100);
      const w = sin(p.y.mul(7).add(sin(p.x.mul(1.1)).mul(1.6)).add(sin(p.x.mul(3.1).add(p.y)).mul(0.5)));
      return lit({ albedo: mix(vec3(0.5, 0.4, 0.23), vec3(0.3, 0.27, 0.18), smoothstep(-0.2, 0.9, w)), rough: 0.16, coat: 0.5, range, shadow: true });
    }
    case 'reef': {
      const t = texture(surface(), planar(positionGeometry, normalLocal).mul(14));
      return lit({ albedo: mix(vec3(0.02, 0.12, 0.15), vec3(0.1, 0.34, 0.32), smoothstep(0.35, 0.75, t.a)), rough: 0.7, range });
    }
    case 'cream': return lit({ albedo: vec3(0.86, 0.77, 0.56), rough: 0.25, coat: 0.7, range });
    case 'red': return lit({ albedo: vec3(0.62, 0.045, 0.025), rough: 0.25, coat: 0.8, range });
    case 'printed': {
      const ink = maps.plastics ? texture(maps.plastics, vec2(positionGeometry.x.add(AXIS).div(W), positionGeometry.z.negate().div(H))).rgb : printed();
      const glow = underGlow();
      return lit({ albedo: ink, rough: 0.12, coat: 0.6, range, extra: () => ink.add(0.02).mul(vec3(1, 0.72, 0.42)).mul(glow).mul(levels.element(1)).mul(2.6) });
    }
    case 'apron': {
      if (maps.apronInk) return lit({ albedo: texture(maps.apronInk, vec2(positionGeometry.x.add(AXIS - 0.011).div(0.538), positionGeometry.z.negate().add(0.044).div(0.156))).rgb, rough: 0.3, coat: 0.5, range }); // tôle laquée, imprimée
      const cut = texture(maps.apron, vec2(positionGeometry.x.add(AXIS - 0.011).div(0.538), positionGeometry.z.negate().add(0.044).div(0.156))).r;
      const groove = smoothstep(0.35, 0.15, cut);
      const t = grainOf();
      return lit({ albedo: mix(vec3(0.85, 0.52, 0.18), vec3(0.03, 0.02, 0.012), groove), rough: float(0.27).add(t.a.mul(0.05)).add(groove.mul(0.4)), metal: true, range, normal: brushed(0.025) });
    }
    case 'sea1': case 'sea2': {
      const w = sin(positionGeometry.y.mul(1100).add(sin(positionGeometry.x.mul(60)).mul(3)));
      const c = kind === 'sea1' ? vec3(0.035, 0.2, 0.24) : vec3(0.07, 0.33, 0.35);
      return lit({ albedo: mix(c, c.mul(0.4), smoothstep(0.2, 0.7, w)), rough: 0.4, coat: 0.5, range });
    }
    case 'eye': return lit({ albedo: vec3(0.02, 0.05, 0.04), rough: 0.05, coat: 1, range, extra: ({ n }) => {
      const slit = smoothstep(0.3, 0.16, abs(n.x)).mul(smoothstep(0.98, 0.8, abs(n.y)));
      return mix(vec3(0.35, 2.6, 1.5), vec3(0.01, 0.03, 0.02), slit).mul(levels.element(3)).mul(n.z.max(0).add(0.15));
    } });
    case 'bulb': {
      const m = new THREE.MeshBasicNodeMaterial();
      m.colorNode = Fn(() => {
        const c = clamp(dot(normalize(normalWorld), toEye()), 0, 1);
        return vec3(1, 0.6, 0.27).mul(pow(c, 2).mul(11).add(1.2)).mul(levels.element(1)).add(vec3(0.05));
      })();
      return m;
    }
    case 'clear': case 'edge': return clearPlastic(kind === 'edge', range);
    default: throw new Error(`matière inconnue : ${kind}`);
  }
}

/** Plastique moulé : on voit au travers de face, il se charge de reflets et de lumière en rasant. */
function clearPlastic(edge, range) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, forceSinglePass: true });
  const E = vertexLight(range), { move, tilt } = tremor('rampe'), lean = varying(tilt);
  m.positionNode = positionGeometry.add(move);
  m.outputNode = Fn(() => {
    const v = toEye().toVar();
    const n = normalize(normalWorld.add(lean)).mul(faceDirection).toVar();
    const nv = abs(dot(n, v)).toVar();
    const f = schlick(nv, float(0.05)).toVar();
    // Des années de billes : le fond de la rampe est rayé dans le sens de la course, le plafonnier s'y étale au lieu d'y poser un aplat blanc.
    const g = texture(surface(), positionGeometry.xz.mul(vec2(34, 2.6))), fine = texture(surface(), positionGeometry.xz.mul(vec2(120, 5)).add(0.37));
    const scuff = smoothstep(0.3, 1, g.a.mul(0.45).add(fine.a.mul(0.6))).mul(smoothstep(0.5, 0.95, abs(normalWorld.y))).toVar();
    const image = pmremTexture(env.texture, reflect(v.negate(), normalize(n.add(vec3(g.r.sub(0.5), 0, g.g.sub(0.5)).mul(0.03)))), scuff.mul(0.25).add(edge ? 0.06 : 0.16)).rgb.toVar();
    image.divAssign(lum(image).sub(1).max(0).mul(0.42).add(1));
    const shine = image.mul(f).mul(scuff.mul(0.5).add(0.6));
    if (edge) return vec4(E.mul(vec3(0.55, 0.8, 0.85)).mul(0.42).add(shine), 0.72);
    const thick = pow(nv.oneMinus(), 2.5);
    const body = E.mul(vec3(0.4, 0.62, 0.68)).mul(scuff.mul(0.08).add(0.12));
    const alpha = clamp(f.add(thick.mul(0.35)).add(0.06).add(scuff.mul(0.03)), 0, 0.9);
    return vec4(body.mul(alpha.add(0.12)).add(shine).div(alpha.max(0.05)).min(30), alpha);
  })();
  return m;
}

/** Plateau : bois illustré sous vernis. Le vernis renvoie l'image exacte des pièces (rendu miroir). */
export function playfieldMaterial(art, lights, { mirror = null, tracks = null } = {}) {
  const m = new THREE.MeshBasicNodeMaterial();
  m.colorNode = Fn(() => {
    const at = vec2(positionWorld.x.add(AXIS).div(W), positionWorld.z.negate().div(H)).toVar();
    const e = vec3(0).toVar();
    lights.forEach((map, g) => e.addAssign(texture(map, at).rgb.mul(levels.element(g))));
    const c = texture(art, at).rgb.toVar(), worn = float(0).toVar();
    if (tracks) {
      // Là où les billes passent, le vernis se dépolit et l'encre s'éclaircit à peine : la bille doit rester ce qu'on voit d'abord.
      const g = texture(surface(), positionWorld.xz.mul(9)), fine = texture(surface(), positionWorld.xz.mul(31).add(0.4));
      worn.assign(smoothstep(0.42, 0.85, texture(tracks, at).r.add(g.a.sub(0.5).mul(0.7)).add(fine.b.mul(0.12))));
      c.assign(mix(c, c.mul(0.82).add(vec3(0.16, 0.115, 0.07)), worn.mul(0.42)).mul(worn.mul(fine.b).mul(0.35).oneMinus()));
    }
    const out = c.mul(e).mul(shade(positionWorld)).div(Math.PI).toVar();
    if (frugal) { // le vernis renvoie la photo de la table, et non les pièces une à une
      const v = toEye().toVar(), up = vec3(0, 1, 0);
      out.addAssign(pmremTexture(env.texture, reflect(v.negate(), up), float(0.12)).rgb.min(5).mul(schlick(clamp(v.y, 0, 1), float(0.045))).mul(0.6));
    }
    if (mirror) {
      const nv = clamp(dot(vec3(0, 1, 0), toEye()), 0, 1);
      out.addAssign(mirror.rgb.min(5).mul(schlick(nv, float(0.045))).mul(worn.mul(0.5).oneMinus()).mul(1.15));
    }
    return out;
  })();
  return m;
}
export function varnishMirror() {
  const r = reflector({ resolutionScale: 0.5, bounces: false, generateMipmaps: true, samples: 0 });
  r.target.rotateX(-Math.PI / 2);
  const ripple = texture(surface(), positionWorld.xz.mul(3.1));
  r.uvNode = r.uvNode.add(ripple.xy.sub(0.5).mul(0.0012));
  return r;
}

/** Voyants : pastilles de plastique à facettes, noyées dans le bois, avec leur épaisseur. */
export function insertMaterial(lights) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  const color = varying(attribute('tint', 'vec3')), info = varying(attribute('info', 'vec4')); // rang, flèche, rayon, angle
  m.outputNode = Fn(() => {
    const q = uv().sub(0.5).mul(2.4).toVar();
    const v = toEye();
    const arrow = info.y;
    // Forme : cercle, ou triangle aux angles adoucis.
    const tri = max(q.y.negate().sub(0.72), abs(q.x).mul(0.92).add(q.y.mul(0.4)).sub(0.46)).sub(0.03);
    const d = mix(length(q).sub(1), tri, arrow).toVar();
    const w = fwidth(d);
    const alpha = smoothstep(w, w.negate(), d);
    // Le fond est 5 mm sous la surface : il glisse avec le regard.
    const below = q.sub(vec2(v.x, v.z.negate()).div(v.y.max(0.25)).mul(0.0032).div(info.z)).toVar();
    const a = atan(below.y, below.x);
    const r = length(below);
    const facets = abs(fract(a.mul(18 / 6.2831853)).sub(0.5)).mul(2);
    const rings = abs(fract(r.mul(3.2)).sub(0.5)).mul(2);
    const cut = facets.mul(0.55).add(rings.mul(0.45));
    const wall = smoothstep(0.82, 1.02, r).mul(arrow.oneMinus());
    const at = vec2(positionWorld.x.add(AXIS).div(W).clamp(0.06, 0.94), positionWorld.z.negate().div(H).min(0.92)); // derrière l'arche, la carte n'existe plus
    const e = vec3(0).toVar();
    lights.forEach((map, g) => e.addAssign(texture(map, at).rgb.mul(levels.element(g))));
    const on = insertLevels.element(info.x.add(0.5).toInt());
    const base = color.mul(color).mul(0.5).add(color.mul(0.1)).mul(cut.mul(0.8).add(0.35)).mul(wall.mul(0.6).oneMinus()).mul(e).div(Math.PI);
    const hot = exp(r.mul(r).mul(-2.2));
    const glow = mix(color.mul(color), color, hot.mul(0.6)).add(hot.mul(0.06)).mul(cut.mul(0.9).add(0.35)).mul(hot.mul(2.6).add(0.7)).mul(on);
    const shine = pmremTexture(env.texture, reflect(v.negate(), vec3(0, 1, 0)), float(0.04)).rgb.mul(0.05);
    return vec4(base.mul(shade(positionWorld)).add(glow).add(shine), alpha);
  })();
  return m;
}

/** Bille du mode léger : la salle au-dessus, le vrai plateau en dessous, sans rien filmer. */
export function plainBallMaterial(tint) {
  const m = new THREE.MeshBasicNodeMaterial(), floor = ground;
  m.colorNode = Fn(() => {
    const v = toEye().toVar(), n = normalize(normalWorld).toVar(), r = reflect(v.negate(), n).toVar(), nv = clamp(dot(n, v), 0, 1);
    const image = pmremTexture(env.texture, r, float(0.06)).rgb.mul(moonlight.mul(-0.7).add(1)).toVar();
    if (floor) { const f = floorSeen(floor, r, float(0.06)); image.assign(mix(image, f.color.mul(1.6), f.share)); }
    const contact = smoothstep(-1, -0.72, normalWorld.y), rim = vec3(0.5, 0.68, 1.1).mul(pow(nv.oneMinus(), 1.6).mul(1.1).add(0.08)).mul(moonlight);
    return image.min(40).add(rim).mul(mix(vec3(0.83, 0.84, 0.86), vec3(1), pow(nv.oneMinus(), 5)).mul(tint)).mul(contact.mul(0.75).add(0.25));
  })();
  return m;
}
/** Bille : miroir d'acier. Le reflet est filmé depuis son centre, puis corrigé pour ce qui est tout près d'elle. */
export function ballMaterial(map, center, tint) {
  const m = new THREE.MeshBasicNodeMaterial();
  m.colorNode = Fn(() => {
    const v = toEye().toVar();
    const t = texture(surface(), positionLocal.xy.mul(38).add(positionLocal.z.mul(17)));
    const scratch = vec3(t.r.sub(0.5), t.g.sub(0.5), t.b.sub(0.1)).mul(0.035);
    const n = normalize(normalWorld.add(modelWorldMatrix.mul(vec4(scratch, 0)).xyz)).toVar();
    const r = reflect(v.negate(), n).toVar();
    const p = positionWorld.sub(center).toVar();
    // Vers le bas, le rayon touche le plateau : la distance est connue, l'image tombe juste jusqu'au contact.
    const down = positionWorld.y.max(0.0002).div(r.y.negate().max(0.02));
    const far = select(r.y.lessThan(-0.02), min(down, 0.6), float(0.28));
    const image = cubeTexture(map, p.add(r.mul(far))).rgb;
    const nv = clamp(dot(n, v), 0, 1);
    const contact = smoothstep(-1, -0.72, normalWorld.y);
    const rim = vec3(0.5, 0.68, 1.1).mul(pow(nv.oneMinus(), 1.6).mul(1.1).add(0.08)).mul(moonlight);
    return image.min(40).mul(moonlight.mul(0.7).add(1)).add(rim).mul(mix(vec3(0.83, 0.84, 0.86), vec3(1), pow(nv.oneMinus(), 5)).mul(tint)).mul(t.b.mul(0.35).oneMinus()).mul(contact.mul(0.75).add(0.25));
  })();
  return m;
}

/** Pièces mobiles : pas de lumière précalculée, elles prennent celle du plateau sous elles et la salle au-dessus. */
/** `skins` : teinte et poli rangés par sommet (attribut `skin`), pour des pièces de couleurs différentes soudées en une seule. */
export function movingMaterial(albedo, { rough = 0.3, metal = false, lights, glow = null, deep = false, map = null, skins = false }) {
  const skin = skins ? attribute('skin', 'vec4') : null, tone = skin ? skin.xyz : tone3(albedo), dull = skin ? skin.w : uniform(rough);
  const m = new THREE.MeshBasicNodeMaterial();
  if (!skins && !glow && !map && !albedo.isNode) m.userData.skin = { value: [...albedo, rough], metal, deep }; // ce qu'il faut pour la souder à une autre
  m.colorNode = Fn(() => {
    const v = toEye().toVar();
    const n = normalize(normalWorld).toVar();
    const nv = clamp(dot(n, v), 0.02, 1);
    const at = vec2(positionWorld.x.add(AXIS).div(W), positionWorld.z.negate().div(H));
    const e = vec3(0).toVar();
    if (deep) e.assign(vec3(0.85, 1.9, 1.65).mul(levels.element(3)));
    else lights.forEach((map, g) => e.addAssign(texture(map, at).level(3).rgb.mul(levels.element(g))));
    // Derrière l'arche, ou haut au-dessus du plateau, une pièce ne reçoit plus que la salle et les guirlandes.
    if (!deep) e.assign(mix(e, vec3(0.95, 0.84, 0.7).mul(levels.element(0)).add(vec3(0.32, 0.2, 0.1).mul(levels.element(1))), smoothstep(1.17, 1.23, positionWorld.z.negate()).max(smoothstep(0.06, 0.16, positionWorld.y).mul(0.7))));
    e.assign(e.div(lum(e).mul(0.45).add(1)).mul(1.25)); // au ras d'une ampoule, la carte du plateau dépasse de loin ce que reçoit la pièce
    const side = n.y.mul(0.42).add(0.58);
    const foot = deep || map ? float(1) : smoothstep(-0.004, 0.018, positionWorld.y).mul(0.6).add(0.4);
    const a = map ? texture(map, uv()).rgb : tone;
    const image = pmremTexture(env.texture, reflect(v.negate(), n), dull).rgb;
    const out = metal ? image.mul(a).add(a.mul(e).mul(0.09)) : a.mul(e).mul(side).div(Math.PI).mul(1.15).add(image.mul(schlick(nv, float(0.045))));
    return out.mul(foot).add(glow ? glow : vec3(0));
  })();
  return m;
}

/** Dôme de bouée : verre dépoli teinté, plein de lumière quand elle frappe. */
export function domeMaterial(flash, color = [1, 0.22, 0.07]) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  color = tone3(color);
  m.outputNode = Fn(() => {
    const v = toEye();
    const n = normalize(normalWorld);
    const nv = clamp(dot(n, v), 0, 1);
    const f = schlick(nv, float(0.05));
    const shine = pmremTexture(env.texture, reflect(v.negate(), n), float(0.05)).rgb.mul(f).mul(1.2);
    const ribs = sin(atan(n.z, n.x).mul(24)).mul(0.12).add(0.88);
    const inside = color.mul(pow(nv, 2).mul(1.6).add(0.25)).mul(ribs).mul(flash.mul(5).add(0.35));
    return vec4(inside.add(shine), clamp(f.add(0.62), 0, 1));
  })();
  return m;
}
/** Verre teinté bombé : cloche, casque, boule de cristal. */
export function glassMaterial(color = [0.8, 0.95, 1], { alpha = 0.12, glow = null } = {}) {
  const tint = tone3(color), body0 = uniform(alpha);
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
  m.outputNode = Fn(() => {
    const v = toEye(), n = normalize(normalWorld).mul(faceDirection);
    const nv = abs(dot(n, v)).toVar();
    const f = schlick(nv, float(0.05)).toVar();
    const shine = pmremTexture(env.texture, reflect(v.negate(), n), float(0.03)).rgb.min(6).mul(f).mul(1.3);
    const a = clamp(f.add(body0).add(pow(nv.oneMinus(), 3).mul(0.35)), 0, 0.92);
    const body = tint.mul(0.05).mul(a).add(glow ? tint.mul(glow).mul(pow(nv, 1.5).mul(0.6).add(0.2)) : vec3(0));
    return vec4(shine.add(body).div(a), a);
  })();
  return m;
}
/** Lave, braise : croûte sombre fendue de lumière, qui coule. */
export function lavaMaterial(level, time, { hot = [1, 0.3, 0.04], crust = [0.05, 0.025, 0.02], scale = 9 } = {}) {
  const cold = tone3(crust), warm = tone3(hot), size = uniform(scale);
  const m = new THREE.MeshBasicNodeMaterial();
  m.colorNode = Fn(() => {
    const q = positionLocal.xz.mul(size).add(vec2(time.mul(0.02), time.mul(0.05)));
    const a = texture(surface(), q).a, b = texture(surface(), q.mul(2.3).add(vec2(time.mul(-0.03), 0.4))).a;
    const crack = smoothstep(0.1, 0.0, abs(a.add(b).sub(1.0))).add(smoothstep(0.62, 0.9, a.mul(b).mul(2)).mul(0.6));
    const heat = crack.mul(level.mul(3).add(0.5));
    return cold.mul(0.3).add(warm.mul(heat)).add(vec3(1, 0.75, 0.3).mul(pow(crack, 3)).mul(level).mul(1.6));
  })();
  return m;
}
/** Image imprimée ou projetée (fronton, écran), éclairée de derrière. */
export function translite(map, level) {
  const m = new THREE.MeshBasicNodeMaterial();
  m.colorNode = Fn(() => {
    const c = texture(map, uv()).rgb;
    const shine = pmremTexture(env.texture, reflect(toEye().negate(), normalize(normalWorld)), float(0.05)).rgb.mul(0.04);
    return c.mul(level).add(shine);
  })();
  return m;
}
/** Fenêtre sur une autre table : l'image vue du même œil (`map`), posée là où elle tombe à l'écran (`box`). */
export function portalMaterial() {
  const box = uniform(new THREE.Vector4(0, 0, 1, 1)), gain = uniform(1), blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  blank.needsUpdate = true;
  const map = texture(blank, screenUV.sub(box.xy).div(box.zw));
  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = map.rgb.mul(gain);
  return { material, map, box, gain };
}
/** Voile plein écran : la table du dessous, dans un rond qui s'ouvre, bordé de velours noir. */
export function veilMaterial() {
  const center = uniform(new THREE.Vector2(0.5, 0.5)), radius = uniform(0), aspect = uniform(1), gain = uniform(1), blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  blank.needsUpdate = true;
  const map = texture(blank, screenUV);
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false });
  material.vertexNode = vec4(positionLocal.xy, 0, 1);
  material.outputNode = Fn(() => {
    const d = length(screenUV.sub(center).mul(vec2(aspect, 1)));
    const inside = smoothstep(radius, radius.mul(0.93), d);
    return vec4(map.rgb.mul(gain).mul(inside), smoothstep(radius.mul(1.16), radius.mul(1.02), d));
  })();
  return { material, map, center, radius, aspect, gain };
}
/** Verre du hublot : presque rien de face, des reflets en rasant. */
export function portMaterial() {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  m.outputNode = Fn(() => {
    const v = toEye();
    const n = normalize(normalWorld);
    const f = schlick(clamp(dot(n, v), 0, 1), float(0.045)).toVar();
    const shine = pmremTexture(env.texture, reflect(v.negate(), n), float(0.03)).rgb.min(6).mul(f);
    const a = clamp(f.add(0.05), 0, 0.8);
    const dim = shade(positionWorld).oneMinus().mul(0.35); // l'ombre d'une bille se voit à peine sur le verre
    return vec4(shine.add(vec3(0.004, 0.02, 0.02)).div(a), clamp(a.add(dim), 0, 0.9));
  })();
  return m;
}
/** La vitre du flipper : un reflet d'enseigne et de plafonnier, à peine de la poussière et des traces de doigts. Elle n'ajoute que de la lumière. */
export function paneMaterial(dusk) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
  m.outputNode = Fn(() => {
    const p = positionWorld.xz.toVar(), v = toEye().toVar();
    const f = schlick(clamp(dot(normalize(normalWorld), v), 0, 1), float(0.04)).toVar();
    // Le reflet glisse avec le regard, comme celui d'un objet lointain.
    const r = reflect(v.negate(), normalize(normalWorld)).toVar(), q = vec2(r.x.div(r.y.max(0.2)), r.z.div(r.y.max(0.2))).toVar();
    const bar = (x, y, w, h, soft) => smoothstep(w + soft, w - soft, abs(q.x.sub(x).add(q.y.sub(y).mul(0.12)))).mul(smoothstep(h + soft, h - soft, abs(q.y.sub(y))));
    const tube = vec3(1, 0.9, 0.74).mul(bar(-0.33, -0.95, 0.05, 0.5, 0.045).add(bar(0.36, -1.25, 0.04, 0.35, 0.05).mul(0.7))).mul(0.9);
    const sign = vec3(1, 0.32, 0.2).mul(bar(0.02, -1.95, 0.5, 0.09, 0.12)).mul(0.8);
    const t = texture(surface(), p.mul(2.3)), fine = texture(surface(), p.mul(13).add(0.2));
    const film = smoothstep(0.5, 0.95, t.a.mul(0.7).add(fine.b.mul(0.5))), dust = smoothstep(0.8, 1, fine.a).mul(0.0022);
    const side = abs(uv().sub(0.5)).mul(2), hem = smoothstep(1, 0.86, side.x).mul(smoothstep(1, 0.94, side.y));
    const c = tube.mul(mix(vec3(1), vec3(0.12, 0.16, 0.3), dusk)).add(sign).mul(f).mul(film.mul(0.5).add(0.6)).add(vec3(1, 0.92, 0.8).mul(dust.add(film.mul(0.0016))));
    return vec4(c.mul(hem), 1);
  })();
  return m;
}
/** Tache de lumière d'un petit projecteur, posée sur le plateau : le tir demandé, montré par la machine elle-même. */
export function poolMaterial(level, color = [1, 0.62, 0.16]) {
  const tint = tone3(color);
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  m.outputNode = Fn(() => {
    const d = length(uv().sub(0.5)).mul(2), core = smoothstep(1, 0.25, d), rim = smoothstep(0.12, 0, abs(d.sub(0.72))).mul(0.55);
    return vec4(tint.mul(core.mul(core).mul(0.75).add(rim)).mul(level), 1);
  })();
  return m;
}
/** Fenêtre de plastique dans le plateau : éteinte, un verre fumé ; allumée, l'image ressort par en dessous. L'ombre de la bille y passe. */
export function windowMaterial(map, level) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  m.outputNode = Fn(() => {
    const v = toEye(), t = texture(map, uv().add(vec2(v.x, v.z.negate()).mul(-0.012))), k = shade(positionWorld);
    const q = abs(uv().sub(0.5)).mul(2), glow = smoothstep(1.25, 0.1, length(q)).mul(0.5).add(0.75);
    const shine = pmremTexture(env.texture, reflect(v.negate(), vec3(0, 1, 0)), float(0.06)).rgb.mul(0.05);
    return vec4(t.rgb.mul(level.mul(glow).mul(1.7).add(0.1)).mul(k).add(shine), texture(map, uv()).a);
  })();
  return m;
}
/** Œil du kraken : verre lumineux fendu, qui suit la bille. */
export function eyeMaterial(anger, calm = [0.25, 2.1, 1.2], cross = [3.2, 0.35, 0.08]) {
  const still = tone3(calm), angry = tone3(cross);
  const m = new THREE.MeshBasicNodeMaterial();
  m.colorNode = Fn(() => {
    const p = normalize(positionLocal);
    const iris = smoothstep(0.35, 0.95, p.z);
    const rays = sin(atan(p.y, p.x).mul(26)).mul(0.15).add(0.85);
    const slit = smoothstep(0.17, 0.1, abs(p.x)).mul(smoothstep(0.75, 0.55, abs(p.y))).mul(step(0, p.z));
    const c = mix(still, angry, anger);
    const shine = pmremTexture(env.texture, reflect(toEye().negate(), normalize(normalWorld)), float(0.04)).rgb.mul(0.12);
    return mix(c.mul(iris.mul(0.9).add(0.12)).mul(rays), vec3(0.004), slit).add(shine);
  })();
  return m;
}
/** Verre éclairé de l'intérieur : hublots du sous-marin, lanterne. */
export function lampMaterial(color, level) {
  const tint = tone3(color);
  const m = new THREE.MeshBasicNodeMaterial();
  m.colorNode = Fn(() => {
    const nv = clamp(dot(normalize(normalWorld), toEye()), 0, 1);
    const shine = pmremTexture(env.texture, reflect(toEye().negate(), normalize(normalWorld)), float(0.05)).rgb.mul(0.1);
    return tint.mul(level.mul(3.2).add(0.05)).mul(nv.mul(0.7).add(0.3)).add(shine);
  })();
  return m;
}
/** Faisceau du phare dans la brume. */
export function beamMaterial(level, color = [1, 0.82, 0.5]) {
  const tint = tone3(color);
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  m.outputNode = Fn(() => {
    const nv = abs(dot(normalize(normalWorld), toEye()));
    const k = pow(uv().y, 1.6).mul(pow(nv, 1.5)).mul(level).mul(0.32);
    return vec4(tint.mul(k), 1);
  })();
  return m;
}
void envAt; void floor; void step; void faceDirection;

/** Passages usés du plateau, dessinés d'après le plan de la table : une petite image, lue avec le grain. */
export function trackMap(table, { SLINGS = [] } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), w = (c.width = 256), h = (c.height = 512);
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.setTransform(w / W, 0, 0, -h / H, 0, h);
  g.globalCompositeOperation = 'lighter';
  const spot = (x, y, r, k) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${k})`); q.addColorStop(0.55, `rgba(255,255,255,${k * 0.55})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const path = (points, r, k) => { for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r * 0.35)); for (let j = 0; j < n; j++) spot(a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n, r, k); } };
  // Devant chaque batteur : l'arc que balaie la bille renvoyée, et sa roulée au repos.
  for (const f of table.flippers) if (Math.abs(f.z0) < 0.01) for (let a = -0.55; a <= 0.6; a += 0.12) for (const q of [0.55, 0.85, 1.1]) spot(f.px + f.side * f.length * q * Math.cos(a), f.py + f.length * q * Math.sin(a) + 0.018, 0.026, 0.1);
  for (const [x, y] of SLINGS) spot(x, y, 0.05, 0.2);
  for (const b of table.bumpers) if ((b.z ?? 0) === 0) for (let i = 0; i < 12; i++) spot(b.ax + 0.041 * Math.cos((i * Math.PI) / 6), b.ay + 0.041 * Math.sin((i * Math.PI) / 6), 0.022, 0.2);
  for (const q of table.holes) if (!q.deck) for (let i = 0; i < 9; i++) spot(q.x + (q.r + 0.006) * Math.cos(i * 0.7), q.y + (q.r + 0.006) * Math.sin(i * 0.7), 0.016, 0.22);
  for (const t of table.tracks) path([[t.p[0], t.p[1] - 0.1], [t.p[0], t.p[1]]], 0.024, 0.13);
  for (const s of [...table.targets, ...table.drops]) if (!((s.base ?? 0) < -0.01)) spot((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2, 0.03, 0.3);
  path([[LANE.x, 0.05], [LANE.x, LANE.top]], 0.014, 0.16);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}
