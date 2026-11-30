// La huella del juego y el lector. El lector no calcula nada: su CSP lista las huellas
// permitidas y el navegador se niega a ejecutar cualquier script cuya huella no esté.
import { createHash } from 'node:crypto';

export const huella = (texto) => 'sha256-' + createHash('sha256').update(texto, 'utf8').digest('base64');

// Todo lo que hace el lector: deshace los escapes de la URL, corta en el segundo #
// (lo que sigue es la semilla y la tabla) y entrega el código al navegador.
export const SCRIPT_LECTOR =
  's=document.createElement("script");s.text=unescape(location.hash.slice(1)).split("#")[0];document.body.append(s)';

// Genera el lector completo. `versiones` son las huellas oficiales del juego, en orden.
export function armarLector(versiones) {
  const lista = [huella(SCRIPT_LECTOR), ...new Set(versiones)].map((h) => `'${h}'`).join(' ');
  return (
    '<!doctype html>' +
    `<meta http-equiv=content-security-policy content="default-src 'none';script-src ${lista}">` +
    `<body><script>${SCRIPT_LECTOR}</script>`
  );
}

// Las huellas del juego que autoriza un lector (sin la de su propio script).
export function huellasDe(html) {
  const propia = huella(SCRIPT_LECTOR);
  return [...new Set(html.match(/sha256-[A-Za-z0-9+/=]+/g) ?? [])].filter((h) => h !== propia);
}
