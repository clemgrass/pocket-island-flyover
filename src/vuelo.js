// El vuelo y la cámara: volar tranquilo y explorar (decidido por el autor). Unidades: la isla
// mide 2 de ancho y el avión 0,005 de largo; en crucero recorre 0,035 por segundo (cruzar la
// isla toma ~45 s). Avión chico y lento: la isla se impone.
// Ángulos como en el shader: RUMBO 0 mira hacia +z; CABECEO + es nariz arriba; ALABEO + es ala derecha abajo.

// Parte arriba (a la altura de la montaña) y lejos, fuera de la isla, mirando al centro:
// desde ahí se ve la isla entera.
let X = 0, Y = 0.62, Z = -1.3, RUMBO = 0, CABECEO = 0, ALABEO = 0;

// Gira el punto (u, v) en un ángulo t, igual que R() del shader.
let girar = (u, v, t) => [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)];

let volar = (dt) => {
  // (La vuelta automática a la isla y el techo de vuelo se sacaron para caber.)
  let [giro, picada] = mandos();
  // Sin límites, pero estable (decidido por el autor): los mandos giran el avión (hasta 3 rad/s
  // de ala y 1,5 de nariz) y un enderezamiento siempre lo empuja a nivelado (-sen del ángulo).
  // Con poca inclinación se equilibran y el avión queda en un ángulo proporcional (fácil de
  // manejar); pasado ~2/3 del recorrido el mando gana y hace un tonel o un loop. Al soltar, se
  // endereza solo, también desde de espalda. El avión dobla según cuánto está ladeado.
  ALABEO += (giro * 3 - Math.sin(ALABEO) * 2) * dt;
  CABECEO -= (picada * 1.5 + Math.sin(CABECEO)) * dt;
  RUMBO += Math.sin(ALABEO) * dt;
  // La velocidad sale de la inclinación: bajando, hasta 1,45 veces el crucero; subiendo, la mitad.
  let v = 0.035 * (1 - 0.7 * Math.sin(CABECEO)) * dt;
  X += Math.sin(RUMBO) * Math.cos(CABECEO) * v;
  Y += Math.sin(CABECEO) * v;
  Z += Math.cos(RUMBO) * Math.cos(CABECEO) * v;
  // Sin game over: si toca el suelo o el mar, sube con la nariz arriba y sigue.
  let suelo = Math.max(altura(X, Z, SEMILLA), 0) + 0.002;
  if (Y < suelo) (Y = suelo), (CABECEO = 0.3);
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
  U('a', CRUMBO, CCABECEO - 0.2, Math.sin(ALABEO) * 0.5, 1.5); // en un tonel, el horizonte vuelve
};
