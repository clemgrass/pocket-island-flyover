// El paquete que viaja en el QR: el juego comprimido con deflate-raw, en base64, y un
// descompresor mínimo que usa DecompressionStream del navegador (decidido por el autor).
// El lector no descomprime: solo ejecuta este paquete, y el paquete arma un <script> con el
// juego. La CSP del lector lleva las dos huellas: la del paquete y la del juego descomprimido.
// Base64 estándar: A-Z a-z 0-9 + / =, nada que una app escape; atob ya viene en el navegador.
import { deflateRawSync } from 'node:zlib';

export const empaquetar = (juego) => {
  const datos = deflateRawSync(Buffer.from(juego), { level: 9 }).toString('base64');
  return (
    `new Response(new Response(Uint8Array.from(atob("${datos}"),c=>c.charCodeAt())).body` +
    `.pipeThrough(new DecompressionStream("deflate-raw"))).text()` +
    `.then(t=>document.body.append(Object.assign(document.createElement("script"),{text:t})))`
  );
};
