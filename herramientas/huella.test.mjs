import { test } from 'node:test';
import assert from 'node:assert/strict';
import { huella, armarLector, huellasDe, SCRIPT_LECTOR } from './huella.mjs';

test('huella: sha256 en base64, como la pide la CSP', () => {
  // Vector conocido: sha256 de la cadena vacía.
  assert.equal(huella(''), 'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=');
});

test('huella: cuenta cada byte, sin recortar espacios', () => {
  assert.notEqual(huella('a'), huella('a '));
});

test('el lector autoriza su propio script y las versiones del juego', () => {
  const html = armarLector(['sha256-AAA=', 'sha256-BBB=']);
  assert.deepEqual(huellasDe(html), ['sha256-AAA=', 'sha256-BBB=']);
  assert.ok(html.includes(`'${huella(SCRIPT_LECTOR)}'`));
  assert.ok(html.includes(`<script>${SCRIPT_LECTOR}</script>`));
});

test('el lector prohíbe todo lo demás: sin red, sin unsafe-inline ni eval', () => {
  const html = armarLector(['sha256-AAA=']);
  assert.match(html, /default-src 'none'/);
  assert.doesNotMatch(html, /unsafe/);
});

test('huellasDe no repite ni incluye la del lector', () => {
  const html = armarLector(['sha256-AAA=', 'sha256-AAA=']);
  assert.deepEqual(huellasDe(html), ['sha256-AAA=']);
});

test('huellasDe de un lector que no existe: lista vacía', () => {
  assert.deepEqual(huellasDe(''), []);
});

test('el script deshace los escapes antes de cortar en el segundo #', () => {
  // Simula lo que hace el script con distintos #, sin navegador.
  const ejecutar = (hash) => {
    let texto;
    const document = { createElement: () => ({}), body: { append: (s) => (texto = s.text) } };
    new Function('document', 'location', 'unescape', SCRIPT_LECTOR)(document, { hash }, unescape);
    return texto;
  };
  assert.equal(ejecutar('#a=%22x%22'), 'a="x"');
  assert.equal(ejecutar('#juego()#SEMILLA'), 'juego()');
  assert.equal(ejecutar('#juego()%23SEMILLA'), 'juego()');
  assert.equal(ejecutar(''), '');
});
