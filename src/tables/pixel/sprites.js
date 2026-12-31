// Les dessins de pixels, tous inventés ici : la mascotte (le Sou), les vaisseaux, les bogues, le serpent, le roi.
export const SPRITES = {
  // Le Sou : une pièce qui a des jambes.
  sou: ['..kkkkkk..', '.kyyyyyyk.', 'kyywyywyyk', 'kyykyykyyk', 'kyyyyyyyyk', 'kyykkkkyyk', '.kyyrryyk.', '..kkkkkk..', '...b..b...', '..bb..bb..'],
  // Escadre : un guetteur à un œil, un cerf-volant à deux queues.
  guetteur: ['..c...c..', '...ccc...', '.ccccccc.', 'cckkkkkcc', 'cckkwkkcc', '.ccccccc.', '..m.m.m..', '.m..m..m.'],
  voilier: ['....m....', '...mmm...', '..mmwmm..', '.mmmkmmm.', 'mmmmmmmmm', '..yy.yy..', '.yy...yy.', 'y.......y'],
  bogue: ['g......g', '.g.gg.g.', '..gggg..', 'ggwggwgg', '..gggg..', 'gggggggg', '..gkkg..', 'gg....gg'],
  serpent: ['.gggg.', 'ggwkgg', 'gggggg', 'gggrrr', '.gggg.'],
  bolide: ['..oooo....', '.okkkoo...', 'oooooooooo', 'kkoooookko', 'kk.....kk.'],
  coeur: ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
  cerise: ['....gg', '...g.g', '..g..g', '.rr.rr', 'rwrrwr', '.rr.rr'],
  roi: ['y..y..y..y', 'yyyyyyyyyy', 'yryybbyyry', 'pppppppppp', 'ppwkppwkpp', 'ppkkppkkpp', 'pppppppppp', 'ppkwkwkwpp', 'ppwkwkwkpp', '.pppppppp.'],
  coupe: ['yyyyyyyy', 'y.yyyy.y', 'y.ywyy.y', '.yyyyyy.', '..yyyy..', '...yy...', '..yyyy..', '.oooooo.'],
};
/** Couleurs de plastique : une lettre, une teinte. */
export const TINTS = { k: '#15131c', w: '#f6f3ea', y: '#ffcb1f', r: '#e8263a', c: '#18c4d6', m: '#e52b86', g: '#35c456', b: '#2a5bd8', o: '#ff7f1e', p: '#7a3fe0' };
/** Chaque pixel plein : [colonne, rang depuis le bas, lettre]. */
export const pixels = (name) => { const s = SPRITES[name], n = s.length; return s.flatMap((l, j) => [...l].map((c, i) => [i, n - 1 - j, c]).filter((q) => q[2] !== '.')); };
export const size = (name) => [SPRITES[name][0].length, SPRITES[name].length];
/** Dessin plat dans un canevas : coin haut gauche (x, y), pixel `s`. `one` : tout d'une couleur. */
export const stamp = (g, name, x, y, s, one = null, gap = 0) => { SPRITES[name].forEach((l, j) => [...l].forEach((c, i) => { if (c === '.') return; g.fillStyle = one ? (c === 'k' ? '#000' : one) : TINTS[c]; g.fillRect(x + i * s, y + j * s, s - gap, s - gap); })); };
/** Petit alphabet de 5 × 7 points, pour les écrans et le titre. */
const GLYPHS = {
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01111100001000010000100001000001111', D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000', G: '01111100001000010011100011000101111', H: '10001100011000111111100011000110001', I: '11111001000010000100001000010011111', J: '00111000100001000010000101001001100',
  K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', W: '10001100011000110101101011101110001', X: '10001100010101000100010101000110001', Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111',
  0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100110010001000011111', 3: '11110000010000101110000010000111110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '01110100001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010000101110',
  '-': '00000000000000011111000000000000000', '!': '00100001000010000100001000000000100', '?': '01110100010000100110001000000000100', '.': '00000000000000000000000000000000100', ':': '00000001000000000000000000010000000', '’': '00100001000000000000000000000000000', '×': '00000100010101000100010101000100000',
};
const PLAIN = { È: ['E', '`'], É: ['E', '´'], Ê: ['E', '^'], À: ['A', '`'], Û: ['U', '^'], Ç: ['C', ''] };
export const wordWidth = (text) => text.length * 6 - 1;
/** Écrit `text` : `put(col, rang, 1)` pour chaque point ; rang 0 en haut. */
export const letters = (text, put) => [...text].forEach((ch, n) => { const [base, mark] = PLAIN[ch] ?? [ch, '']; const s = GLYPHS[base]; if (!s) return; for (let i = 0; i < 35; i++) if (s[i] === '1') put(n * 6 + (i % 5), Math.floor(i / 5)); if (mark) for (const [x, y] of { '`': [[1, -3], [2, -2]], '´': [[3, -3], [2, -2]], '^': [[1, -2], [2, -3], [3, -2]] }[mark]) put(n * 6 + x, y); });
/** Dans un canevas ; `x` : milieu si `mid`. */
export const write = (g, text, x, y, s, color, mid = true) => { g.fillStyle = color; const x0 = mid ? x - (wordWidth(text) * s) / 2 : x; letters(text, (i, j) => g.fillRect(x0 + i * s, y + j * s, s, s)); };
