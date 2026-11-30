# Avance

## Tareas hasta la primera versión

- [x] **Techo.** 2.953 bytes (v40-L); QR de 5 cm o más en el CV. Juego crudo en el `#`.
- [x] **0. El piso.** AGENTS.md, presupuesto, `npm run construir`, repo y PR #1.
- [ ] **1. El lector.** Ejecutar el `#`, huella vía CSP, sin red, probado en Safari del iPhone. Termina con el deploy en Cloudflare (Workers) y el prefijo real en `presupuesto.json`.
- [ ] **2. La isla.** Semilla al azar, terreno y dibujo en WebGL (plan B: voxel space).
- [ ] **3. El vuelo.** Física, picada, cámara, WASD e inclinación, probado en el iPhone.
- [ ] **4. El inicio.** Horizontal, calibración, permiso del sensor, despegue suave y giro de pantalla.
- [ ] **5. Los globos.** Ubicación, choque, pop y sombra.
- [ ] **6. El reloj.** Parte al despegar, se detiene con el último globo, se sigue volando.
- [ ] **7. La tabla y el desafío.** Tres letras, link con semilla y tabla, compartir.
- [ ] **8. La compresión propia**, solo si hace falta.
- [ ] **9. README** en español y en inglés: las dos cifras, el lector completo y el homenaje.
- [ ] **10. itch.io.** El juego en el PC y el link al sitio en el celular.
- [ ] **11. Prueba a mano** del QR impreso y del link de desafío en las apps (idealmente con un Android prestado).

## Hecho

- **Techo** (`prueba-techo/`): hoja con 25 QR (3 a 8 cm, v10 a v40) y verificador por Tailscale.
  - Solo iPhone, desde el PDF al 100 % en monitor: a 3 cm se lee limpio hasta v20; a 4 cm o más, todo hasta v40.
  - Lo crudo llega completo: la cámara del iPhone escapa caracteres como `%HH` y se recuperan.
  - Capacidad medida (binario, L): v10 271 · v15 520 · v20 858 · v25 1.273 · v30 1.732 · v35 2.303 · v40 2.953.
- **Piso** (rama `chore/piso`): `herramientas/reglas.mjs` con tests, `herramientas/construir.mjs`, `presupuesto.json`, AGENTS.md y CLAUDE.md.

## Decisiones

- **Techo: 2.953 bytes** (v40, corrección L). En el CV el QR va a 5 cm o más (2026-11-30).
- **Juego crudo en el `#`**, no base64 (33 % más de juego).
- **Huella vía CSP:** `script-src` con el hash de cada versión oficial. Probado en Chromium y Firefox; Safari se prueba en la tarea 1.
- **Cloudflare Workers** con static assets, no Pages (lo que recomienda la documentación).
- El sitio en `presupuesto.json` es provisorio (35 bytes de prefijo) hasta el deploy.

- **Lector** (rama `feat/lector`): `herramientas/huella.mjs` con tests; `construir` genera el lector de
  desarrollo (`dist/`) y, con `--oficial`, el publicado (`sitio/index.html`, 339 B; estimado 340).
  `wrangler.jsonc` para el Worker `pif`. Probado en Chromium, Firefox y Safari del iPhone:
  - corre el oficial, también con semilla y con `%23`; el alterado y el vacío quedan en blanco;
  - bloqueados: red y `eval`; permitidos: estilos por CSSOM, WebGL y Web Audio.

## Para tareas futuras

- **Tarea 7:** si el link de desafío se abre en una pestaña donde ya está el juego, Safari solo cambia
  el `#` y no recarga (pasó en la prueba del lector). El juego tiene que escuchar `hashchange`.
- **Tarea 2:** el juego pone sus propios estilos por CSSOM (la CSP bloquea `<style>` y atributos
  `style`), su `<meta viewport>` si lo necesita y su `document.title`; el lector no aporta nada.
- **Tarea 9 o v1:** la versión provisoria (`src/arranque.js`) es oficial solo para probar el deploy.
  Se saca del lector cuando salga la v1; ningún QR la lleva.

## Próximo paso

Mergear el PR de `feat/lector`. Después el autor conecta el repo en Cloudflare (Worker `pif`,
build vacío, deploy `npx wrangler@4.166.0 deploy`, rama `main`) y se verifica el sitio en vivo
con un QR de `https://pif.clemgrass.workers.dev/`.
