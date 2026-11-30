// El inicio: el juego espera en pausa con un aviso hasta el primer toque (o clic).
// El juego siempre se ve horizontal (si la página está en vertical, se gira la CAJA).
// El toque pide el permiso del sensor (iPhone) y esa posición queda como centro:
// se vuela desde como cada uno lo sostiene, no desde la vertical.

let VOLANDO = 0;
let TACTIL = 'ontouchstart' in window;

// El contador de globos reventados, chico, arriba a la derecha (lo actualiza globos()).
let CONTADOR = document.createElement('b');
CONTADOR.style.cssText = 'position:absolute;top:3vmin;right:4vmin;font:5vmin system-ui;color:white;text-shadow:0 0 1vmin rgba(0,0,0,.6)';
CAJA.append(CONTADOR);

let AVISO = document.createElement('p');
AVISO.style.cssText = 'position:absolute;inset:0;margin:0;padding:5vmin;display:grid;place-items:center;text-align:center;font:6vmin system-ui;color:white;background:rgba(0,0,0,.35)';
AVISO.textContent = TACTIL
  ? 'Pon el teléfono de lado, sostenlo como te acomode y toca la pantalla'
  : 'Haz clic para despegar. A y D giran, W pica, S sube';
CAJA.append(AVISO);

// Cada toque (también en pleno vuelo) pide el permiso y vuelve a fijar el centro.
AVISO.onclick = C.onclick = () => {
  DeviceOrientationEvent.requestPermission?.();
  AUDIO ||= new AudioContext(); // el sonido también necesita este toque
  CENTRO = 0;
  VOLANDO = 1;
  AVISO.remove();
};
