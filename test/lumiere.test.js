import test from 'node:test';
import assert from 'node:assert/strict';
import { packFloor, unpackFloor } from '../src/view/lumiere.js';

test('la lumière du plateau revient à 0,4 % près', () => {
  const [nx, ny, groups] = [13, 9, 2], image = new Uint16Array(nx * ny * groups * 4).fill(0x3c00);
  // Du noir absolu à 200 (0x5640), avec des sauts brusques : le pire pour la prévision.
  for (let i = 0; i < image.length; i++) if (i % 4 < 3) image[i] = i % 11 ? (i * 7919) % 0x5641 : 0;
  const back = unpackFloor(packFloor(image, nx, ny, groups), nx, ny, groups);
  assert.equal(back.length, image.length);
  for (let i = 0; i < image.length; i++) i % 4 < 3 ? assert.ok(Math.abs(back[i] - image[i]) <= 4) : assert.equal(back[i], 0x3c00);
  assert.throws(() => unpackFloor(new Uint8Array(10), nx, ny, groups));
});
