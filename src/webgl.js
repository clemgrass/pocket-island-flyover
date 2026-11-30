// WebGL1: el canvas, el contexto y un atajo para los uniforms.
// WebGL2 pediría "#version 300 es" y el # no puede ir en el link.
// Las constantes de WebGL van como números: gl.ARRAY_BUFFER pesa más que 34962.

let C = document.createElement('canvas');
let gl = C.getContext('webgl');

// Pone un uniform del programa del juego (PROGRAMA, en arranque.js) con 1 a 4 números: U('c', x, y, z).
let U = (nombre, ...v) => gl['uniform' + v.length + 'f'](gl.getUniformLocation(PROGRAMA, nombre), ...v);
