// Rampe ou rail : une section constante tirée le long d'une courbe. Le contact se calcule dans la section, au point
// le plus proche de l'axe : la surface est lisse, sans les arêtes d'un maillage sur lesquelles la bille sauterait.

const lerp = (a, b, t) => a + (b - a) * t;

function catmull(p0, p1, p2, p3, t) {
  // Centripète : pas de boucle ni de dépassement entre des points inégalement espacés.
  const d = (a, b) => Math.max(1e-6, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])));
  const t1 = d(p0, p1);
  const t2 = t1 + d(p1, p2);
  const t3 = t2 + d(p2, p3);
  const u = lerp(t1, t2, t);
  return p0.map((_, i) => {
    const a1 = lerp(p0[i], p1[i], u / t1);
    const a2 = lerp(p1[i], p2[i], (u - t1) / (t2 - t1));
    const a3 = lerp(p2[i], p3[i], (u - t2) / (t3 - t2));
    return lerp(lerp(a1, a2, u / t2), lerp(a2, a3, (u - t1) / (t3 - t1)), (u - t1) / (t2 - t1));
  });
}

export const WIRE = { r: 0.0016, low: 0.0095, side: 0.0172, high: 0.0185 };
const SPACING = 0.004;

export class Track {
  /**
   * @param points axe (dessous de la bille), du bas vers la sortie
   * @param wireFrom part de la longueur (0..1) où la gouttière de plastique devient un rail de fils
   */
  constructor(name, points, { half = 0.0215, exitHalf = 0.0185, wall = 0.021, wireFrom = 0.45, before = null, after = null, gate = 0, roof = null } = {}) {
    Object.assign(this, { name, on: true, half, exitHalf, wall, track: true });
    this.branches = null; // aiguillage en sortie : rails possibles, et celui qui est choisi
    this.branchOf = null;
    this.route = 0;
    this.roof = roof; // capot : { from (0..1), h } ; il empêche une bille rapide de s'envoler au sommet
    this.gate = gate ? { back: gate, closed: true } : null; // verrou, à `back` mètres de la sortie
    const first = before ?? points[0].map((v, i) => 2 * v - points[1][i]);
    const last = after ?? points.at(-1).map((v, i) => 2 * v - points.at(-2)[i]);
    if (!before) first[2] = points[0][2]; // l'entrée est posée à plat
    const all = [first, ...points, last];
    const fine = [];
    for (let k = 1; k < all.length - 2; k++) for (let i = 0; i < 60; i++) fine.push(catmull(all[k - 1], all[k], all[k + 1], all[k + 2], i / 60));
    fine.push(points.at(-1));
    const at = [0];
    for (let i = 1; i < fine.length; i++) at.push(at[i - 1] + Math.hypot(...fine[i].map((v, j) => v - fine[i - 1][j])));
    this.length = at.at(-1);
    const n = (this.n = Math.round(this.length / SPACING) + 1);
    this.step = this.length / (n - 1);
    const P = (this.p = new Float64Array(3 * n));
    for (let i = 0, k = 0; i < n; i++) {
      const s = i * this.step;
      while (k < at.length - 2 && at[k + 1] < s) k++;
      const t = Math.min(1, (s - at[k]) / (at[k + 1] - at[k]));
      for (let j = 0; j < 3; j++) P[3 * i + j] = lerp(fine[k][j], fine[k + 1][j], t);
      P[3 * i + 2] = Math.max(0, P[3 * i + 2]);
    }
    // Repère de la section : T le long, S vers la droite, U vers le haut.
    const T = (this.t = new Float64Array(3 * n));
    const S = (this.s = new Float64Array(3 * n));
    const U = (this.u = new Float64Array(3 * n));
    for (let i = 0; i < n; i++) {
      const a = 3 * Math.max(0, i - 1);
      const b = 3 * Math.min(n - 1, i + 1);
      let [x, y, z] = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]];
      const l = Math.hypot(x, y, z);
      T.set([(x /= l), (y /= l), (z /= l)], 3 * i);
      const h = Math.hypot(x, y);
      S.set([y / h, -x / h, 0], 3 * i);
      U.set([(-x / h) * z, (-y / h) * z, h], 3 * i);
    }
    this.wireAt = wireFrom * (n - 1);
    const m = half + 0.004;
    this.box = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++) {
      this.box[0] = Math.min(this.box[0], P[3 * i] - m);
      this.box[1] = Math.min(this.box[1], P[3 * i + 1] - m);
      this.box[2] = Math.max(this.box[2], P[3 * i] + m);
      this.box[3] = Math.max(this.box[3], P[3 * i + 1] + m);
    }
  }

  halfAt(i) {
    return lerp(this.half, this.exitHalf, this.wireAt ? Math.min(1, i / (this.wireAt * 0.5)) : 1);
  }
  /** Profondeur de la jupe qui ferme le dessous de la rampe tant qu'une bille n'y passe pas. */
  skirtAt(i) {
    const z = this.p[3 * i + 2];
    return z < 0.034 ? z : 0;
  }
  point(i) {
    return [this.p[3 * i], this.p[3 * i + 1], this.p[3 * i + 2]];
  }

  /** Contacts d'une bille ; `emit(c)` à chacun. `lo`..`hi` : échantillons à portée (grille). Renvoie le rang réel, ou -1. */
  contacts(x, y, z, R, lo, hi, next) {
    const { p, n } = this;
    let best = -1;
    let bd = Infinity;
    for (let i = lo; i <= hi; i++) {
      const d = (x - p[3 * i]) ** 2 + (y - p[3 * i + 1]) ** 2 + (z - R - p[3 * i + 2]) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    if (best < 0 || bd > 0.0036) return -1;
    const t3 = 3 * best;
    const along = (x - p[t3]) * this.t[t3] + (y - p[t3 + 1]) * this.t[t3 + 1] + (z - p[t3 + 2]) * this.t[t3 + 2];
    const f = best + along / this.step;
    if (f < 0 || f > n - 1) return -1; // avant l'entrée ou après la sortie : plus rien ne la porte
    const i = Math.min(n - 2, Math.floor(f));
    const w = f - i;
    const a = 3 * i;
    const mix = (v, k) => v[a + k] + (v[a + 3 + k] - v[a + k]) * w;
    const sx = mix(this.s, 0), sy = mix(this.s, 1);
    const ux = mix(this.u, 0), uy = mix(this.u, 1), uz = mix(this.u, 2);
    const dx = x - mix(p, 0), dy = y - mix(p, 1), dz = z - mix(p, 2);
    const side = dx * sx + dy * sy;
    const up = dx * ux + dy * uy + dz * uz;
    const hit = (qs, qu, r, material) => {
      const ds = side - qs;
      const du = up - qu;
      const d2 = ds * ds + du * du;
      const reach = R + r;
      if (d2 >= reach * reach || d2 < 1e-14) return;
      const d = Math.sqrt(d2);
      const c = next();
      c.nx = (sx * ds + ux * du) / d;
      c.ny = (sy * ds + uy * du) / d;
      c.nz = (uz * du) / d;
      const l = Math.hypot(c.nx, c.ny, c.nz);
      c.nx /= l;
      c.ny /= l;
      c.nz /= l;
      c.depth = reach - d;
      c.material = material;
      c.shape = this;
    };
    if (f >= this.wireAt) {
      const { r, low, side: far, high } = WIRE;
      const base = R - Math.sqrt((R + r) ** 2 - low * low);
      hit(-low, base, r, 'wire');
      hit(low, base, r, 'wire');
      hit(-far, high, r, 'wire');
      hit(far, high, r, 'wire');
    } else {
      const h = this.halfAt(f);
      const t = 0.0012;
      const skirt = this.skirtAt(i);
      if (Math.abs(side) < h + R) hit(Math.max(-h, Math.min(h, side)), -t, t, 'plastic');
      const v = Math.max(-skirt, Math.min(this.wall * Math.min(1, 0.35 + f / 12), up));
      hit(-h - t, v, t, 'plastic');
      hit(h + t, v, t, 'plastic');
    }
    if (this.roof && f > this.roof.from * (n - 1) && up + R > this.roof.h && up < this.roof.h + R) {
      const c = next();
      c.nx = -ux; c.ny = -uy; c.nz = -uz;
      c.depth = up + R - this.roof.h;
      c.material = 'plastic';
      c.shape = this;
    }
    if (this.gate?.closed) {
      const d = this.length - this.gate.back - f * this.step;
      if (d > 0 && d < R) {
        const c = next();
        c.nx = -mix(this.t, 0);
        c.ny = -mix(this.t, 1);
        c.nz = -mix(this.t, 2);
        c.depth = R - d;
        c.material = 'felt';
        c.shape = this;
      }
    }
    return f;
  }
}
