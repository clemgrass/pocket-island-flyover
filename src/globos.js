import { altura, azar, limitar } from './terreno.js';

// El punto más alto del terreno a menos de 0,03 de (x, z): el globo tiene que quedar sobre él.
let sueloCerca = (x, z, s) => {
  let h = 0;
  for (let a = 0; a < 6.3; a += 0.5) for (let r = 0; r < 0.035; r += 0.01) h = Math.max(h, altura(x + r * Math.cos(a), z + r * Math.sin(a), s));
  return h;
};

// Un camino de n globos que parte desde (x, y, z) mirando al centro y se recorre en picada, a
// máxima velocidad: baja de a poco hasta cerca del suelo. Cada tramo gira un poco al azar (nunca
// más de 1,1 rad: se toma rápido) y se curva hacia el centro si se aleja. Nunca queda dentro de
// un cerro: si el terreno sube, el globo también. k separa el azar de cada camino.
let camino = (s, k, n, x, y, z) => {
  let globos = [], rumbo = Math.atan2(-x, -z);
  for (let i = 0; i < n; i++) {
    let d = Math.atan2(-x, -z) - rumbo;
    rumbo += limitar((azar(i, k, s) - 0.5) * 1.2 + Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, Math.hypot(x, z)) * 0.6, 1.1);
    let paso = i ? 0.28 : 0.4;
    x += Math.sin(rumbo) * paso;
    z += Math.cos(rumbo) * paso;
    // baja una parte de lo que falta para llegar a 0,05 (entre 0,6 y 1,4 de la parte pareja)
    y = Math.max(y - ((y - 0.05) / (n - i)) * (0.6 + azar(i, k + 1, s) * 0.8), sueloCerca(x, z, s) + 0.02);
    globos.push([x, y, z]);
  }
  return globos;
};

// 24 globos. El camino principal (8) parte desde el avión y se ve entero desde la partida: es
// el buen comienzo. Después, dos grupos de 4 con la misma lógica, a los lados de la isla, lejos
// entre sí: el orden óptimo para reventarlos todos lo descubre cada uno. Si un grupo queda muy
// cerca de otro globo, se prueba otro lugar. Al final, 8 sueltos en los espacios más vacíos.
export let todosLosGlobos = (s, x, y, z) => {
  let globos = camino(s, 1, 8, x, y, z);
  for (let lado of [1, -1])
    for (let k = 3; ; k += 2) {
      let a = lado * (1.57 + azar(k, 9, s) - 0.5);
      let grupo = camino(s, k, 4, Math.sin(a) * 1.15, 0.35 + azar(k, 8, s) * 0.25, Math.cos(a) * 1.15);
      if (k > 99 || grupo.every((p) => globos.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) >= 0.1))) {
        globos.push(...grupo);
        break;
      }
    }
  // Los 8 sueltos: cada uno en el punto de la isla más lejos de todos los globos que ya hay.
  // Su altura promedio es la mitad de la montaña: van en pares, uno sobre y otro bajo esa mitad
  // a la misma distancia. Solo donde el suelo queda bien bajo la mitad, para que el terreno no
  // los suba y descuadre el promedio.
  let mitad = 0;
  for (x = -0.9; x < 0.9; x += 0.02) for (z = -0.9; z < 0.9; z += 0.02) mitad = Math.max(mitad, altura(x, z, s) / 2);
  for (let i = 0; i < 8; i++) {
    let mejor, lejos = 0, d = (azar(i >> 1, 50, s) - 0.5) * 0.16;
    for (x = -0.9; x < 0.9; x += 0.05)
      for (z = -0.9; z < 0.9; z += 0.05) {
        let m = Math.min(...globos.map(([u, , w]) => Math.hypot(u - x, w - z)));
        if (m > lejos && Math.hypot(x, z) < 0.9 && sueloCerca(x, z, s) < mitad - 0.1) {
          lejos = m;
          mejor = [x, mitad + (i & 1 ? -d : d), z];
        }
      }
    globos.push(mejor);
  }
  return globos;
};

// Los que se juegan: de los 24, la semilla borra 8 al azar (los 8 de número más bajo) y quedan 16.
// Así los patrones no son obvios: cada isla deja huecos distintos en los caminos.
export let ubicarGlobos = (s, x, y, z) => {
  let n = todosLosGlobos(s, x, y, z).map((g, i) => [azar(i, 60, s), g]), corte = n.map((p) => p[0]).sort((a, b) => a - b)[7];
  return n.filter((p) => p[0] > corte).map((p) => p[1]);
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
  CONTADOR.textContent = '🎈 ' + GLOBOS.filter((g) => g[3]).length + '/' + GLOBOS.length;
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
