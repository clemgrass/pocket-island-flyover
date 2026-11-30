// Construye el juego y mide las dos cifras: los bytes del QR y los del lector.
// Falla (código 1) si el código rompe una regla, si el QR pasa el techo o si no se lee de vuelta.
// Uso: npm run construir [-- --oficial] [--sitio=https://.../] [--techo=N]
//   --oficial   agrega la huella del juego actual al lector publicado (sitio/index.html)
//   --sitio     otro sitio para el link y el QR, por ejemplo el de Tailscale para el celular
//   --dev       además arma dist/link-dev.txt con herramientas/dev/ (contador de fps); no cuenta en el peso
//   --techo     solo sirve para probar que falla
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { minify } from 'terser';
import { revisarCodigo, unirFuentes, armarLink, revisarTecho, bitsQR } from './reglas.mjs';
import { huella, armarLector, huellasDe } from './huella.mjs';
import { empaquetar } from './empaquetar.mjs';

const ruta = (p) => new URL('../' + p, import.meta.url);
const fmt = (n) => n.toLocaleString('es-CL');
const opcion = (nombre) => process.argv.find((a) => a.startsWith(`--${nombre}=`))?.split('=').slice(1).join('=');
const cfg = JSON.parse(readFileSync(ruta('presupuesto.json'), 'utf8'));
const techo = Number(opcion('techo') ?? cfg.techo);
const sitio = opcion('sitio') ?? cfg.sitio;
const oficial = process.argv.includes('--oficial');
const dev = process.argv.includes('--dev');
const errores = [];

// ascii_only: los caracteres no ASCII van escapados (\u{...}). Se probó sin escapar (el juego va
// comprimido y se lee como UTF-8) y comprimió peor.
const OPCIONES = {
  ecma: 2020,
  toplevel: true,
  compress: { passes: 3, unsafe: true },
  mangle: { toplevel: true },
  format: { ascii_only: true },
};

// 1. Une las partes en el orden de presupuesto.json. Las que aún no existen se saltan.
const partes = cfg.partes.filter((p) => existsSync(ruta(`src/${p.parte}.js`)));
if (!partes.length) {
  console.error('No hay código en src/.');
  process.exit(1);
}
const fuentes = partes.map((p) => readFileSync(ruta(`src/${p.parte}.js`), 'utf8'));

// 2. Minifica el juego completo.
const juego = (await minify(unirFuentes(fuentes), OPCIONES)).code;
mkdirSync(ruta('dist'), { recursive: true });
writeFileSync(ruta('dist/juego.js'), juego);

// Peso de cada parte, minificada sola y sin compresión (si no, terser borra lo que nadie usa).
console.log('Partes (aprox., cada una minificada sola)');
let totalEstimado = 0;
for (const [i, p] of partes.entries()) {
  const medido = (await minify(unirFuentes([fuentes[i]]), { ...OPCIONES, compress: false })).code.length;
  totalEstimado += p.estimado;
  const aviso = medido > p.estimado ? '  ← SE PASA' : '';
  console.log(`  ${p.parte.padEnd(12)} estimado ${String(p.estimado).padStart(5)}   medido ${String(medido).padStart(5)}${aviso}`);
}
console.log(`  ${'(total)'.padEnd(12)} estimado ${String(totalEstimado).padStart(5)}   juego ${String(juego.length).padStart(6)}`);

// 3. El paquete: el juego comprimido y su descompresor. Es lo que viaja en el #, así que las
// reglas del link se revisan sobre él (el juego descomprimido ya no pasa por la URL).
const paquete = empaquetar(juego);
writeFileSync(ruta('dist/paquete.js'), paquete);
console.log(`  ${'(comprimido)'.padEnd(12)} paquete ${String(paquete.length).padStart(6)}   caracteres (deflate-raw en alfanumérico + descompresor)`);
const malas = revisarCodigo(paquete);
if (malas.length) errores.push(...malas.slice(0, 5).map((m) => 'regla: ' + m));

// 4. El link y el techo.
const link = armarLink(sitio, paquete);
const bytesQR = Buffer.byteLength(link);
writeFileSync(ruta('dist/link.txt'), link);
const pasado = revisarTecho(link, techo);
if (pasado) errores.push(pasado);

// 5. El QR: se genera y se lee de vuelta. qrencode elige solo los modos (byte para el código,
// alfanumérico para los datos). Si pasa del máximo de un QR, no se genera.
let qr = 'no generado';
if (!pasado) {
  const opc = ['-l', 'L'];
  const filas = execFileSync('qrencode', [...opc, '-m', '0', '-t', 'ASCII', '-o', '-'], { input: link })
    .toString().split('\n').filter(Boolean).length;
  execFileSync('qrencode', [...opc, '-m', '4', '-s', '8', '-o', 'dist/qr.png'], { input: link, cwd: ruta('.') });
  const leido = execFileSync('zbarimg', ['--raw', '-q', 'dist/qr.png'], { cwd: ruta('.') }).toString().replace(/\n$/, '');
  if (leido !== link) errores.push('el QR no se lee de vuelta idéntico');
  qr = `v${(filas - 17) / 4}-L, leído de vuelta: ${leido === link ? 'idéntico' : 'DISTINTO'}`;
}

// 6. El lector de desarrollo (dist/index.html): las versiones oficiales más la actual.
// Cada versión son dos huellas: la del paquete y la del juego que el paquete descomprime.
const publicado = ruta('sitio/index.html');
const oficiales = existsSync(publicado) ? huellasDe(readFileSync(publicado, 'utf8')) : [];
const actual = [huella(paquete), huella(juego)];
const locales = [...oficiales, ...actual];
if (dev) {
  const extra = readFileSync(ruta('herramientas/dev/fps.js'), 'utf8');
  const juegoDev = (await minify(unirFuentes([...fuentes, extra]), OPCIONES)).code;
  const paqueteDev = empaquetar(juegoDev);
  const linkDev = armarLink(sitio, paqueteDev);
  writeFileSync(ruta('dist/link-dev.txt'), linkDev);
  locales.push(huella(paqueteDev), huella(juegoDev));
  // El link con fps no cabe en un QR: el celular escanea dist/qr-dev.png, que abre esta página puente.
  const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const linkUno = linkDev.replace('/#', '/?uno#'); // queda 1 globo, para probar el final
  writeFileSync(ruta('dist/dev.html'), `<!doctype html><meta name=viewport content="width=device-width"><style>a{display:block;font:24px system-ui;margin:24px}</style><a href="${attr(linkDev)}">Con fps</a><a href="${attr(linkUno)}">Con fps, queda 1 globo</a><a href="${attr(link)}">Sin fps (lo que va en el QR)</a>`);
  execFileSync('qrencode', ['-l', 'L', '-m', '4', '-s', '8', '-o', 'dist/qr-dev.png'], { input: sitio + 'dev.html', cwd: ruta('.') });
}
writeFileSync(ruta('dist/index.html'), armarLector(locales));

// 7. Con --oficial, la versión actual entra al lector publicado. Nunca si algo falló.
const esOficial = actual.every((h) => oficiales.includes(h));
if (oficial && !errores.length && !esOficial) {
  mkdirSync(ruta('sitio'), { recursive: true });
  oficiales.push(...actual);
  writeFileSync(publicado, armarLector(oficiales));
}

// 8. Las dos cifras.
const lector = existsSync(publicado)
  ? `${fmt(readFileSync(publicado).length)} B  (${oficiales.length} huellas oficiales)`
  : 'aún no publicado (usa --oficial)';
const bits = bitsQR(link), limite = 20 + techo * 8;
console.log(`\nQR      ${fmt(bits)} / ${fmt(limite)} bits  (${Math.round((bits / limite) * 100)} % de un v40-L; ${fmt(bytesQR)} caracteres)  ${qr}`);
console.log(`Lector  ${lector}`);
console.log(`Juego   ${actual[1]}  ${actual.every((h) => oficiales.includes(h)) ? 'oficial' : 'no oficial: solo corre en dist/'}`);
if (sitio !== cfg.sitio) console.log(`Ojo: el link usa ${sitio}, no el sitio real.`);

if (errores.length) {
  console.error('\nFALLA:\n  ' + errores.join('\n  '));
  process.exit(1);
}
