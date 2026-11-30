// El paquete que viaja en el QR: el juego comprimido con deflate-raw y un descompresor mínimo
// que usa DecompressionStream del navegador (decidido por el autor). El lector no descomprime:
// solo ejecuta este paquete, y el paquete arma un <script> con el juego. La CSP del lector
// lleva las dos huellas: la del paquete y la del juego descomprimido.
//
// Los datos comprimidos van en 44 caracteres del modo alfanumérico del QR (0-9 A-Z espacio
// $*+-./:, sin el %, que el lector confundiría con un escape): cada 2 bytes son 3 caracteres
// (44³ = 85.184 > 65.536). En el QR ocupan 16,5 bits por cada 16: casi sin relleno, contra
// los 8 bits por cada 6 de base64. Probado con la cámara del iPhone: llegan intactos.
import { deflateRawSync } from 'node:zlib';

export const A44 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $*+-./:';

export const empaquetar = (juego) => {
  const bytes = deflateRawSync(Buffer.from(juego), { level: 9 });
  let datos = '';
  for (let i = 0; i < bytes.length; i += 2) {
    const n = bytes[i] * 256 + (bytes[i + 1] ?? 0); // si el largo es impar, se rellena y después se corta
    datos += A44[n % 44] + A44[Math.floor(n / 44) % 44] + A44[Math.floor(n / 1936)];
  }
  // El descompresor: cada 3 caracteres, 2 bytes; corta al largo real; descomprime y ejecuta.
  // Va en modo byte del QR (lo caro), así que cada carácter cuenta.
  return (
    `for(a="${A44}",d="${datos}",b=[],f=i=>a.indexOf(d[i]),i=0;i<d.length;i+=3)n=f(i)+f(i+1)*44+f(i+2)*1936,b.push(n>>8,n&255);b.length=${bytes.length};` +
    `new Response(new Response(new Uint8Array(b)).body.pipeThrough(new DecompressionStream("deflate-raw"))).text()` +
    `.then(t=>document.body.append(Object.assign(document.createElement("script"),{text:t})))`
  );
};
