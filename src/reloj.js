// El reloj: parte al despegar, sube, y se detiene cuando el último globo revienta.
// Después se sigue volando con el tiempo quieto. Aquí solo la lógica; lo que se ve está en inicio.js.

// m:ss.cc, cortando (no redondeando). El 1e-6 evita que 0,29 × 100 = 28,999… pierda una centésima.
// Sin %: un % seguido de un dígito se confundiría con un escape de la URL.
export let formatear = (s) => {
  let c = Math.floor(s * 100 + 1e-6), m = Math.floor(c / 6000);
  c -= m * 6000; // centésimas dentro del minuto
  return m + ':' + (c < 1e3 ? '0' : '') + (c / 100).toFixed(2);
};

// Segundos en el reloj: 0 antes de despegar; corriendo, desde el despegue; detenido, hasta el final.
export let tiempo = (ahora, inicio, fin) => (inicio == null ? 0 : (fin ?? ahora) - inicio);

// Todos los globos reventados (el cuarto número de cada globo marca si reventó).
export let terminado = (globos) => globos.every((g) => g[3]);
