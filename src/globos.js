import { altura, azar, rejilla } from './terreno.js';

// 8 globos de la forma más sencilla (decidido por el autor: el juego es volar tranquilo y
// explorar): cada uno en un punto al azar de la isla (radio 0,75, parejo en el círculo) y a una
// altura al azar entre 0,03 y 0,18 sobre el suelo o el mar.
export let ubicarGlobos = (s) =>
  [...Array(8)].map((_, i) => {
    let a = azar(i, 1, s) * 7, r = 0.75 * azar(i, 2, s) ** 0.5, x = r * Math.cos(a), z = r * Math.sin(a);
    return [x, Math.max(altura(x, z, s), 0) + 0.03 + azar(i, 3, s) * 0.15, z];
  });

// Esfera de radio 1 en triángulos (5 × 5 celdas): en una esfera, posición y normal son el mismo vector.
let ESFERA = [];
rejilla(5, (i, j) => {
  let t = (i * Math.PI) / 5, f = (j * Math.PI) / 2.5;
  ESFERA.push([Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]);
});

// Cada cuadro: revienta los que el avión toca y dibuja los que quedan.
// Se ven de radio 0,007 pero revientan a 0,014: más fáciles de chocar de lo que parecen.
let globos = () => {
  // (El emoji del contador y el flotar de los globos se sacaron para caber.)
  CONTADOR.textContent = GLOBOS.filter((g) => g[3]).length + '/8';
  GLOBOS.map((g) => {
    if (g[3]) return; // reventado
    let [x, y, z] = g;
    if (Math.hypot(X - x, Y - y, Z - z) < 0.014) return (g[3] = 1); // revienta (sin sonido: decidido por el autor)
    // todos amarillos (un color por globo se sacó para caber)
    dibujar(ESFERA.flatMap((p) => [x + p[0] * 0.007, y + p[1] * 0.007, z + p[2] * 0.007, ...p]), 4, 1, 0.75, 0.2);
  });
};
