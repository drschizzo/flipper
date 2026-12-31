// Lumière précalculée, telle qu'elle voyage : écrite par tools/bake.mjs, relue par le jeu. Rien ici ne dépend du navigateur.
// Plateau : par groupe de lampes et par couleur, on ne garde que l'écart de chaque pixel avec ce que ses voisins laissaient
// prévoir, arrondi à 1/128 (0,4 % au plus), octets forts d'un côté et faibles de l'autre ; le tout se compresse deux fois mieux.
const ROUND = 3, ONE = 0x3c00; // bits de mantisse oubliés ; 1 en demi-flottant

/** Ce que laissent prévoir la gauche, le dessus et la diagonale. */
const guess = (p, i, x, y, nx) => {
  if (!y) return x ? p[i - 1] : 0;
  if (!x) return p[i - nx];
  const a = p[i - 1], b = p[i - nx], c = p[i - nx - 1], low = a < b ? a : b, high = a < b ? b : a;
  return c >= high ? low : c <= low ? high : a + b - c;
};
/** Images RGBA en demi-flottants (l'une après l'autre) → octets à compresser. */
export function packFloor(image, nx, ny, groups) {
  const size = nx * ny, n = size * groups * 3, out = new Uint8Array(2 * n), plane = new Uint16Array(size);
  let o = 0;
  for (let g = 0; g < groups; g++) for (let q = 0; q < 3; q++) {
    for (let i = 0; i < size; i++) plane[i] = (image[(g * size + i) * 4 + q] + (1 << (ROUND - 1))) >> ROUND;
    for (let y = 0, i = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++, o++) {
      const d = plane[i] - guess(plane, i, x, y, nx), z = (d << 1) ^ (d >> 31);
      out[o] = z >> 8;
      out[n + o] = z & 255;
    }
  }
  return out;
}
/** L'inverse. */
export function unpackFloor(bytes, nx, ny, groups) {
  const size = nx * ny, n = size * groups * 3, image = new Uint16Array(size * groups * 4).fill(ONE), plane = new Uint16Array(size);
  if (bytes.length !== 2 * n) throw new Error('lumière du plateau illisible');
  let o = 0;
  for (let g = 0; g < groups; g++) for (let q = 0; q < 3; q++) for (let y = 0, i = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++, o++) {
    const z = (bytes[o] << 8) | bytes[n + o];
    plane[i] = guess(plane, i, x, y, nx) + ((z >> 1) ^ -(z & 1));
    image[(g * size + i) * 4 + q] = plane[i] << ROUND;
  }
  return image;
}
/** Contenu décompressé d'une réponse. */
export const inflate = (response) => {
  if (!response.ok) throw new Error(`${response.url} : ${response.status}`);
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
};
