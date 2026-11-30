import { altura, azar, limitar } from './terreno.js';

// Los globos forman un camino que se ve entero desde la partida (arriba y lejos) y se recorre
// en picada, a máxima velocidad: parte cerca del avión y baja de a poco hasta cerca del suelo.
// Cada tramo gira un poco al azar (nunca más de 1,1 rad: se toma rápido) y se curva hacia el
// centro si se aleja. Nunca queda dentro de un cerro: si el terreno sube, el globo también.
export let ubicarGlobos = (s, x, y, z) => {
  let globos = [], rumbo = Math.atan2(-x, -z);
  for (let i = 0; i < 8; i++) {
    let d = Math.atan2(-x, -z) - rumbo;
    rumbo += limitar((azar(i, 1, s) - 0.5) * 1.2 + Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, Math.hypot(x, z)) * 0.6, 1.1);
    let paso = i ? 0.28 : 0.4;
    x += Math.sin(rumbo) * paso;
    z += Math.cos(rumbo) * paso;
    // el punto más alto del terreno a menos de 0,03
    let suelo = 0;
    for (let a = 0; a < 6.3; a += 0.5) for (let r = 0; r < 0.035; r += 0.01) suelo = Math.max(suelo, altura(x + r * Math.cos(a), z + r * Math.sin(a), s));
    // baja una parte de lo que falta para llegar a 0,05 (entre 0,6 y 1,4 de la parte pareja)
    y = Math.max(y - ((y - 0.05) / (8 - i)) * (0.6 + azar(i, 2, s) * 0.8), suelo + 0.02);
    globos.push([x, y, z]);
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

// Cada cuadro: revienta los que el avión toca y dibuja los que quedan, con su sombra.
// Se ven de radio 0,009 pero revientan a 0,017: más fáciles de chocar de lo que parecen.
let globos = (t) => {
  GLOBOS.map((g, i) => {
    if (g[3]) return; // reventado
    let [x, y, z] = g;
    y += Math.sin(t + i) * 0.001; // flota
    if (Math.hypot(X - x, Y - y, Z - z) < 0.017) {
      g[3] = 1;
      pop();
      return;
    }
    let m = ESFERA.flatMap((p) => [x + p[0] * 0.009, y + p[1] * 0.009, z + p[2] * 0.009, ...p]);
    // un color distinto por globo, repartido en el círculo de colores
    dibujarMovil(m, 4, ...[0, 2, 4].map((c) => 0.55 + 0.45 * Math.cos(i * 2.4 + c)));
    dibujarMovil(sombra(m), 4, 0.05, 0.1, 0.1);
  });
};
