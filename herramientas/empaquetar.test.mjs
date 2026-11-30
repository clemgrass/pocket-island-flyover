import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inflateRawSync } from 'node:zlib';
import { empaquetar } from './empaquetar.mjs';
import { revisarCodigo } from './reglas.mjs';

const JUEGO = 'document.title="Pocket Island Flyover";let a=b%c,d="#fff";'.repeat(20);
const datosDe = (paquete) => paquete.match(/atob\("([^"]+)"\)/)[1];

test('el paquete trae el juego comprimido: al descomprimirlo sale idéntico', () => {
  assert.equal(inflateRawSync(Buffer.from(datosDe(empaquetar(JUEGO)), 'base64')).toString(), JUEGO);
});

test('el paquete cumple las reglas del link aunque el juego lleve # y %', () => {
  assert.deepEqual(revisarCodigo(empaquetar(JUEGO)), []);
});

test('los datos van en base64, que ninguna app escapa', () => {
  assert.match(datosDe(empaquetar(JUEGO)), /^[A-Za-z0-9+/=]+$/);
});

test('el paquete se descomprime con DecompressionStream del navegador (deflate-raw)', () => {
  assert.match(empaquetar(JUEGO), /new DecompressionStream\("deflate-raw"\)/);
});

test('comprimir conviene: un juego repetitivo queda mucho más chico', () => {
  assert.ok(empaquetar(JUEGO).length < JUEGO.length / 2);
});
