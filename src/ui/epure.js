// L'épure d'une table : son plan, tracé à partir de la géométrie même que frappe la bille. Un tir s'y montre d'un trait.
const WHEEL_X = 0.212;
const NS = 'http://www.w3.org/2000/svg', MM = 1000, TOP = 1262;
const X = (x) => (x * MM).toFixed(1), Y = (y) => (TOP - y * MM).toFixed(1);
const node = (tag, set) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(set)) e.setAttribute(k, v); return e; };
const poly = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x)} ${Y(y)}`).join('');
const rail = (r, side = 0, from = 0, to = 1) => {
  const pts = [];
  for (let i = Math.floor(from * (r.n - 1)); i <= to * (r.n - 1); i += 5) {
    const a = r.point(Math.max(0, i - 3)), b = r.point(Math.min(r.n - 1, i + 3)), p = r.point(i), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    pts.push([p[0] + (side * r.half * 0.8 * (b[1] - a[1])) / d, p[1] - (side * r.half * 0.8 * (b[0] - a[0])) / d]);
  }
  return pts;
};
const ring = (x, y, r, cls) => node('circle', { cx: X(x), cy: Y(y), r: r * MM, class: cls });
const segment = (s) => `M${X(s.ax)} ${Y(s.ay)}L${X(s.ax + s.ux)} ${Y(s.ay + s.uy)}`;
const middle = (s) => [s.ax + s.ux / 2, s.ay + s.uy / 2];

/** Où se trouve le tir `key`, et ce qu'il parcourt : { at: [x, y], path } ; null s'il n'a pas de lieu. */
export function place(plan, key) {
  if (plan.places?.[key]) return { at: plan.places[key] };
  const ramp = plan.ramps[{ kraken: '', eclipse: '' }[key] ?? key];
  if (ramp) return { at: ramp.point(0), path: rail(ramp, 0, 0, ramp.n > 200 ? 0.98 : 1) };
  if (key === 'orbite-g') return { at: [0.034, 0.66], path: [[0.034, 0.62], [0.034, 0.93], [0.08, 1.06]] };
  if (key === 'orbite-d') return { at: [0.5265, 0.66], path: [[0.5265, 0.62], [0.5265, 0.93], [0.485, 1.05]] };
  if (key === 'captif' && plan.captiveAt) return { at: [plan.captiveAt.x, plan.captiveAt.y] };
  if (key === 'kraken' || key === 'gueule') return plan.hole.gueule && { at: [plan.hole.gueule.x, plan.hole.gueule.y] };
  if (key === 'tentacule') return { at: [0.28, 0.7] };
  if (key === 'eclipse') return place(plan, 'lune');
  if (key === 'canard') return plan.booth ? { at: [plan.booth.x ?? 0.332, plan.booth.y ?? 0.705] } : { at: [0.332, 0.705] };
  if (key === 'roue' && plan.wheel) return { at: [WHEEL_X, 0.762] };
  if (key === 'bouee') return plan.bumpers.length ? { at: ['ax', 'ay'].map((k) => plan.bumpers.reduce((a, b) => a + b[k], 0) / plan.bumpers.length) } : null;
  if (key === 'fenetre' && plan.well) return { at: [plan.well.x, plan.well.y] };
  const hole = plan.hole[key], sensor = plan.sensors.find((s) => s.name === key && !s.track);
  if (hole) return { at: [hole.x, hole.y] };
  const bank = plan.drops.filter((d) => d.bank === key), list = bank.length ? bank : plan.targets.filter((t) => t.name.replace(/-\d$/, '') === key);
  if (list.length) { const c = list.map(middle); return { at: [0, 1].map((k) => c.reduce((a, q) => a + q[k], 0) / c.length), marks: list }; }
  const wall = plan.shapes.find((q) => q.name === key && q.ux !== undefined);
  if (wall) return { at: middle(wall), marks: [wall] };
  if (sensor) return { at: [sensor.x, sensor.y], path: [[sensor.x, sensor.y - 0.06], [sensor.x, sensor.y + 0.08]] };
  if (plan.engine?.kind === key && plan.engine.at) return { at: plan.engine.at, r: plan.engine.r ?? 0.034 };
  if (plan.engine?.kind === key) { const e = plan.engine, at = { train: [0.27, 0.585], aiguille: [0.28, 0.415], ecluse: [0.034, 0.895], totem: [e.shape?.ax, e.shape?.ay], amarrage: [0.24, 0.55] }[key]; return { at, r: key === 'aiguille' ? 0.062 : 0.034 }; }
  return null;
}

export class Epure {
  constructor(plan) {
    this.plan = plan;
    const svg = (this.svg = node('svg', { viewBox: `-6 -30 616 ${TOP + 34}`, class: 'epure', 'aria-hidden': 'true' }));
    const thin = [], thick = [];
    for (const s of plan.shapes) {
      if (s.deep || s.z1 < 0.005 || (s.z0 ?? 0) > 0.05 || s.moving) continue;
      if (s.ux !== undefined && s.l2 > 0) (s.material === 'wood' ? thick : thin).push(segment(s));
      else if (s.cx !== undefined) { const p = Array.from({ length: 41 }, (_, i) => { const a = s.a0 + ((s.a1 - s.a0) * i) / 40; return [s.cx + s.radius * Math.cos(a), s.cy + s.radius * Math.sin(a)]; }); (s.radius > 0.27 ? thick : thin).push(poly(p)); }
    }
    svg.append(node('path', { d: thin.join(''), class: 'fin' }), node('path', { d: thick.join(''), class: 'gros' }));
    svg.append(node('path', { d: `M301.2 ${Y(0)}V${Y(1.25)}`, class: 'axe' }));
    for (const r of plan.tracks) svg.append(node('path', { d: poly(rail(r, -1)) + poly(rail(r, 1)), class: 'rampe' }));
    for (const b of plan.bumpers) svg.append(ring(b.ax, b.ay, 0.028, 'fin'), ring(b.ax, b.ay, 0.012, 'fin'));
    for (const h of plan.holes) svg.append(ring(h.x, h.y, h.r ?? 0.019, 'trou'));
    for (const c of plan.cutouts ?? []) if (c.r > 0.03) svg.append(ring(c.x, c.y, c.r, 'fin'));
    for (const [x, y] of [plan.captiveAt].filter(Boolean).map((c) => [c.x, c.y])) svg.append(ring(x, y, 0.0135, 'fin'));
    if (plan.well) svg.append(ring(plan.well.x, plan.well.y, plan.well.r, 'fenetre'));
    svg.append(node('path', { d: [...plan.drops, ...plan.targets].filter((s) => !s.deep && s.ux !== undefined && (s.z0 ?? 0) > -0.03).map(segment).join(''), class: 'cible' }));
    for (const f of plan.flippers) { if ((f.z0 ?? 0) < -0.03) continue; const a = (f.rest * (Math.abs(f.rest) > 3 ? Math.PI / 180 : 1)); svg.append(node('path', { d: poly([[f.px, f.py], [f.px + f.side * f.length * Math.cos(a), f.py + f.length * Math.sin(a)]]), class: 'batteur', 'stroke-width': 2000 * (f.r0 ?? 0.01) * 0.75 })); }
    svg.append((this.over = node('g', { class: 'tir' })));
  }
  /** Montre un tir, ou plusieurs ; rien : l'épure nue. */
  show(keys) {
    this.over.replaceChildren();
    for (const key of [keys].flat().filter(Boolean)) {
      const p = place(this.plan, key);
      if (!p?.at) continue;
      const [x, y] = p.at, from = x < 0.28 ? [0.345, 0.17] : [0.225, 0.17];
      if (y > 0.3 && key !== 'bouee') this.over.append(node('path', { d: poly([from, p.path?.[0] ?? [x, y]]), class: 'visee' }));
      if (p.path) this.over.append(node('path', { d: poly(p.path), class: 'trajet', pathLength: 1 }));
      for (const m of p.marks ?? []) this.over.append(node('path', { d: segment(m), class: 'vise' }));
      this.over.append(ring(x, y, p.r ?? 0.03, 'rond'));
    }
    return this.over.childNodes.length > 0;
  }
  /** Où partent les billes : trois chiffres au bas de l'épure. */
  losses({ gauche = 0, milieu = 0, droite = 0 }) {
    for (const [n, x, y] of [[gauche, 0.03, 0.12], [milieu, 0.283, 0.045], [droite, 0.533, 0.12]]) {
      if (!n) continue;
      const t = node('text', { x: X(x), y: Y(y), class: 'perte' });
      t.textContent = `−${n}`;
      this.svg.append(t);
    }
  }
}
