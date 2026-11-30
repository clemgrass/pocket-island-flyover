// Controles: WASD en el PC, inclinación del teléfono en el celular.
// mandos() entrega dos números entre -1 y 1: [giro (+ a la derecha), picada (+ nariz abajo)].

let TECLAS = {};
onkeydown = (e) => (TECLAS[e.code] = 1);
onkeyup = (e) => (TECLAS[e.code] = 0);

// Inclinación. Con beta y gamma se calcula hacia dónde queda "arriba" visto desde el teléfono,
// y se pasa a los ejes de la pantalla (que puede estar girada). Así no importa cómo lo sostengas.
// SENSOR: [alabeo, cabeceo] del teléfono; CENTRO: los mismos en la posición cómoda de cada uno.
// GIRADO: la página está en vertical y el juego se dibuja girado ROT grados (90 o -90).
let SENSOR, CENTRO, GIRADO, ROT = 90;
ondeviceorientation = (e) => {
  if (e.beta == null) return; // PC sin sensor
  let r = Math.PI / 180, b = e.beta * r, g = e.gamma * r;
  let x = -Math.cos(b) * Math.sin(g), y = Math.sin(b), z = Math.cos(b) * Math.cos(g);
  // Con la página en vertical, el lado que queda arriba dice hacia dónde girar el juego.
  if (GIRADO && (x > 0 ? 90 : -90) != ROT) {
    ROT = -ROT;
    onresize();
  }
  let a = (GIRADO ? ROT : screen.orientation.angle) * r;
  let sx = x * Math.cos(a) - y * Math.sin(a), sy = x * Math.sin(a) + y * Math.cos(a);
  // alabeo: girar el teléfono como un volante; cabeceo: inclinar la parte de arriba hacia adelante.
  // Suavizado: cada lectura nueva cuenta un 25 %, así el temblor de la mano no llega al avión.
  let nuevo = [Math.asin(sx), Math.atan2(z, sy)];
  SENSOR = SENSOR ? SENSOR.map((v, i) => v + (nuevo[i] - v) * 0.25) : nuevo;
  CENTRO ||= SENSOR;
};

// Curva de respuesta: zona muerta del 10 % al centro (ir recto es fácil) y cuadrática después
// (poca inclinación, giro fino; mucha inclinación, giro fuerte).
let curva = (v) => {
  let s = Math.max(0, Math.abs(limitar(v)) - 0.1) / 0.9;
  return Math.sign(v) * s * s;
};

// El toque que pide el permiso y fija el centro está en inicio.js.

// Las teclas mandan si hay alguna apretada; si no, el teléfono.
// Sensibilidad: 0,6 rad (~35°) de volante para el giro máximo, 0,5 rad (~29°) para la picada máxima.
let mandos = () => {
  let giro = ~~TECLAS.KeyD - ~~TECLAS.KeyA, picada = ~~TECLAS.KeyW - ~~TECLAS.KeyS;
  if (SENSOR && CENTRO && !giro && !picada) {
    giro = curva((CENTRO[0] - SENSOR[0]) / 0.6);
    picada = curva((SENSOR[1] - CENTRO[1]) / 0.5);
  }
  return [limitar(giro), limitar(picada)];
};
