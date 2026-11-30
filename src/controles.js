// Controles: WASD en el PC, inclinación del teléfono en el celular.
// mandos() entrega dos números entre -1 y 1: [giro (+ a la derecha), picada (+ nariz abajo)].
// (El suavizado, la curva y el giro de 90° con la rotación bloqueada se sacaron para caber.)

let TECLAS = {};
onkeydown = (e) => (TECLAS[e.code] = 1);
onkeyup = (e) => (TECLAS[e.code] = 0);

// Inclinación. Con beta y gamma se calcula hacia dónde queda "arriba" visto desde el teléfono,
// y se pasa a los ejes de la pantalla girada. SENSOR: [alabeo, cabeceo] del teléfono (girarlo
// como un volante; inclinar la parte de arriba hacia adelante); CENTRO: los mismos en la
// posición cómoda de cada uno (la fija el toque del inicio).
let SENSOR, CENTRO;
ondeviceorientation = (e) => {
  let r = Math.PI / 180, b = e.beta * r, g = e.gamma * r, a = screen.orientation.angle * r;
  let x = -Math.cos(b) * Math.sin(g), y = Math.sin(b);
  if (e.beta != null) (SENSOR = [Math.asin(x * Math.cos(a) - y * Math.sin(a)), Math.atan2(Math.cos(b) * Math.cos(g), x * Math.sin(a) + y * Math.cos(a))]), (CENTRO ||= SENSOR);
};

// Las teclas mandan si hay alguna apretada; si no, el teléfono.
// Sensibilidad: 0,6 rad (~35°) de volante para el giro máximo, 0,5 rad (~29°) para la picada máxima.
let mandos = () => {
  let giro = ~~TECLAS.KeyD - ~~TECLAS.KeyA, picada = ~~TECLAS.KeyW - ~~TECLAS.KeyS;
  if (CENTRO && !giro && !picada) (giro = (CENTRO[0] - SENSOR[0]) / 0.6), (picada = (SENSOR[1] - CENTRO[1]) / 0.5);
  return [limitar(giro), limitar(picada)];
};
