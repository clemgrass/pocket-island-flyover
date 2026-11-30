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
if (/Headless/.test(navigator.userAgent) && innerWidth != 1002) {
  AVISO.onclick();
  if (innerWidth == 1001) setTimeout(() => GLOBOS.map((g) => (g[3] = 1)), 2e3);
}
// Tecla P: revienta todos los globos, para probar el final sin jugar la partida entera.
addEventListener('keydown', (e) => e.code == 'KeyP' && GLOBOS.map((g) => (g[3] = 1)));
