// WebGL1: el canvas, el contexto y un atajo para los uniforms.
// WebGL2 pediría "#version 300 es" y el # no puede ir en el link.
// Las constantes de WebGL van como números: gl.ARRAY_BUFFER pesa más que 34962.

// CAJA guarda el canvas y el aviso del inicio. Con el teléfono bloqueado en vertical y puesto
// de lado, la caja se gira 90° y el juego se ve horizontal (ver ajustar() en arranque.js).
let CAJA = document.createElement('div');
let C = document.createElement('canvas');
let gl = C.getContext('webgl');
CAJA.append(C);
document.body.append(CAJA);

// Pone un uniform del programa del juego (PROGRAMA, en arranque.js) con 1 a 4 números: U('c', x, y, z).
let U = (nombre, ...v) => gl['uniform' + v.length + 'f'](gl.getUniformLocation(PROGRAMA, nombre), ...v);
