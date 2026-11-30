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

let boton = (padre, texto, accion) =>
  (elemento(padre, 'button', 'font:inherit;color:inherit;background:#fff3;border:0;border-radius:2vmin;padding:1vmin 3vmin;margin:1vmin', texto).onclick = accion) &&
  padre.lastChild;

// Al terminar, una tarjeta al centro: el tiempo, tres letras al estilo arcade (sin abrir el
// teclado del celular) y "Listo"; después la tabla y el link del desafío (el mismo juego, la
// semilla y la tabla). Mientras está abierta, el juego queda en pausa (no se dibuja: en el
// teléfono, dibujar detrás de la tarjeta la hacía lenta). En el teléfono se toca; en el PC,
// A y D eligen la opción, W y S cambian la letra y Enter aprieta.
let pedirNombre = (centesimas) => {
  PAUSA = 1;
  let letras = [0, 0, 0], filas = [], sel = 0, opciones;
  let tarjeta = elemento(CAJA, 'div', 'position:absolute;inset:0;margin:auto;width:fit-content;height:fit-content;padding:3vmin 6vmin;border-radius:3vmin;background:#0008');
  let titulo = () => elemento(tarjeta, 'div', 'font-size:7vmin;font-weight:700', '¡' + GLOBOS.length + ' globos en ' + formatear(centesimas / 100) + '!');
  let marcar = () => opciones.map((o, i) => (o.style.outline = i == sel && !TACTIL ? '.6vmin solid' : ''));
  let cambiar = (i, d) => {
    letras[i] += d;
    letras[i] = letras[i] < 0 ? 25 : letras[i] > 25 ? 0 : letras[i];
    filas[i].textContent = String.fromCharCode(65 + letras[i]);
  };
  let teclado = (e) => {
    let k = e.code, letra = opciones.length > 2 && sel < 3;
    if (k == 'KeyA') sel = Math.max(0, sel - 1);
    if (k == 'KeyD') sel = Math.min(opciones.length - 1, sel + 1);
    if (letra && (k == 'KeyW' || k == 'KeyS')) cambiar(sel, k == 'KeyW' ? 1 : -1);
    if (k == 'Enter') letra ? sel++ : opciones[sel].click(); // en una letra, Enter pasa a la siguiente
    marcar();
  };
  addEventListener('keydown', teclado);

  let listo = () => {
    TABLA = anotar(TABLA, letras.map((l) => String.fromCharCode(65 + l)).join(''), centesimas);
    // El juego tal como llegó (también si una app escapó el # como %23) y los datos nuevos.
    let [base, juego] = location.href.split(/#|%23/i), link = base + '#' + juego + '#' + codificar(SEMILLA, TABLA);
    tarjeta.textContent = '';
    titulo();
    elemento(tarjeta, 'div', '', lineas());
    elemento(tarjeta, 'div', 'font-size:3.5vmin;margin:2vmin', 'Comparte este link: quien lo abra vuela tu isla y ve tu tiempo');
    let compartir = boton(tarjeta, 'Compartir', async () => {
      try {
        await navigator.share({ url: link }); // el menú de compartir del teléfono
      } catch {
        await navigator.clipboard.writeText(link); // sin ese menú: se copia
        compartir.textContent = 'Link copiado';
      }
    });
    opciones = [compartir, boton(tarjeta, 'Seguir volando', () => {
      removeEventListener('keydown', teclado);
      tarjeta.remove();
      PAUSA = 0;
    })];
    sel = 0;
    marcar();
  };

  // Primera vista: el tiempo y las tres letras, cada una con ▲ y ▼ en columna.
  titulo();
  elemento(tarjeta, 'div', '', 'Tu nombre');
  let fila = elemento(tarjeta, 'div', '');
  letras.map((_, i) => {
    let columna = elemento(fila, 'div', 'display:inline-flex;flex-direction:column;margin:0 1vmin');
    boton(columna, '▲', () => cambiar(i, 1));
    filas[i] = elemento(columna, 'b', 'font-size:10vmin');
    boton(columna, '▼', () => cambiar(i, -1));
    cambiar(i, 0);
  });
  opciones = [...fila.children, boton(tarjeta, 'Listo', listo)];
  marcar();
};
