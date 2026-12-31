// L'aide au tir dit-elle vrai ? Un robot n'appuie que sur le « top » de `Coach`, bille du couloir ou bille calée puis relâchée.
//   node tools/coach.mjs   → part des appuis qui atteignent le tir demandé
import { DT, World } from '../src/physics/world.js';
import { AXIS, X } from '../src/kit/cabinet.js';
import { AIMS } from '../src/kit/aims.js';
import { Coach } from '../src/kit/coach.js';
import { touched } from '../src/kit/act.js';
const want = { foire: ['tour', 'russes', 'roue', 'zora'], automate: ['escalier', 'chaine', 'goupille', 'coeur'], leviathan: ['machoire', 'abime', 'cabine'], volcan: ['liane', 'volcan', 'temple'], titan: ['saturne', 'trou', 'titan', 'fusee'] };
for (const [id, shots] of Object.entries(want)) {
  const { build, opening } = await import(`../src/tables/${id}/plan.js`), line = [];
  for (const shot of shots) for (const side of ['g', 'd']) {
    if (!AIMS[id][shot]?.[side]) continue;
    let won = 0, all = 0;
    const m = side === 'd' ? 1 : -1, F = side === 'd' ? 1 : 0;
    for (let k = 0; k < 8; k++) {
      const w = new World(build()); opening?.(w.table);
      const c = new Coach({ [shot]: { [side]: AIMS[id][shot][side] } }), f = w.flippers[F]; let b, seen = [], pressed = 0;
      const step = () => { for (let i = 0; i < 20; i++) w.step(); for (const e of w.events) { const n = touched(e) ?? (e.type === 'sensor' && (e.ball.vy > 0 || e.ball.track) ? e.name : null); if (n && pressed) seen.push(n); } w.events.length = 0; };
      for (let i = 0; i < 40; i++) step();
      if (k < 4) (b = w.addBall(X(m * 0.168), 0.3)), (b.vy = -0.2 - 0.2 * k);
      else { f.pressed = true; for (let i = 0; i < 20; i++) step(); b = w.addBall(AXIS + m * (0.1 + 0.002 * k), 0.2); for (let i = 0; i < 240; i++) step(); f.pressed = false; for (let i = 0; i < 6; i++) step(); }
      for (let i = 0; i < 700 && !seen.includes(shot); i++) { step(); const top = c.tick(w.time, w, [shot]); if (!pressed && top.includes(1)) (f.pressed = true), (pressed = w.time); if (pressed && w.time > pressed + 0.1) f.pressed = false; }
      if (pressed) all++; if (seen.includes(shot)) won++;
    }
    line.push(`${shot}/${side} ${won}/${all}`);
  }
  console.log(id, line.join(' · '));
}
void DT;
