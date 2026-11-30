// Solo en desarrollo (npm run construir -- --dev): cuadros por segundo arriba a la izquierda.
// Nunca entra al QR ni cuenta en el peso.
const FPS = document.createElement('b');
FPS.style.cssText = 'position:fixed;bottom:0;padding:8px;color:white;font:20px monospace;text-shadow:0 0 4px black';
document.body.append(FPS);
let fpsCuadros = 0;
let fpsDesde = 0;
const fpsContar = (t) => {
  requestAnimationFrame(fpsContar);
  fpsCuadros++;
  if (t - fpsDesde > 1e3) {
    FPS.textContent = Math.round((fpsCuadros * 1e3) / (t - fpsDesde)) + ' fps';
    fpsCuadros = 0;
    fpsDesde = t;
  }
};
requestAnimationFrame(fpsContar);
// En el navegador automatizado de las capturas (Chromium headless) despega solo, sin el aviso.
// Con una ventana de 1001 de ancho, además revienta todos los globos a los 2 s (para ver el final).
// Con 1002, no despega solo (para leer el aviso del inicio).
// Para las pruebas automáticas: revienta todos los globos (window.reventarTodos()).
window.reventarTodos = () => GLOBOS.map((g) => (g[3] = 1));
if (/Headless/.test(navigator.userAgent) && innerWidth != 1002) {
  AVISO.onclick();
  if (innerWidth == 1001) setTimeout(reventarTodos, 2e3);
}
// Queda 1 globo (el primero que queda del camino principal), para probar el final de verdad:
// en el PC con la tecla P; en el teléfono, con el link ?uno de la página puente (dev.html).
let dejarUno = () => GLOBOS.map((g, i) => i && (g[3] = 1));
addEventListener('keydown', (e) => e.code == 'KeyP' && dejarUno());
if (location.search == '?uno') dejarUno();
