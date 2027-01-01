// L'envers du flipper : ses matières. Tout est peint ici, couleur et relief : contreplaqué, fil émaillé, zinc, laiton, tôle
// martelée, gaine tissée, étiquettes imprimées, verre. Une crasse commune et l'ombre des recoins les tiennent ensemble.
import * as THREE from 'three/webgpu';
import { abs, attribute, cameraPosition, clamp, cubeTexture, dot, float, fract, hash, instanceIndex, mix, normalMap, normalWorld, normalize, positionGeometry, positionWorld, pow, reflect, select, smoothstep, texture, uniform, uv, vec2, vec3 } from 'three/tsl';
import { HIGH, WIDE } from '../kit/guts.js';
import { frugal } from './regime.js';

export const noise = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const wrapped = (image, { srgb = false, aniso = 16 } = {}) => {
  const t = new THREE.CanvasTexture(image);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  Object.assign(t, { anisotropy: frugal ? 4 : aniso, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  return t;
};

/** Bruit lissé qui se répète tous les `nx`, `ny` carreaux. */
export function lattice(nx, ny, seed) {
  const r = noise(seed), v = Float32Array.from({ length: nx * ny }, r);
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b);
    const at = (p, q) => v[(((q % ny) + ny) % ny) * nx + (((p % nx) + nx) % nx)];
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - w) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * w;
  };
}
/** Peint une matière point par point : `point(u, v)` rend [r, g, b, relief, poli], de 0 à 1. Couleur, normales et poli en sortent. */
export function matter(w, h, depth, point) {
  const color = canvas(w, h), bump = canvas(w, h), a = color.getContext('2d').createImageData(w, h), b = bump.getContext('2d').createImageData(w, h), tall = new Float32Array(w * h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const q = point(x / w, y / h);
    for (let k = 0; k < 3; k++) a.data[4 * i + k] = 255 * q[k];
    a.data[4 * i + 3] = 255;
    tall[i] = q[3];
    b.data[4 * i + 2] = 255 * (q[4] ?? 0.5); // le bleu d'une normale se retrouve par calcul : il porte le poli
  }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const dx = (tall[y * w + ((x + 1) % w)] - tall[y * w + ((x - 1 + w) % w)]) * depth, dy = (tall[((y + 1) % h) * w + x] - tall[((y - 1 + h) % h) * w + x]) * depth, l = Math.hypot(dx, dy, 1);
    b.data[4 * i] = 255 * (0.5 - (0.5 * dx) / l); b.data[4 * i + 1] = 255 * (0.5 + (0.5 * dy) / l); b.data[4 * i + 3] = 255;
  }
  color.getContext('2d').putImageData(a, 0, 0);
  bump.getContext('2d').putImageData(b, 0, 0);
  return { color: wrapped(color, { srgb: true }), bump: wrapped(bump) };
}
const lerp = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Contreplaqué de bouleau, au dos : placage déroulé, veines larges, pores, coups de scie. */
function plywood() {
  const wide = lattice(3, 5, 11), warp = lattice(5, 9, 23), fine = lattice(12, 220, 37), pore = lattice(64, 512, 41), stain = lattice(4, 3, 53), saw = lattice(190, 4, 61);
  return matter(frugal ? 512 : 1024, frugal ? 256 : 512, 2.2, (u, v) => {
    const bend = wide(u * 3, v * 5) * 0.7 + warp(u * 5, v * 9) * 0.22, ring = Math.sin((v * 5 + bend * 2.6) * 2 * Math.PI * 1.6), late = step(0.55, 0.98, ring);
    const g = fine(u * 12, v * 220), p = step(0.8, 0.93, pore(u * 64, v * 512)), s = stain(u * 4, v * 3), k = 0.82 + 0.16 * g - 0.2 * late - 0.16 * p - 0.18 * step(0.5, 0.95, s);
    return [0.6 * k + 0.02, (0.465 - 0.04 * late) * k + 0.014, (0.33 - 0.05 * late) * k + 0.012, 0.5 + 0.3 * g - 0.14 * p - 0.16 * late + 0.1 * saw(u * 190, v * 4), 0.66 + 0.2 * g + 0.12 * p];
  });
}
/** Zinc : fleurs de galvanisation, rayures, piqûres. */
function galvanised() {
  const r = noise(97), n = 90, at = Array.from({ length: n }, () => [r(), r(), r(), r() * 6.3]), blot = lattice(6, 6, 71), grain = lattice(120, 120, 73), size = 256, cuts = Array.from({ length: 26 }, () => [r(), r(), r() * 3.14, 0.1 + 0.4 * r()]);
  return matter(size, size, 1.6, (u, v) => {
    let best = 9, cell = at[0];
    for (const c of at) { let dx = Math.abs(u - c[0]), dy = Math.abs(v - c[1]); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const d = dx * dx + dy * dy; if (d < best) (best = d), (cell = c); }
    const line = 0.5 + 0.5 * Math.sin((u * Math.cos(cell[3]) + v * Math.sin(cell[3])) * 260), dull = blot(u * 6, v * 6), g = grain(u * 120, v * 120);
    let cut = 0;
    for (const [x, y, a, l] of cuts) { const dx = u - x, dy = v - y, along = dx * Math.cos(a) + dy * Math.sin(a), off = Math.abs(dy * Math.cos(a) - dx * Math.sin(a)); if (Math.abs(along) < l / 2 && off < 0.0032) cut = 1; }
    const k = 0.62 + 0.13 * cell[2] + 0.05 * line - 0.17 * step(0.45, 0.9, dull) + 0.16 * cut;
    return [k, k * 1.0, k * 1.015, 0.5 + 0.05 * line - 0.35 * cut + 0.12 * g, 0.3 + 0.24 * cell[2] + 0.3 * step(0.4, 0.9, dull) + 0.08 * g - 0.12 * cut];
  });
}
/** Tôle martelée, peinte au four. */
function hammered() {
  const r = noise(131), at = Array.from({ length: 150 }, () => [r(), r(), 0.6 + 0.8 * r()]), chip = lattice(9, 9, 77), fine = lattice(90, 90, 79);
  return matter(256, 256, 3.4, (u, v) => {
    let a = 9, b = 9;
    for (const c of at) { let dx = Math.abs(u - c[0]), dy = Math.abs(v - c[1]); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const d = Math.hypot(dx, dy) * c[2]; d < a ? ((b = a), (a = d)) : d < b && (b = d); }
    const bowl = step(0, 0.03, b - a), t = chip(u * 9, v * 9), k = 0.72 + 0.28 * bowl - 0.12 * t;
    return [0.17 * k, 0.29 * k, 0.26 * k, bowl * 0.8 + 0.04 * fine(u * 90, v * 90), 0.26 + 0.22 * (1 - bowl) + 0.12 * t];
  });
}
/** Fil de cuivre émaillé, rangé spire contre spire : u fait le tour, v suit la bobine. */
function winding() {
  const turns = 22, slip = lattice(5, turns, 83), tone = lattice(3, turns, 89), dust = lattice(24, 60, 91);
  return matter(128, 704, 5, (u, v) => {
    const y = v * turns + 0.16 * (slip(u * 5, v * turns) - 0.5), f = y - Math.floor(y), round = Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)), t = tone(u * 3, Math.floor(y)), d = dust(u * 24, v * 60), k = (0.35 + 0.65 * round) * (0.8 + 0.3 * t);
    return [0.86 * k, (0.36 + 0.06 * t) * k, (0.14 + 0.04 * d) * k, round, 0.2 + 0.18 * d + 0.35 * (1 - round)];
  });
}
/** Gaine tissée : brins croisés. */
function braid() {
  return matter(128, 64, 3.6, (u, v) => {
    const a = (u * 16 + v * 8) % 1, b = (((u * 16 - v * 8) % 1) + 1) % 1, over = (Math.floor(u * 16 + v * 8) + Math.floor(u * 16 - v * 8 + 64)) % 2, h = over ? Math.sin(a * Math.PI) : Math.sin(b * Math.PI), k = 0.55 + 0.45 * h;
    return [k, k, k, h, 0.8];
  });
}
/** Taches et grain, sans relief : quatre bruits dans une image. */
function grime() {
  const a = lattice(6, 6, 3), b = lattice(24, 24, 5), c = lattice(90, 90, 7), im = canvas(256, 256), g = im.getContext('2d'), d = g.createImageData(256, 256);
  for (let y = 0, i = 0; y < 256; y++) for (let x = 0; x < 256; x++, i += 4) { const [u, v] = [x / 256, y / 256]; d.data[i] = 255 * (0.6 * a(u * 6, v * 6) + 0.4 * b(u * 24, v * 24)); d.data[i + 1] = 255 * b(u * 24, v * 24); d.data[i + 2] = 255 * c(u * 90, v * 90); d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
  return wrapped(im);
}

/** Planche d'étiquettes : quatre colonnes, quatre rangs. Bobines, relais, avertissements, tampons d'atelier. */
export const LABELS = 4;
function labels() {
  const c = canvas(1024, 1024), g = c.getContext('2d'), r = noise(207);
  const coils = [['A-14-1200', 'BATTEUR GAUCHE'], ['G-23-750', 'BUMPER'], ['B-28-1500', 'RENVOI'], ['K-24-960', 'ÉJECTEUR']], relays = [['R 7', 'TILT'], ['R 12', 'BILLE'], ['R 3', 'JEU'], ['R 18', 'SÉRIE']];
  const signs = [['50 V ~', 'COUPER LE COURANT'], ['N° 4', 'CHÂSSIS'], ['48 V', 'NE PAS TOUCHER'], ['N° 9', 'FUSIBLE 5 A']], marks = ['CONTRÔLÉ', 'BANC 4', '12·3·58', 'BON'];
  for (let i = 0; i < 16; i++) {
    const x = (i % 4) * 256, y = Math.floor(i / 4) * 256, row = Math.floor(i / 4), old = 0.86 + 0.14 * r();
    g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip();
    g.fillStyle = row === 2 ? ['#b3261c', '#d8c9a4', '#d29a1c', '#d8c9a4'][i % 4] : `rgb(${222 * old},${203 * old},${160 * old})`;
    g.fillRect(x, y, 256, 256);
    for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(92,58,22,${0.015 + 0.05 * r()})`; g.beginPath(); g.ellipse(x + r() * 256, y + r() * 256, 3 + 34 * r(), 2 + 18 * r(), r() * 3, 0, 7); g.fill(); }
    const ink = row === 2 && i % 4 === 0 ? '#f2e6cc' : '#241a14';
    g.fillStyle = g.strokeStyle = ink; g.textAlign = 'center'; g.lineWidth = 4;
    if (row < 3) {
      const [big, small] = [coils, relays, signs][row][i % 4];
      g.strokeRect(x + 12, y + 74, 232, 108);
      g.font = 'bold 46px "Arial Narrow", Arial, sans-serif'; g.fillText(big, x + 128, y + 128, 214);
      g.font = 'bold 22px "Arial Narrow", Arial, sans-serif'; g.fillText(small, x + 128, y + 164, 214);
    } else { g.fillStyle = g.strokeStyle = 'rgba(48,40,92,.75)'; g.translate(x + 128, y + 128); g.rotate(-0.12); g.lineWidth = 5; g.strokeRect(-104, -38, 208, 76); g.font = 'bold 40px "Courier New", monospace'; g.fillText(marks[i % 4], 0, 14, 190); }
    g.restore();
  }
  return wrapped(c, { srgb: true });
}

let painted = null; // peintes une fois, elles servent au puits et aux grands moments
export const paints = () => (painted ??= { dirt: grime(), wood: plywood(), zinc: galvanised(), paint: hammered(), wire: winding(), weave: braid(), print: labels() });
/** Les matières du puits. `near` : elles s'assombrissent contre les parois, comme tout ce qui se touche ; un autre décor donne le sien. */
export function matters(wallMaps = [], shade = null) {
  const { dirt, wood, zinc, paint, wire, weave, print } = paints(), glow = uniform(0.5);
  const seed = hash(instanceIndex), rub = texture(dirt, positionGeometry.xz.add(positionGeometry.yy.mul(0.7)).mul(9).add(vec2(seed, seed.mul(3.7))));
  const gap = clamp(float(WIDE).sub(abs(positionWorld.x)).min(float(HIGH).sub(abs(positionWorld.y))), 0, 0.2), near = shade ?? smoothstep(-0.004, 0.042, gap).mul(0.78).add(0.22);
  const make = (kind, color, rough, metal, more = {}) => {
    const m = new kind({ metalness: metal });
    const soil = smoothstep(0.42, 0.85, rub.r), base = color.isNode ? color : vec3(...new THREE.Color(color).toArray());
    m.colorNode = mix(base, base.mul(vec3(0.34, 0.25, 0.17)), soil.mul(more.dirt ?? 0.55)).mul(near).mul(seed.mul(0.18).add(0.88));
    m.roughnessNode = clamp((rough.isNode ? rough : float(rough)).add(soil.mul(0.3)).add(rub.b.sub(0.5).mul(0.12)), 0.04, 1);
    m.aoNode = near;
    if (more.normal) m.normalNode = normalMap(vec3(more.normal.rg, 1), vec2(more.deep ?? 1));
    if (more.coat) Object.assign(m, { clearcoat: more.coat, clearcoatRoughness: more.coatRough ?? 0.18 });
    return m;
  };
  const Std = THREE.MeshStandardNodeMaterial, Phy = frugal ? Std : THREE.MeshPhysicalNodeMaterial;
  const on = (map, scale) => texture(map, positionGeometry.xz.add(positionGeometry.yy).mul(scale).add(seed));
  const windColor = texture(wire.color, uv()), windBump = texture(wire.bump, uv()), zincBump = on(zinc.bump, 14), paintAt = positionGeometry.xy.mul(9), paintBump = texture(paint.bump, paintAt);
  // Métaux et plastiques unis : une seule matière, dont chaque sommet dit la teinte et le fini.
  const finish = attribute('finish', 'vec3'), skin = make(Std, attribute('tone', 'vec3').mul(mix(vec3(1), on(zinc.color, 14).rgb.mul(1.35), finish.z)), mix(finish.x, zincBump.b, finish.z), 1, { dirt: 0.5 });
  skin.metalnessNode = finish.y;
  skin.normalNode = normalMap(vec3(zincBump.rg, 1), vec2(finish.z.mul(0.45)));
  // Le bois : sa carte commune, et sur chaque paroi l'ombre des pièces et la lumière des ampoules, peintes d'avance.
  const board = (map) => {
    const m = new Std({ metalness: 0 }), shade = map ? texture(map, attribute('place', 'vec2')) : vec3(1, 0, 0), bump = texture(wood.bump, uv()), fine = texture(wood.bump, uv().mul(vec2(3, 5)).add(0.37)); // de près, un second fil plus serré
    m.colorNode = texture(wood.color, uv()).rgb.mul(map ? shade.r.mul(0.86).add(0.14) : near).mul(fine.b.mul(0.5).add(0.62));
    m.roughnessNode = bump.b;
    m.normalNode = normalMap(vec3(bump.rg.add(fine.rg).mul(0.5), 1), vec2(0.9));
    if (map) m.emissiveNode = texture(wood.color, uv()).rgb.mul(vec3(1, 0.42, 0.13)).mul(shade.g.mul(shade.g)).mul(glow).mul(1.25);
    return m;
  };
  // Le câble : deux teintes, la seconde en spirale, sur une gaine tissée ou lisse.
  const cord = new Std({ metalness: 0 }), along = uv().x, weaveAt = texture(weave.bump, vec2(along.mul(85), uv().y.mul(2)));
  const twist = smoothstep(0.8, 0.84, fract(along.mul(55).add(uv().y))), tint = mix(attribute('hue', 'vec3'), attribute('trace', 'vec3'), twist);
  const dust = texture(dirt, positionWorld.xz.mul(7).add(positionWorld.y));
  cord.colorNode = mix(tint.mul(texture(weave.color, vec2(along.mul(85), uv().y.mul(2))).r), vec3(0.09, 0.06, 0.04), smoothstep(0.45, 0.9, dust.r).mul(0.5)).mul(near).mul(attribute('deep', 'float'));
  cord.roughnessNode = float(0.72).add(dust.b.mul(0.2));
  cord.normalNode = normalMap(vec3(weaveAt.rg, 1), vec2(0.8));
  cord.aoNode = near;

  // Verre : presque rien de face, un liseré et des reflets en rasant ; le filament brûle dedans.
  const toEye = normalize(cameraPosition.sub(positionWorld)), rim = pow(clamp(dot(normalWorld, toEye), 0, 1).oneMinus(), 2.4);
  const glass = new Phy({ metalness: 0, roughness: 0.04, transparent: true, depthWrite: false, color: 0xffffff });
  glass.opacityNode = rim.mul(0.5).add(0.1);
  glass.emissiveNode = vec3(1, 0.46, 0.15).mul(glow).mul(rim.mul(0.35).add(0.22));
  const hot = new THREE.MeshBasicNodeMaterial();
  hot.colorNode = vec3(1, 0.58, 0.2).mul(glow.mul(9).add(0.15));

  return {
    glow, dirt, print, near, rim, wallsOf: () => wallMaps.map(board), wood: board(null), cord, glass, hot,
    copper: make(Phy, windColor.rgb, windBump.b, 1, { normal: windBump, dirt: 0.4, coat: 0.55, coatRough: 0.22 }),
    skin,
    paper: make(Std, texture(print, vec2(fract(uv().x.add(select(uv().y.greaterThan(0.5), float(instanceIndex.mod(4)).div(4), float(0)))), uv().y)).rgb, 0.78, 0, { dirt: 0.5 }),
    paint: make(Phy, texture(paint.color, paintAt).rgb, paintBump.b, 0.25, { normal: paintBump, deep: 0.7, dirt: 0.35, coat: 0.5, coatRough: 0.2 }),
  };
}

/** Plastique teinté d'un voyant, éclairé par-derrière. */
export function jewelMaterial(glow) {
  const m = new THREE.MeshStandardNodeMaterial({ roughness: 0.25, metalness: 0 }), k = hash(instanceIndex.add(7)), hue = mix(mix(vec3(1, 0.05, 0.02), vec3(1, 0.42, 0.03), smoothstep(0.3, 0.34, k)), vec3(0.04, 0.6, 0.16), smoothstep(0.84, 0.86, k));
  // L'ampoule est derrière : le centre brûle, le bord s'éteint.
  const d = positionGeometry.xz.length().div(0.0125), core = pow(clamp(d.oneMinus(), 0, 1), 1.6);
  m.colorNode = hue.mul(0.16);
  m.emissiveNode = mix(hue, vec3(1, 0.6, 0.25), core.mul(0.35)).mul(glow).mul(core.mul(0.9).add(0.05));
  return m;
}
/** Ampoules d'une bobine à traverser : leur éclat et leur couleur leur sont propres. */
export function bulbMaterials(level, tint) {
  const hot = new THREE.MeshBasicNodeMaterial(), glass = new THREE.MeshStandardNodeMaterial({ roughness: 0.05, transparent: true, depthWrite: false });
  hot.colorNode = tint.add(0.12).mul(level).mul(3);
  glass.opacityNode = float(0.45);
  glass.colorNode = vec3(0.5, 0.42, 0.32);
  glass.emissiveNode = tint.mul(level).mul(0.7);
  return { hot, glass };
}
/** Acier poli : le décor filmé depuis la bille. `sky_` : la clarté qu'on lui ajoute, moins dans un lieu sombre. */
export function chrome(map, sky_ = 1) {
  const m = new THREE.MeshBasicNodeMaterial(), v = normalize(cameraPosition.sub(positionWorld)), n = normalize(normalWorld), edge = pow(clamp(dot(n, v), 0, 1).oneMinus(), 3);
  const seen = cubeTexture(map, reflect(v.negate(), n)).rgb.min(30), sky = smoothstep(-0.2, 1, n.y);
  m.colorNode = seen.mul(1 + 1.1 * sky_).add(vec3(0.2, 0.2, 0.21).mul(sky.mul(0.8).add(0.12)).mul(sky_)).add(vec3(0.42, 0.44, 0.48).mul(edge).mul(sky_)).add(vec3(5, 4.6, 4).mul(0.3 + 0.7 * sky_).mul(pow(clamp(dot(n, normalize(vec3(-0.35, 0.72, 0.6))), 0, 1), 90)));
  return m;
}

/** Halo d'une lampe et poussière : lumière seule, qui s'ajoute. `level` : éclat. */
export function haloMaterial(level, color = [1, 0.5, 0.17], power = 3) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), d = uv().sub(0.5).length().mul(2);
  m.colorNode = (color.isNode ? color : vec3(...color)).mul(level).mul(pow(clamp(d.oneMinus(), 0, 1), power));
  return m;
}
