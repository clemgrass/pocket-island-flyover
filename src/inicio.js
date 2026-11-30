// El inicio: el juego espera en pausa con un aviso hasta el primer toque (o clic).
// En el teléfono pide la horizontal; el toque pide el permiso del sensor (iPhone) y esa
// posición queda como centro: se vuela desde como cada uno lo sostiene, no desde la vertical.

let VOLANDO = 0;
let TACTIL = 'ontouchstart' in window;
let AVISO = document.createElement('p');
AVISO.style.cssText = 'position:fixed;inset:0;margin:0;padding:5vmin;display:grid;place-items:center;text-align:center;font:6vmin system-ui;color:white;background:rgba(0,0,0,.35)';
document.body.append(AVISO);

let avisar = () => {
  AVISO.textContent = !TACTIL
    ? 'Haz clic para despegar. A y D giran, W pica, S sube'
    : innerHeight > innerWidth
      ? 'Gira el teléfono: se juega en horizontal'
      : 'Sostén el teléfono como te acomode y toca la pantalla';
};

// Cada toque (también en pleno vuelo) pide el permiso y vuelve a fijar el centro.
// En el teléfono solo despega si está en horizontal.
AVISO.onclick = C.onclick = () => {
  DeviceOrientationEvent.requestPermission?.();
  CENTRO = 0;
  if (!TACTIL || innerWidth > innerHeight) {
    VOLANDO = 1;
    AVISO.remove();
  }
};
