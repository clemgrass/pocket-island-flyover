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

// Devuelve null si el link cabe en el techo, o el mensaje de error.
export function revisarTecho(link, techo) {
  const n = Buffer.byteLength(link);
  return n > techo ? `el QR pasa el techo: ${n} > ${techo} bytes` : null;
}
