// Image finale du mode léger : une seule passe. Les bords se lissent d'après l'image (FXAA) au lieu d'être calculés
// quatre fois ; mêmes contraste, couleurs et coins sombres que le rendu complet, sans halo ni grain.
import * as THREE from 'three/webgpu';
import { Fn, abs, agxToneMapping, clamp, dot, float, length, max, min, mix, renderOutput, screenSize, screenUV, select, smoothstep, vec2, vec3, vec4 } from 'three/tsl';

const lum = (c) => dot(c, vec3(0.2126, 0.7152, 0.0722));
export const plainImage = (color, exposure) => Fn(() => {
  const px = vec2(1).div(screenSize).toVar();
  // Une lumière très vive est tassée avant le lissage, puis rendue : sinon ses bords resteraient en escalier.
  const tap = (d) => { const c = color.sample(screenUV.add(d)).rgb.max(0).toVar(); return c.div(lum(c).add(1)); };
  const nw = lum(tap(px.mul(vec2(-1, -1)))).toVar(), ne = lum(tap(px.mul(vec2(1, -1)))).toVar(), sw = lum(tap(px.mul(vec2(-1, 1)))).toVar(), se = lum(tap(px.mul(vec2(1, 1)))).toVar(), mid = lum(tap(vec2(0))).toVar();
  const low = min(mid, min(min(nw, ne), min(sw, se))), high = max(mid, max(max(nw, ne), max(sw, se)));
  const way = vec2(sw.add(se).sub(nw).sub(ne), nw.add(sw).sub(ne).sub(se)).toVar();
  const soft = nw.add(ne).add(sw).add(se).mul(0.03125).max(1 / 128);
  // Pas plus de deux pixels et demi : au-delà, les petites lettres du plateau se dédoublent.
  const along = clamp(way.div(min(abs(way.x), abs(way.y)).add(soft)), -2.5, 2.5).mul(px).toVar();
  const near = tap(along.mul(-1 / 6)).add(tap(along.mul(1 / 6))).mul(0.5).toVar();
  const wide = near.mul(0.5).add(tap(along.mul(-0.5)).add(tap(along.mul(0.5))).mul(0.25)).toVar(), l = lum(wide).toVar();
  const c = select(l.lessThan(low).or(l.greaterThan(high)), near, wide).toVar();
  c.divAssign(lum(c).oneMinus().max(0.004));
  c.mulAssign(mix(float(1), float(0.6), smoothstep(0.35, 0.9, length(screenUV.sub(0.5)))));
  c.addAssign(vec3(0.0016, 0.0015, 0.0019));
  const film = agxToneMapping(c, exposure).toVar();
  film.assign(mix(vec3(lum(film)), film, 1.22));
  film.assign(mix(film, film.mul(film).mul(vec3(3).sub(film.mul(2))), 0.6).max(0));
  return renderOutput(vec4(film, 1), THREE.NoToneMapping, THREE.SRGBColorSpace);
})();
