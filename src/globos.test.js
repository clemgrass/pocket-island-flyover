import { test } from 'node:test';
import assert from 'node:assert/strict';
import { altura } from './terreno.js';
import { ubicarGlobos } from './globos.js';

const SEMILLAS = [1, 42, 123456, 2 ** 31, 4294967295, 7, 99];
const cada = (f) => SEMILLAS.forEach((s) => ubicarGlobos(s).forEach((g, i) => f(g, s, i)));

test('cada isla tiene 8 globos', () => {
  for (const s of SEMILLAS) assert.equal(ubicarGlobos(s).length, 8, `semilla ${s}`);
});

test('la misma semilla da los mismos globos (el desafío compara la misma ruta)', () => {
  assert.deepEqual(ubicarGlobos(42), ubicarGlobos(42));
  assert.notDeepEqual(ubicarGlobos(42), ubicarGlobos(43));
});

test('ningún globo queda dentro de un cerro: el terreno alrededor queda por debajo', () => {
  cada(([x, y, z], s) => {
    for (let a = 0; a < 6.3; a += 0.5) {
      for (const r of [0, 0.01, 0.02, 0.03]) {
        const suelo = altura(x + r * Math.cos(a), z + r * Math.sin(a), s);
        assert.ok(suelo < y - 0.008, `semilla ${s}: globo a ${y}, suelo a ${suelo}`);
      }
    }
  });
});

test('ninguno queda al azar en medio del mar: hay tierra o costa debajo', () => {
  cada(([x, , z], s) => assert.ok(altura(x, z, s) > -0.02, `semilla ${s}: mar de ${altura(x, z, s)}`));
});

test('se alcanzan volando: bajo el techo de vuelo y sobre el agua', () => {
  cada(([, y]) => assert.ok(y > 0.01 && y < 0.85, `altura ${y}`));
});

test('están repartidos: al menos 0,2 entre uno y otro', () => {
  for (const s of SEMILLAS) {
    const g = ubicarGlobos(s);
    g.forEach((a, i) => g.slice(i + 1).forEach((b) => {
      assert.ok(Math.hypot(a[0] - b[0], a[2] - b[2]) >= 0.2, `semilla ${s}: dos globos muy juntos`);
    }));
  }
});

test('la ruta es variada: globos sobre la costa y tierra adentro', () => {
  for (const s of SEMILLAS) {
    const suelos = ubicarGlobos(s).map(([x, , z]) => altura(x, z, s));
    assert.ok(suelos.filter((h) => Math.abs(h) < 0.015).length >= 3, `semilla ${s}: pocos en la costa`);
    assert.ok(suelos.filter((h) => h > 0.05).length >= 3, `semilla ${s}: pocos tierra adentro`);
  }
});
