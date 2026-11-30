// El inicio: el juego espera en pausa, con el canvas oscurecido, hasta el primer toque (o clic).
// El toque pide el permiso del sensor (iPhone) y esa posición queda como centro: se vuela desde
// como cada uno lo sostiene, no desde la vertical. No hay texto ni reloj (decidido por el autor:
// el juego es volar tranquilo y explorar); solo el contador de globos, arriba a la derecha.

let VOLANDO = 0;
let CONTADOR = document.body.appendChild(document.createElement('b'));
CONTADOR.style.cssText = 'position:fixed;top:3vmin;right:4vmin;font-size:5vmin;color:#fff;text-shadow:0 0 1vmin #000';

// Cada toque (también en pleno vuelo) pide el permiso y vuelve a fijar el centro.
// Si en el iPhone se niega el permiso, no despega: sigue oscuro y deja reintentar con otro toque.
// El sonido y el permiso se piden antes del await: solo valen dentro del toque.
C.onclick = async () => {
  AUDIO ||= new AudioContext();
  let permiso = DeviceOrientationEvent.requestPermission?.();
  CENTRO = 0;
  if ((await permiso) != 'denied') (VOLANDO = 1), (C.style.filter = '');
};
