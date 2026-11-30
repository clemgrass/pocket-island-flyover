import { test } from 'node:test';
import assert from 'node:assert/strict';
import { altura } from './terreno.js';
import { ubicarGlobos } from './globos.js';

// El avión parte arriba (a la altura de la montaña) y lejos, fuera de la isla, mirando al centro.
const PARTIDA = [0, 0.62, -1.3];
const SEMILLAS = [1, 42, 123456, 2 ** 31, 4294967295, 7, 99];
const ruta = (s) => ubicarGlobos(s, ...PARTIDA);
const cada = (f) => SEMILLAS.forEach((s) => ruta(s).forEach((g, i) => f(g, s, i)));
const rumbo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

test('cada isla tiene 8 globos', () => {
  for (const s of SEMILLAS) assert.equal(ruta(s).length, 8, `semilla ${s}`);
});

test('la misma semilla da los mismos globos (el desafío compara la misma ruta)', () => {
  assert.deepEqual(ruta(42), ruta(42));
  assert.notDeepEqual(ruta(42), ruta(43));
});

test('ningún globo queda dentro de un cerro: el terreno alrededor queda por debajo', () => {
  cada(([x, y, z], s) => {
    for (let a = 0; a < 6.3; a += 0.5) {
      for (const r of [0, 0.01, 0.02, 0.03]) {
        const suelo = altura(x + r * Math.cos(a), z + r * Math.sin(a), s);
        assert.ok(suelo < y - 0.01, `semilla ${s}: globo a ${y}, suelo a ${suelo}`);
      }
    }
  });
});

test('todos quedan sobre la isla, no en medio del mar', () => {
  cada(([x, , z], s, i) => assert.ok(Math.hypot(x, z) < 1, `semilla ${s}, globo ${i}: a ${Math.hypot(x, z)} del centro`));
});

test('se alcanzan volando: bajo el techo de vuelo y sobre el agua', () => {
  cada(([, y]) => assert.ok(y > 0.01 && y < 0.85, `altura ${y}`));
});

test('forman un camino: el primero cerca de la partida y cada uno cerca del anterior', () => {
  for (const s of SEMILLAS) {
    const g = ruta(s);
    assert.ok(Math.hypot(g[0][0] - PARTIDA[0], g[0][2] - PARTIDA[2]) < 0.5, `semilla ${s}: el primero está lejos`);
    for (let i = 1; i < 8; i++) {
      const d = Math.hypot(g[i][0] - g[i - 1][0], g[i][2] - g[i - 1][2]);
      assert.ok(d > 0.15 && d < 0.4, `semilla ${s}: ${d} entre el ${i - 1} y el ${i}`);
    }
  }
});

test('el camino baja: se recorre en picada, a máxima velocidad', () => {
  for (const s of SEMILLAS) {
    const y = ruta(s).map((g) => g[1]);
    assert.ok(y[7] < y[0] - 0.2, `semilla ${s}: baja de ${y[0]} a ${y[7]}`);
    assert.ok(y.slice(1).filter((v, i) => v > y[i] + 0.03).length <= 2, `semilla ${s}: sube demasiadas veces`);
  }
});

test('las curvas se pueden tomar rápido: entre tramos el rumbo cambia 1,2 rad o menos', () => {
  for (const s of SEMILLAS) {
    const g = [PARTIDA, ...ruta(s)];
    for (let i = 2; i < g.length; i++) {
      const d = rumbo(g[i - 1], g[i]) - rumbo(g[i - 2], g[i - 1]);
      assert.ok(Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) <= 1.2 + 1e-9, `semilla ${s}: curva de ${d} en el globo ${i - 1}`);
    }
  }
});

test('no se amontonan: al menos 0,1 entre dos globos cualquiera', () => {
  for (const s of SEMILLAS) {
    const g = ruta(s);
    g.forEach((a, i) => g.slice(i + 1).forEach((b) => {
      assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) >= 0.1, `semilla ${s}: dos globos muy juntos`);
    }));
  }
});
