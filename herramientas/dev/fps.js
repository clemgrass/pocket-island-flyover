// Solo en desarrollo (npm run construir -- --dev): cuadros por segundo arriba a la izquierda.
// Nunca entra al QR ni cuenta en el peso.
const FPS = document.createElement('b');
FPS.style.cssText = 'position:fixed;padding:8px;color:white;font:20px monospace;text-shadow:0 0 4px black';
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
if (/Headless/.test(navigator.userAgent)) AVISO.onclick();
