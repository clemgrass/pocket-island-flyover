// El inicio: el juego espera en pausa con un aviso hasta el primer toque (o clic).
// El juego siempre se ve horizontal (si la página está en vertical, se gira la CAJA).
// El toque pide el permiso del sensor (iPhone) y esa posición queda como centro:
// se vuela desde como cada uno lo sostiene, no desde la vertical.
// Los estilos de texto (letra, color, sombra, centrado) los heredan todos de la CAJA.

let VOLANDO = 0;
let TACTIL = 'ontouchstart' in window;

// Un elemento nuevo dentro de otro, con su estilo y su texto.
let elemento = (padre, tipo, estilo, texto = '') => {
  let e = document.createElement(tipo);
  e.style.cssText = estilo;
  e.textContent = texto;
  padre.append(e);
  return e;
};

// Arriba a la derecha, el contador de globos (lo actualiza globos()). No hay más texto ni reloj
// (decidido por el autor: el juego es volar tranquilo y explorar).
let CONTADOR = elemento(CAJA, 'b', 'position:absolute;top:3vmin;right:4vmin');

// El inicio: un velo oscuro, sin texto, que se toca para despegar.
let AVISO = elemento(CAJA, 'p', 'position:absolute;inset:0;margin:0;background:#0006');

// Cada toque (también en pleno vuelo) pide el permiso y vuelve a fijar el centro.
// Si en el iPhone se niega el permiso, no despega: el velo vuelve y deja reintentar con otro toque.
// El sonido y el permiso se piden antes del await: solo valen dentro del toque.
AVISO.onclick = C.onclick = async () => {
  AUDIO ||= new AudioContext();
  let permiso = DeviceOrientationEvent.requestPermission?.();
  CENTRO = 0;
  if ((await permiso) == 'denied') return CAJA.append(AVISO);
  VOLANDO = 1;
  AVISO.remove();
};
