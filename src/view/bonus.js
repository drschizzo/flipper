// Les bonus à l'image : fenêtres du choix, noyées dans le plateau, médaille portée sur le tablier, ressort entre les batteurs.
import * as THREE from 'three/webgpu';
import { AXIS } from '../kit/cabinet.js';
import { BONUS, SPRING, named } from '../kit/bonus.js';
import { uniform } from 'three/tsl';
import { windowMaterial } from './materials.js';
import { V, fuse, tube, slab } from './geo.js';

const NIGHT = '#0d0a10', GOLD = '#e2b45c', PALE = '#fff0c4', FONT = '"Copperplate", "Copperplate Gothic Bold", Georgia, serif';
const FAMILY = { nombre: ['#b3265a', '#3a0a1f'], force: ['#c2571a', '#3a1606'], etincelle: ['#2f6fd6', '#0a1c44'], garde: ['#2c9460', '#08301f'] };
const tint = (id) => FAMILY[BONUS[id]?.family] ?? FAMILY.force;
/** Dessins, dans un carré de -1 à 1 : formes pleines, or et acier, sans cerne. */
const shape = (g, pts, c) => { g.beginPath(); for (const [x, y] of pts) g.lineTo(x, y); g.closePath(); g.fillStyle = c; g.fill(); };
const line = (g, w, c, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
const ring = (g, x, y, r, w, c, a = 0, b = 7) => { g.beginPath(); g.arc(x, y, r, a, b); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
const ball = (g, x, y, r) => { const q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(0.35, '#d5dbe4'); q.addColorStop(0.8, '#6f7a8a'); q.addColorStop(1, '#aab4c2'); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = q; g.fill(); };
const bolt = (g, x, y, k, c = PALE) => shape(g, [[0.18, -0.92], [-0.52, 0.12], [-0.06, 0.12], [-0.2, 0.92], [0.52, -0.2], [0.06, -0.2], [0.42, -0.92]].map(([u, v]) => [x + k * u, y + k * v]), c);
const word = (g, t, x, y, size, c = NIGHT) => { g.save(); g.translate(x, y); g.scale(0.01, 0.01); g.font = `bold ${size * 100}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, 0, 0); g.restore(); };
const ICONS = {
  jumelle: (g) => { ball(g, -0.38, 0.14, 0.44); ball(g, 0.4, -0.12, 0.44); },
  carambole: (g) => { ball(g, -0.45, 0.24, 0.38); ball(g, 0.45, 0.24, 0.38); for (const a of [-0.7, 0, 0.7]) line(g, 0.09, PALE, [[0.42 * Math.sin(a), -0.04 - 0.36 * Math.cos(a)], [0.85 * Math.sin(a), -0.04 - 0.82 * Math.cos(a)]]); },
  releve: (g) => { ring(g, 0, 0, 0.7, 0.13, GOLD, -2.3, 2.1); shape(g, [[-0.82, -0.3], [-0.36, -0.36], [-0.42, -0.86]], GOLD); ball(g, 0, 0, 0.36); },
  essaim: (g) => { const p = [[-0.58, -0.44], [0.58, -0.44], [-0.58, 0.44], [0.58, 0.44]]; for (const q of p) line(g, 0.045, GOLD, [[0, 0], q]); for (const [x, y] of p) ball(g, x, y, 0.25); ball(g, 0, 0, 0.35); },
  masse: (g) => { line(g, 0.17, GOLD, [[-0.55, 0.8], [0.12, -0.12]]); g.save(); g.translate(0.2, -0.26); g.rotate(0.63); shape(g, [[-0.62, -0.3], [0.62, -0.3], [0.62, 0.3], [-0.62, 0.3]], PALE); shape(g, [[-0.62, 0.08], [0.62, 0.08], [0.62, 0.3], [-0.62, 0.3]], GOLD); g.restore(); },
  elan: (g) => { for (const [y, x, w] of [[-0.32, -0.05, 0.08], [0, -0.2, 0.12], [0.32, -0.05, 0.08]]) line(g, w, GOLD, [[-0.9, y], [x, y]]); ball(g, 0.36, 0, 0.48); },
  serie: (g) => { [0.4, 0.75, 1.2].forEach((h, i) => { const x = -0.6 + i * 0.6; shape(g, [[x - 0.2, 0.75], [x + 0.2, 0.75], [x + 0.2, 0.75 - h], [x, 0.55 - h], [x - 0.2, 0.75 - h]], i === 2 ? PALE : GOLD); }); },
  grace: (g) => { shape(g, Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12, r = i % 2 ? 0.52 : 0.94; return [r * Math.sin(a), -r * Math.cos(a)]; }), GOLD); word(g, '×2', 0, 0.03, 0.62); },
  foudre: (g) => bolt(g, 0, 0, 1),
  fronde: (g) => { line(g, 0.15, GOLD, [[0, 0.88], [0, 0.24], [-0.52, -0.4]]); line(g, 0.15, GOLD, [[0, 0.24], [0.52, -0.4]]); line(g, 0.06, PALE, [[-0.52, -0.4], [0, -0.1], [0.52, -0.4]]); ball(g, 0, -0.42, 0.3); },
  dynamo: (g) => { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; shape(g, [[0.4 * Math.cos(a - 0.3), 0.4 * Math.sin(a - 0.3)], [0.92 * Math.cos(a + 0.25), 0.92 * Math.sin(a + 0.25)], [0.45 * Math.cos(a + 0.5), 0.45 * Math.sin(a + 0.5)]], GOLD); } g.beginPath(); g.arc(0, 0, 0.44, 0, 7); g.fillStyle = PALE; g.fill(); bolt(g, 0, 0, 0.38, NIGHT); },
  arc: (g) => { ring(g, 0, 0, 0.72, 0.1, GOLD); g.save(); g.beginPath(); g.arc(0, 0, 0.6, 0, 7); g.clip(); g.fillStyle = PALE; g.fillRect(-1, 0.12, 2, 1); g.restore(); bolt(g, 0, -0.02, 0.48, GOLD); },
  renvoi: (g) => { line(g, 0.15, GOLD, [[-0.55, -0.8], [-0.55, 0.72], [0.5, 0.72], [0.5, -0.2]]); shape(g, [[0.14, -0.12], [0.5, -0.72], [0.86, -0.12]], GOLD); ball(g, -0.03, 0.2, 0.33); },
  revanche: (g) => { g.beginPath(); g.moveTo(0, -0.92); g.lineTo(0.72, -0.62); g.quadraticCurveTo(0.74, 0.45, 0, 0.92); g.quadraticCurveTo(-0.74, 0.45, -0.72, -0.62); g.closePath(); g.fillStyle = GOLD; g.fill(); word(g, '×2', 0, -0.06, 0.72); },
  ressort: (g) => { line(g, 0.1, GOLD, [[-0.4, 0.84], [0.4, 0.68], [-0.4, 0.52], [0.4, 0.36], [-0.4, 0.2], [0.4, 0.06]]); line(g, 0.14, PALE, [[-0.55, -0.02], [0.55, -0.02]]); ball(g, 0, -0.47, 0.37); },
  ralenti: (g) => { shape(g, [[-0.5, -0.72], [0.5, -0.72], [0.06, 0], [0.5, 0.72], [-0.5, 0.72], [-0.06, 0]], PALE); shape(g, [[-0.32, -0.46], [0.32, -0.46], [0, 0]], GOLD); shape(g, [[0, 0.3], [0.44, 0.72], [-0.44, 0.72]], GOLD); for (const y of [-0.8, 0.8]) line(g, 0.13, GOLD, [[-0.6, y], [0.6, y]]); },
};
const icon = (g, id, x, y, r) => { g.save(); g.translate(x, y); g.scale(r, r); ICONS[id](g); g.restore(); };
/** Médaillon : émail bombé cerclé d'or. */
function medallion(g, id, x, y, r) {
  const [light, dark] = tint(id), q = g.createRadialGradient(x, y - r * 0.4, r * 0.1, x, y, r);
  q.addColorStop(0, light); q.addColorStop(1, dark);
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = q; g.fill();
  ring(g, x, y, r, r * 0.07, GOLD); ring(g, x, y, r * 0.89, r * 0.02, GOLD);
  icon(g, id, x, y, r * 0.6);
}
/** Niveau d'un bonus : autant d'étoiles, côte à côte. */
function stars(g, x, y, r, rank) {
  for (let i = 0; i < rank; i++) { const u = x + (i - (rank - 1) / 2) * r * 1.5; for (const [k, c] of [[1.35, NIGHT], [1, '#ffd66b']]) shape(g, Array.from({ length: 10 }, (_, n) => { const b = (n * Math.PI) / 5 - Math.PI / 2, q = r * k * (n % 2 ? 0.44 : 0.95); return [u + q * Math.cos(b), y + q * Math.sin(b)]; }), c); }
}

/** Attractions d'une table, pour ses fenêtres. */
const FAIR = {
  proies: (g, GOLD) => { ring(g, 0, 0, 0.8, 0.09, GOLD); ring(g, 0, 0, 0.44, 0.09, GOLD); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; line(g, 0.1, PALE, [[0.62 * Math.cos(a), 0.62 * Math.sin(a)], [Math.cos(a), Math.sin(a)]]); } ball(g, 0, 0, 0.24); },
  canon: (g, GOLD) => { g.save(); g.rotate(-0.6); shape(g, [[-0.75, -0.3], [0.7, -0.22], [0.7, 0.22], [-0.75, 0.3]], GOLD); shape(g, [[0.58, -0.32], [0.8, -0.32], [0.8, 0.32], [0.58, 0.32]], PALE); g.restore(); ring(g, -0.12, 0.42, 0.34, 0.12, PALE); ball(g, 0.74, -0.62, 0.22); },
  miroirs: (g, GOLD) => { for (const x of [-0.45, 0.45]) { g.save(); g.scale(0.62, 1); ring(g, x / 0.62, 0, 0.58, 0.12, GOLD); g.restore(); } line(g, 0.08, PALE, [[-0.45, 0], [0.4, 0]]); shape(g, [[0.32, -0.17], [0.62, 0], [0.32, 0.17]], PALE); },
  tempete: (g, GOLD) => { for (const y of [-0.35, 0.1, 0.55]) line(g, 0.15, y > 0.3 ? GOLD : PALE, Array.from({ length: 17 }, (_, i) => [-0.85 + i * 0.106, y + 0.17 * Math.sin(i * 0.8)])); },
  apesanteur: (g, GOLD) => { ball(g, 0, -0.3, 0.4); for (const x of [-0.5, 0, 0.5]) { line(g, 0.1, GOLD, [[x, 0.85], [x, 0.4]]); shape(g, [[x - 0.17, 0.48], [x, 0.22], [x + 0.17, 0.48]], GOLD); } },
  griffe: (g, GOLD) => { for (const k of [-1, 0, 1]) line(g, 0.13, GOLD, [[0, -0.85], [k * 0.62, -0.3], [k * 0.42, 0.42]]); ball(g, 0, 0.42, 0.3); },
};
/** Plastique d'une fenêtre : verre fumé cerclé d'or, le dessin, le nom, et une pointe vers son tir. `aim` : -1, 0 ou 1. */
function pane(g, w, h, { id, rank = 1, fair, name, aim }, plates) {
  const { gold: GOLD, won, empty } = plates;
  g.clearRect(0, 0, w, h);
  const u = w / 100, path = (m) => { const q = m * u, r = 9 * u, y0 = 13 * u + q; g.beginPath(); g.moveTo(q + r, y0); g.lineTo(w / 2 + (aim * 24 - 9) * u, y0); g.lineTo(w / 2 + aim * 33 * u, 2 * u + q); g.lineTo(w / 2 + (aim * 24 + 9) * u, y0); g.lineTo(w - q - r, y0); g.arcTo(w - q, y0, w - q, y0 + r, r); g.lineTo(w - q, h - q - r); g.arcTo(w - q, h - q, w - q - r, h - q, r); g.lineTo(q + r, h - q); g.arcTo(q, h - q, q, h - q - r, r); g.lineTo(q, y0 + r); g.arcTo(q, y0, q + r, y0, r); g.closePath(); };
  const [light, dark] = id ? tint(id) : fair ? won : empty, bg = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.5, h * 0.7);
  bg.addColorStop(0, light); bg.addColorStop(1, dark);
  path(1); g.fillStyle = '#0b0806'; g.fill();
  path(4); g.fillStyle = bg; g.fill(); g.lineWidth = 2.4 * u; g.strokeStyle = GOLD; g.stroke();
  if (id) icon(g, id, w / 2, 48 * u, 24 * u);
  else if (fair) { g.save(); g.translate(w / 2, 48 * u); g.scale(24 * u, 24 * u); FAIR[fair]?.(g, GOLD); g.restore(); }
  else { g.globalAlpha = 0.5; word(g, '?', w / 2 / 1, 52 * u, 40 * u, GOLD); g.globalAlpha = 1; }
  if (rank > 1) stars(g, w / 2, 74 * u, 7 * u, rank);
  if (!name) return;
  const lines = name.length > 11 && name.includes(' ') ? name.split(' ').reduce((l, t) => (l.length && `${l.at(-1)} ${t}`.length <= 12 ? (l[l.length - 1] += ` ${t}`) : l.push(t), l), []).slice(0, 2) : [name];
  let size = 14.5 * u;
  do g.font = `bold ${(size -= 0.5 * u)}px ${FONT}`; while (Math.max(...lines.map((t) => g.measureText(t).width)) > 86 * u);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff6dc';
  lines.forEach((t, i) => g.fillText(t, w / 2, (lines.length > 1 ? 86 : 90) * u + i * size * 1.02));
}
/**
 * Le choix, dans la machine même : trois fenêtres de plastique noyées dans le plateau, devant les batteurs, et un médaillon
 * au pied de chaque tir. Table seule, ces fenêtres comptent les attractions gagnées. `spots` : [x, y] des médaillons.
 */
export function signs(stage, spots) {
  const plates = { gold: GOLD, won: ['#a8641c', '#3a1c08'], empty: ['#5a4630', '#241a12'], ...stage.theme?.plates }; // une table peut donner ses teintes : `plates` dans son index
  const inlay = (w, h, x, y, px, draw, parent) => {
    const c = document.createElement('canvas');
    c.width = px; c.height = Math.round((px * h) / w);
    const g = c.getContext('2d'), map = new THREE.CanvasTexture(c), level = uniform(0);
    Object.assign(map, { colorSpace: THREE.SRGBColorSpace, anisotropy: 16 });
    draw(g, c.width, c.height);
    const mesh = stage.add(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), windowMaterial(map, level), parent);
    mesh.position.copy(V(x, y, 0.0003));
    mesh.renderOrder = 2;
    return { mesh, level, redraw: (f) => { f(g, c.width, c.height); map.needsUpdate = true; } };
  };
  const list = spots.map(([x, y], i) => {
    const aim = i - 1, face = inlay(0.05, 0.0555, AXIS + aim * 0.0545, 0.1935 + 0.006 * Math.abs(aim), 384, (g, w, h) => pane(g, w, h, { aim }, plates));
    const medal = inlay(0.04, 0.04, x, y, 256, (g, w, h) => coin(g, w, h, 'masse'));
    medal.mesh.renderOrder = 3;
    return { face, medal, i, aim, key: '', k: 0 };
  });
  return (game, dt) => {
    const fair = !game.offer && game.collection, soft = 1 - Math.exp(-dt * 12), t = stage.time;
    for (const s of list) {
      const id = game.offer?.[s.i] ?? null, f = fair?.[s.i], rank = id ? game.rank(id) : 1, key = id ? `${id}${rank}` : f ? f.kind : '';
      // Une fois la fenêtre du dessous ouverte, le niveau du bonus pris change : le dessin, non.
      if (key !== s.key && !(id && game.chosen)) {
        s.key = key;
        s.face.redraw((g, w, h) => pane(g, w, h, { id, rank, fair: f?.kind, name: id ? named(id, rank)[0] : f?.name, aim: s.aim }, plates));
        if (id) s.medal.redraw((g, w, h) => coin(g, w, h, id));
      }
      const told = game.told === s.i && !game.chosen, up = !!id && (!game.chosen || game.chosen === id) && !(game.open && game.now > game.chosenAt + 1);
      const goal = game.tilted ? 0 : id ? (up ? (game.chosen ? 1.3 : told ? 1.15 + 0.2 * Math.sin(t * 9) : 0.75) : 0.05) : f ? (f.on ? 0.7 + 0.45 * Math.sin(t * 7) : f.done ? 1 : 0.16) : 0.03;
      s.face.level.value += (goal - s.face.level.value) * soft;
      s.k += ((up ? 1 : 0) - s.k) * soft;
      s.medal.mesh.visible = s.k > 0.02;
      s.medal.level.value = s.k * (game.chosen ? 1.5 : told ? 1.4 : 0.9 + 0.25 * Math.sin(t * 5 + s.i));
    }
  };
}
/** Médaillon au pied d'un tir : le même dessin, rond. */
function coin(g, w, h, id) { g.clearRect(0, 0, w, h); medallion(g, id, w / 2, h / 2, w * 0.44); }

/** Sur la table du dessous : ce que l'on porte, et le ressort s'il attend. */
export function gear(stage) {
  // Une médaille par bonus, de part et d'autre du tablier ; choisi deux fois, il gagne une étoile.
  const medals = [[-0.163, 0.0625], [0.163, 0.0625], [-0.126, 0.0495], [0.126, 0.0495], [-0.215, 0.065, 1], [0.215, 0.065, 1], [-0.245, 0.1], [0.245, 0.1], [-0.189, 0.1035], [0.189, 0.1035], [-0.152, 0.0905], [0.152, 0.0905]].map(([u, v, size = 0.8]) => {
    const holder = stage.group(V(AXIS + u, v, 0.0402));
    holder.rotation.x = -Math.PI / 2;
    holder.scale.setScalar(size); // la troisième paire couvre tout entier l'emblème gravé
    const medal = stage.panel(0.04, 0.04, (c, w, h) => badge(c, w, h, 'masse'), { px: 256, parent: holder });
    medal.mesh.geometry = new THREE.CircleGeometry(0.02, 40);
    stage.add(new THREE.TorusGeometry(0.0203, 0.0013, 8, 48), stage.brass, holder);
    return { holder, medal, id: null };
  });
  const { x, y, half } = SPRING, flap = stage.group(V(x, y - 0.012, 0));
  const coils = [-0.018, 0.018].map((u) => tube(Array.from({ length: 60 }, (_, i) => [AXIS + u + 0.005 * Math.cos(i * 0.55), -0.014 + i * 0.00022, 0.011 + 0.005 * Math.sin(i * 0.55)]), 0.0008, { sides: 6 }));
  stage.add(fuse(...coils), stage.steel, flap);
  const bar = stage.group(new THREE.Vector3(), flap);
  stage.add(slab(half * 2, 0.016, 0.005).translate(0, 0.011, 0), stage.brass, bar);
  const lamp = stage.lamp(slab(half * 2 - 0.006, 0.004, 0.0062).translate(0, 0.0135, 0), [1, 0.42, 0.06], bar, 1).level;
  let k = 0;
  return (game, dt) => {
    const b = game.boon;
    medals.forEach((m, i) => {
      const id = b?.kinds[i], face = id && `${id}${b.count(id)}`;
      m.holder.visible = !!id;
      if (id && face !== m.id) m.id = face, m.medal.redraw((c, w, h) => badge(c, w, h, id, b.count(id)));
    });
    flap.visible = !!b?.has('ressort');
    if (!flap.visible) return;
    k += ((b.ready ? 0 : 1) - k) * (1 - Math.exp(-dt * 6));
    const since = game.now - b.firedAt;
    flap.position.y = -0.03 * k;
    bar.position.z = since < 0.25 ? -0.02 * Math.sin((Math.PI * since) / 0.25) : 0;
    lamp.value = b.ready ? 0.75 + 0.25 * Math.sin(stage.time * 4) : 0.02;
  };
}
/** Marques d'une table conquise, frappées dans le laiton sur son tablier : la clef, la nuit, le final. */
const STAMPS = {
  clef: (g, c) => { ring(g, 0, -0.42, 0.3, 0.17, c); line(g, 0.17, c, [[0, -0.1], [0, 0.78]]); line(g, 0.15, c, [[0, 0.74], [0.32, 0.74]]); line(g, 0.15, c, [[0, 0.44], [0.24, 0.44]]); },
  nuit: (g, c) => { g.beginPath(); g.arc(-0.08, 0, 0.72, 0.75, 5.53); g.arc(0.3, 0, 0.52, 5.0, 1.28, true); g.closePath(); g.fillStyle = c; g.fill(); },
  final: (g, c) => shape(g, Array.from({ length: 12 }, (_, n) => { const a = (n * Math.PI) / 6 - Math.PI / 2, r = n % 2 ? 0.36 : 0.86; return [r * Math.cos(a), r * Math.sin(a)]; }), c),
};
function stamp(g, w, h, id) {
  const m = g.createLinearGradient(0, 0, w, h);
  for (const [k, c] of [[0, '#8a6228'], [0.35, '#d9b468'], [0.55, '#c0934a'], [1, '#5c3e18']]) m.addColorStop(k, c);
  g.fillStyle = m; g.fillRect(0, 0, w, h);
  ring(g, w / 2, h / 2, w * 0.41, w * 0.014, '#4a3110');
  // En creux : le bord haut dans l'ombre, le bord bas pris par la lumière.
  for (const [d, c] of [[0.012, '#f3d999'], [-0.008, '#2a1a08'], [0, '#5a3c16']]) { g.save(); g.translate(w / 2, h / 2 + d * h); g.scale(w * 0.3, w * 0.3); STAMPS[id](g, c); g.restore(); }
}
export function honours(stage) {
  const all = Object.keys(STAMPS).map((id, i) => {
    const holder = stage.group(V(AXIS + 0.1375 + 0.0235 * i, 0.0515 + 0.0046 * i, 0.0402));
    holder.rotation.x = -Math.PI / 2;
    holder.scale.setScalar(0.5);
    stage.panel(0.04, 0.04, (g, w, h) => stamp(g, w, h, id), { px: 256, parent: holder, level: 0.55 }).mesh.geometry = new THREE.CircleGeometry(0.02, 40);
    stage.add(new THREE.TorusGeometry(0.0203, 0.0013, 8, 48), stage.brass, holder);
    return [id, holder];
  });
  return (marks) => { for (const [id, holder] of all) holder.visible = marks.includes(id); };
}
function badge(g, w, h, id, rank = 1) { g.fillStyle = NIGHT; g.fillRect(0, 0, w, h); medallion(g, id, w / 2, h / 2, w * 0.47); if (rank > 1) stars(g, w / 2, h * 0.85, w * 0.1, rank); }
