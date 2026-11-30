import { test } from 'node:test';
import assert from 'node:assert/strict';
import { altura } from './terreno.js';
import { todosLosGlobos, ubicarGlobos } from './globos.js';

// El avión parte arriba (a la altura de la montaña) y lejos, fuera de la isla, mirando al centro.
const PARTIDA = [0, 0.62, -1.3];
const SEMILLAS = [1, 42, 123456, 2 ** 31, 4294967295, 7, 99];
// Primero se generan 24 con estructura; después la semilla borra 8 al azar y quedan 16.
const todos = (s) => todosLosGlobos(s, ...PARTIDA);
const quedan = (s) => ubicarGlobos(s, ...PARTIDA);

test('quedan 16: la semilla borra 8 de los 24 al azar, siempre los mismos para la misma isla', () => {
  for (const s of SEMILLAS) {
    const g = quedan(s), t = todos(s).map(String);
    assert.equal(g.length, 16, `semilla ${s}`);
    assert.ok(g.every((p) => t.includes(String(p))), `semilla ${s}: un globo que no estaba entre los 24`);
    assert.deepEqual(quedan(s), g);
  }
});

test('los borrados cambian con la isla: no siempre se borran los mismos puestos', () => {
  const puestos = (s) => { const t = todos(s).map(String); return quedan(s).map((p) => t.indexOf(String(p))).join(); };
  assert.ok(new Set(SEMILLAS.map(puestos)).size > 1);
});
// 24 globos: el camino principal (8), dos grupos de 4 lejos entre sí, y 8 en los espacios vacíos.
const principal = (s) => todos(s).slice(0, 8);
const grupos = (s) => [todos(s).slice(8, 12), todos(s).slice(12, 16)];
const sueltos = (s) => todos(s).slice(16);
const cumbre = (s) => {
  let h = 0;
  for (let x = -0.9; x < 0.9; x += 0.01) for (let z = -0.9; z < 0.9; z += 0.01) h = Math.max(h, altura(x, z, s));
  return h;
};
const cada = (f) => SEMILLAS.forEach((s) => todos(s).forEach((g, i) => f(g, s, i)));
const rumbo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const centro = (g) => [0, 1, 2].map((k) => g.reduce((t, p) => t + p[k], 0) / g.length);

// Un camino: cada globo cerca del anterior y bajando.
const esCamino = (g, s) => {
  for (let i = 1; i < g.length; i++) {
    const d = Math.hypot(g[i][0] - g[i - 1][0], g[i][2] - g[i - 1][2]);
    assert.ok(d > 0.15 && d < 0.4, `semilla ${s}: ${d} entre el ${i - 1} y el ${i}`);
  }
  const y = g.map((p) => p[1]);
  assert.ok(y.slice(1).filter((v, i) => v > y[i] + 0.03).length <= 2, `semilla ${s}: sube demasiadas veces`);
};

test('cada isla tiene 24 globos: el camino principal, dos grupos de 4 y 8 sueltos', () => {
  for (const s of SEMILLAS) assert.equal(todos(s).length, 24, `semilla ${s}`);
});

test('los 8 sueltos llenan los espacios vacíos: lejos de todos los demás', () => {
  for (const s of SEMILLAS) {
    const g = todos(s);
    g.slice(16).forEach((a, i) => {
      const cerca = Math.min(...g.filter((b) => b !== a).map((b) => Math.hypot(a[0] - b[0], a[2] - b[2])));
      assert.ok(cerca >= 0.15, `semilla ${s}, suelto ${i}: otro globo a ${cerca}`);
    });
  }
});

test('la altura promedio de los 8 sueltos es la mitad de la montaña, con variedad', () => {
  for (const s of SEMILLAS) {
    const y = sueltos(s).map((g) => g[1]);
    const promedio = y.reduce((a, b) => a + b) / 8;
    assert.ok(Math.abs(promedio - cumbre(s) / 2) < 0.02, `semilla ${s}: promedio ${promedio}, mitad ${cumbre(s) / 2}`);
    assert.ok(Math.max(...y) - Math.min(...y) > 0.04, `semilla ${s}: todos a la misma altura`);
  }
});

test('la misma semilla da los mismos globos (el desafío compara la misma ruta)', () => {
  assert.deepEqual(todos(42), todos(42));
  assert.notDeepEqual(todos(42), todos(43));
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

test('el camino principal parte cerca del avión y es un camino', () => {
  for (const s of SEMILLAS) {
    const g = principal(s);
    assert.ok(Math.hypot(g[0][0] - PARTIDA[0], g[0][2] - PARTIDA[2]) < 0.5, `semilla ${s}: el primero está lejos`);
    esCamino(g, s);
  }
});

test('el camino principal baja: se recorre en picada, a máxima velocidad', () => {
  for (const s of SEMILLAS) {
    const y = principal(s).map((g) => g[1]);
    assert.ok(y[7] < y[0] - 0.2, `semilla ${s}: baja de ${y[0]} a ${y[7]}`);
  }
});

test('las curvas del camino principal se pueden tomar rápido: 1,2 rad o menos entre tramos', () => {
  for (const s of SEMILLAS) {
    const g = [PARTIDA, ...principal(s)];
    for (let i = 2; i < g.length; i++) {
      const d = rumbo(g[i - 1], g[i]) - rumbo(g[i - 2], g[i - 1]);
      assert.ok(Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) <= 1.2 + 1e-9, `semilla ${s}: curva de ${d} en el globo ${i - 1}`);
    }
  }
});

test('cada grupo de 4 es un camino', () => {
  for (const s of SEMILLAS) for (const g of grupos(s)) esCamino(g, s);
});

test('los dos grupos quedan lejos entre sí', () => {
  for (const s of SEMILLAS) {
    const [a, b] = grupos(s).map(centro);
    assert.ok(Math.hypot(a[0] - b[0], a[2] - b[2]) > 0.6, `semilla ${s}: grupos a ${Math.hypot(a[0] - b[0], a[2] - b[2])}`);
  }
});

test('no se amontonan: al menos 0,1 entre dos globos cualquiera', () => {
  for (const s of SEMILLAS) {
    const g = todos(s);
    g.forEach((a, i) => g.slice(i + 1).forEach((b) => {
      assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) >= 0.1, `semilla ${s}: dos globos muy juntos`);
    }));
  }
});
