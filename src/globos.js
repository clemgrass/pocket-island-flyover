import { altura, azar, rejilla } from './terreno.js';

// 16 globos de la forma más sencilla (decidido por el autor: el juego es volar tranquilo y
// explorar): cada uno en un punto al azar de la isla (radio 0,75, parejo en el círculo) y a una
// altura al azar entre 0,03 y 0,18 sobre el suelo o el mar.
export let ubicarGlobos = (s) =>
  [...Array(16)].map((_, i) => {
    let a = azar(i, 1, s) * 7, r = 0.75 * azar(i, 2, s) ** 0.5, x = r * Math.cos(a), z = r * Math.sin(a);
    return [x, Math.max(altura(x, z, s), 0) + 0.03 + azar(i, 3, s) * 0.15, z];
  });

// Esfera de radio 1 en triángulos (8 × 8 celdas): en una esfera, posición y normal son el mismo vector.
let ESFERA = [];
rejilla(8, (i, j) => {
  let t = (i * Math.PI) / 8, f = (j * Math.PI) / 4;
  ESFERA.push([Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]);
});

// Cada cuadro: revienta los que el avión toca y dibuja los que quedan.
// Se ven de radio 0,007 pero revientan a 0,014: más fáciles de chocar de lo que parecen.
let globos = (t) => {
  CONTADOR.textContent = '🎈 ' + GLOBOS.filter((g) => g[3]).length + '/16';
  GLOBOS.map((g, i) => {
    if (g[3]) return; // reventado
    let [x, y, z] = g;
    y += Math.sin(t + i) * 0.001; // flota
    if (Math.hypot(X - x, Y - y, Z - z) < 0.014) return pop((g[3] = 1));
    // un color distinto por globo, repartido en el círculo de colores
    dibujar(ESFERA.flatMap((p) => [x + p[0] * 0.007, y + p[1] * 0.007, z + p[2] * 0.007, ...p]), 4, ...[0, 2, 4].map((c) => 0.55 + 0.45 * Math.cos(i * 2.4 + c)));
  });
};
