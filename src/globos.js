import { altura, azar } from './terreno.js';

// Los globos. El generador prueba puntos al azar de la semilla y se queda con los que hacen
// entretenida la ruta: la mitad sobre la costa, la otra mitad tierra adentro, bajos entre los
// cerros. Nunca dentro de un cerro ni pegados a una ladera, y repartidos por la isla.
export let ubicarGlobos = (s) => {
  let globos = [];
  for (let k = 0; globos.length < 8 && k < 5e3; k++) {
    let x = azar(k, 1, s) * 1.8 - 0.9, z = azar(k, 2, s) * 1.8 - 0.9, suelo = altura(x, z, s);
    // pares sobre la costa (cerca del nivel del mar), impares tierra adentro
    if (globos.length & 1 ? suelo < 0.05 : Math.abs(suelo) > 0.015) continue;
    let y = Math.max(suelo, 0) + 0.02 + azar(k, 3, s) * 0.03, libre = 1;
    // libre alrededor: hasta 0,03 de distancia, el terreno queda al menos 0,01 bajo el globo
    for (let a = 0; a < 6.3; a += 0.5) for (let r = 0.01; r < 0.035; r += 0.01) libre &= altura(x + r * Math.cos(a), z + r * Math.sin(a), s) < y - 0.01;
    if (libre && globos.every(([u, , w]) => Math.hypot(u - x, w - z) >= 0.2)) globos.push([x, y, z]);
  }
  return globos;
};

// Esfera de radio 1 en triángulos (8 × 8 celdas): en una esfera, posición y normal son el mismo vector.
let ESFERA = [];
for (let i = 0; i < 8; i++)
  for (let j = 0; j < 8; j++)
    for (let [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) {
      let t = ((i + a) * Math.PI) / 8, f = ((j + b) * Math.PI) / 4;
      ESFERA.push([Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]);
    }

// Cada cuadro: revienta los que el avión toca y dibuja los que quedan, con su hilo y su sombra.
// Se ven de radio 0,006 pero revientan a 0,014: más fáciles de chocar de lo que parecen.
let globos = (t) => {
  GLOBOS.map((g, i) => {
    if (g[3]) return; // reventado
    let [x, y, z] = g;
    y += Math.sin(t + i) * 0.001; // flota
    if (Math.hypot(X - x, Y - y, Z - z) < 0.014) {
      g[3] = 1;
      pop();
      return;
    }
    let m = ESFERA.flatMap((p) => [x + p[0] * 0.006, y + p[1] * 0.0075, z + p[2] * 0.006, ...p]);
    // un color distinto por globo, repartido en el círculo de colores
    dibujarMovil(m, 4, ...[0, 2, 4].map((c) => 0.55 + 0.45 * Math.cos(i * 2.4 + c)));
    dibujarMovil([x, y - 0.0075, z, 0, 1, 0, x, y - 0.02, z, 0, 1, 0], 1, 0.9, 0.9, 0.9); // el hilo
    dibujarMovil(sombra(m), 4, 0.05, 0.1, 0.1);
  });
};
