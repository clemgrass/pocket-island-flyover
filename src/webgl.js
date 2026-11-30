// WebGL1: el canvas, el contexto y un atajo para los uniforms.
// WebGL2 pediría "#version 300 es"; con WebGL1 alcanza.
// Las constantes de WebGL van como números: gl.ARRAY_BUFFER pesa más que 34962.

// El canvas, a pantalla completa y oscurecido hasta el primer toque (ese es el velo del inicio).
let C = document.body.appendChild(document.createElement('canvas'));
C.style.cssText = 'position:fixed;inset:0;filter:brightness(.6)';
let gl = C.getContext('webgl');

// Pone un uniform del programa del juego (PROGRAMA, en arranque.js) con 1 a 4 números: U('c', x, y, z).
let U = (nombre, ...v) => gl['uniform' + v.length + 'f'](gl.getUniformLocation(PROGRAMA, nombre), ...v);
