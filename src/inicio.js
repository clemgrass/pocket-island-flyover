// El inicio: el juego espera en pausa con un aviso hasta el primer toque (o clic).
// El juego siempre se ve horizontal (si la página está en vertical, se gira la CAJA).
// El toque pide el permiso del sensor (iPhone) y esa posición queda como centro:
// se vuela desde como cada uno lo sostiene, no desde la vertical.

let VOLANDO = 0;
let TACTIL = 'ontouchstart' in window;

// Los textos sobre el juego: el contador de globos (arriba a la derecha, lo actualiza globos()),
// el reloj (arriba a la izquierda) y el mensaje del final (al centro).
let texto = (estilo) => {
  let e = document.createElement('b');
  e.style.cssText = 'position:absolute;color:white;text-shadow:0 0 1vmin rgba(0,0,0,.6);font:5vmin system-ui;' + estilo;
  CAJA.append(e);
  return e;
};
let CONTADOR = texto('top:3vmin;right:4vmin');
let RELOJ = texto('top:3vmin;left:4vmin');
let MENSAJE = texto('top:25%;width:100%;text-align:center;font-size:9vmin');

// Cada cuadro: el reloj parte al despegar y se detiene con el último globo. El mensaje del
// final queda 6 segundos; después se sigue volando con el tiempo quieto.
let INICIO, FIN;
let mostrarReloj = (t) => {
  if (VOLANDO) INICIO ??= t;
  if (terminado(GLOBOS) && !FIN) pedirNombre(Math.floor(((FIN = t) - INICIO) * 100 + 1e-6));
  RELOJ.textContent = formatear(tiempo(t, INICIO, FIN));
  MENSAJE.textContent = FIN && t - FIN < 6 ? '¡' + GLOBOS.length + ' globos en ' + RELOJ.textContent + '!' : '';
};

let AVISO = document.createElement('p');
AVISO.style.cssText = 'position:absolute;inset:0;margin:0;padding:5vmin;display:grid;place-items:center;text-align:center;font:6vmin system-ui;color:white;background:rgba(0,0,0,.35);white-space:pre-line';
AVISO.textContent = TACTIL
  ? 'Pon el teléfono de lado, sostenlo como te acomode y toca la pantalla'
  : 'Haz clic para despegar. A y D giran, W pica, S sube';
CAJA.append(AVISO);

// Cada toque (también en pleno vuelo) pide el permiso y vuelve a fijar el centro.
// Si en el iPhone se niega el permiso, no despega: lo dice y deja reintentar con otro toque.
// El sonido y el permiso se piden antes del await: solo valen dentro del toque.
AVISO.onclick = C.onclick = async () => {
  AUDIO ||= new AudioContext();
  let permiso = DeviceOrientationEvent.requestPermission?.();
  CENTRO = 0;
  if ((await permiso) == 'denied') {
    AVISO.textContent = 'Para volar hay que permitir el movimiento del teléfono. Toca para reintentar';
    return CAJA.append(AVISO);
  }
  VOLANDO = 1;
  AVISO.remove();
};
