// Carga de prueba determinista. La usan el generador (Node) y el verificador (navegador),
// así el verificador sabe exactamente qué debió llegar sin que viaje nada extra.

export const B64URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const JS = B64URL.slice(0, 62) + '(){}[];,.=+-*/!&|?:\'';

// Alfabetos de las pruebas de codificación cruda (código JS minificado sin base64).
export const ALFABETOS = {
  b: B64URL,                  // base64 para URL: nunca da problemas
  r1: JS,                     // puntuación de JS que el navegador deja tal cual en el #
  r2: JS + '"<>`%^\\#',       // + lo que el navegador escapa (" < > `) y otros raros
  r3: JS + '"<>`%^\\#    ',   // + espacios (cuatro, para que salgan seguido)
};

// mulberry32: generador pseudoaleatorio de 32 bits, igual en todos los motores JS.
function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function semillaDe(texto) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Devuelve el fragmento (sin '#') de `largo` caracteres: "<id>." + relleno.
// Nunca pone '%' seguido de un dígito hexadecimal, para que no se confunda con un escape.
export function carga(id, alfabeto, largo) {
  const r = azar(semillaDe(id));
  let s = id + '.';
  while (s.length < largo) {
    const c = alfabeto[Math.floor(r() * alfabeto.length)];
    if (s.endsWith('%') && /[0-9a-f]/i.test(c)) continue;
    if (c === '%' && s.length === largo - 1) continue;
    s += c;
  }
  return s;
}
