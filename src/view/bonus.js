// Les bonus à l'image : plaques émaillées du choix, médaille portée sur le tablier, ressort entre les batteurs.
import * as THREE from 'three/webgpu';
import { AXIS } from '../kit/cabinet.js';
import { BONUS, SPRING, named } from '../kit/bonus.js';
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
/** Coupe `text` en lignes d'au plus `wide`. */
const wrap = (g, text, wide) => text.replaceAll(' :', '\u00a0:').split(' ').reduce((l, w) => { const t = l.length ? `${l.at(-1)} ${w}` : w; if (l.length && g.measureText(t).width <= wide) l[l.length - 1] = t; else l.push(w); return l; }, []);
/** Carte de bonus : émail sombre, cadre d'or, médaillon, nom et effet. */
export function plaque(g, w, h, id, rank = 1) {
  const [light, dark] = tint(id), u = w / 100, [name, text] = named(id, rank);
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, dark); bg.addColorStop(0.55, NIGHT); bg.addColorStop(1, NIGHT);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const cy = 35 * u, r = 21 * u;
  // Rayons derrière le médaillon.
  g.save(); g.beginPath(); g.rect(5 * u, 5 * u, 90 * u, 54 * u); g.clip(); g.globalAlpha = 0.34;
  for (let i = 0; i < 32; i += 2) { const a = (i * Math.PI) / 16; g.beginPath(); g.moveTo(w / 2, cy); g.arc(w / 2, cy, 70 * u, a, a + Math.PI / 16); g.closePath(); g.fillStyle = light; g.fill(); }
  g.restore();
  // Cadre : deux filets, angles rentrants.
  const frame = (m, c, t) => { const a = m * u, n = 6 * u; g.beginPath(); for (const [x, y] of [[a + n, a], [w - a - n, a], [w - a - n, a + n], [w - a, a + n], [w - a, h - a - n], [w - a - n, h - a - n], [w - a - n, h - a], [a + n, h - a], [a + n, h - a - n], [a, h - a - n], [a, a + n], [a + n, a + n]]) g.lineTo(x, y); g.closePath(); g.lineJoin = 'miter'; g.lineWidth = t * u; g.strokeStyle = c; g.stroke(); };
  frame(3, GOLD, 1.5); frame(5.6, GOLD, 0.45);
  medallion(g, id, w / 2, cy, r);
  if (rank > 1) stars(g, w / 2, cy + r, 7 * u, rank);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 14.5 * u;
  do g.font = `bold ${(size -= 0.5 * u)}px ${FONT}`; while (g.measureText(name).width > 82 * u);
  g.fillStyle = PALE; g.fillText(name, w / 2, 68 * u);
  g.fillStyle = GOLD; g.fillRect(w / 2 - 16 * u, 75.5 * u, 32 * u, 0.6 * u); shape(g, [[w / 2, 73.8 * u], [w / 2 + 2 * u, 75.8 * u], [w / 2, 77.8 * u], [w / 2 - 2 * u, 75.8 * u]], GOLD);
  g.font = `bold ${7.6 * u}px "Avenir Next", "Segoe UI", Arial, sans-serif`;
  const lines = wrap(g, text, 84 * u);
  g.fillStyle = '#f4ead6';
  lines.forEach((t, i) => g.fillText(t, w / 2, 92 * u + (i - (lines.length - 1) / 2) * 9.5 * u));
}

/** Niveau d'un bonus : autant d'étoiles, côte à côte. */
function stars(g, x, y, r, rank) {
  for (let i = 0; i < rank; i++) { const u = x + (i - (rank - 1) / 2) * r * 1.5; for (const [k, c] of [[1.35, NIGHT], [1, '#ffd66b']]) shape(g, Array.from({ length: 10 }, (_, n) => { const b = (n * Math.PI) / 5 - Math.PI / 2, q = r * k * (n % 2 ? 0.44 : 0.95); return [u + q * Math.cos(b), y + q * Math.sin(b)]; }), c); }
}

/** Trois cartes qui se dressent au-dessus des cibles quand il faut choisir. */
export function signs(stage, spots, size = 1) {
  const list = spots.map(([x, y, z], i) => {
    const g = stage.group(V(x, y, z + 0.014 * size));
    g.rotation.x = -0.62;
    const p = stage.panel(0.1, 0.112, (c, w, h) => plaque(c, w, h, 'masse'), { px: 768, parent: g, level: 1 });
    stage.add(slab(0.103, 0.115, 0.002).translate(0, 0, -0.0014), stage.brass, g);
    for (const s of [-1, 1]) stage.add(new THREE.CylinderGeometry(0.0016, 0.0016, 0.04, 8).translate(s * 0.03, -0.07, -0.002), stage.steel, g);
    return { g, p, k: 0, id: null, i };
  });
  return (game, dt) => {
    for (const s of list) {
      const id = game.offer?.[s.i], up = game.offer && (!game.chosen || game.chosen === id) && !(game.open && game.now > game.chosenAt + 1);
      const face = id && !game.open ? `${id}${game.rank(id)}` : s.id;
      if (id && face !== s.id) s.id = face, s.p.redraw((c, w, h) => plaque(c, w, h, id, game.rank(id)));
      s.k += ((up ? 1 : 0) - s.k) * (1 - Math.exp(-dt * (up ? 9 : 13)));
      s.g.visible = s.k > 0.02;
      const told = game.told === s.i && !game.chosen;
      s.g.scale.setScalar(1.3 * size * Math.max(0.02, s.k) * (told ? 1.08 + 0.05 * Math.sin(stage.time * 9) : 1));
      s.p.level.value = game.chosen ? 1.5 : told ? 1.35 : 0.85;
    }
  };
}

/** Sur la table du dessous : ce que l'on porte, et le ressort s'il attend. */
export function gear(stage) {
  // Une médaille par bonus, de part et d'autre du tablier ; choisi deux fois, il gagne une étoile.
  const medals = [[-0.163, 0.0625], [0.163, 0.0625], [-0.2, 0.0755], [0.2, 0.0755], [-0.237, 0.0885], [0.237, 0.0885], [-0.126, 0.0495], [0.126, 0.0495], [-0.152, 0.0905], [0.152, 0.0905], [-0.189, 0.1035], [0.189, 0.1035]].map(([u, v]) => {
    const holder = stage.group(V(AXIS + u, v, 0.0402));
    holder.rotation.x = -Math.PI / 2;
    holder.scale.setScalar(0.8);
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
function badge(g, w, h, id, rank = 1) { g.fillStyle = NIGHT; g.fillRect(0, 0, w, h); medallion(g, id, w / 2, h / 2, w * 0.47); if (rank > 1) stars(g, w / 2, h * 0.85, w * 0.1, rank); }
