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

// Cada cuadro: el reloj parte al despegar y se detiene con el último globo; ahí aparece la
// tarjeta del final (pedirNombre, en tabla.js). Después se sigue volando con el tiempo quieto.
let INICIO, FIN;
let mostrarReloj = (t) => {
  if (VOLANDO) INICIO ??= t;
  if (terminado(GLOBOS) && !FIN) pedirNombre(Math.floor(((FIN = t) - INICIO) * 100 + 1e-6));
  RELOJ.textContent = formatear(tiempo(t, INICIO, FIN));
};

let AVISO = document.createElement('p');
AVISO.style.cssText = 'position:absolute;inset:0;margin:0;padding:5vmin 10vmin;display:grid;place-content:center;text-align:center;font:5vmin/1.4 system-ui;color:white;background:rgba(0,0,0,.4);white-space:pre-line';
// El título y, debajo, las indicaciones (las cambian el desafío y el aviso del sensor).
let TITULO = document.createElement('b'), INDICACION = document.createElement('span');
TITULO.textContent = 'Pocket Island Flyover';
TITULO.style.font = 'bold 8vmin system-ui';
INDICACION.textContent = TACTIL ? 'Pon el teléfono de lado, sostenlo como te acomode y toca la pantalla' : 'Haz clic para despegar\nA y D giran, W pica, S sube';
AVISO.append(TITULO, INDICACION);
CAJA.append(AVISO);

// Cada toque (también en pleno vuelo) pide el permiso y vuelve a fijar el centro.
// Si en el iPhone se niega el permiso, no despega: lo dice y deja reintentar con otro toque.
// El sonido y el permiso se piden antes del await: solo valen dentro del toque.
AVISO.onclick = C.onclick = async () => {
  AUDIO ||= new AudioContext();
  let permiso = DeviceOrientationEvent.requestPermission?.();
  CENTRO = 0;
  if ((await permiso) == 'denied') {
    INDICACION.textContent = 'Para volar hay que permitir el movimiento del teléfono. Toca para reintentar';
    return CAJA.append(AVISO);
  }
  VOLANDO = 1;
  AVISO.remove();
};
