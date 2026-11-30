import { test } from 'node:test';
import assert from 'node:assert/strict';
import { altura } from './terreno.js';
import { ubicarGlobos } from './globos.js';

const SEMILLAS = [1, 42, 123456, 2 ** 31, 4294967295, 7, 99];

test('cada isla tiene 16 globos', () => {
  for (const s of SEMILLAS) assert.equal(ubicarGlobos(s).length, 16, `semilla ${s}`);
});

test('la misma semilla da los mismos globos', () => {
  assert.deepEqual(ubicarGlobos(42), ubicarGlobos(42));
  assert.notDeepEqual(ubicarGlobos(42), ubicarGlobos(43));
});

test('todos quedan sobre la isla, no en medio del mar', () => {
  for (const s of SEMILLAS) for (const [x, , z] of ubicarGlobos(s)) assert.ok(Math.hypot(x, z) < 0.85, `semilla ${s}`);
});

test('ninguno queda dentro del terreno: flotan sobre el suelo o el mar', () => {
  for (const s of SEMILLAS) for (const [x, y, z] of ubicarGlobos(s)) assert.ok(y > Math.max(altura(x, z, s), 0) + 0.02, `semilla ${s}: globo a ${y}`);
});

test('se alcanzan volando: bajo el techo de vuelo', () => {
  for (const s of SEMILLAS) for (const [, y] of ubicarGlobos(s)) assert.ok(y < 0.85, `altura ${y}`);
});
