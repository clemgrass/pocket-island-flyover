// El avión: 6 triángulos en sus propias coordenadas (x a la derecha, y arriba, z adelante), en milésimas.
let MODELO = [
  -24, 0, 1, 24, 0, 1, 24, 0, -5, // ala, primera mitad
  -24, 0, 1, 24, 0, -5, -24, 0, -5, // ala, segunda mitad
  0, 0, 14, -3, 0, -14, 3, 0, -14, // fuselaje, plano
  0, 0, 14, 0, 3, -14, 0, -2, -6, // fuselaje, de canto
  0, 0, -8, 0, 8, -15, 0, 0, -15, // timón de cola
  -9, 0, -11, 9, 0, -11, 0, 0, -15, // estabilizador
];

// Lleva el modelo al mundo: alabeo, cabeceo y rumbo (al revés que la cámara) y la posición.
// Cada triángulo lleva su normal (producto cruz de dos lados) para la luz.
let avionEnElMundo = () => {
  let m = [];
  for (let i = 0; i < MODELO.length; i += 9) {
    let [a, b, c] = [0, 3, 6].map((j) => {
      let [x, y, z] = MODELO.slice(i + j, i + j + 3).map((v) => v / 2e3);
      [x, y] = girar(x, y, -ALABEO);
      [y, z] = girar(y, z, -CABECEO);
      [x, z] = girar(x, z, -RUMBO);
      return [x + X, y + Y, z + Z];
    });
    let u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]);
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    let l = Math.hypot(...n);
    for (let p of [a, b, c]) m.push(...p, ...n.map((v) => v / l));
  }
  return m;
};

// La sombra: el mismo avión aplastado sobre el suelo o el mar, justo debajo.
// Es la mejor pista para saber a qué altura vas y qué tan cerca está un cerro.
let sombra = (m) => {
  m = [...m];
  for (let i = 1; i < m.length; i += 6) m[i] = Math.max(altura(m[i - 1], m[i + 1], SEMILLA), 0) + 0.002;
  return m;
};
