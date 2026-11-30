// El avión: 8 triángulos en sus propias coordenadas (x a la derecha, y arriba, z adelante), en
// unidades de 1/4000. Las alas suben un poco hacia las puntas (en V): desde atrás se leen como avión.
// Cada número va como un carácter (su código menos 80): más corto que una lista de números.
//   "8SSPPSPPJ" "8SSPPJ8SJ"  ala izquierda   (-24,3,3  0,0,3  0,0,-6 · -24,3,3  0,0,-6  -24,3,-6)
//   "hSSPPSPPJ" "hSSPPJhSJ"  ala derecha     (lo mismo con x = 24)
//   "PP`LPBTPB"              fuselaje plano  (0,0,16  -4,0,-14  4,0,-14)
//   "PP`PUDPMJ"              fuselaje de canto (0,0,16  0,5,-12  0,-3,-6)
//   "PPHPY@PP@"              timón de cola   (0,0,-8  0,9,-16  0,0,-16)
//   "FPEZPEPP@"              estabilizador   (-10,0,-11  10,0,-11  0,0,-16)
let MODELO = [...'8SSPPSPPJ8SSPPJ8SJhSSPPSPPJhSSPPJhSJPP`LPBTPBPP`PUDPMJPPHPY@PP@FPEZPEPP@'].map((c) => c.charCodeAt() - 80);

// Lleva el modelo al mundo: alabeo, cabeceo y rumbo (al revés que la cámara) y la posición.
// Cada triángulo lleva su normal (producto cruz de dos lados) para la luz.
let avionEnElMundo = () => {
  let m = [];
  for (let i = 0; i < MODELO.length; i += 9) {
    let [a, b, c] = [0, 3, 6].map((j) => {
      let [x, y, z] = MODELO.slice(i + j, i + j + 3).map((v) => v / 4e3); // 0,012 de ala a ala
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
  for (let i = 1; i < m.length; i += 6) m[i] = Math.max(altura(m[i - 1], m[i + 1], SEMILLA), 0) + 0.0015;
  return m;
};
