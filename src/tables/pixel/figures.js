// Les figures : bogues en cubes, et le Roi des pixels.
import * as THREE from 'three/webgpu';
import { model } from './live.js';

function prey(s, g, i) {
  const body = s.group(new THREE.Vector3(), g), tint = ['#35c456', '#18c4d6', '#e52b86', '#ffcb1f', '#7a3fe0'][i % 5];
  body.rotation.y = Math.PI / 2;
  const m = model(s, 'bogue', body, 0.0031, 4, { g: s.mat(tint, { rough: 0.15 }) });
  return (t) => { m.position.y = 0.003 * Math.abs(Math.sin(t * 7 + i)); m.rotation.z = 0.16 * Math.sign(Math.sin(t * 7 + i)); };
}
function colossus(s, g) {
  const m = model(s, 'roi', g, 0.0082, 4), eyes = [-1, 1].map((x) => { const l = s.lamp(new THREE.BoxGeometry(0.0078, 0.0078, 0.003), [1, 0.25, 0.1], m, 0.4); l.mesh.position.set(x * 0.0123, 0.0451, 0.0164); return l.level; });
  return (t, k) => { m.position.y = 0.002 * Math.floor(2 + 2 * Math.sin(t * 4)) * 0.5; m.rotation.set(-0.35 * k, 0.12 * Math.sin(t * 1.4) + (k > 0.2 ? 0.2 * Math.sign(Math.sin(t * 50)) : 0), 0.05 * Math.sign(Math.sin(t * 4))); for (const e of eyes) e.value = 0.6 + 0.3 * Math.sin(t * 6) + 2 * k; };
}
export const figures = { prey, colossus, look: { gun: '#e52b86', mirror: [[0.1, 0.8, 1], [1, 0.2, 0.55]], claw: ['#c9ccd6', '#e8263a'] } };
