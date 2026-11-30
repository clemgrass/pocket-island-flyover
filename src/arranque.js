// Arranque: la isla al azar, el canvas a pantalla completa y el bucle de cada cuadro.
// La página del lector no trae nada: título y estilos los pone el juego (por CSSOM, lo único que deja la CSP).
// Va al final: es lo único que corre al cargar, y usa todo lo de antes.

// El canvas mide lo mismo que la ventana. (El giro de 90° con la rotación bloqueada se sacó
// para caber: la página gira sola.)
onresize = () => gl.viewport(0, 0, (C.width = innerWidth), (C.height = innerHeight));
onresize();

// El programa: los dos shaders (35633 vértices, 35632 fragmentos). La posición va en el
// atributo 0 y la normal en el 1: cada vértice son 6 números, 24 bytes.
let PROGRAMA = gl.createProgram();
[VERTICES, FRAGMENTOS].map((fuente, i) => {
  let s = gl.createShader(35633 - i);
  gl.shaderSource(s, fuente);
  gl.compileShader(s);
  gl.attachShader(PROGRAMA, s);
  gl.bindAttribLocation(PROGRAMA, i, 'pn'[i]);
  gl.enableVertexAttribArray(i);
});
gl.linkProgram(PROGRAMA);
gl.useProgram(PROGRAMA);
gl.enable(2929); // prueba de profundidad
gl.clearColor(1, 0.9, 0.8, 1); // el cielo, un crema de casi atardecer

// Cada escaneo, una isla al azar. La isla se sube una vez a su buffer; lo que se mueve (avión,
// globos, viento) se sube a otro en cada cuadro.
let SEMILLA = semillaAlAzar();
let MALLA = malla(160, SEMILLA);
let GLOBOS = ubicarGlobos(SEMILLA);
let ISLA = gl.createBuffer(), MOVIL = gl.createBuffer();
gl.bindBuffer(34962, ISLA);
gl.bufferData(34962, MALLA, 35044);

// Dibuja: modo 4 triángulos, 1 líneas; color 0 para el terreno. Sin datos, dibuja la isla.
let dibujar = (datos, modo, ...color) => {
  gl.bindBuffer(34962, datos ? MOVIL : ISLA);
  if (datos) gl.bufferData(34962, new Float32Array(datos), 35048);
  [0, 1].map((i) => gl.vertexAttribPointer(i, 3, 5126, 0, 24, i * 12));
  U('k', ...color);
  gl.drawArrays(modo, 0, (datos || MALLA).length / 6);
};

let ANTES = 0;
let cuadro = (t) => {
  requestAnimationFrame(cuadro);
  t /= 1e3;
  let dt = Math.min(t - ANTES, 0.05); // si la pestaña estuvo oculta, no saltar
  ANTES = t;
  volar(dt * VOLANDO); // en pausa hasta el primer toque
  camara(dt);
  gl.clear(16640);
  dibujar(0, 4, 0, 0, 0);
  let avion = avionEnElMundo();
  dibujar(avion, 4, 0.9, 0.2, 0.15);
  dibujar(sombra(avion), 4, 0.05, 0.1, 0.1);
  globos();
};
requestAnimationFrame(cuadro);
