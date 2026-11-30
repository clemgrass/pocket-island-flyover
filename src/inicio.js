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

// Arriba: el reloj a la izquierda y el contador de globos a la derecha (lo actualiza globos());
// al centro, el mensaje del final.
let RELOJ = elemento(CAJA, 'b', 'position:absolute;top:3vmin;left:4vmin');
let CONTADOR = elemento(CAJA, 'b', 'position:absolute;top:3vmin;right:4vmin');
let MENSAJE = elemento(CAJA, 'b', 'position:absolute;top:25%;width:100%;font-size:8vmin');

// Cada cuadro: el reloj parte al despegar y se detiene con el último globo. Ahí aparece el
// tiempo al centro por 6 segundos, y se sigue volando con el reloj quieto.
let INICIO, FIN;
let mostrarReloj = (t) => {
  if (VOLANDO) INICIO ??= t;
  if (terminado(GLOBOS)) FIN ??= t;
  RELOJ.textContent = formatear(tiempo(t, INICIO, FIN));
  MENSAJE.textContent = t - FIN < 6 ? '¡' + GLOBOS.length + ' globos en ' + RELOJ.textContent + '!' : '';
};

// El aviso: el título y, debajo, las indicaciones (las cambian el desafío y el aviso del sensor).
let AVISO = elemento(CAJA, 'p', 'position:absolute;inset:0;margin:0;padding:0 10vmin;display:grid;place-content:center;background:#0006');
elemento(AVISO, 'b', 'font-size:8vmin', 'Pocket Island Flyover');
let INDICACION = elemento(AVISO, 'span', '', TACTIL ? 'Pon el teléfono de lado, sostenlo como te acomode y toca la pantalla' : 'Haz clic para despegar\nA y D giran, W pica, S sube');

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
