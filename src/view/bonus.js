// Les bonus à l'image : plaques émaillées du choix, médaille portée sur le tablier, ressort entre les batteurs.
import * as THREE from 'three/webgpu';
import { AXIS } from '../kit/cabinet.js';
import { SPRING, named } from '../kit/bonus.js';
import { V, fuse, tube } from './geo.js';

const INK = '#1c0f0a', CREAM = '#fbf1d8', FIELD = { jumelle: '#b3201b', docile: '#1d5fa8', ralenti: '#2c7a45', double: '#c47a0c', bord: '#5a2a86', ressort: '#0f6f74', midi: '#8a5a16', quai: '#0d4d63', lave: '#a3260c', gouffre: '#33187a', tournee: '#7a3a12' };
const ball = (g, x, y, r, c = CREAM) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = r * 0.22; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.22, 0, 7); g.fillStyle = '#fff'; g.fill(); };
const line = (g, w, c, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
/** Dessins, dans un carré de -1 à 1. */
const ICONS = {
  jumelle: (g) => { ball(g, -0.38, 0.12, 0.42); ball(g, 0.4, -0.1, 0.42, '#f3a48d'); },
  docile: (g) => { g.beginPath(); g.moveTo(-0.75, 0.75); g.bezierCurveTo(-0.7, -0.6, 0.1, 0.5, 0.25, -0.25); g.lineWidth = 0.13; g.setLineDash([0.2, 0.2]); g.strokeStyle = CREAM; g.stroke(); g.setLineDash([]); ball(g, 0.36, -0.42, 0.36); },
  ralenti: (g) => { g.beginPath(); g.arc(0, 0.06, 0.68, 0, 7); g.fillStyle = CREAM; g.fill(); g.lineWidth = 0.12; g.strokeStyle = INK; g.stroke(); line(g, 0.12, INK, [[0, -0.4], [0, 0.06], [0.3, 0.26]]); line(g, 0.2, CREAM, [[-0.14, -0.84], [0.14, -0.84]]); },
  double: (g, rank = 1) => { g.font = 'bold 1.35px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 0.22; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(`×${rank + 1}`, 0, 0.05); g.fillStyle = CREAM; g.fillText(`×${rank + 1}`, 0, 0.05); },
  bord: (g) => { g.lineWidth = 0.1; g.strokeStyle = CREAM; g.beginPath(); g.arc(0, 0, 0.68, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; line(g, 0.06, CREAM, [[-0.68 * Math.cos(a), -0.68 * Math.sin(a)], [0.68 * Math.cos(a), 0.68 * Math.sin(a)]]); } ball(g, 0, 0.68, 0.24); ball(g, 0.6, -0.34, 0.24); },
  midi: (g) => { g.beginPath(); g.arc(0, 0, 0.74, 0, 7); g.fillStyle = CREAM; g.fill(); g.lineWidth = 0.1; g.strokeStyle = INK; g.stroke(); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; line(g, i % 3 ? 0.05 : 0.1, INK, [[0.54 * Math.sin(a), 0.54 * Math.cos(a)], [0.62 * Math.sin(a), 0.62 * Math.cos(a)]]); } line(g, 0.13, '#a91f22', [[0, 0], [-0.31, -0.18]]); line(g, 0.09, INK, [[0, 0], [0, -0.5]]); },
  quai: (g) => { line(g, 0.12, CREAM, [[-0.8, 0.5], [0.8, 0.5]]); for (const x of [-0.55, 0.55]) line(g, 0.12, CREAM, [[x, 0.5], [x, 0.85]]); ball(g, -0.44, 0.1, 0.3); ball(g, 0.26, 0.1, 0.3); g.setLineDash([0.12, 0.16]); line(g, 0.09, '#ffb060', [[0.1, -0.75], [0.62, -0.6], [0.8, -0.1]]); g.setLineDash([]); },
  lave: (g) => { g.beginPath(); g.moveTo(-0.85, 0.8); g.lineTo(-0.28, -0.05); g.lineTo(0.28, -0.05); g.lineTo(0.85, 0.8); g.closePath(); g.fillStyle = INK; g.fill(); line(g, 0.13, '#ffb060', [[-0.1, 0], [-0.22, 0.35], [-0.12, 0.72]]); line(g, 0.13, '#ffb060', [[0.12, 0], [0.26, 0.4]]); ball(g, -0.34, -0.42, 0.27); ball(g, 0.34, -0.42, 0.27); },
  gouffre: (g) => { for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, a = (k * 2 * Math.PI) / 3 + 4.4 * u, r = 0.86 - 0.62 * u; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.lineWidth = 0.11; g.strokeStyle = k ? '#b99aff' : CREAM; g.stroke(); } g.beginPath(); g.arc(0, 0, 0.26, 0, 7); g.fillStyle = INK; g.fill(); ball(g, -0.5, -0.3, 0.23); ball(g, 0.46, 0.36, 0.23); },
  tournee: (g) => { g.beginPath(); g.moveTo(-0.5, -0.62); g.lineTo(0.5, -0.62); g.lineTo(0.34, 0.72); g.lineTo(-0.34, 0.72); g.closePath(); g.fillStyle = CREAM; g.fill(); g.lineWidth = 0.1; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(-0.42, -0.2); g.lineTo(0.42, -0.2); g.lineTo(0.31, 0.62); g.lineTo(-0.31, 0.62); g.closePath(); g.fillStyle = '#e08a1c'; g.fill(); },
  ressort: (g) => { line(g, 0.13, CREAM, [[-0.35, 0.8], [0.35, 0.64], [-0.35, 0.48], [0.35, 0.32], [-0.35, 0.16], [0.35, 0.02]]); line(g, 0.16, CREAM, [[-0.5, -0.04], [0.5, -0.04]]); ball(g, 0, -0.46, 0.34); },
};
const icon = (g, id, x, y, r, rank) => { g.save(); g.translate(x, y); g.scale(r, r); ICONS[id](g, rank); g.restore(); };
/** Plaque émaillée : dessin à gauche, nom à droite. */
export function plaque(g, w, h, id, rank = 1) {
  g.fillStyle = INK; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff8a1c'; g.fillRect(w * 0.012, h * 0.03, w * 0.976, h * 0.94);
  g.fillStyle = FIELD[id] ?? '#333'; g.fillRect(w * 0.035, h * 0.085, w * 0.93, h * 0.83);
  if (!id) return;
  const [name] = named(id, rank);
  icon(g, id, w * 0.5, h * 0.37, h * 0.26, rank);
  if (rank > 1) for (const s of [-1, 1]) stars(g, w * (0.5 + s * 0.31), h * 0.37, h * 0.26, rank);
  let size = h * 0.29;
  do g.font = `900 ${size--}px "Arial Black", Arial, sans-serif`; while (g.measureText(name).width > w * 0.86);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = h * 0.045; g.strokeStyle = INK; g.strokeText(name, w / 2, h * 0.79); g.fillStyle = CREAM; g.fillText(name, w / 2, h * 0.79);
}

/** Niveau d'un bonus : autant d'étoiles, côte à côte. */
function stars(g, x, y, r, rank) {
  for (let i = 0; i < rank; i++) {
    const u = x + (i - (rank - 1) / 2) * r * 0.72;
    g.beginPath(); for (let k = 0; k < 10; k++) { const b = (k * Math.PI) / 5 - Math.PI / 2, q = r * (k % 2 ? 0.17 : 0.4); g.lineTo(u + q * Math.cos(b), y + q * Math.sin(b)); } g.closePath();
    g.lineWidth = r * 0.16; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#ffd24a'; g.fill();
  }
}

/** Trois plaques qui se dressent au-dessus des cibles quand il faut choisir. */
export function signs(stage, spots, size = 1) {
  const list = spots.map(([x, y, z], i) => {
    const g = stage.group(V(x, y, z));
    g.rotation.x = -0.75;
    const p = stage.panel(0.108, 0.07, (c, w, h) => plaque(c, w, h, 'double'), { px: 640, parent: g, level: 1 });
    stage.add(new THREE.BoxGeometry(0.11, 0.072, 0.002).translate(0, 0, -0.0014), stage.brass, g);
    for (const s of [-1, 1]) stage.add(new THREE.CylinderGeometry(0.0016, 0.0016, 0.04, 8).translate(s * 0.03, -0.05, -0.002), stage.steel, g);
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
      s.g.scale.setScalar(size * Math.max(0.02, s.k) * (told ? 1.08 + 0.05 * Math.sin(stage.time * 9) : 1));
      s.p.level.value = game.chosen ? 1.5 : told ? 1.35 : 0.85;
    }
  };
}

/** Sur la table du dessous : ce que l'on porte, et le ressort s'il attend. */
export function gear(stage) {
  // Une médaille par bonus, de part et d'autre du tablier ; choisi deux fois, il gagne une étoile.
  const medals = [[-0.2, 0.0728], [0.2, 0.0728], [-0.237, 0.0856], [0.237, 0.0856], [-0.163, 0.06], [0.163, 0.06]].map(([u, v]) => {
    const holder = stage.group(V(AXIS + u, v, 0.0402));
    holder.rotation.x = -Math.PI / 2;
    holder.scale.setScalar(0.8);
    const medal = stage.panel(0.04, 0.04, (c, w, h) => badge(c, w, h, 'double'), { px: 256, parent: holder });
    medal.mesh.geometry = new THREE.CircleGeometry(0.02, 40);
    stage.add(new THREE.TorusGeometry(0.0203, 0.0013, 8, 48), stage.brass, holder);
    return { holder, medal, id: null };
  });
  const { x, y, half } = SPRING, flap = stage.group(V(x, y - 0.012, 0));
  const coils = [-0.018, 0.018].map((u) => tube(Array.from({ length: 60 }, (_, i) => [AXIS + u + 0.005 * Math.cos(i * 0.55), -0.014 + i * 0.00022, 0.011 + 0.005 * Math.sin(i * 0.55)]), 0.0008, { sides: 6 }));
  stage.add(fuse(...coils), stage.steel, flap);
  const bar = stage.group(new THREE.Vector3(), flap);
  stage.add(new THREE.BoxGeometry(half * 2, 0.016, 0.005).translate(0, 0.011, 0), stage.brass, bar);
  const lamp = stage.lamp(new THREE.BoxGeometry(half * 2 - 0.006, 0.004, 0.0062).translate(0, 0.0135, 0), [1, 0.42, 0.06], bar, 1).level;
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
function badge(g, w, h, id, rank = 1) { g.fillStyle = FIELD[id]; g.fillRect(0, 0, w, h); icon(g, id, w / 2, h / 2, w * (rank > 1 ? 0.28 : 0.34), rank); if (rank > 1) stars(g, w / 2, h * 0.86, w * 0.3, rank); }
