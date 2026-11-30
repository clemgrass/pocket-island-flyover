// Reglas puras del build: qué puede llevar el código del juego y cómo se arma el link.

// El código va crudo después del #. Cada regla evita que el link se rompa en el camino.
export function revisarCodigo(codigo) {
  const errores = [];
  for (let i = 0; i < codigo.length; i++) {
    const c = codigo[i];
    const n = codigo.charCodeAt(i);
    if (c === '\n' || c === '\t' || c === '\r') {
      errores.push(`posición ${i}: salto de línea o tabulación (el navegador los borra de la URL)`);
    } else if (n < 0x20 || n > 0x7e) {
      errores.push(`posición ${i}: carácter no ASCII "${c}" (usa un escape \\x o \\u)`);
    } else if (c === '#') {
      errores.push(`posición ${i}: # (separa el juego de la semilla)`);
    } else if (c === '%' && /[0-9a-fu]/i.test(codigo[i + 1] ?? '')) {
      errores.push(`posición ${i}: % seguido de "${codigo[i + 1]}" (se confunde con un escape; agrega un espacio)`);
    }
  }
  return errores;
}

// GLSL sin comentarios ni espacios de más. Solo queda un espacio entre dos palabras seguidas.
export function minificarGLSL(g) {
  return g
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\s+/g, ' ')
    .replace(/ ?([^\w\s.]) ?/g, '$1')
    .trim();
}

// Une los archivos del juego en uno. Los import/export existen solo para los tests.
// Los shaders se escriben como glsl`...` (legibles y comentados) y se minifican aquí.
export function unirFuentes(textos) {
  return textos
    .map((t) => t.split('\n').filter((l) => !/^import\s/.test(l)).map((l) => l.replace(/^export\s+/, '')).join('\n'))
    .join('\n')
    .replace(/glsl`([^`]*)`/g, (_, g) => '`' + minificarGLSL(g) + '`');
}

export const armarLink = (sitio, juego) => `${sitio}#${juego}`;

// Bits que ocupa un texto en el QR. Los tramos largos (15 o más) de 0-9 A-Z espacio $*+-./:
// van en modo alfanumérico (11 bits cada 2 caracteres); el resto en modo byte (8 por byte).
// Cada tramo suma su cabecera: 4 bits de modo y la cuenta (13 en alfanumérico, 16 en byte).
// Es una estimación conservadora: qrencode elige los tramos solo y puede hacerlo un poco mejor.
export function bitsQR(texto) {
  return texto.split(/([0-9A-Z $*+\-./:]{15,})/).reduce((bits, tramo, i) => {
    const n = Buffer.byteLength(tramo);
    if (!n) return bits;
    return bits + (i & 1 ? 17 + 11 * Math.floor(n / 2) + 6 * (n & 1) : 20 + 8 * n);
  }, 0);
}

// Devuelve null si el link cabe en el techo, o el mensaje de error. El techo se da en bytes de
// modo byte (2.953 = un QR v40-L lleno); con modo alfanumérico caben más caracteres.
// Además, la cámara del iPhone corta los links de más de 4.096 caracteres (medido: uno de 4.118
// abría en blanco; con 3.926 corre).
export function revisarTecho(link, techo) {
  if (link.length > 4096) return `el link pasa los 4096 caracteres que deja la cámara del iPhone (${link.length})`;
  const bits = bitsQR(link), limite = 20 + techo * 8;
  return bits > limite ? `el QR pasa el techo: ${bits} > ${limite} bits (${Math.round((bits / limite) * 100)} % de un v40-L)` : null;
}
