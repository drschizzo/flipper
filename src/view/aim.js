// Aide au tir, posée sur la coiffe des batteurs : une zone de lumière là où la bille doit être, un trait qui suit la bille.
import * as THREE from 'three/webgpu';
import { Fn, abs, float, fract, mix, smoothstep, uniform, uv, vec3, vec4 } from 'three/tsl';

/** Bille à la part `u` (à l'horizontale) → où elle touche, le long du batteur au repos (−30°). */
const along = (u, l) => (u * l - 0.0113) / Math.cos(Math.PI / 6);
const GOLD = [1, 0.3, 0.01], GREEN = [0.03, 0.8, 0.14], RED = [0.9, 0.03, 0.02];

function strip(level, tint, wait) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.outputNode = Fn(() => {
    const q = uv(), edge = smoothstep(0, 0.12, q.x).mul(smoothstep(1, 0.88, q.x)), rim = smoothstep(0.36, 0.5, abs(q.x.sub(0.5)));
    // Des chevrons coulent vers la zone tant qu'on attend la bille.
    const run = smoothstep(0.35, 0.5, abs(fract(q.y.mul(2).sub(wait)).sub(0.5))).mul(0.35);
    const k = mix(float(0.75), float(1.25), rim).add(run);
    return vec4(tint.mul(k).mul(level.mul(1.5)), edge.mul(level.mul(2.2).min(0.97)));
  })();
  return m;
}
export function aimer(stage) {
  const parts = stage.flippers.slice(0, 2).map((g, i) => {
    const f = stage.world.flippers[i], level = uniform(0), tint = uniform(new THREE.Vector3(...GOLD)), wait = uniform(0), dot = uniform(0);
    const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const zone = stage.add(flat, strip(level, tint, wait), g), line = stage.add(flat, strip(dot, uniform(new THREE.Vector3(1, 1, 1)), uniform(0)), g);
    zone.renderOrder = 7; line.renderOrder = 8;
    zone.position.y = 0.0252; line.position.y = 0.0256;
    return { f, zone, line, level, tint, wait, dot, was: 0 };
  });
  return (game, dt) => {
    const c = game.coach, now = game.now, v = c?.verdict;
    parts.forEach((p, i) => {
      const { f } = p, m = c?.marks[f.side > 0 ? 0 : 1], judged = v && v.side === f.side;
      const inside = m?.at != null && m.at >= m.from && m.at <= m.to && !f.pressed;
      const goal = !m || game.learnt || game.over ? 0 : judged || inside ? 1 : m.main ? (m.at === null ? 0.42 + 0.14 * Math.sin(now * 5) : 0.55) : 0.16;
      p.level.value += (goal - p.level.value) * Math.min(1, dt * (goal > p.level.value ? 40 : 9));
      const [r, g, b] = judged ? (v.off ? RED : GREEN) : inside ? GREEN : GOLD;
      p.tint.value.set(r, g, b);
      p.wait.value = (now * 1.6) % 1;
      p.zone.visible = p.level.value > 0.01;
      if (m) {
        const a = along(m.from, f.length), z = Math.min(f.length + 0.003, along(m.to, f.length)), s = Math.max(0.0075, z - a);
        p.zone.position.x = (a + z) / 2;
        p.zone.scale.set(s, 1, 0.0175);
      }
      const seen = m?.at != null && m.at > 0.1;
      p.dot.value += ((seen ? 0.7 : 0) - p.dot.value) * Math.min(1, dt * 25);
      p.line.visible = p.dot.value > 0.02;
      if (seen) p.line.position.x = Math.min(f.length + 0.003, along(m.at, f.length));
      p.line.scale.set(0.0026, 1, 0.0165);
      void i;
    });
  };
}
