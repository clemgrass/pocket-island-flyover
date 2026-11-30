// Arranque: la isla al azar, el canvas a pantalla completa y el bucle de dibujo.
// La página del lector no trae nada: título y estilos los pone el juego (por CSSOM, lo único que deja la CSP).

document.title = 'Pocket Island Flyover';
// El canvas mide en píxeles lo mismo que la ventana: basta con fijarlo a las esquinas.
C.style.cssText = 'position:fixed;inset:0';
document.body.append(C);
onresize = () => gl.viewport(0, 0, (C.width = innerWidth), (C.height = innerHeight));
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

// La isla: cada vértice son 6 números (posición y normal), 24 bytes; p y n en el shader.
let SEMILLA = semillaAlAzar();
let MALLA = malla(160, SEMILLA);
gl.bindBuffer(34962, gl.createBuffer());
gl.bufferData(34962, MALLA, 35044);
['p', 'n'].map((nombre, i) => {
  let l = gl.getAttribLocation(PROGRAMA, nombre);
  gl.enableVertexAttribArray(l);
  gl.vertexAttribPointer(l, 3, 5126, 0, 24, i * 12);
});
gl.enable(2929); // prueba de profundidad
gl.clearColor(0.6, 0.8, 1, 1); // el cielo

// El color del pasto también sale de la semilla: de verde seco a verde intenso.
// Con & y no con %: un % seguido de un dígito se confundiría con un escape de la URL.
U('g', 0.2 + (SEMILLA & 7) / 40, 0.45 + ((SEMILLA >> 3) & 7) / 50, 0.15);

let cuadro = (t) => {
  requestAnimationFrame(cuadro);
  t /= 1e3;
  gl.clear(16640);
  // Cámara provisoria hasta la tarea del vuelo: da vueltas alrededor de la isla, mirando hacia adelante.
  // c: posición y ancho/alto; a: rumbo, cabeceo, alabeo y zoom.
  let f = t / 12;
  U('c', Math.sin(f) * 0.9, 0.22, Math.cos(f) * 0.9, C.width / C.height);
  U('a', f + 2.07, -0.25, 0.15, 1.5);
  U('t', t);
  gl.drawArrays(4, 0, MALLA.length / 6);
};
requestAnimationFrame(cuadro);
