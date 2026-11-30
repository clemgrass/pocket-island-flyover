import { test } from 'node:test';
import assert from 'node:assert/strict';
import { revisarCodigo, unirFuentes, armarLink, revisarTecho, minificarGLSL, bitsQR } from './reglas.mjs';

test('minificarGLSL quita comentarios y espacios que sobran', () => {
  const g = `
    // la cámara
    uniform vec3 c, a;   // posición y ángulos
    void main() {
      gl_Position = vec4(c * 2.0 + a, 1.0);
    }`;
  assert.equal(minificarGLSL(g), 'uniform vec3 c,a;void main(){gl_Position=vec4(c*2.0+a,1.0);}');
});

test('minificarGLSL deja un espacio entre palabras', () => {
  assert.equal(minificarGLSL('precision  mediump\n float ;'), 'precision mediump float;');
});

test('unirFuentes minifica los glsl`...` y los deja como texto normal', () => {
  assert.equal(unirFuentes(['const v = glsl`void main() { }`;']), 'const v = `void main(){}`;');
});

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
  assert.match(revisarTecho('a'.repeat(2954), 2953), /pasa el techo/);
});

test('revisarTecho: la cámara del iPhone corta los links de más de 4.096 caracteres', () => {
  assert.match(revisarTecho('0'.repeat(4097), 2953), /4\.?096/);
  assert.equal(revisarTecho('0'.repeat(4096), 2953), null);
});

test('bitsQR: en modo byte, 8 bits por carácter más 20 de cabecera', () => {
  assert.equal(bitsQR('abc'), 20 + 24);
});

test('bitsQR: un tramo largo de 0-9 A-Z espacio $*+-./: va en modo alfanumérico (11 bits cada 2)', () => {
  const datos = 'AB$ :'.repeat(20); // 100 caracteres alfanuméricos
  assert.equal(bitsQR('x="' + datos + '"'), 20 + 3 * 8 + (17 + 50 * 11) + 20 + 8);
});

test('revisarTecho cuenta el modo alfanumérico: caben más caracteres que en modo byte', () => {
  const link = 'https://x/#d="' + '0Z9 '.repeat(1000) + '"'; // 4.000 alfanuméricos
  assert.equal(revisarTecho(link, 2953), null);
  assert.ok(link.length > 2953);
});
