// Les écrans : la borne, la dalle du plateau, le grand mur du fond. Tout est dessiné en gros points, puis agrandi.
import { SPRITES, size, stamp, wordWidth, write } from './sprites.js';
import { DALLE } from './plan.js';

export const LOW = [120, 78]; // points de l'écran de la borne
const two = (n) => String(n).padStart(2, '0');
const hash = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

/** Un petit jeu par mission ; `t` : secondes, `s` : ce que le flipper en dit. */
export const GAMES = {
  mur(g, W, H, t, s) {
    const rows = ['#e8263a', '#ff7f1e', '#ffcb1f', '#35c456', '#18c4d6'];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 10; i++) { const gone = s.bricks ? s.bricks[Math.min(2, Math.floor(i / 3.4))] <= 2 - Math.floor(j * 0.6) : hash(i + j * 10) < (t * 0.06) % 1; if (!gone) { box(g, 2 + i * 11.6, 13 + j * 5, 10.4, 4, rows[j]); box(g, 2 + i * 11.6, 13 + j * 5, 10.4, 1, 'rgba(255,255,255,.4)'); } }
    const u = (v, n) => Math.abs(((v / n) % 2) - 1) * n, x = 4 + u(t * 47, W - 8), y = 40 + u(t * 39 + 9, 28);
    box(g, x, y, 3, 3, '#fff'); box(g, Math.max(2, Math.min(W - 22, x - 9)), 72, 20, 3, '#18c4d6');
  },
  envahisseurs(g, W, H, t, s) {
    for (let i = 0; i < 26; i++) box(g, hash(i) * W, (hash(i + 40) * H + t * (4 + 9 * hash(i + 9))) % H, 1, 1, '#667');
    const step = Math.floor(t * 2), dx = [0, 4, 8, 12, 8, 4][step % 6], dy = (s.cran ?? step % 5) * 3;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) stamp(g, j % 2 ? 'voilier' : 'guetteur', 5 + dx + i * 14, 11 + dy + j * 11 + (step % 2), 1);
    const x = W / 2 + 40 * Math.sin(t * 0.9); box(g, x - 5, 70, 11, 3, '#ffcb1f'); box(g, x - 1, 67, 3, 3, '#ffcb1f'); box(g, x, 66 - ((t * 90) % 56), 1, 4, '#fff');
  },
  labyrinthe(g, W, H, t) {
    g.strokeStyle = '#2b62ff'; g.lineWidth = 1;
    const cw = 10, X0 = 5, Y0 = 13;
    for (let j = 0; j < 6; j++) for (let i = 0; i < 11; i++) { const h = hash(i * 7 + j * 31), x = X0 + i * cw + 0.5, y = Y0 + j * cw + 0.5; g.beginPath(); if (h < 0.48) { g.moveTo(x, y); g.lineTo(x + cw, y); } else { g.moveTo(x, y); g.lineTo(x, y + cw); } g.stroke(); box(g, x + 4, y + 4, 2, 2, '#ffe9a0'); }
    const k = Math.floor(t * 2.4), i = (k * 3) % 11, j = (k * 2 + Math.floor(k / 5)) % 6; stamp(g, 'sou', X0 + i * cw, Y0 + j * cw, 1); stamp(g, 'bogue', X0 + ((k + 4) % 11) * cw, Y0 + ((k * 5) % 6) * cw, 1);
  },
  plateformes(g, W, H, t) {
    const f = (n, x) => 26 + n * 18 + (n % 2 ? -1 : 1) * (x - W / 2) * 0.05;
    ['#18c4d6', '#e52b86', '#ff7f1e'].forEach((c, n) => { for (let i = 0; i < 26; i++) if (!(n < 2 && (n ? i < 2 : i > 23))) box(g, i * 4.7, f(n, i * 4.7), 4, 4, i % 2 ? c : '#3a2a78'); });
    for (const [x, n] of [[84, 0], [30, 1]]) { for (let y = 0; y < 5; y++) box(g, x, f(n, x) + 4 + y * 3, 8, 1, '#ffcb1f'); box(g, x, f(n, x), 1, 18, '#ffcb1f'); box(g, x + 7, f(n, x), 1, 18, '#ffcb1f'); }
    const q = (t * 0.32) % 3, n = Math.floor(q), a = q - n, x = n % 2 ? 100 - a * 92 : 6 + a * 92, hop = Math.max(0, Math.sin(t * 5)) * 7; stamp(g, 'sou', x, f(n, x) - 10 - hop, 1);
    for (let i = 0; i < 3; i++) stamp(g, 'coeur', 24 + i * 32, f(i, 50) - 22 + 1.5 * Math.sin(t * 4 + i), 1);
  },
  bolide(g, W, H, t) {
    box(g, 0, 12, W, 24, '#2a1a6a'); box(g, W / 2 - 10, 20, 20, 16, '#ff7f1e'); for (let i = 0; i < 4; i++) box(g, 0, 26 + i * 3, W, 1, '#2a1a6a');
    for (let y = 36; y < H; y++) { const d = 60 / (y - 33), bend = 34 * Math.sin(t * 0.6) / d / 1.8, w = 78 / d, m = W / 2 + bend * (d - 1) * 0.4, k = Math.floor(d * 5 + t * 14) % 2; box(g, 0, y, W, 1, k ? '#1c7f3c' : '#156031'); box(g, m - w * 1.12, y, w * 2.24, 1, k ? '#e8263a' : '#f6f3ea'); box(g, m - w, y, w * 2, 1, '#34313f'); if (k) box(g, m - w * 0.03, y, w * 0.06 + 1, 1, '#f6f3ea'); }
    stamp(g, 'bolide', W / 2 - 15 + 10 * Math.sin(t * 1.3), 60, 3);
  },
  serpent(g, W, H, t, s) {
    const c = 6, x0 = (W - DALLE.cols * c) / 2, y0 = 18; g.strokeStyle = '#1f7a3a'; g.strokeRect(x0 - 1.5, y0 - 1.5, DALLE.cols * c + 2, DALLE.rows * c + 2);
    const m = s.snake; if (!m?.cells) return;
    m.cells.forEach(([x, y], i) => box(g, x0 + x * c, y0 + (DALLE.rows - 1 - y) * c, c - 1, c - 1, i ? (i % 2 ? '#35c456' : '#22963c') : '#c9ffb8')); if ((t * 6) % 2 < 1.4) box(g, x0 + m.apple[0] * c + 1, y0 + (DALLE.rows - 1 - m.apple[1]) * c + 1, 3, 3, '#ff3a4a');
    if (m.ball) box(g, x0, 66, (DALLE.cols * c * m.left) / 16, 2, '#ffcb1f');
  },
  joueurs(g, W, H, t, s) { const n = s.players ?? Math.floor(t) % 4; for (let i = 0; i < 3; i++) { const on = s.multi || i < n; stamp(g, 'sou', 12 + i * 36, 24 - (on ? 4 * Math.abs(Math.sin(t * 6 + i)) : 0), 2.4, on ? null : '#33303f'); write(g, `J${i + 1}`, 24 + i * 36, 56, 1, on ? '#ffcb1f' : '#555'); } write(g, s.multi ? 'JOUEZ !' : 'EN ATTENTE', W / 2, 68, 1, (t * 2) % 1 < 0.6 ? '#fff' : '#777'); },
  corrompu(g, W, H, t) {
    const k = Math.floor(t * 9); GAMES[['mur', 'envahisseurs', 'plateformes', 'labyrinthe'][Math.floor(t * 1.3) % 4]](g, W, H, t, {});
    for (let i = 0; i < 13; i++) { const y = Math.floor(hash(k + i * 3) * H), h = 2 + Math.floor(hash(k + i) * 6), dx = Math.floor((hash(k * 2 + i) - 0.5) * 40); g.drawImage(g.canvas, 0, y, W, h, dx, y, W, h); }
    for (let i = 0; i < 34; i++) { const n = hash(k + i * 17); box(g, Math.floor(n * 15) * 8, Math.floor(hash(k + i * 5) * 10) * 8, 8, 8, ['#e52b86', '#18c4d6', '#ffcb1f', '#000', '#f6f3ea'][Math.floor(hash(i + k * 3) * 5)]); }
    stamp(g, 'roi', W / 2 - 20 + (k % 3) - 1, 22, 4);
  },
  piece(g, W, H, t, s) { stamp(g, 'sou', W / 2 - 15, 14 + 2 * Math.round(Math.sin(t * 4)), 3); if ((t * 1.6) % 1 < 0.65) write(g, 'UNE PIÈCE', W / 2, 52, 1, '#ffcb1f'); write(g, `CRÉDITS ${two(s.credits ?? 0)}`, W / 2, 66, 1, '#18c4d6'); },
};
const SHOW = ['piece', 'envahisseurs', 'mur', 'serpent', 'labyrinthe', 'plateformes', 'bolide'];
/** Ce que montre la borne : la mission, le multibille, sinon le programme qui tourne. */
export function which(game, now) {
  if (now < (game.coinAt ?? -9) + 2.2) return 'piece';
  if (game.table.engine.ball) return 'serpent';
  if (game.mode?.final) return 'corrompu';
  if (game.multi) return game.multi.kind === 'partie' ? 'joueurs' : 'labyrinthe';
  if (game.mode?.scene && GAMES[game.mode.scene]) return game.mode.scene;
  if (game.nested && GAMES[game.mission?.scene]) return game.mission.scene;
  if (now < (game.swallowAt ?? -9) + 3) return 'joueurs';
  return game.over ? SHOW[Math.floor(now / 5) % SHOW.length] : now < (game.brokeAt ?? -9) + 4 ? 'mur' : SHOW[1 + (Math.floor(now / 7) % 6)];
}
/** L'écran de la borne, sur sa trame basse. */
export function paintScreen(g, game, now, kind) {
  const [W, H] = LOW;
  box(g, 0, 0, W, H, '#04040a');
  const t = game.table;
  GAMES[kind](g, W, H, now, { bricks: kind === 'mur' && !game.over ? t.bricks.map((s) => s.left) : null, cran: game.over ? null : t.fleet.cran, snake: t.engine, players: game.over ? null : game.players, multi: !!game.multi, credits: game.credits });
  const score = String(Math.floor((game.score ?? 0) / 10) % 1e7).padStart(7, '0');
  box(g, 0, 0, W, 10, '#04040a');
  write(g, score, 24, 2, 1, '#f6f3ea'); write(g, game.over ? 'À VOUS' : `B${Math.max(1, game.ball ?? 1)}`, 96, 2, 1, '#e52b86');
}
/** Agrandit la trame dans le canevas de l'image : points francs, lignes du tube, coins sombres. */
export function crt(low) {
  return (g, W, H) => {
    g.imageSmoothingEnabled = false; g.drawImage(low, 0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,.30)'; const n = LOW[1]; for (let j = 0; j < n; j++) g.fillRect(0, ((j + 0.62) * H) / n, W, (0.38 * H) / n);
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.62)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  };
}

const HUE = ['#e8263a', '#ff7f1e', '#ffcb1f', '#35c456', '#18c4d6', '#7a3fe0'];
/** La dalle : 19 × 7 carreaux allumés un à un. */
export function paintSlab(g, W, H, game, now) {
  const { cols: C, rows: R } = DALLE, s = W / C, e = game.table.engine, lit = Array.from({ length: R }, () => new Array(C).fill(null));
  const set = (x, y, c) => { if (lit[y]?.[x] !== undefined) lit[y][x] = c; };
  const scroll = (text, color, speed = 13) => { const w = wordWidth(text) + C, at = Math.floor(now * speed) % w; write({ set fillStyle(v) { this.c = v; }, fillRect(x, y) { set(x, R - 1 - y, this.c); } }, text, C - at, 0, 1, color, false); };
  const since = now - (game.brokeAt ?? -9);
  if (game.offer) scroll('UN TIR, UN BONUS', '#ffcb1f');
  else if (game.over) (Math.floor(now / 11) % 2 ? null : scroll('GLISSEZ UNE PIÈCE !', '#ffcb1f'));
  else if (game.multi || game.mode?.final) for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { const q = Math.floor(Math.max(Math.abs(i - 9), Math.abs(j - 3) * 1.6) - now * 9); if (((q % 4) + 4) % 4 < 2) set(i, j, HUE[((Math.floor(q / 4) % 6) + 6) % 6]); }
  else if (e.out && !e.ball && (now * 0.5) % 1 < 0.5) for (let i = 0; i < 3; i++) for (let j = 0; j < R; j++) { const x = 3 + i * 5 + Math.floor((now * 12) % 5) - Math.abs(j - 3); set(x, j, '#ff3a4a'); set(x + 1, j, '#ff3a4a'); }
  if (!lit.some((l) => l.some(Boolean))) {
    if (since < 0.5) for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) if (Math.abs(Math.hypot(i - 9.5, j - 7) - since * 26) < 1.1) set(i, j, '#ff7f1e');
    if (now > (e.bitten ?? -9) + 0.5 || (now * 12) % 2 < 1) e.cells.forEach(([x, y], i) => set(x, y, i === 0 ? '#e6ffd0' : i % 2 ? '#35c456' : '#1f8a3a'));
    if ((now * 5) % 2 < 1.5) set(e.apple[0], e.apple[1], '#ff3a4a');
  }
  g.fillStyle = '#050409'; g.fillRect(0, 0, W, H);
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    const x = i * s, y = (R - 1 - j) * s, c = lit[j][i], m = s * 0.07;
    g.fillStyle = c ?? ((i + j) % 2 ? '#17142a' : '#1c1833'); g.fillRect(x + m, y + m, s - 2 * m, s - 2 * m);
    g.fillStyle = c ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,.05)'; g.fillRect(x + s * 0.24, y + s * 0.24, s * 0.52, s * 0.52);
    if (c) { g.fillStyle = c; g.globalAlpha = 0.5; g.fillRect(x + s * 0.3, y + s * 0.3, s * 0.4, s * 0.4); g.globalAlpha = 1; }
  }
}

export const WALL = [232, 98];
/** Le mur du fond : ciel tramé, parade de la ménagerie, meilleur score. */
export function paintWall(g, game, now, kind) {
  const [W, H] = WALL, bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], tones = ['#070616', '#110c36', '#2a1364', '#5a1c86', '#a82a86', '#ff5a5e'];
  if (!paintWall.sky) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = (y / H) ** 1.35 * 5.2 + (bay[(y % 4) * 4 + (x % 4)] / 16 - 0.5); q.fillStyle = tones[Math.max(0, Math.min(5, Math.round(v)))]; q.fillRect(x, y, 1, 1); }
    // Un soleil à persiennes, posé sur l'horizon.
    for (let y = -26; y <= 26; y++) { const w = Math.sqrt(27 * 27 - y * y); if (y > 0 && y % 6 < y / 8) continue; q.fillStyle = y < -10 ? '#ffe27a' : y < 6 ? '#ffb52a' : '#ff7a3a'; q.fillRect(Math.round(154 - w), 62 + y, Math.round(2 * w), 1); }
    paintWall.sky = c;
  }
  g.drawImage(paintWall.sky, 0, 0);
  for (let i = 0; i < 60; i++) { const tw = Math.sin(now * (1 + 3 * hash(i)) + i); if (tw > -0.3) box(g, hash(i + 3) * W, hash(i + 71) * 52, tw > 0.93 ? 2 : 1, 1, tw > 0.6 ? '#fff' : '#7a78b0'); }
  if (kind === 'envahisseurs') for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) stamp(g, j ? 'voilier' : 'guetteur', 18 + i * 22 + [0, 5, 10, 5][Math.floor(now * 2) % 4], 34 + j * 13 + Math.floor(now * 2) % 2, 1);
  const best = Math.max(game.best ?? 0, game.score ?? 0, 10000);
  write(g, 'MEILLEUR SCORE', 62, 9, 1, '#e52b86'); write(g, String(Math.floor(best)).replace(/\B(?=(\d{3})+$)/g, ' '), 62, 20, 1, '#f6f3ea');
  // La parade : le Sou devant, les bogues derrière ; parfois, l'inverse.
  const lap = Math.floor(now / 14), back = lap % 2, u = ((now % 14) / 14) * (W + 120), x = back ? W + 40 - u : u - 70, hop = Math.floor(now * 7) % 2;
  if (back) { for (let i = 0; i < 3; i++) stamp(g, 'bogue', x + i * 13, 68 - (hop ^ (i % 2)), 1); stamp(g, 'roi', x + 46, 66 - hop, 1); stamp(g, 'sou', x - 26, 65 - 2 * hop, 1); }
  else { stamp(g, 'sou', x + 34, 65 - 2 * hop, 1); stamp(g, 'cerise', x + 52, 70, 1); for (let i = 0; i < 3; i++) stamp(g, 'bogue', x - i * 13, 68 - (hop ^ (i % 2)), 1); }
  if (kind === 'corrompu') { const k = Math.floor(now * 8); for (let i = 0; i < 16; i++) { const y = Math.floor(hash(k + i * 3) * H), h = 2 + Math.floor(hash(k + i) * 9); g.drawImage(g.canvas, 0, y, W, h, Math.floor((hash(k * 2 + i) - 0.5) * 60), y, W, h); } for (let i = 0; i < 50; i++) box(g, Math.floor(hash(k + i * 7) * 29) * 8, Math.floor(hash(k * 3 + i) * 12) * 8, 8, 8, HUE[i % 6]); }
}
void SPRITES; void size;
