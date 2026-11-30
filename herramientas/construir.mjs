// Construye el juego y mide las dos cifras: los bytes del QR y los del lector.
// Falla (código 1) si el código rompe una regla, si el QR pasa el techo o si no se lee de vuelta.
// Uso: npm run construir [-- --techo=N]   (--techo solo sirve para probar que falla)
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { minify } from 'terser';
import { revisarCodigo, unirFuentes, armarLink, revisarTecho } from './reglas.mjs';

const ruta = (p) => new URL('../' + p, import.meta.url);
const fmt = (n) => n.toLocaleString('es-CL');
const cfg = JSON.parse(readFileSync(ruta('presupuesto.json'), 'utf8'));
const techo = Number(process.argv.find((a) => a.startsWith('--techo='))?.slice(8) ?? cfg.techo);
const errores = [];

// ascii_only: terser escribe las tildes de los textos como \xNN, así el código queda ASCII.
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

// 3. Reglas del código crudo en el #.
const malas = revisarCodigo(juego);
if (malas.length) errores.push(...malas.slice(0, 5).map((m) => 'regla: ' + m));

// 4. El link y el techo.
const link = armarLink(cfg.sitio, juego);
const bytesQR = Buffer.byteLength(link);
writeFileSync(ruta('dist/link.txt'), link);
const pasado = revisarTecho(link, techo);
if (pasado) errores.push(pasado);

// 5. El QR: se genera y se lee de vuelta. Si pasa del máximo de un QR, qrencode no puede.
let qr = 'no generado';
if (bytesQR <= 2953) {
  const opc = ['-8', '-l', 'L'];
  const filas = execFileSync('qrencode', [...opc, '-m', '0', '-t', 'ASCII', '-o', '-'], { input: link })
    .toString().split('\n').filter(Boolean).length;
  execFileSync('qrencode', [...opc, '-m', '4', '-s', '8', '-o', 'dist/qr.png'], { input: link, cwd: ruta('.') });
  const leido = execFileSync('zbarimg', ['--raw', '-q', 'dist/qr.png'], { cwd: ruta('.') }).toString().replace(/\n$/, '');
  if (leido !== link) errores.push('el QR no se lee de vuelta idéntico');
  qr = `v${(filas - 17) / 4}-L, leído de vuelta: ${leido === link ? 'idéntico' : 'DISTINTO'}`;
}

// 6. Las dos cifras.
const lector = existsSync(ruta('sitio/index.html')) ? `${fmt(readFileSync(ruta('sitio/index.html')).length)} B` : 'pendiente (tarea 1)';
console.log(`\nQR      ${fmt(bytesQR)} / ${fmt(techo)} B  (${Math.round((bytesQR / techo) * 100)} %)  ${qr}`);
console.log(`Lector  ${lector}`);

if (errores.length) {
  console.error('\nFALLA:\n  ' + errores.join('\n  '));
  process.exit(1);
}
