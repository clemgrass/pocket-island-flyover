// La isla sale de una semilla de 32 bits. Coordenadas: la isla cabe en el radio 1; el mar sigue hasta 31.
// En todo el juego se usa let y no const: terser no los cambia y let pesa 2 bytes menos.

export let semillaAlAzar = () => (Math.random() * 2 ** 32) >>> 0;

// v entre -m y m (por defecto, entre -1 y 1).
export let limitar = (v, m = 1) => Math.max(-m, Math.min(m, v));

// Un ángulo llevado a entre -π y π: el giro más corto.
export let corto = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// Una rejilla de n × n celdas, dos triángulos por celda: llama a f con cada vértice (i, j).
// La usan la malla de la isla y la esfera de los globos.
export let rejilla = (n, f) => {
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) f(i, j), f(i + 1, j), f(i, j + 1), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1);
};

// Un número fijo en [0, 1) para cada esquina (i, j) de la grilla y cada semilla.
export let azar = (i, j, s) => {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ s;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
};

// Ruido de valor: el azar de las cuatro esquinas, mezclado con una curva suave.
let ruido = (x, z, s) => {
  let i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j;
  u *= u * (3 - 2 * u);
  v *= v * (3 - 2 * v);
  let a = azar(i, j, s), b = azar(i + 1, j, s), c = azar(i, j + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + azar(i + 1, j + 1, s)) * u * v;
};

// El centro de la montaña: un punto del cuadrado de ±0,3 que elige la semilla.
export let montana = (s) => [azar(99, 0, s) * 0.6 - 0.3, azar(0, 99, s) * 0.6 - 0.3];

// La altura de la isla en (x, z):
// - cinco octavas de ruido, cada una el doble de fina y la mitad de alta;
// - hundidas hacia el borde: desde el radio 1 todo queda bajo el mar;
// - más la montaña altísima: una campana de 0,5 de alto y ancho medio (w = 0,02) en su centro.
//   El ruido de encima le pone las quebradas.
export let altura = (x, z, s) => {
  let [X, Z] = montana(s), h = 0;
  X -= x;
  Z -= z;
  for (let o = 0; o < 5; o++) h += ruido(x * 3 * 2 ** o, z * 3 * 2 ** o, s + o) / 2 ** o;
  return h * 0.2 * (1 - Math.hypot(x, z)) - 0.04 + 0.5 * Math.exp(-(X * X + Z * Z) / 0.02);
};

// Malla de n × n celdas, dos triángulos por celda. Cada vértice: posición (x, y, z) y normal.
// La normal sale de la pendiente medida a ambos lados del punto.
// La grilla se estira hacia afuera (g + 30·g¹⁵): celdas finas en la isla y enormes en el mar
// lejano, que es plano. Así el agua llega hasta el horizonte sin gastar vértices.
export let malla = (n, s) => {
  let m = [];
  rejilla(n, (i, j) => {
    let x = (i * 2) / n - 1, z = (j * 2) / n - 1;
    x += 30 * x ** 15;
    z += 30 * z ** 15;
    let nx = altura(x - 0.001, z, s) - altura(x + 0.001, z, s);
    let nz = altura(x, z - 0.001, s) - altura(x, z + 0.001, s);
    let l = Math.hypot(nx, 0.002, nz);
    m.push(x, altura(x, z, s), z, nx / l, 0.002 / l, nz / l);
  });
  return new Float32Array(m);
};
