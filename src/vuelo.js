// El vuelo y la cámara: volar tranquilo y explorar (decidido por el autor). Unidades: la isla
// mide 2 de ancho y el avión 0,005 de largo; en crucero recorre 0,035 por segundo (cruzar la
// isla toma ~45 s). Avión chico y lento: la isla se impone.
// Ángulos como en el shader: RUMBO 0 mira hacia +z; CABECEO + es nariz arriba; ALABEO + es ala derecha abajo.

// Parte arriba (a la altura de la montaña) y lejos, fuera de la isla, mirando al centro:
// desde ahí se ve la isla entera.
let X = 0, Y = 0.62, Z = -1.3, RUMBO = 0, CABECEO = 0, ALABEO = 0, DESPEGUE = 0;

// Gira el punto (u, v) en un ángulo t, igual que R() del shader.
let girar = (u, v, t) => [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)];

let volar = (dt) => {
  // Despegue suave: en los primeros 3 segundos los mandos entran de a poco.
  DESPEGUE += dt;
  let [giro, picada] = mandos().map((v) => v * Math.min(1, DESPEGUE / 3));
  // Lejos de la isla, el avión vuelve solo: gira suave hacia el centro. Muy alto, deja de subir.
  if (Math.hypot(X, Z) > 1.2) giro = limitar(corto(Math.atan2(-X, -Z) - RUMBO) * 2);
  if (Y > 0.9) picada = Math.max(picada, 0);
  // El avión se inclina hacia donde gira y la inclinación hace el giro, como uno de verdad.
  ALABEO += (giro * 0.9 - ALABEO) * Math.min(1, dt * 3);
  CABECEO += (-picada * 0.7 - CABECEO) * Math.min(1, dt * 2);
  RUMBO += ALABEO * dt;
  // La velocidad sale de la inclinación: bajando, hasta 1,45 veces el crucero; subiendo, la mitad.
  let v = 0.035 * (1 - 0.7 * Math.sin(CABECEO)) * dt;
  X += Math.sin(RUMBO) * Math.cos(CABECEO) * v;
  Y += Math.sin(CABECEO) * v;
  Z += Math.cos(RUMBO) * Math.cos(CABECEO) * v;
  // Sin game over: si toca el suelo o el mar, sube con la nariz arriba y sigue.
  let suelo = Math.max(altura(X, Z, SEMILLA), 0) + 0.002;
  if (Y < suelo) (Y = suelo), (CABECEO = Math.max(CABECEO, 0.3));
};

// La cámara sigue al avión con retraso (no pegada): va detrás de él en la dirección en que vuela
// (también al subir o bajar, así el avión no se va al borde de la pantalla) y un poco arriba,
// y acompaña la mitad del alabeo: el horizonte se inclina con el avión.
let CX = X, CY = Y, CZ = Z - 0.025, CRUMBO = RUMBO, CCABECEO = 0;
let camara = (dt) => {
  let k = Math.min(1, dt * 4), atras;
  CRUMBO += (RUMBO - CRUMBO) * k;
  CCABECEO += (CABECEO - CCABECEO) * k;
  atras = Math.cos(CCABECEO) * 0.025;
  CX += (X - Math.sin(CRUMBO) * atras - CX) * k;
  CY += (Y - Math.sin(CCABECEO) * 0.025 + 0.01 - CY) * k;
  CZ += (Z - Math.cos(CRUMBO) * atras - CZ) * k;
  U('c', CX, CY, CZ, C.width / C.height);
  U('a', CRUMBO, CCABECEO - 0.2, ALABEO * 0.5, 1.5);
};
