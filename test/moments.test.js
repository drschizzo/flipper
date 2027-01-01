// Chaque table a son grand moment : son mécanisme y mène, une fois, puis la partie reprend où elle en était.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { advance } from '../src/kit/clock.js';
import { KINDS } from '../src/kit/feats.js';
import { Conductor } from '../src/kit/moment.js';
import { FEATS } from '../src/kit/moments.js';
import { World } from '../src/physics/world.js';
import { TABLES } from '../src/tables/list.js';

/** De quoi faire entrer la table sans attendre le bon tir : l'événement même que son mécanisme émettrait. */
const CALLS = { foire: ['train', 'monte'], automate: ['aiguille', 'prise'], leviathan: ['sas', 'ferme'], titan: ['capture', 'amarree'], neon: ['drone', 'prise'], casino: ['roulette', 'lancee'], opera: ['target', 'tuyau-3'], etoiles: ['mec', 'ciel-prise'], vague: ['mec', 'lame-prise'], foudre: ['mec', 'allonge'], pixel: ['mec', 'manette-prise'], venise: ['mec', 'gondole'], quichotte: ['mec', 'lice'], melies: ['mec', 'charge'], calavera: ['mec', 'valse'], yaga: ['mec', 'cime'], nuits: ['mec', 'tapis-vole'], babel: ['mec', 'treuil'], pharaon: ['mec', 'pesee'], dessau: ['mec', 'cercle'], terrier: ['mec', 'remontee'] };
const SHOTS = { volcan: 'temple', delices: 'eden', orient: 'foyer' };

test('toutes les tables en ont un, avec ses textes, son décor et ses bruits', () => {
  const made = readdirSync(new URL('../src/view/moments/', import.meta.url));
  for (const { id } of TABLES) {
    if (id === 'noir') continue; // la serrure du coffre
    const F = FEATS[id];
    assert.ok(F && KINDS[F.kind], id);
    assert.ok(made.includes(`${id}.js`), `${id} : décor`);
    for (const t of [...F.text, F.won, F.lost]) assert.ok(t.length > 3 && t.length < 44, `${id} : ${t}`);
    assert.ok(F.rule.length > 60 && F.voice, id);
  }
});
for (const id of Object.keys(FEATS)) test(`${id} : on entre, on joue, la bille revient, et cela n’arrive qu’une fois`, async () => {
  const [P, R] = await Promise.all([import(`../src/tables/${id}/plan.js`), import(`../src/tables/${id}/rules.js`)]);
  for (const won of [true, false]) {
    const w = new World(P.build()); P.opening?.(w.table);
    const g = new R.Game(w), play = { games: [g], game: g, advance: (t, h) => advance(w, g, t, h) }, c = new Conductor(play), sounds = [];
    let t = 0; const go = (s) => { for (const end = t + s; t < end;) c.advance((t += 0.01), () => {}); };
    g.nested = true; g.start(); go(0.5);
    const call = () => { g.came = -99; g.mode = null; g.gear_.again = 0; if (!g.gear_.on) g.rouse(); Object.assign(g.gear_, { on: true, lit: true }); if (id === 'casino') g.gear_.goal = 0; const ball = g.playing[0]; g.made = null; if (SHOTS[id]) { g.made = SHOTS[id]; return g.seize({ type: 'hit', ball }, [SHOTS[id]], true); } return g.seize({ type: CALLS[id][0], name: CALLS[id][1], ball }, [], true); };
    assert.ok(call(), 'on entre');
    assert.ok(g.door.every(Number.isFinite));
    const at = w.time, steps = g.plan[2].steps.length, { score } = g; g.sound = (k, l) => sounds.push([k, l]);
    go(1.5); assert.equal(w.time, at, 'la table attend');
    g.moment.turn(won ? 'gagne' : 'perdu'); go(4);
    assert.ok(!g.moment && w.time > at);
    assert.ok(g.score >= score + (won ? 5e6 : 1e6));
    assert.equal(g.plan[2].steps.length, steps - (won ? 1 : 0), 'le gardien perd une étape, ou rien');
    assert.ok(!call(), 'une seule fois');
    assert.ok(g.playing.length + g.queue.length >= 1);
  }
});
