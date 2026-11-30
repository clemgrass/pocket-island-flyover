// La tabla de récords y el link del desafío: https://<sitio>/#<juego>#<semilla><récords>
// Todo en base64 para URL (A-Z a-z 0-9 - _), que ninguna app escapa. 6 caracteres = 36 bits:
// la semilla (32 bits) y cada récord: tres letras (5 bits cada una) y el tiempo en centésimas
// (21 bits, hasta ~5,8 horas). Hasta 5 récords, del más rápido al más lento. Un récord: [letras, centésimas].

let B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
let TOPE = 2 ** 21 - 1;

// Un número de hasta 36 bits en 6 caracteres. Con división y no con bits: los bits de JS llegan a 32.
let aTexto = (n) => {
  let t = '';
  for (let i = 0; i < 6; i++) {
    let d = Math.floor(n / 64);
    t = B64[n - d * 64] + t;
    n = d;
  }
  return t;
};

export let codificar = (semilla, tabla) =>
  aTexto(semilla) + tabla.map(([l, c]) => aTexto([...l].reduce((n, x) => n * 32 + x.charCodeAt() - 65, 0) * 2 ** 21 + c)).join('');

// null si el texto no es válido (dañado o editado mal): el juego lo ignora y sigue con una isla al azar.
export let decodificar = (t) => {
  if (!/^([\w-]{6}){1,6}$/.test(t)) return null;
  let [semilla, ...tabla] = t.match(/.{6}/g).map((b) => [...b].reduce((v, x) => v * 64 + B64.indexOf(x), 0));
  tabla = tabla.map((v) => {
    let l = Math.floor(v / 2 ** 21);
    return [[l >> 10, (l >> 5) & 31, l & 31].map((c) => String.fromCharCode(65 + c)).join(''), v - l * 2 ** 21];
  });
  return tabla.every(([l]) => /^[A-Z]{3}$/.test(l)) ? { semilla, tabla } : null;
};

// La tabla con un récord nuevo en su lugar, solo los 5 mejores. En un empate gana el que llegó primero.
export let anotar = (tabla, letras, centesimas) =>
  [...tabla, [letras, Math.min(centesimas, TOPE)]].sort((a, b) => a[1] - b[1]).slice(0, 5);

// Desde aquí, lo que se ve (solo corre en el juego, no en los tests).

// La tabla en líneas: "1. CLE 1:23.45".
let lineas = () => TABLA.map(([l, c], i) => i + 1 + '. ' + l + ' ' + formatear(c / 100)).join('\n');

let boton = (padre, texto, accion) => {
  let b = document.createElement('button');
  b.textContent = texto;
  b.style.font = 'inherit';
  b.onclick = accion;
  padre.append(b);
  return b;
};

// Al terminar: el jugador se anota con tres letras al estilo arcade (▲ ▼, sin abrir el teclado
// del celular; en el PC también se pueden escribir, con Enter al final) y recibe el link del
// desafío: el mismo juego, la semilla y la tabla. Después se sigue volando.
let pedirNombre = (centesimas) => {
  let letras = [0, 0, 0], pos = 0, filas = [], panel = document.createElement('div');
  panel.style.cssText = 'position:absolute;bottom:5%;width:100%;display:flex;justify-content:center;align-items:center;gap:3vmin;font:6vmin system-ui;color:white;text-shadow:0 0 1vmin rgba(0,0,0,.6);text-align:center;white-space:pre-line';
  CAJA.append(panel);
  let ver = () => filas.map((f, i) => (f.textContent = String.fromCharCode(65 + letras[i])));
  letras.map((_, i) => {
    let columna = document.createElement('div');
    columna.style.cssText = 'display:flex;flex-direction:column';
    boton(columna, '▲', () => ver((letras[i] = letras[i] > 24 ? 0 : letras[i] + 1)));
    columna.append((filas[i] = document.createElement('b')));
    boton(columna, '▼', () => ver((letras[i] = letras[i] < 1 ? 25 : letras[i] - 1)));
    panel.append(columna);
  });
  ver();
  let teclado = (e) => {
    if (/^[a-z]$/i.test(e.key)) ver((letras[pos] = e.key.toUpperCase().charCodeAt() - 65), (pos = Math.min(pos + 1, 2)));
    if (e.key == 'Enter') listo();
  };
  addEventListener('keydown', teclado);
  let listo = () => {
    removeEventListener('keydown', teclado);
    TABLA = anotar(TABLA, filas.map((f) => f.textContent).join(''), centesimas);
    // El juego tal como llegó (también si una app escapó el # como %23) y los datos nuevos.
    // # y % van como \x23 y \x25 en expresiones regulares: el código del juego no puede llevarlos.
    let [base, juego] = location.href.split(/\x23|\x2523/i), link = base + location.hash[0] + juego + location.hash[0] + codificar(SEMILLA, TABLA);
    panel.style.flexDirection = 'column';
    panel.textContent = lineas() + '\nComparte este link: quien lo abra vuela tu isla y ve tu tiempo';
    let compartir = boton(panel, 'Compartir', async () => {
      try {
        await navigator.share({ url: link }); // el menú de compartir del teléfono
      } catch {
        await navigator.clipboard.writeText(link); // sin ese menú: se copia
        compartir.textContent = 'Link copiado';
      }
    });
    boton(panel, 'Seguir volando', () => panel.remove());
  };
  boton(panel, 'Listo', listo);
};
