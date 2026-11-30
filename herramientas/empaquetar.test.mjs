import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inflateRawSync } from 'node:zlib';
import { empaquetar, A44 } from './empaquetar.mjs';
import { revisarCodigo, bitsQR } from './reglas.mjs';

const JUEGO = 'document.title="Pocket Island Flyover";let a=b%c,d="#fff";'.repeat(20) + 'x';
const datosDe = (paquete) => paquete.match(/d="([^"]+)"/)[1];
const largoDe = (paquete) => Number(paquete.match(/slice\(0,(\d+)\)/)[1]);

// Lo mismo que hace el descompresor en el navegador: cada 3 caracteres son 2 bytes.
const decodificar = (paquete) => {
  const d = datosDe(paquete), b = [];
  for (let i = 0; i < d.length; i += 3) {
    const n = A44.indexOf(d[i]) + A44.indexOf(d[i + 1]) * 44 + A44.indexOf(d[i + 2]) * 1936;
    b.push(n >> 8, n & 255);
  }
  return Buffer.from(b.slice(0, largoDe(paquete)));
};

test('el paquete trae el juego comprimido: al descomprimirlo sale idéntico (también con largo impar)', () => {
  assert.equal(inflateRawSync(decodificar(empaquetar(JUEGO))).toString(), JUEGO);
  assert.equal(inflateRawSync(decodificar(empaquetar(JUEGO + 'yz'))).toString(), JUEGO + 'yz');
});

test('el paquete cumple las reglas del link aunque el juego lleve # y %', () => {
  assert.deepEqual(revisarCodigo(empaquetar(JUEGO)), []);
});

test('los datos van en 44 caracteres alfanuméricos del QR (sin %, que el lector confundiría)', () => {
  assert.equal(A44.length, 44);
  assert.ok(!A44.includes('%'));
  assert.match(datosDe(empaquetar(JUEGO)), /^[0-9A-Z $*+\-./:]+$/);
});

test('en el QR, los datos ocupan ~5,5 bits por cada 4 de información: casi sin relleno', () => {
  const p = empaquetar(JUEGO), bytes = largoDe(p);
  assert.ok((bitsQR(datosDe(p)) - 17) / (bytes * 8) < 1.05);
});

test('el paquete se descomprime con DecompressionStream del navegador (deflate-raw)', () => {
  assert.match(empaquetar(JUEGO), /new DecompressionStream\("deflate-raw"\)/);
});

test('comprimir conviene: un juego repetitivo queda mucho más chico', () => {
  assert.ok(empaquetar(JUEGO).length < JUEGO.length / 2);
});
