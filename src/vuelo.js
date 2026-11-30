// El vuelo y la cámara. Unidades: la isla mide 2 de ancho y el avión 0,007 de largo; en crucero
// recorre 0,05 por segundo (cruzar la isla toma ~30 s). Avión chico y lento: la isla se impone.
// Ángulos como en el shader: RUMBO 0 mira hacia +z; CABECEO + es nariz arriba; ALABEO + es ala derecha abajo.

// Parte arriba (a la altura de la montaña) y lejos, fuera de la isla, mirando al centro:
// desde ahí se ve la isla entera y el camino de globos.
let CRUCERO = 0.05;
let X = 0, Y = 0.62, Z = -1.3, RUMBO = 0, CABECEO = 0, ALABEO = 0, V = CRUCERO, RECORRIDO = 0;

// Gira el punto (u, v) en un ángulo t, igual que R() del shader.
let girar = (u, v, t) => [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)];

let DESPEGUE = 0; // segundos de vuelo
let AUTOMATICO = 0; // con la tarjeta del final abierta, el avión vuela solo
let volar = (dt) => {
  // Despegue suave: en los primeros 3 segundos los mandos entran de a poco, para que el avión
  // vuele recto y tranquilo mientras se siente cómo responde.
  // En automático: una vuelta tranquila, manteniéndose a 0,4 de altura.
  DESPEGUE += dt;
  let [giro, picada] = AUTOMATICO ? [0.2, limitar(Y - 0.4)] : mandos().map((v) => v * Math.min(1, DESPEGUE / 3));
  // Lejos de la isla, el avión vuelve solo: gira suave hacia el centro.
  if (Math.hypot(X, Z) > 1.2) {
    let d = Math.atan2(-X, -Z) - RUMBO;
    giro = limitar(Math.atan2(Math.sin(d), Math.cos(d)) * 2);
  }
  // Muy alto, deja de subir.
  if (Y > 0.9) picada = Math.max(picada, 0);
  // El avión se inclina hacia donde gira y la inclinación hace el giro, como uno de verdad.
  // Más rápido, responde un poco más rápido y gira un poco más: en picada se apunta bien sin que
  // el avión se ponga nervioso. A 3 veces el crucero, la curva queda ~70 % más abierta que en crucero.
  let rapidez = V / CRUCERO;
  ALABEO += (giro * 0.9 - ALABEO) * Math.min(1, dt * 3 * rapidez ** 0.3);
  CABECEO += (-picada * 0.7 - CABECEO) * Math.min(1, dt * 2 * rapidez ** 0.3);
  RUMBO += ALABEO * rapidez ** 0.5 * dt;
  // La velocidad se conserva, como en un delfín: la picada acelera (hasta 3,2 veces el crucero),
  // y esa velocidad dura varios segundos (sobre el crucero se pierde lento, 0,12 por segundo de
  // la diferencia). Al subir, el impulso se gasta en altura. Bajo el crucero, el motor recupera
  // rápido (0,8). Así cruzar la isla bajando y subiendo en olas es mucho más rápido que en recta.
  V = Math.max(0.035, Math.min(0.16, V + (-Math.sin(CABECEO) * (CABECEO < 0 ? 0.08 : 0.04) + (CRUCERO - V) * (V > CRUCERO ? 0.12 : 0.8)) * dt));
  RECORRIDO += V * dt;
  X += Math.sin(RUMBO) * Math.cos(CABECEO) * V * dt;
  Y += Math.sin(CABECEO) * V * dt;
  Z += Math.cos(RUMBO) * Math.cos(CABECEO) * V * dt;
  // Sin game over: si toca el suelo o el mar, rebota y sigue, sin frenar. Contra una ladera
  // sale desviado como una pelota: el rumbo se refleja en la pendiente (gx, gz apunta cuesta abajo).
  let suelo = Math.max(altura(X, Z, SEMILLA), 0) + 0.003;
  if (Y < suelo) {
    let gx = altura(X - 0.01, Z, SEMILLA) - altura(X + 0.01, Z, SEMILLA);
    let gz = altura(X, Z - 0.01, SEMILLA) - altura(X, Z + 0.01, SEMILLA);
    let dx = Math.sin(RUMBO), dz = Math.cos(RUMBO), p = (2 * (dx * gx + dz * gz)) / (gx * gx + gz * gz);
    if (p < 0) {
      let d = Math.atan2(dx - p * gx, dz - p * gz) - RUMBO;
      RUMBO += Math.atan2(Math.sin(d), Math.cos(d)); // el giro más corto, para que la cámara no dé la vuelta
    }
    Y = suelo;
    CABECEO = Math.max(CABECEO, 0.3);
  }
};

// La cámara sigue al avión con retraso (no pegada): va detrás de él en la dirección en que vuela
// (también al subir o bajar, así el avión no se va al borde de la pantalla) y un poco arriba,
// y acompaña la mitad del alabeo: el horizonte se inclina con el avión. En picada se queda
// atrás y la vista se abre (zoom menor), y eso se siente como velocidad.
let CX = X, CY = Y, CZ = Z - 0.035, CRUMBO = RUMBO, CCABECEO = 0;
let camara = (dt) => {
  let k = Math.min(1, dt * 4);
  CRUMBO += (RUMBO - CRUMBO) * k;
  CCABECEO += (CABECEO - CCABECEO) * k;
  let atras = Math.cos(CCABECEO) * 0.035;
  CX += (X - Math.sin(CRUMBO) * atras - CX) * k;
  CY += (Y - Math.sin(CCABECEO) * 0.035 + 0.015 - CY) * k;
  CZ += (Z - Math.cos(CRUMBO) * atras - CZ) * k;
  U('c', CX, CY, CZ, C.width / C.height);
  U('a', CRUMBO, CCABECEO - 0.2, ALABEO * 0.5, 1.5 * (CRUCERO / V) ** 0.4);
};

// Líneas de viento: aparecen cuando el avión va rápido, en una caja que viaja con la cámara,
// y corren hacia atrás según lo recorrido. Más rápido, más largas.
let VIENTO = [...Array(40)].map(() => [Math.random() - 0.5, Math.random() - 0.5, Math.random()]);
let lineasDeViento = () => {
  let m = [], largo = (V - CRUCERO * 1.3) * 0.2;
  if (largo > 0)
    for (let [a, b, c] of VIENTO) {
      c -= RECORRIDO * 8;
      c -= Math.floor(c); // vuelve a empezar adelante (sin %: se confundiría con un escape)
      let [x, z] = girar(a * 0.04, c * 0.12, -CRUMBO);
      x += CX;
      z += CZ;
      let y = CY + b * 0.025;
      m.push(x, y, z, 0, 1, 0, x - Math.sin(RUMBO) * largo, y, z - Math.cos(RUMBO) * largo, 0, 1, 0);
    }
  return m;
};
