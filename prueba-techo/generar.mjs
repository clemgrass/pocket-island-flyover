// Genera la hoja de prueba del techo del QR y comprueba cada código con zbarimg.
// Uso: node generar.mjs https://<host>/
// Herramientas: qrencode (genera el QR) y zbarimg (lo lee de vuelta), ambas del sistema.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { carga, ALFABETOS } from './sitio/carga.js';

const base = process.argv[2];
if (!base || !base.startsWith('https://') || !base.endsWith('/')) {
  console.error('Uso: node generar.mjs https://<host>/');
  process.exit(1);
}
const prefijo = base + '#';

// Capacidad en bytes (modo binario, corrección L), medida con qrencode 4.1.1.
const CAPACIDAD = { 10: 271, 15: 520, 20: 858, 25: 1273, 30: 1732, 35: 2303, 40: 2953 };
const modulos = (v) => 17 + 4 * v;

// Prueba de tamaño: cada versión llena hasta el tope, en base64 para URL.
const tamanos = Object.keys(CAPACIDAD).map((v) => ({ id: 'v' + v, alf: 'b', v: +v }));
// Prueba de codificación cruda: mismo tamaño (v15), a 6 cm para que el tamaño no influya.
const crudas = ['r1', 'r2', 'r3'].map((id) => ({ id, alf: id, v: 15 }));

// Qué se imprime y a qué tamaño (lado del código sin el margen blanco, en mm).
// En los tamaños grandes se omiten las versiones chicas: si se leen a 3 cm, se leen a 6.
const GRUPOS = [
  { mm: 30, titulo: '3 cm (tamaño CV)', codigos: tamanos },
  { mm: 40, titulo: '4 cm (tamaño CV)', codigos: tamanos },
  { mm: 60, titulo: '6 cm', codigos: tamanos.filter((c) => c.v >= 20) },
  { mm: 80, titulo: '8 cm', codigos: tamanos.filter((c) => c.v >= 30) },
  { mm: 60, titulo: 'Codificación cruda, 6 cm (v15)', codigos: crudas },
];

const esperado = {};
const qr = {};
const tmp = mkdtempSync(join(tmpdir(), 'techo-'));
const fallas = [];

for (const c of [...tamanos, ...crudas]) {
  const total = CAPACIDAD[c.v];
  const frag = carga(c.id, ALFABETOS[c.alf], total - prefijo.length);
  const texto = prefijo + frag;
  if (Buffer.byteLength(texto) !== total) throw new Error(`${c.id}: largo ${texto.length} ≠ ${total}`);
  esperado[c.id] = { alf: c.alf, largo: frag.length, total };

  const args = ['-8', '-l', 'L', '-v', String(c.v), '-m', '0'];
  const ascii = execFileSync('qrencode', [...args, '-t', 'ASCII', '-o', '-'], { input: texto }).toString();
  const filas = ascii.split('\n').filter((f) => f.length);
  if (filas.length !== modulos(c.v)) throw new Error(`${c.id}: salió con ${filas.length} módulos`);
  qr[c.id] = filas.map((f) => Array.from({ length: filas.length }, (_, x) => f[2 * x] === '#'));

  // Lectura de vuelta: si zbarimg no devuelve exactamente lo mismo, la hoja no sirve.
  const png = join(tmp, c.id + '.png');
  execFileSync('qrencode', [...args.slice(0, -2), '-m', '4', '-s', '4', '-o', png], { input: texto });
  const leido = execFileSync('zbarimg', ['--raw', '-q', png]).toString().replace(/\n$/, '');
  const ok = leido === texto;
  if (!ok) fallas.push(c.id);
  console.log(`${c.id.padEnd(4)} v${String(c.v).padEnd(3)} ${String(total).padStart(5)} B  ${modulos(c.v)} mód.  zbarimg: ${ok ? 'OK' : 'DISTINTO'}`);
}
rmSync(tmp, { recursive: true });

// SVG con un trazo por módulo oscuro y 4 módulos de margen blanco (lo que pide la norma).
function svg(id) {
  const m = qr[id];
  const n = m.length + 8;
  let d = '';
  // Une los módulos oscuros seguidos de cada fila en un solo rectángulo.
  m.forEach((fila, y) => {
    for (let x = 0; x < fila.length; x++) {
      if (!fila[x]) continue;
      const x0 = x;
      while (fila[x + 1]) x++;
      d += `M${x0 + 4} ${y + 4}h${x - x0 + 1}v1h-${x - x0 + 1}z`;
    }
  });
  return `<svg viewBox="0 0 ${n} ${n}" data-mods="${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}"/></svg>`;
}

const fmt = (x) => x.toLocaleString('es-CL');
function celda(c, mm) {
  const mods = modulos(c.v);
  const lado = (mm * (mods + 8)) / mods;
  const tipo = c.alf === 'b' ? 'base64' : { r1: 'JS sin escapes', r2: 'JS + " < > ` % ^ \\ #', r3: 'JS + espacios' }[c.alf];
  return `<figure style="width:${lado.toFixed(2)}mm">
  <div class="qr" style="width:${lado.toFixed(2)}mm">${svg(c.id)}</div>
  <figcaption><b>${c.id}</b> · ${fmt(CAPACIDAD[c.v])} B · ${mods} mód. · ${fmt(+(mm / mods).toFixed(2))} mm/mód.<br>${tipo}
  <span class="marcas">iPhone ☐ Android ☐</span></figcaption>
</figure>`;
}

const hoja = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Prueba del techo del QR</title>
<style>
  @page { margin: 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 16px; font: 10pt/1.35 system-ui, sans-serif; color: #000; background: #fff; }
  h1 { font-size: 16pt; margin: 0 0 2mm; }
  h2 { font-size: 12pt; margin: 6mm 0 2mm; border-bottom: .3mm solid #000; break-after: avoid; }
  ol { margin: 0 0 2mm; padding-left: 5mm; }
  .regla { width: 50mm; height: 3mm; border: .3mm solid #000; border-top: 0; margin: 2mm 0; position: relative; }
  .regla span { position: absolute; left: 52mm; top: -1.5mm; white-space: nowrap; }
  .grupo { display: flex; flex-wrap: wrap; gap: 4mm 3mm; }
  figure { margin: 0; break-inside: avoid; }
  .qr svg { display: block; width: 100%; height: auto; }
  figcaption { font-size: 7.5pt; margin-top: 1mm; }
  .marcas { display: block; font-size: 9pt; margin-top: .5mm; }
  .barra { display: flex; gap: 8px; margin-bottom: 12px; align-items: center; flex-wrap: wrap; }
  .barra button { font: inherit; padding: 6px 12px; }
  .pantalla { display: none; }
  .pantalla .grupo { gap: 24px; }
  .pantalla .qr svg { width: calc(var(--n) * var(--k) * 1px); image-rendering: pixelated; }
  body.monitor .papel { display: none; }
  body.monitor .pantalla { display: block; }
  @media print { .barra, .pantalla { display: none !important; } body { padding: 0; } .papel { display: block !important; } }
</style>
</head>
<body>
<div class="barra">
  <button onclick="print()">Imprimir</button>
  <button onclick="document.body.classList.toggle('monitor')">Papel / monitor</button>
  <label>Monitor, píxeles por módulo:
    <select onchange="document.querySelectorAll('.pantalla svg').forEach(s=>s.style.setProperty('--k',this.value))">
      <option>2</option><option selected>3</option><option>4</option>
    </select></label>
</div>

<section class="papel">
<h1>Pocket Island Flyover · prueba del techo del QR</h1>
<ol>
  <li>Imprime al <b>100 %</b> («tamaño real», sin «ajustar a la página»). La barra mide 50 mm: compruébalo con una regla.</li>
  <li>Escanea con la <b>app de cámara</b> del iPhone y del Android, a la distancia que usarías con un CV.</li>
  <li><b>Se lee a la primera</b> si el celular ofrece abrir el link en unos 3 segundos sin buscarle el ángulo. Marca ☑ o ✗.</li>
  <li>Abre el link: la página dice si llegó completo. Si no carga, igual vale como leído; anótalo.</li>
  <li>En cada fila parte por el más chico y avanza. Cuando uno falle dos veces seguidas, los de la derecha no hace falta probarlos.</li>
</ol>
<div class="regla"><span>50 mm</span></div>
<p>Cada código lleva <code>${prefijo}</code> y luego relleno hasta el tope de su versión (binario, corrección L). El tamaño indicado es el del código sin su margen blanco.</p>
${GRUPOS.map((g) => `<h2>${g.titulo}</h2>\n<div class="grupo">${g.codigos.map((c) => celda(c, g.mm)).join('\n')}</div>`).join('\n')}
</section>

<section class="pantalla">
<h1>Prueba en monitor</h1>
<p>Escanea desde la pantalla, con el zoom del navegador al 100 %. Así se vería el QR en el README o en itch.io.</p>
<div class="grupo">${[...tamanos, ...crudas].map((c) => `<figure><div class="qr">${svg(c.id).replace('<svg ', `<svg style="--n:${modulos(c.v) + 8};--k:3" `)}</div><figcaption><b>${c.id}</b> · ${fmt(CAPACIDAD[c.v])} B · ${modulos(c.v)} mód.</figcaption></figure>`).join('\n')}</div>
</section>
<script>if (location.hash === '#monitor') document.body.classList.add('monitor');</script>
</body>
</html>
`;

writeFileSync(new URL('./sitio/hoja.html', import.meta.url), hoja);
writeFileSync(new URL('./sitio/esperado.js', import.meta.url),
  `// Generado por generar.mjs. Qué debe llegar en cada código.\nexport const ESPERADO = ${JSON.stringify(esperado, null, 1)};\n`);
console.log(fallas.length ? `FALLAN: ${fallas.join(', ')}` : 'Todos los códigos se leen de vuelta idénticos.');
process.exit(fallas.length ? 1 : 0);
