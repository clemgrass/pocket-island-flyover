import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codificar, decodificar, anotar } from './tabla.js';

// Lo que va después del segundo #: la semilla (6 caracteres) y hasta 5 récords (6 cada uno).
// Un récord: [tres letras, centésimas].

test('solo semilla: 6 caracteres que ninguna app escapa (A-Z a-z 0-9 - _)', () => {
  const t = codificar(123456789, []);
  assert.equal(t.length, 6);
  assert.match(t, /^[A-Za-z0-9_-]+$/);
});

test('la semilla va y vuelve intacta, también en los extremos', () => {
  for (const s of [0, 1, 123456789, 2 ** 31, 2 ** 32 - 1]) assert.deepEqual(decodificar(codificar(s, [])), { semilla: s, tabla: [] });
});

test('la tabla va y vuelve intacta: 6 caracteres por récord', () => {
  const tabla = [['AAA', 0], ['ZZZ', 8345], ['CLE', 2 ** 21 - 1]];
  const t = codificar(42, tabla);
  assert.equal(t.length, 6 + 18);
  assert.match(t, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodificar(t), { semilla: 42, tabla });
});

test('anotar deja la tabla ordenada, del más rápido al más lento', () => {
  assert.deepEqual(anotar([['AAA', 500], ['BBB', 900]], 'CCC', 700), [['AAA', 500], ['CCC', 700], ['BBB', 900]]);
});

test('anotar guarda solo los 5 mejores', () => {
  const tabla = [['A', 1], ['B', 2], ['C', 3], ['D', 4], ['E', 5]].map(([l, t]) => [l.repeat(3), t * 100]);
  assert.equal(anotar(tabla, 'ZZZ', 50).length, 5);
  assert.deepEqual(anotar(tabla, 'ZZZ', 50)[0], ['ZZZ', 50]);
  assert.deepEqual(anotar(tabla, 'ZZZ', 999), tabla); // más lento que todos: no entra
});

test('en un empate gana el que llegó primero', () => {
  assert.deepEqual(anotar([['AAA', 500]], 'BBB', 500), [['AAA', 500], ['BBB', 500]]);
});

test('un tiempo de más de ~5,8 horas se guarda como el máximo, sin romper el link', () => {
  assert.deepEqual(decodificar(codificar(1, anotar([], 'LEN', 10 ** 9))).tabla, [['LEN', 2 ** 21 - 1]]);
});

test('un link dañado o editado mal no rompe el juego: se ignora', () => {
  for (const t of ['', 'abc', 'AAAAA!', 'AAAAAA' + 'AAA', 'AAAAAA' + '______', 'A'.repeat(6 + 36)]) {
    assert.equal(decodificar(t), null, `"${t}"`);
  }
});
