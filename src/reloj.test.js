import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatear, tiempo, terminado } from './reloj.js';

test('formatear: minutos, segundos y centésimas (m:ss.cc)', () => {
  assert.equal(formatear(0), '0:00.00');
  assert.equal(formatear(5.07), '0:05.07');
  assert.equal(formatear(83.456), '1:23.45');
  assert.equal(formatear(600), '10:00.00');
});

test('formatear corta, no redondea: 59,999 s no se muestra como un minuto', () => {
  assert.equal(formatear(59.999), '0:59.99');
});

test('formatear no pierde centésimas por la coma flotante (0,29 × 100 = 28,999…)', () => {
  assert.equal(formatear(0.29), '0:00.29');
  assert.equal(formatear(1.1), '0:01.10');
});

test('el reloj marca 0 antes de despegar', () => {
  assert.equal(tiempo(12, undefined, undefined), 0);
});

test('el reloj parte al despegar y sube', () => {
  assert.equal(tiempo(15, 10, undefined), 5);
  assert.equal(tiempo(20, 10, undefined), 10);
});

test('se detiene con el último globo y queda quieto aunque se siga volando', () => {
  assert.equal(tiempo(40, 10, 35), 25);
  assert.equal(tiempo(99, 10, 35), 25);
});

test('terminado: solo cuando todos los globos están reventados', () => {
  assert.equal(terminado([[0, 0, 0, 1], [0, 0, 0]]), false);
  assert.equal(terminado([[0, 0, 0, 1], [0, 0, 0, 1]]), true);
});
