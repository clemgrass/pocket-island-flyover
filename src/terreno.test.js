import { test } from 'node:test';
import assert from 'node:assert/strict';
import { altura, semillaAlAzar, malla } from './terreno.js';

const SEMILLAS = [1, 42, 123456, 2 ** 31, 4294967295];

test('semillaAlAzar: entero de 32 bits sin signo', () => {
  for (let i = 0; i < 100; i++) {
    const s = semillaAlAzar();
    assert.ok(Number.isInteger(s) && s >= 0 && s < 2 ** 32, `semilla ${s}`);
  }
});

test('la misma semilla da la misma isla', () => {
  for (const s of SEMILLAS) assert.equal(altura(0.3, -0.2, s), altura(0.3, -0.2, s));
});

test('semillas distintas dan islas distintas', () => {
  const a = altura(0.31, 0.17, 1);
  assert.ok(SEMILLAS.slice(1).every((s) => altura(0.31, 0.17, s) !== a));
});

test('es una isla: el borde (radio 1) y más allá es mar', () => {
  for (const s of SEMILLAS) {
    for (let k = 0; k < 64; k++) {
      const t = (k / 64) * 2 * Math.PI;
      for (const r of [1, 1.3, 2]) {
        assert.ok(altura(r * Math.cos(t), r * Math.sin(t), s) < 0, `semilla ${s}, radio ${r}`);
      }
    }
  }
});

test('hay tierra y cerros en el centro', () => {
  for (const s of SEMILLAS) {
    let max = -Infinity;
    for (let x = -0.4; x <= 0.4; x += 0.05) for (let z = -0.4; z <= 0.4; z += 0.05) max = Math.max(max, altura(x, z, s));
    assert.ok(max > 0.08, `semilla ${s}: cerro más alto ${max}`);
  }
});

// La cumbre más alta de la isla, buscada en una grilla fina.
const cumbre = (s) => {
  let max = { h: -Infinity };
  for (let x = -0.9; x <= 0.9; x += 0.01) for (let z = -0.9; z <= 0.9; z += 0.01) {
    const h = altura(x, z, s);
    if (h > max.h) max = { h, x, z };
  }
  return max;
};

test('cada isla tiene una montaña altísima (sobre 0,5, casi el doble que los cerros)', () => {
  for (const s of SEMILLAS) assert.ok(cumbre(s).h > 0.5, `semilla ${s}: cumbre de ${cumbre(s).h}`);
});

test('la montaña está tierra adentro, no en la costa', () => {
  for (const s of SEMILLAS) {
    const { x, z } = cumbre(s);
    assert.ok(Math.hypot(x, z) < 0.5, `semilla ${s}: cumbre a ${Math.hypot(x, z)} del centro`);
  }
});

test('la montaña no está siempre en el mismo lugar', () => {
  const lugares = new Set(SEMILLAS.map((s) => { const c = cumbre(s); return `${c.x.toFixed(1)},${c.z.toFixed(1)}`; }));
  assert.ok(lugares.size >= 3, `solo ${lugares.size} lugares distintos`);
});

test('el terreno es continuo: sin escalones entre puntos vecinos', () => {
  for (const s of SEMILLAS) {
    for (let x = -1; x < 1; x += 0.037) {
      const d = Math.abs(altura(x + 0.001, 0.2, s) - altura(x, 0.2, s));
      assert.ok(d < 0.01, `semilla ${s}, x ${x}: salto ${d}`);
    }
  }
});

test('malla: 6 vértices por celda, posición y normal, normales unitarias que apuntan arriba', () => {
  const n = 8;
  const m = malla(n, 7);
  assert.equal(m.length, n * n * 6 * 6);
  for (let i = 0; i < m.length; i += 6) {
    const [nx, ny, nz] = [m[i + 3], m[i + 4], m[i + 5]];
    assert.ok(Math.abs(Math.hypot(nx, ny, nz) - 1) < 1e-6);
    assert.ok(ny > 0);
    assert.ok(Math.abs(m[i + 1] - altura(m[i], m[i + 2], 7)) < 1e-4); // Float32: sin igualdad exacta
  }
});
