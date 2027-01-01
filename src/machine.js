// Une table prête à jouer : sa scène, son monde, ses règles, sa caméra et l'éclat de ses lampes.
// Plusieurs peuvent vivre dans la même page : `wear()` pose les réglages de celle qu'on va dessiner ou mettre à jour.
import { fetchNest } from './view/nid.js';
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { World } from './physics/world.js';
import { AXIS, BACK, H, W } from './kit/cabinet.js';
import { domes, openings, signature, staticParts } from './view/parts.js';
import { apronArt, cardsArt } from './view/draw.js';
import { ballSpots, domeMaterial, env, flipperSpots, insertLevels, insertMaterial, levels, moonlight, playfieldMaterial, staticMaterial, trackMap, paneMaterial, translite, useTheme, varnishMirror } from './view/materials.js';
import { Stage } from './view/stage.js';
import { inflate, unpackFloor } from './view/lumiere.js';
import { buildRoom } from './view/room.js';
import { V } from './view/geo.js';
import { frugal } from './view/regime.js';

const themes = import.meta.glob('./tables/*/index.js');
const inks = import.meta.glob('./tables/*/encre.js'); // le dessin imprimé de chaque table, posé sur son `index.js` ; le Comptoir n'en a pas
const GOLD = new THREE.Vector3(1, 0.55, 0.04);
const CLOSE = 0.74; // champ de la vue de jeu, par rapport à la table entière
const copy = (list) => list.map((v) => v.clone?.() ?? v);
const canvasMap = (c, aniso = 16) => {
  if (frugal) { // moitié moins large et moins haute : quatre fois moins de mémoire
    const half = document.createElement('canvas');
    half.width = c.width >> 1; half.height = c.height >> 1;
    half.getContext('2d').drawImage(c, 0, 0, half.width, half.height);
    [c, aniso] = [half, 4];
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
};

/** Ce qu'une table a sur le disque : demandé d'avance, toutes à la fois. */
export const pack = (entry) => {
  const files = Promise.all([
    fetch(`bake/${entry.id}/table.json`).then((r) => r.json()),
    fetch(`bake/${entry.id}/plateau.lum`).then(inflate),
    fetch(`bake/${entry.id}/pieces.lum`).then(inflate),
    themes[`./tables/${entry.id}/index.js`](),
    inks[`./tables/${entry.id}/encre.js`]?.(),
    inks[`./tables/${entry.id}/encre.js`] && fetchNest(entry.id),
  ]);
  files.catch(() => {}); // une panne se dit à l'ouverture de la table, dans `load`
  return files;
};
export async function load(entry, renderer, fail, files = pack(entry)) {
  const theme = { ...(await themes[`./tables/${entry.id}/index.js`]()), ...(await inks[`./tables/${entry.id}/encre.js`]?.()), id: entry.id };
  useTheme(theme);
  const { parts, table } = staticParts(theme);
  const [info, floorData, pieceData] = await files.catch(() => fail(import.meta.env.DEV ? 'Lumière précalculée absente : lancer « npm run bake ».' : 'Une table n’a pas pu se charger. Vérifiez la connexion, puis rechargez la page.'));
  const stale = import.meta.env.DEV ? info.signature !== signature(parts) : JSON.stringify(info.kinds) !== JSON.stringify([...parts].map(([kind, g]) => [kind, g.attributes.position.count]));
  if (stale) fail(import.meta.env.DEV ? 'La table a changé depuis le calcul de la lumière : lancer « npm run bake ».' : 'Une mise à jour du jeu vient de passer. Rechargez la page.');
  const floor = unpackFloor(new Uint8Array(floorData), info.nx, info.ny, info.groups);
  const lights = Array.from({ length: info.groups }, (_, g) => {
    const n = info.nx * info.ny * 4;
    const t = new THREE.DataTexture(floor.subarray(g * n, (g + 1) * n), info.nx, info.ny, THREE.RGBAFormat, THREE.HalfFloatType);
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  });
  return new Machine({ entry, theme, parts, table, info, pieceData, lights, renderer });
}

const GREY = new Set(['metal#767c85', 'metal#6b7186', 'metal#c4c6c6']); // Quai numéro 13, Pluie de néons, Point ligne plan

/**
 * Pièces fixes et leur lumière (16 octets par sommet, dans l'ordre de `parts`). Celles d'une même sorte (« paint#… »)
 * n'en font plus qu'une, leur teinte rangée par sommet : trois fois moins à dessiner, et la même image.
 */
function families(parts, light, inked) {
  const sorts = new Map();
  let at = 0;
  for (const [name, g] of parts) {
    const kind = inked && GREY.has(name) ? 'apron' : name; // tabliers gris, imprimés à l'essai : la pièce garde son nom, la lumière précalculée en dépend
    const [sort, hex, group] = kind.split(/[#:]/), key = hex ? `${sort}#*${group ? `:${group}` : ''}` : kind, n = g.attributes.position.count;
    if (!sorts.has(key)) sorts.set(key, []);
    sorts.get(key).push({ g, hex, n, bytes: new Uint8Array(light, at * 16, n * 16) });
    at += n;
  }
  return [...sorts].map(([key, list]) => {
    const total = list.reduce((t, q) => t + q.n, 0), g = new THREE.BufferGeometry(), index = new (total < 65536 ? Uint16Array : Uint32Array)(list.reduce((t, q) => t + q.g.index.count, 0)), bytes = new Uint8Array(total * 16);
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const out = new Float32Array(total * size);
      let k = 0;
      for (const q of list) out.set(q.g.attributes[name].array, k), (k += q.n * size);
      g.setAttribute(name, new THREE.BufferAttribute(out, size));
    }
    const tint = list[0].hex ? new Float32Array(total * 3) : null, c = new THREE.Color();
    let v = 0, i = 0;
    for (const q of list) {
      const { array } = q.g.index;
      for (let k = 0; k < array.length; k++) index[i++] = array[k] + v;
      bytes.set(q.bytes, v * 16);
      if (tint) { c.set(`#${q.hex}`); for (let k = v; k < v + q.n; k++) tint.set([c.r, c.g, c.b], k * 3); }
      v += q.n;
    }
    g.setIndex(new THREE.BufferAttribute(index, 1));
    if (tint) g.setAttribute('tint', new THREE.BufferAttribute(tint, 3));
    const buffer = new THREE.InterleavedBuffer(bytes, 16);
    for (let k = 0; k < 4; k++) g.setAttribute(`light${k}`, new THREE.InterleavedBufferAttribute(buffer, 4, k * 4, true));
    return [key, g];
  });
}

class Machine {
  constructor({ entry, theme, parts, table, info, pieceData, lights, renderer }) {
    Object.assign(this, { entry, theme, table, renderer });
    this.looks = { levels: copy(levels.array), balls: copy(ballSpots.array), flippers: copy(flipperSpots.array), inserts: insertLevels.array.map(() => 0) };
    const { INSERTS } = theme;
    const scene = (this.scene = new THREE.Scene());
    this.dusk = uniform(0);
    this.nest = theme.nest?.(entry.id) ?? null;
    this.room = buildRoom(theme.LAMPS, this.dusk, this.nest);
    scene.add(this.room);
    const board = (this.board = new THREE.Group()); // la table : elle bouge quand on la secoue
    scene.add(board);
    this.probe = new THREE.PMREMGenerator(renderer);
    const probeRoom = new THREE.Scene();
    probeRoom.add(buildRoom(theme.LAMPS));
    this.sky = this.probe.fromScene(probeRoom, 0, 0.05, 20, { size: 256 });
    this.wear();

    const artwork = theme.art();
    if (theme.nest) theme.sheet = artwork;
    const maps = { lights, art: canvasMap(artwork), apron: canvasMap(apronArt({ ...entry, font: theme.font, motif: theme.motif })), cards: canvasMap(cardsArt(theme.cards, { font: theme.font, ...theme.paper })), plastics: theme.plastics ? canvasMap(theme.plastics()) : null, apronInk: theme.apronInk ? canvasMap(theme.apronInk()) : null };
    if (theme.rails) maps.rails = { wire: theme.HEX[theme.rails.wire], trim: theme.HEX[theme.rails.trim] };
    if (theme.cardsInk) maps.cards = canvasMap(theme.cardsInk());
    for (const [kind, g] of families(parts, pieceData, theme.apronInk)) {
      const m = new THREE.Mesh(g, staticMaterial(kind, info.range, maps));
      m.name = kind;
      if (kind === 'clear') m.renderOrder = 5;
      if (kind === 'edge') m.renderOrder = 6;
      board.add(m);
    }
    const outline = new THREE.Shape([[0.001, -0.05], [W, -0.05], [W, H], [0.001, H]].map(([x, y]) => new THREE.Vector2(x - AXIS, y)));
    for (const { x, y, r } of openings(table)) outline.holes.push(new THREE.Path().absarc(x - AXIS, y, r, 0, Math.PI * 2, true));
    const mirror = frugal ? null : varnishMirror();
    if (mirror) board.add(mirror.target);
    const glossy = (this.glossy = playfieldMaterial(maps.art, lights, frugal ? {} : { mirror, tracks: trackMap(table, { SLINGS: [1, -1].map((s) => [AXIS + s * 0.145, 0.27]) }) }));
    this.matte = frugal ? glossy : playfieldMaterial(maps.art, lights);
    const playfield = this.playfield = new THREE.Mesh(new THREE.ShapeGeometry(outline, 48).rotateX(-Math.PI / 2), glossy);
    board.add(playfield);

    // Fronton éclairé, derrière la table : l'affiche de la machine. On le voit surtout dans les chromes et le vernis : sans titre, il s'y lirait à l'envers.
    const back = (this.back = uniform(1));
    {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 800;
      const g = c.getContext('2d'), a = artwork;
      g.drawImage(a, 0, a.height * 0.12, a.width, a.width * 0.78, 0, 0, 1024, 800);
      const dim = g.createLinearGradient(0, 0, 0, 800);
      dim.addColorStop(0, 'rgba(0,0,0,.65)'); dim.addColorStop(0.45, 'rgba(0,0,0,.1)'); dim.addColorStop(1, 'rgba(0,0,0,.6)');
      g.fillStyle = dim; g.fillRect(0, 0, 1024, 800);
      const poster = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.03, 0.44), translite(canvasMap(c), back));
      poster.position.copy(V(W / 2, BACK + 0.012, 0.56));
      board.add(poster);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(W + 0.03, 0.52, 0.12), new THREE.MeshBasicNodeMaterial({ color: 0x0b0705 }));
      frame.position.copy(V(W / 2, BACK + 0.075, 0.56));
      board.add(frame);
      this.front = [poster, frame];
    }

    const inserts = (() => {
      const pos = [], uvs = [], tint = [], data = [], idx = [];
      INSERTS.forEach((q, i) => {
        const c = new THREE.Color(q.color), R = q.r * 1.2, a = q.arrow ?? 0, b = pos.length / 3;
        for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const k = q.arrow === undefined ? R : R * 1.38;
          const p = V(q.x + k * (u * Math.cos(a) - v * Math.sin(a)), q.y + k * (u * Math.sin(a) + v * Math.cos(a)), 0.00012);
          pos.push(p.x, p.y, p.z); uvs.push((u + 1) / 2, (v + 1) / 2); tint.push(c.r, c.g, c.b); data.push(i, q.arrow === undefined ? 0 : 1, k / 1.2, a);
        }
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      });
      const g = new THREE.BufferGeometry();
      for (const [n, d, s] of [['position', pos, 3], ['uv', uvs, 2], ['tint', tint, 3], ['info', data, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(d, s));
      g.setIndex(idx);
      const m = new THREE.Mesh(g, insertMaterial(lights));
      m.renderOrder = 1;
      board.add(m);
      return m;
    })();
    void inserts;

    this.world = new World(table);
    this.game = new theme.Game(this.world);
    this.flashes = table.bumpers.map(() => uniform(0));
    this.tints = table.bumpers.map((_, i) => uniform(new THREE.Vector3(...(theme.DOMES?.[i % theme.DOMES.length] ?? [1, 0.22, 0.07]))));
    this.hues = this.tints.map((t) => t.value.clone());
    for (const [kind, g] of theme.noDomes ? [] : domes(table)) {
      const i = Number(kind.at(-1));
      const m = new THREE.Mesh(g, domeMaterial(this.flashes[i], this.tints[i]));
      m.renderOrder = 3;
      board.add(m);
      (this.domes ??= [])[i] = m;
    }
    this.moving = Object.assign(new Stage(board, this.world, lights, theme), { domes: this.domes });

    // La vitre, plus haute au fond qu'à l'avant.
    const pane = (this.pane = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.004, BACK + 0.04), paneMaterial(this.dusk)));
    pane.rotation.x = -Math.PI / 2 + 0.13;
    pane.position.copy(V(W / 2, BACK / 2 - 0.02, 0.19));
    pane.renderOrder = 20;
    board.add(pane);

    // Caméra : la table entière, vue du joueur
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.05, 30);
    this.views = [
      { eye: [AXIS + 0.012, -0.62, 1.06], look: [AXIS + 0.012, 0.52, 0] },
      { eye: [AXIS + 0.012, -0.5, 0.76], look: [AXIS + 0.012, 0.47, 0] },
      ...theme.VIEWS,
      { eye: [AXIS, -0.12, 0.17], look: [AXIS, 0.2, 0.0], fov: 40 },
    ];
    /** Point de vue rapproché que la table impose par moments (étage du dessous, plateau du haut). */
    this.PEEK = theme.PEEK ?? { eye: [AXIS, 0, 0.5], look: [AXIS, 0.4, 0], fov: 35, when: () => false };
    this.frame = [[-0.018, -0.07, 0.07], [0.6205, -0.07, 0.07], [-0.018, -0.045, 0.1], [0.6205, -0.045, 0.1], ...theme.TOP];
    Object.assign(this, { peek: 0, widest: 45, tilt: 0, close: 0, pan: 0, half: 0.3, follow: new THREE.Vector2() });
  }

  /** Matières, lampes et ombres sont communes aux tables : on y met les valeurs de celle-ci. */
  wear() {
    const { looks } = this;
    levels.array = looks.levels;
    ballSpots.array = looks.balls;
    flipperSpots.array = looks.flippers;
    insertLevels.array = looks.inserts;
    this.moving?.shake.wear();
    moonlight.value = this.dusk.value;
    env.texture = (this.game?.night && this.moon ? this.moon : this.sky).texture;
    useTheme(this.theme);
    return this;
  }
  /** La sonde filme la table éclairée : les métaux se reflètent les uns les autres, et non une salle vide. */
  /** Le fronton éclaire toujours les chromes ; un écran en hauteur le montrerait au-dessus de la table, derrière le compteur. */
  raise(on = !this.tall) { for (const o of this.front) o.visible = on; }
  film(night = false) {
    if (night && frugal) return; // une seule photo par table, assombrie la nuit
    // De nuit, sa propre image : sinon l'acier brillerait encore des lampes éteintes.
    if (night) this.moon ??= this.probe.fromScene(this.room, 0, 0.05, 20, { size: 256 });
    this.game.night = night;
    this.wear();
    this.moving.update(this.game, 0.001);
    for (let i = 0; i < 16; i++) this.shine(10); // les lampes finissent de monter ou de baisser avant la photo
    this.wear();
    this.playfield.material = this.matte;
    this.moving.balls.forEach((o) => (o.mesh.visible = false));
    this.pane.visible = false;
    this.raise(true);
    this.probe.fromScene(this.scene, 0, 0.01, 20, { size: 256, position: V(AXIS, 0.56, 0.22), renderTarget: night ? this.moon : this.sky });
    this.playfield.material = this.glossy;
    this.pane.visible = true;
    this.raise();
    this.game.night = false;
  }
  update(dt) {
    this.wear();
    this.shine(dt);
    this.moving.update(this.game, dt);
  }
  reflect(faces) {
    this.wear();
    const { playfield } = this, was = playfield.material;
    this.moving.reflect(this.renderer, this.scene, () => ((playfield.material = this.matte), (this.pane.visible = false), this.raise(true)), () => ((playfield.material = was), (this.pane.visible = true), this.raise()), faces);
  }
  shine(dt) {
    const { game, table, world, back, flashes, looks, theme: { INSERTS } } = this;
    const ease = (g, goal, k) => (looks.levels[g] += (goal - looks.levels[g]) * k);
    const k = 1 - Math.exp(-dt * 14);
    const off = game.tilted ? 0 : 1;
    // La nuit : plafonniers éteints, lampes basses ; les enseignes et les voyants prennent le relais.
    const night = game.night ? 1 : 0;
    this.dusk.value += (night - this.dusk.value) * Math.min(1, k * 0.3 + (dt > 1 ? 1 : 0));
    const low = 1 - 0.62 * this.dusk.value;
    ease(0, (this.theme.hush ?? 1) * (game.tilted ? 0.35 : 1) * (1 - 0.85 * this.dusk.value), k * 0.4);
    const now = world.time;
    const show = now < (game.burst ?? 0) ? 0.25 + 1.5 * (Math.floor(now * 14) % 2) : game.away?.() && game.playing.length === 1 ? 0.35 : game.multiball ? 0.75 + 0.5 * Math.sin(now * 9) ** 2 : 1.15;
    ease(1, off * show * low, now < (game.burst ?? 0) ? 1 - Math.exp(-dt * 45) : k);
    const hit = Math.max(0, ...table.bumpers.map((b) => b.fire));
    ease(2, off * (0.3 + 1.6 * hit), 1 - Math.exp(-dt * 40));
    ease(3, off * (game.mood?.(now) ?? 1) * (1 + 0.9 * this.dusk.value), k);
    if (this.nest) this.nest.level.value = (0.25 + 0.38 * looks.levels[1] + 1.1 * hit) * (game.tilted ? 0.1 : 1);
    back.value += ((game.tilted ? 0.05 : 0.95 + 0.25 * Math.sin(now * 1.7) ** 8) - back.value) * k;
    table.bumpers.forEach((b, i) => (flashes[i].value += ((b.fire > 0 ? 1 : 0.06 * off) - flashes[i].value) * (1 - Math.exp(-dt * 45))));
    // Bouées demandées par la mission.
    if (game.glows) table.bumpers.forEach((b, i) => {
      const on = off && game.glows(i);
      this.tints[i].value.lerp(on ? GOLD : this.hues[i], k);
      if (on && !(b.fire > 0)) flashes[i].value += (0.5 + 0.22 * Math.sin(now * 5) - flashes[i].value) * k;
    });
    INSERTS.forEach((q, i) => (looks.inserts[i] += (game.light(q.name) - looks.inserts[i]) * (1 - Math.exp(-dt * 30))));
  }
  aim(dt, view, aspect) {
    const { camera, game, follow, PEEK, views: VIEWS } = this;
    camera.aspect = aspect;
    if (this.tall !== aspect < 1.25) (this.tall = aspect < 1.25), this.raise();
    const v = VIEWS[view % VIEWS.length];
    const b = game.playing.reduce((m, o) => (!m || o.y < m.y ? o : m), null);
    // La première vue suit la bille de plus près ; la seconde montre toute la table.
    const hunt = view % VIEWS.length === 0 && !v.fov, near = hunt && b && !game.over ? (game.playing.length > 1 ? 0.55 : 1) : 0;
    this.close += (near - this.close) * (1 - Math.exp(-dt * (near < this.close ? 3 : 1.8)));
    const tight = 1 - (1 - (aspect < 1 ? 0.88 : CLOSE)) * this.close;
    const goal = !b || v.fov ? [0, 0] : hunt ? [Math.max(-0.26, Math.min(0.26, b.x - AXIS)) * (0.05 + 1.05 * (1 - tight)), 0] : [(b.x - AXIS) * 0.05, (b.y - 0.45) * 0.045];
    const k = 1 - Math.exp(-dt * (hunt ? 3 : 2.2));
    follow.x += (goal[0] - follow.x) * k;
    follow.y += (goal[1] - follow.y) * k;
    const under = PEEK.when(game);
    this.peek += ((under ? 1 : 0) - this.peek) * (1 - Math.exp(-dt * 3.2));
    const w = this.peek * this.peek * (3 - 2 * this.peek), blend = (p, q) => p + (q - p) * w;
    camera.position.copy(V(blend(v.eye[0] + follow.x, PEEK.eye[0]), blend(v.eye[1] + follow.y, PEEK.eye[1]), blend(v.eye[2], PEEK.eye[2])));
    camera.lookAt(V(blend(v.look[0] + follow.x * (hunt ? 1 : 0.6), PEEK.look[0]), blend(v.look[1] + follow.y, PEEK.look[1]), blend(v.look[2], PEEK.look[2])));
    if (v.fov) camera.fov = v.fov;
    else {
      // Champ : tout le jeu dans la fenêtre, centré en hauteur, quelle que soit sa forme.
      let wide = this.widest;
      if (w < 0.002) {
        let tan = 0;
        for (let turn = 0; turn < 2; turn++) {
          camera.updateMatrixWorld();
          let low = Infinity, high = -Infinity;
          tan = 0;
          for (const [x, y, z] of this.frame) {
            const p = V(x, y, z).applyMatrix4(camera.matrixWorldInverse);
            const a = Math.atan2(p.y, -p.z);
            low = Math.min(low, a);
            high = Math.max(high, a);
            tan = Math.max(tan, Math.abs(p.y / p.z), Math.abs(p.x / p.z) / camera.aspect);
          }
          if (turn === 0) camera.rotateX(this.tilt = (low + high) / 2);
          this.half = (high - low) / 2;
        }
        wide = this.widest = (2 * Math.atan(tan * 1.012) * 180) / Math.PI;
      } else camera.rotateX(this.tilt * (1 - w));
      if (hunt) {
        // Le cadre glisse vers la bille sans jamais sortir de la table ; en descente il la devance, pour montrer les batteurs à temps.
        const tan = Math.tan((wide * Math.PI) / 360) * tight, room = Math.max(0, this.half - Math.atan(tan));
        camera.updateMatrixWorld();
        const p = b ? V(b.x, Math.max(0, b.y + Math.min(0, b.vy) * 0.18), b.z).applyMatrix4(camera.matrixWorldInverse) : null, to = p ? Math.max(-room, Math.min(room * 0.9, 1.15 * Math.atan2(p.y, -p.z))) : 0;
        this.pan += (to - this.pan) * (1 - Math.exp(-dt * (to < this.pan ? 6.5 : 2.6)));
        this.pan = Math.max(-room, Math.min(room, this.pan));
        camera.rotateX(this.pan * (1 - w));
        wide = (Math.atan(tan) * 360) / Math.PI;
      }
      camera.fov = blend(wide, PEEK.fov);
    }
    camera.updateProjectionMatrix();
  }
}
