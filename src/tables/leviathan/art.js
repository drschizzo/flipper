// Illustration du plateau, façon affiche gravée de 1900 : dessinée ici, trait par trait (aucune image tierce).
import { AXIS, H, LANE, W, X, mirror } from '../../kit/cabinet.js';
import { BUMPER_R } from '../../kit/plan.js';
import { CABIN, CAPTIVE, MAGNET, MAW, PORT, SPINNER, TENTACLES } from './plan.js';
import { INSERTS } from './look.js';

const BUMPERS = [[X(0.078), 0.93], [X(0.168), 0.955], [X(0.117), 1.032]];
const INK = '#0b2330', CREAM = '#ecd9ab', BRASS = '#c98f3c', RED = '#b93a26', SEA = '#1d5561', FOAM = '#8fb9a8';

export function art(size = 4096) {
  const c = document.createElement('canvas');
  c.height = size;
  c.width = Math.round((size * W) / H);
  const g = c.getContext('2d');
  const S = size / H;
  g.setTransform(S, 0, 0, -S, 0, size); // mètres, y vers le fond
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const path = (pts, close) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
  const stroke = (color, w) => { g.strokeStyle = color; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(); };
  const fill = (color) => { g.fillStyle = color; g.fill(); };
  const disc = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); };

  // Mer : de la surface dorée, près des batteurs, au noir des fonds.
  const sky = g.createLinearGradient(0, 0, 0, H);
  [[0, '#c98a45'], [0.12, '#d9a661'], [0.24, '#7f9f88'], [0.36, '#2f7376'], [0.55, '#17505c'], [0.78, '#0c3442'], [1, '#071f2b']].forEach(([t, k]) => sky.addColorStop(t, k));
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);

  // Rayons du soleil couchant, derrière la rose des vents.
  g.save();
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    path([[AXIS, PORT.y], [AXIS + 0.7 * Math.cos(a), PORT.y + 0.7 * Math.sin(a)], [AXIS + 0.7 * Math.cos(a + 0.065), PORT.y + 0.7 * Math.sin(a + 0.065)]], true);
    fill(i % 2 ? 'rgba(236,217,171,.13)' : 'rgba(7,31,43,.10)');
  }
  g.restore();

  // Houle gravée : traits qui s'épaississent dans les creux.
  for (let y = 0.2; y < H; y += 0.0052) {
    const deep = Math.min(1, (y - 0.2) / 0.5);
    for (let x = 0; x < W; x += 0.004) {
      const f = (u) => y + 0.0065 * Math.sin(u * 38 + y * 61) + 0.0035 * Math.sin(u * 87 - y * 140);
      const k = 0.5 + 0.5 * Math.sin(x * 38 + y * 61 + 1.3);
      path([[x, f(x)], [x + 0.0042, f(x + 0.0042)]]);
      stroke(deep > 0.5 ? `rgba(122,190,180,${0.1 + 0.17 * k})` : `rgba(11,35,48,${0.12 + 0.25 * k})`, 0.0003 + 0.0011 * k);
    }
  }

  // Grands tentacules peints, à ventouses, qui montent des abysses vers les contre-pentes.
  const arm = (pts, w0, flip) => {
    const at = (t) => {
      const n = pts.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i;
      const p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)]];
      return [0, 1].map((k) => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * u + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * u * u + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * u ** 3));
    };
    const N = 160, L = [], R = [], mid = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = at(t), q = at(Math.min(1, t + 0.004)), o = at(Math.max(0, t - 0.004));
      const l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, n = [-(q[1] - o[1]) / l, (q[0] - o[0]) / l], w = w0 * (1 - t) ** 0.75 + 0.0015;
      L.push([p[0] + n[0] * w, p[1] + n[1] * w]); R.push([p[0] - n[0] * w, p[1] - n[1] * w]); mid.push({ p, n, w });
    }
    path([...L, ...R.reverse()], true); fill('#8e2f22'); stroke(INK, 0.0022);
    R.reverse();
    for (let i = 0; i < N; i += 1) {
      const { p, n, w } = mid[i];
      for (let k = 0; k < 4; k++) {
        const a = flip * (0.95 - k * 0.17), b = flip * (0.62 - k * 0.2);
        if ((i + k) % 2) continue;
        path([[p[0] + n[0] * w * a, p[1] + n[1] * w * a], [p[0] + n[0] * w * b, p[1] + n[1] * w * b]]); stroke(k < 2 ? 'rgba(11,20,30,.55)' : 'rgba(11,20,30,.28)', 0.0007);
      }
    }
    for (let i = 4; i < N - 6; i += 7) {
      const { p, n, w } = mid[i], r = w * 0.3;
      disc(p[0] - flip * n[0] * w * 0.6, p[1] - flip * n[1] * w * 0.6, r); fill(CREAM); stroke(INK, 0.0009);
      disc(p[0] - flip * n[0] * w * 0.6, p[1] - flip * n[1] * w * 0.6, r * 0.45); fill('#c9764f');
    }
  };
  // Ils naissent sous la tête et enlacent les flèches, sans couvrir les couloirs.
  for (const m of [1, -1]) {
    const T = (list) => list.map(([u, y]) => [AXIS + m * u, y]);
    arm(T([[-0.03, 0.8], [-0.07, 0.71], [-0.083, 0.625], [-0.045, 0.555], [-0.1, 0.515], [-0.165, 0.528], [-0.18, 0.6]]), 0.02, m);
    arm(T([[-0.05, 0.86], [-0.14, 0.76], [-0.165, 0.66], [-0.128, 0.6], [-0.118, 0.565]]), 0.015, -m);
  }

  // Gueule du monstre : trois trappes et le puits, dans un même palais denté.
  const oval = (rx, ry) => { g.beginPath(); g.ellipse(AXIS, 0.728, rx, ry, 0, 0, 7); };
  for (const [d, k] of [[0.012, INK], [0.01, '#8e2f22'], [0.002, INK], [0.0008, '#d9b36b'], [-0.0045, INK], [-0.0055, '#4a1712']]) { oval(0.05 + d, 0.066 + d); fill(k); }
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2, q = (t, k) => [AXIS + (0.0455 - k) * Math.cos(t), 0.728 + (0.0615 - k) * Math.sin(t)];
    path([q(a - 0.08, 0), q(a, 0.0095), q(a + 0.08, 0)], true); fill(CREAM); stroke(INK, 0.0006);
  }
  for (const t of TENTACLES) { disc(t.x, t.y, 0.0165); fill(INK); }
  disc(MAW.x, MAW.y, MAW.r + 0.006); fill(INK);

  // Aimant : cible de cuivre.
  for (const [r, k] of [[0.0235, INK], [0.0222, BRASS], [0.0195, INK], [0.0185, CREAM], [0.0165, RED]]) { disc(MAGNET.x, MAGNET.y, r); fill(k); }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; path([[MAGNET.x + 0.0135 * Math.cos(a), MAGNET.y + 0.0135 * Math.sin(a)], [MAGNET.x + 0.0165 * Math.cos(a), MAGNET.y + 0.0165 * Math.sin(a)]]); stroke(CREAM, 0.0012); }

  // Cabine : un tapis de quai au pied du trou.
  disc(CABIN.x, CABIN.y, CABIN.r + 0.0085); fill(INK); disc(CABIN.x, CABIN.y, CABIN.r + 0.0072); fill(BRASS); disc(CABIN.x, CABIN.y, CABIN.r + 0.0058); fill('#0e3541');

  // Autour du hublot : cadran gradué des six expéditions, et cartouches.
  const P = [PORT.x, PORT.y];
  for (const [r, k] of [[0.1375, INK], [0.136, BRASS], [0.1345, INK], [0.1335, '#123f4b'], [0.1135, INK], [0.112, CREAM]]) { g.beginPath(); g.arc(...P, r, -0.24, Math.PI + 0.12); g.arc(...P, 0.1, Math.PI + 0.12, -0.24, true); g.closePath(); fill(k); }
  for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI, r = i % 10 ? 0.1165 : 0.119; path([[P[0] + 0.114 * Math.cos(a), P[1] + 0.114 * Math.sin(a)], [P[0] + r * Math.cos(a), P[1] + r * Math.sin(a)]]); stroke(CREAM, i % 10 ? 0.0004 : 0.0011); }
  disc(...P, 0.1135); stroke(INK, 0.002); stroke(CREAM, 0.0007);

  // Couloirs : bandes d'encre bordées de laiton.
  const lane = (pts, w) => { path(pts); stroke(INK, w + 0.004); path(pts); stroke(BRASS, w + 0.0022); path(pts); stroke('#0e3541', w); };
  for (const m of [(x) => x, mirror]) {
    lane([[m(0.027), 0.4], [m(0.027), 0.12]], 0.025);
    lane([[m(X(-0.2125)), 0.35], [m(X(-0.2125)), 0.26]], 0.026);
    lane([[m(X(-0.168)), 0.35], [m(X(-0.168)), 0.25]], 0.026);
    lane([[m(SPINNER.x), 0.66], [m(SPINNER.x), 0.93]], 0.034);
    for (let i = 0; i < 5; i++) { const y = 0.68 + i * 0.048; path([[m(0.034) - 0.009, y], [m(0.034), y + 0.012], [m(0.034) + 0.009, y]]); stroke(FOAM, 0.0028); }
  }
  // Fentes des harpons et couloir de la captive.
  for (const i of [0, 1, 2]) { const d = { a: [0.0265, 0.4475 + i * 0.033], b: [0.0265, 0.4765 + i * 0.033] }; path([d.a, d.b]); stroke(INK, 0.0062); path([d.a, d.b]); stroke('#000', 0.0036); }
  lane([[CAPTIVE.x, CAPTIVE.y + 0.004], [CAPTIVE.x, CAPTIVE.back - 0.004]], 0.02);
  g.fillStyle = '#3b2114'; g.fillRect(LANE.wall - 0.002, 0, 0.06, LANE.top);
  // Bouées : cocardes.
  for (const [x, y] of BUMPERS) { for (const [r, k] of [[BUMPER_R + 0.0125, INK], [BUMPER_R + 0.0112, BRASS], [BUMPER_R + 0.009, '#0e3541']]) { disc(x, y, r); fill(k); } for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832; path([[x + (BUMPER_R + 0.0045) * Math.cos(a), y + (BUMPER_R + 0.0045) * Math.sin(a)], [x + (BUMPER_R + 0.0084) * Math.cos(a), y + (BUMPER_R + 0.0084) * Math.sin(a)]]); stroke(CREAM, 0.0016); } }

  // Banderole du titre.
  const text = (s, x, y, h, color, { font = 'Georgia, serif', spacing = 0, bend = 0, turn = 0 } = {}) => {
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(1, -1); g.font = `bold 100px ${font}`; g.textBaseline = 'middle'; g.textAlign = 'center';
    const k = h / 72, widths = [...s].map((q) => g.measureText(q).width * k + spacing), total = widths.reduce((a, b) => a + b, 0);
    let at = -total / 2;
    [...s].forEach((q, i) => { const u = at + widths[i] / 2; g.save(); g.translate(u, bend * u * u); g.rotate(2 * bend * u); g.scale(k, k); g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = INK; g.strokeText(q, 0, 4); g.fillStyle = color; g.fillText(q, 0, 4); g.restore(); at += widths[i]; });
    g.restore();
  };
  const band = (y, half, h, bend) => { const top = [], bot = []; for (let i = 0; i <= 40; i++) { const u = -half + (2 * half * i) / 40; top.push([AXIS + u, y + h - bend * u * u]); bot.push([AXIS + u, y - h - bend * u * u]); } path([...top, ...bot.reverse()], true); fill(RED); stroke(INK, 0.002); path(top.map(([x, q]) => [x, q - 0.0028])); stroke('#e8b765', 0.0009); path(bot.map(([x, q]) => [x, q + 0.0028])); stroke('#e8b765', 0.0009); };
  band(0.245, 0.08, 0.0115, 2.4);
  text('LE LÉVIATHAN', AXIS, 0.245, 0.0114, CREAM, { spacing: 0.0014, bend: 2.4 });
  text('RELANCE', AXIS, 0.087, 0.0052, CREAM, { spacing: 0.0008 });
  const label = (name, s, h, dy) => { const q = INSERTS.find((i) => i.name === name); text(s, q.x, q.y + dy, h, CREAM, { spacing: 0.0003 }); };
  for (const [n, t] of [['orbite-g', 'PHARE'], ['captif', 'CAPTIVE'], ['machoire', 'MÂCHOIRE'], ['cabine', 'CABINE'], ['kraken', 'KRAKEN'], ['passe', 'BOUÉES'], ['abime', 'ABÎME'], ['cible-d', 'VIGIE'], ['orbite-d', 'PHARE']]) label(`fleche-${n}`, t, 0.0042, -0.0185);
  for (const [i, t] of ['CÂBLE', 'PHARE', 'THÉ', 'TEMPÊTE', 'BALEINE', 'AMIRAL'].entries()) {
    // Dans la bande, entre deux voyants, tourné comme le cadran.
    const a = ((150 - i * 30) * Math.PI) / 180, r = 0.1235;
    text(t, PORT.x + r * Math.cos(a), PORT.y + r * Math.sin(a), 0.0044, CREAM, { spacing: 0.0004, turn: a - Math.PI / 2 });
  }
  for (const [n, t] of [['quai-1', 'QUAI 1'], ['quai-2', '2'], ['quai-3', '3'], ['cap', 'CAP'], ['plongee', 'ABYSSES'], ['extra', 'BILLE +']]) label(n, t, 0.0033, 0.0115);

  // Cerclage des voyants.
  for (const q of INSERTS) {
    if (q.arrow !== undefined) {
      g.save(); g.translate(q.x, q.y); g.rotate(q.arrow);
      path([[0, q.r * 1.62], [q.r * 1.12, -q.r * 0.98], [-q.r * 1.12, -q.r * 0.98]], true); fill(INK); stroke(INK, 0.004); stroke(CREAM, 0.0016);
      g.restore();
    } else { disc(q.x, q.y, q.r + 0.0026); fill(CREAM); stroke(INK, 0.0012); disc(q.x, q.y, q.r + 0.0008); fill(INK); }
  }
  // Grain du papier et usure devant les batteurs.
  for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,240,210,.045)' : 'rgba(0,0,0,.07)'; g.fillRect(rnd() * W, rnd() * H, 0.0005 + rnd() * 0.0012, 0.0003); }
  return c;
}

