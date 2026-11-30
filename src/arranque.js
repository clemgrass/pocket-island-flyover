// Arranque: la isla al azar, el canvas a pantalla completa y el bucle de cada cuadro.
// La página del lector no trae nada: título y estilos los pone el juego (por CSSOM, lo único que deja la CSP).
// Va al final: es lo único que corre al cargar, y usa todo lo de antes.

document.title = 'Pocket Island Flyover';
// El juego siempre se ve horizontal. Si la página está en vertical en un teléfono (rotación
// bloqueada), la CAJA mide al revés (alto × ancho) y se gira ROT grados: 90 si el teléfono
// está de lado con la parte de arriba a la izquierda, -90 si a la derecha (lo decide el sensor).
onresize = () => {
  GIRADO = TACTIL && innerHeight > innerWidth;
  let w = GIRADO ? innerHeight : innerWidth, h = GIRADO ? innerWidth : innerHeight;
  // Los estilos de texto van una sola vez aquí y los heredan todos los textos del juego.
  CAJA.style.cssText = `font:5vmin/1.4 system-ui;color:#fff;text-align:center;white-space:pre-line;text-shadow:0 0 1vmin #0009;position:fixed;inset:0;width:${w}px;height:${h}px;transform-origin:0 0;transform:${
    !GIRADO ? '' : ROT > 0 ? `translateX(${h}px)rotate(90deg)` : `translateY(${w}px)rotate(-90deg)`
  }`;
  gl.viewport(0, 0, (C.width = w), (C.height = h));
};
onresize();

// El programa: compila los dos shaders (35633 vértices, 35632 fragmentos) y los enlaza.
let PROGRAMA = gl.createProgram();
for (let [tipo, fuente] of [[35633, VERTICES], [35632, FRAGMENTOS]]) {
  let s = gl.createShader(tipo);
  gl.shaderSource(s, fuente);
  gl.compileShader(s);
  gl.attachShader(PROGRAMA, s);
}
gl.linkProgram(PROGRAMA);
gl.useProgram(PROGRAMA);
gl.enable(2929); // prueba de profundidad
gl.clearColor(0.95, 0.87, 0.74, 1); // el cielo de casi atardecer (el mismo color que la niebla)

// Dos buffers: la isla (se sube una vez) y lo que se mueve (avión y viento, cada cuadro).
// Cada vértice son 6 números (posición y normal), 24 bytes; p y n en el shader.
// El desafío: lo que viene después del segundo # (semilla y tabla). Sin desafío, isla al azar.
// Si el link cambia (un desafío abierto en la misma pestaña), se recarga: Safari solo cambia el #.
let DESAFIO = decodificar(unescape(location.hash).split('#')[2] || '');
let SEMILLA = DESAFIO ? DESAFIO.semilla : semillaAlAzar();
let TABLA = DESAFIO ? DESAFIO.tabla : [];
onhashchange = () => location.reload();
if (TABLA[0]) INDICACION.textContent = '\nTiempo a ganar: ' + formatear(TABLA[0][1] / 100) + '\n' + lineas() + '\n\n' + INDICACION.textContent;
let MALLA = malla(160, SEMILLA);
let GLOBOS = ubicarGlobos(SEMILLA, X, Y, Z); // el camino parte desde donde parte el avión
let ISLA = gl.createBuffer(), MOVIL = gl.createBuffer();
gl.bindBuffer(34962, ISLA);
gl.bufferData(34962, MALLA, 35044);

// Dibuja n vértices de un buffer. modo: 4 triángulos, 1 líneas. color: [0, 0, 0] para el terreno.
let dibujar = (buffer, n, modo, ...color) => {
  gl.bindBuffer(34962, buffer);
  ['p', 'n'].map((nombre, i) => {
    let l = gl.getAttribLocation(PROGRAMA, nombre);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, 3, 5126, 0, 24, i * 12);
  });
  U('k', ...color);
  gl.drawArrays(modo, 0, n);
};
let dibujarMovil = (datos, modo, ...color) => {
  gl.bindBuffer(34962, MOVIL);
  gl.bufferData(34962, new Float32Array(datos), 35048);
  dibujar(MOVIL, datos.length / 6, modo, ...color);
};

// El color del pasto también sale de la semilla: de verde seco a verde intenso.
// Con & y no con %: un % seguido de un dígito se confundiría con un escape de la URL.
U('g', 0.2 + (SEMILLA & 7) / 40, 0.45 + ((SEMILLA >> 3) & 7) / 50, 0.15);

// PAUSA: con la tarjeta del final abierta no se dibuja nada; queda la última imagen.
let ANTES = 0, PAUSA = 0;
let cuadro = (t) => {
  requestAnimationFrame(cuadro);
  if (PAUSA) return;
  t /= 1e3;
  let dt = Math.min(t - ANTES, 0.05); // si la pestaña estuvo oculta, no saltar
  ANTES = t;
  volar(dt * VOLANDO); // en pausa hasta el primer toque
  camara(dt);
  U('t', t);
  gl.clear(16640);
  dibujar(ISLA, MALLA.length / 6, 4, 0, 0, 0);
  let avion = avionEnElMundo();
  dibujarMovil(avion, 4, 0.9, 0.2, 0.15);
  dibujarMovil(sombra(avion), 4, 0.05, 0.1, 0.1);
  globos(t);
  mostrarReloj(t);
  let viento = lineasDeViento();
  if (viento.length) dibujarMovil(viento, 1, 1, 1, 1);
};
requestAnimationFrame(cuadro);
