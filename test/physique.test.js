import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, MASS, RADIUS, World } from '../src/physics/world.js';
import { Flipper, Plunger, Wall } from '../src/physics/shapes.js';
import { AXIS, X } from '../src/kit/cabinet.js';
import { DEEP, RAMPS, build as buildTable } from '../src/tables/leviathan/plan.js';

const FLIPPERS = [{ pivot: [X(-0.0915), 0.15], side: 1 }];

const bare = (o = {}) => new World({ width: 1, height: 2, slope: 6.5, shapes: [], tracks: [], sensors: [], flippers: [], plunger: new Plunger({ x: -1, y: -1 }), ...o });
const calm = (w) => w.table.tentacles.forEach((t) => (t.wanted = 0));
const run = (w, s, each) => {
  for (let i = 0; i < s / DT; i++) {
    w.step();
    if (each?.(w) === false) break;
  }
};

test('la bille qui roule descend à 5/7 de la pesanteur, celle qui glisse finit par rouler', () => {
  const w = bare();
  const b = w.addBall(0.5, 1.8);
  run(w, 0.5);
  const expected = (5 / 7) * w.gy * 0.5;
  assert.ok(Math.abs(b.vy - expected) < 0.03 * Math.abs(expected), `${b.vy} / ${expected}`);
  assert.ok(Math.abs(b.vy + -b.wx * RADIUS * -1) < 2, 'vitesse finie');
  assert.ok(Math.abs(Math.abs(b.wx) * RADIUS - Math.abs(b.vy)) < 0.005, 'roulement sans glissement');
});

test('une balle à 8 m/s ne traverse pas une tôle de 2 mm', () => {
  for (let k = 0; k < 40; k++) {
    const w = bare({ shapes: [new Wall([0, 1], [1, 1], { r: 0.001 })] });
    const b = w.addBall(0.3 + k * 0.003, 0.9 - k * 0.00031);
    b.vy = 8;
    b.vx = (k - 20) * 0.1;
    run(w, 0.1);
    assert.ok(b.y < 1, `passée au tir ${k}`);
  }
});

test('un effet rétro sur le caoutchouc change l’angle du rebond', () => {
  const shot = (spin) => {
    const w = bare({ slope: 0, shapes: [new Wall([0, 1], [1, 1], { r: 0.001, material: 'rubber' })] });
    const b = w.addBall(0.5, 0.95);
    b.vy = 1.5;
    b.wz = spin;
    run(w, 0.06);
    return b.vx;
  };
  assert.ok(Math.abs(shot(0)) < 0.02);
  assert.ok(shot(80) * shot(-80) < 0 && Math.abs(shot(80)) > 0.2, String(shot(80)));
});

test('l’énergie ne monte jamais sans moteur', () => {
  const t = buildTable();
  t.slings.forEach((s) => (s.onHit = null));
  t.bumpers.forEach((s) => (s.onHit = null));
  const w = new World(t);
  calm(w);
  const b = w.addBall(AXIS, 0.5);
  b.vx = 1.2;
  b.vy = 1.5;
  let before = Infinity;
  run(w, 4, () => {
    if (b.y < 0) return false;
    const e = 0.5 * MASS * b.speed ** 2 + 0.2 * MASS * RADIUS ** 2 * (b.wx ** 2 + b.wy ** 2 + b.wz ** 2) - MASS * (w.gy * b.y + w.gz * b.z);
    assert.ok(e < before + 2e-5, `énergie ${before} -> ${e} en (${b.x}, ${b.y}, ${b.z})`);
    before = e;
  });
});

test('mêmes appuis, même partie', () => {
  const play = () => {
    const w = new World(buildTable());
    const b = w.addBall(0.2, 0.6);
    run(w, 3, () => {
      w.flippers[0].pressed = Math.floor(w.time * 5) % 2 === 0;
    });
    return [b.x, b.y, b.z, b.wx];
  };
  assert.deepEqual(play(), play());
});

const cradle = (hold = 1) => {
  // Bille calée au creux du batteur gauche levé.
  const w = new World(buildTable());
  calm(w);
  const f = w.flippers[0];
  f.pressed = true;
  run(w, 0.1);
  const b = w.addBall(AXIS - 0.104, 0.2);
  run(w, hold);
  return { w, f, b };
};

test('batteur : course de 15 à 40 ms, retour de moins de 80 ms', () => {
  const f = new Flipper({ ...FLIPPERS[0] });
  f.pressed = true;
  let up = 0;
  while (f.angle < f.stop && up < 1) (f.step(DT), (up += DT));
  assert.ok(up > 0.012 && up < 0.04, `${up}`);
  f.pressed = false;
  let down = 0;
  while (f.angle > f.rest && down < 1) (f.step(DT), (down += DT));
  assert.ok(down < 0.08, `${down}`);
});

test('bille calée : elle s’immobilise sur le batteur levé', () => {
  const { b } = cradle(2.5);
  assert.ok(b.speed < 0.02 && b.y > 0.14, `v=${b.speed} (${b.x}, ${b.y})`);
});

test('amorti (dead bounce) : la bille rebondit sur le batteur au repos vers l’autre', () => {
  const w = new World(buildTable());
  calm(w);
  const b = w.addBall(AXIS - 0.044, 0.4);
  b.vy = -1.2;
  let crossed = false;
  run(w, 1.5, () => {
    if (b.x > AXIS + 0.006 && b.y > 0.12) crossed = true;
    return !crossed && b.y > 0;
  });
  assert.ok(crossed);
});

/** Bille qui tombe à 2 m/s sur le batteur gauche : sa plus grande vitesse entre 8 et 70 ms après le choc. */
const incoming = (action, from = 0.008) => {
  const w = new World(buildTable());
  calm(w);
  const f = w.flippers[0];
  const b = w.addBall(AXIS - 0.043, 0.42);
  b.vy = -2;
  let since = -1;
  let top = 0;
  action.start?.(f);
  run(w, 1, () => {
    action.each?.(f, b);
    if (since < 0 && w.events.some((e) => e.shape === f)) since = 0;
    if (since >= 0) since += DT;
    if (since > from) top = Math.max(top, b.speed);
    return since < 0.07;
  });
  return top;
};
const range = (from, to, step, make, after) => {
  const out = [];
  for (let y = from; y <= to; y += step) out.push(incoming(make(y), after));
  return out;
};

test('live catch : lever juste avant le choc tue la bille ; trop tôt elle rebondit, trop tard elle est frappée', () => {
  const held = incoming({ start: (f) => (f.pressed = true) });
  const live = range(0.2, 0.32, 0.001, (y) => ({ each: (f, b) => b.y < y && (f.pressed = true) }));
  const caught = live.filter((v) => v < 0.72 * held).length; // un pas : une demi-milliseconde d'appui
  if (process.env.VOIR) console.log(held, live.map((v) => v.toFixed(2)).join(' '));
  assert.ok(held > 0.7 && held < 1.3, `tenu ${held}`);
  assert.ok(caught >= 4 && caught <= 40, `${caught} appuis rattrapés sur ${live.length}`);
  assert.ok(live[0] > 1.5, 'trop tard : la bille est frappée');
});

test('drop catch : lâcher juste avant le choc amortit la bille', () => {
  const held = incoming({ start: (f) => (f.pressed = true) }, 0.045);
  const drop = range(0.194, 0.26, 0.002, (y) => ({ start: (f) => (f.pressed = true), each: (f, b) => b.y < y && (f.pressed = false) }), 0.045);
  assert.ok(Math.min(...drop) < 0.5 * held, `${Math.min(...drop)} / ${held}`);
});

test('un appui bref tire moins fort qu’un appui tenu', () => {
  const shot = (ms) => {
    const { w, f, b } = cradle();
    f.pressed = false;
    run(w, 0.8);
    const start = w.time;
    f.pressed = true;
    let top = 0;
    run(w, 0.08, () => {
      if (w.time > start + ms / 1000) f.pressed = false;
      top = Math.max(top, b.speed);
    });
    return top;
  };
  const [tap, full] = [shot(8), shot(60)];
  assert.ok(tap < 0.8 * full && full > 2.5, `bref ${tap}, tenu ${full}`);
});

test('chaque tir de la table est possible depuis une bille calée', () => {
  const seen = new Set();
  for (const side of [0, 1])
    for (let d = 895; d <= 1050; d += 4) {
      const w = new World(buildTable());
      calm(w);
      const captive = w.addBall(AXIS - 0.1935, 0.66);
      captive.captive = true;
      const f = w.flippers[side];
      f.pressed = true;
      run(w, 0.1);
      const b = w.addBall(side ? AXIS + 0.104 : AXIS - 0.104, 0.2);
      run(w, 1.2);
      f.pressed = false;
      run(w, d / 1000);
      f.pressed = true;
      w.events.length = 0;
      run(w, 0.9, () => !b.held);
      for (const e of w.events) if (e.name) seen.add(e.name);
      else if (e.other) seen.add('captif');
    }
  for (const n of ['machoire', 'abime', 'orbite-g', 'orbite-d', 'cible-d', 'passe', 'bouee-1', 'bouee-2', 'cabine', 'gueule', 'captif', 'harpon-1']) assert.ok(seen.has(n), `${n} jamais atteint`);
});

test('Abysses : les trois perles et le coffre sont à portée des petits batteurs', () => {
  const seen = new Set();
  for (const side of [3, 4])
    for (let y = 0.375; y < 0.425; y += 0.0015) for (const open of [0, 1]) {
      const w = new World(buildTable());
      if (open) (w.table.pearls.forEach((p) => (p.down = true)), (w.table.door.wanted = 1), run(w, 0.5));
      const f = w.flippers[side];
      const b = w.addBall(f.px + f.side * 0.024, 0.45, DEEP.z + 0.0135);
      b.deep = true;
      w.events.length = 0;
      run(w, 1, () => (b.y < y + 0.012 && (f.pressed = true), b.y > 0.34));
      assert.ok(b.z < 0 && b.z > DEEP.z, 'reste à son étage');
      for (const e of w.events) if (e.name) seen.add(e.name);
    }
  for (const n of ['perle-1', 'perle-2', 'perle-3', 'coffre']) assert.ok(seen.has(n), `${n} jamais atteint : ${[...seen]}`);
});

test('aiguillage : la rampe Abîme rend la bille au batteur, ou la gare au quai ; trois y tiennent, puis repartent', () => {
  const climb = (w) => {
    const b = w.addBall(RAMPS.abime[0][0], 0.6);
    b.vy = 2.8;
    run(w, 4, () => b.y > 0.32);
    return b;
  };
  const w = new World(buildTable());
  assert.ok(climb(w).y < 0.33, 'revenue');
  w.balls.length = 0;
  w.table.ramps.abime.route = 1;
  const parked = [climb(w), climb(w), climb(w)];
  assert.ok(parked.every((b) => b.track?.name === 'quai' && b.speed < 0.03), 'garées');
  w.table.ramps.quai.gate.closed = false;
  run(w, 3);
  assert.ok(parked.every((b) => b.track?.name !== 'quai'), 'reparties');
});

test('un trou avale la bille lente, puis la rend', () => {
  const w = new World(buildTable());
  calm(w);
  const h = w.table.hole.gueule;
  const b = w.addBall(h.x + 0.004, h.y - 0.05);
  b.vy = 0.8;
  run(w, 1, () => !b.held);
  assert.equal(b.held, h);
  run(w, 0.3);
  h.eject(b, 0.1);
  run(w, 0.7);
  assert.ok(!b.held && b.y < 0.65 && b.z < 0.03, `(${b.x}, ${b.y}, ${b.z})`);
});
