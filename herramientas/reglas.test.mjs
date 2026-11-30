import { test } from 'node:test';
import assert from 'node:assert/strict';
import { revisarCodigo, unirFuentes, armarLink, revisarTecho } from './reglas.mjs';

test('código limpio: sin errores', () => {
  assert.deepEqual(revisarCodigo('a=b%x;d="x y"<1&&`q`'), []);
});

test('rechaza lo que no es ASCII imprimible', () => {
  const e = revisarCodigo('t="canción"');
  assert.equal(e.length, 1);
  assert.match(e[0], /posición 8/);
});

test('rechaza saltos de línea y tabulaciones: el navegador los borra de la URL', () => {
  assert.equal(revisarCodigo('a=1\nb=2').length, 1);
  assert.equal(revisarCodigo('a=1\tb=2').length, 1);
});

test('rechaza #: separa el juego de la semilla', () => {
  assert.match(revisarCodigo('c="#fff"')[0], /#/);
});

test('rechaza % seguido de hexadecimal o de u: se confundiría con un escape', () => {
  assert.equal(revisarCodigo('a%b').length, 1);
  assert.equal(revisarCodigo('a%2').length, 1);
  assert.equal(revisarCodigo('a%u').length, 1);
  assert.deepEqual(revisarCodigo('a%g'), []);
  assert.deepEqual(revisarCodigo('a% b'), []);
  assert.deepEqual(revisarCodigo('a%'), []);
});

test('unirFuentes quita import y export, y deja el resto', () => {
  const a = "import { b } from './b.js';\nexport function a() { return b(); }\nexport const c = 1;";
  const b = 'export let b = () => 2;\nb();';
  assert.equal(unirFuentes([a, b]), 'function a() { return b(); }\nconst c = 1;\nlet b = () => 2;\nb();');
});

test('armarLink pone el juego después del #', () => {
  assert.equal(armarLink('https://x.dev/', 'go()'), 'https://x.dev/#go()');
});

test('revisarTecho: el límite exacto pasa, un byte más falla', () => {
  assert.equal(revisarTecho('a'.repeat(2953), 2953), null);
  assert.match(revisarTecho('a'.repeat(2954), 2953), /2954 > 2953/);
});
