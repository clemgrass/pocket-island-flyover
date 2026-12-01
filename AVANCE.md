# Avance

## Tareas hasta la primera versión

- [x] **Techo.** 2.953 bytes (v40-L); QR de 5 cm o más en el CV. Juego crudo en el `#`.
- [x] **0. El piso.** AGENTS.md, presupuesto, `npm run construir`, repo y PR #1.
- [x] **1. El lector.** Huella vía CSP, sin red, probado en Safari del iPhone. Publicado en `https://pif.clemgrass.workers.dev/` (PR #2).
- [x] **2. La isla.** Terreno por semilla, montaña altísima y dibujo en WebGL1, 60 fps en el iPhone (PR #4).
- [x] **3. El vuelo.** Física, picada, cámara, WASD e inclinación, probado en el iPhone (PR #5).
- [x] **4. El inicio.** Horizontal (girado 90° con la rotación bloqueada), permiso y centro al tocar (tarea 3); despegue suave y sensor negado (tarea 6).
- [x] **5. Los globos.** 16 por isla en caminos que bajan, choque generoso, pop, sombra y contador (PR #6). *En la tarea 8 quedaron 8 globos al azar, sin pop ni sombra.*
- [x] **6. El reloj.** Parte al despegar, se detiene con el último globo, se sigue volando; y la velocidad de la picada se conserva (PR #7). *Cortado en la tarea 8.*
- [x] **7. La tabla y el desafío.** Tres letras, link con semilla y tabla, compartir; control más estable (rama `feat/tabla`). *Cortado en la tarea 8.*
- [x] **8. Achicar y comprimir.** Cabe en un QR v40-L (96 %), escaneado con el iPhone (PR #9).
- [x] **9. README** en español y en inglés: el QR, el enlace para jugar en el PC, GIF, las dos cifras, el lector completo, el homenaje, créditos y licencia MIT.
- [x] **10. itch.io y v1.0.0** (decidido por el autor): página **sin embeber el juego** (lo cool es escanear), con el QR arriba y un enlace para jugar en el PC con WASD, sin descargas: https://cgrassdev.itch.io/pocket-island-flyover (publicada el 2026-12-01). Release v1.0.0 en GitHub con `qr.png` y el link (PR #10 y #11).
- [ ] **11. Prueba a mano** del QR impreso a 5 cm (idealmente con un Android prestado).

## Cifras

| | Bytes | Nota |
|---|---|---|
| QR | 22.617 / 23.644 bits (96 % de un v40-L) | Link de 3.941 caracteres (máximo 4.096) |
| Juego | 4.526 B minificado | Comprimido y en alfanumérico: paquete de 3.906 caracteres |
| Lector | 393 B | 1 versión oficial (2 huellas) |

## Hecho

- **Techo** (`prueba-techo/`): hoja con 25 QR (3 a 8 cm, v10 a v40) y verificador por Tailscale.
  - Solo iPhone, desde el PDF al 100 % en monitor: a 3 cm se lee limpio hasta v20; a 4 cm o más, todo hasta v40.
  - Lo crudo llega completo: la cámara del iPhone escapa caracteres como `%HH` y se recuperan.
  - Capacidad medida (binario, L): v10 271 · v15 520 · v20 858 · v25 1.273 · v30 1.732 · v35 2.303 · v40 2.953.
- **Piso** (PR #1): `herramientas/reglas.mjs` con tests, `herramientas/construir.mjs`, `presupuesto.json`, AGENTS.md y CLAUDE.md.
- **Lector** (PR #2): `herramientas/huella.mjs` con tests; `construir` genera el lector de desarrollo
  (`dist/`) y, con `--oficial`, el publicado (`sitio/index.html`). Probado en Chromium, Firefox y Safari:
  - corre el oficial, también con semilla y con `%23`; el alterado y el vacío quedan en blanco;
  - bloqueados: red y `eval`; permitidos: estilos por CSSOM, WebGL y Web Audio.
- **Deploy**: Workers Builds conectado a `main` (Worker `pif`, build vacío, deploy `npx wrangler@4.166.0 deploy`;
  las ramas corren `wrangler preview`, que exige `"previews": {}`).
- **Isla** (PR #4): ruido de valor en 5 octavas hundido hacia el borde, montaña nevada por semilla,
  malla de 160×160 estirada hasta el horizonte. El build minifica los `glsl\`...\`` y `--dev` agrega
  contador de fps y una página puente con QR.
- **Vuelo** (rama `feat/vuelo`):
  - física: el alabeo hace girar; picada que acelera hasta casi 3 veces; subir frena poco; vuelve sola
    al crucero; rebote que desvía contra las laderas sin frenar; vuelta automática a la isla;
  - escala: avión de 0,012 de ala a ala y crucero de 0,05 (cruzar la isla toma ~30 s): la isla se impone;
  - cámara detrás en la dirección de vuelo, con retraso, acompañando la mitad del alabeo; en picada se
    abre la vista y aparecen líneas de viento;
  - sombra del avión en el suelo y el mar (la mejor pista de distancia);
  - controles: WASD, e inclinación leída en los ejes de la pantalla con centro calibrado al tocar;
  - inicio: pausa con aviso; con la rotación bloqueada, el juego se gira 90° según el lado del sensor;
  - casi atardecer: sol bajo y tibio, sombras frescas, cielo y niebla crema.
- **Globos** (rama `feat/globos`):
  - el avión parte arriba (a la altura de la montaña) y lejos, y ve la isla entera;
  - se generan 24 (tests): un camino principal de 8 que baja desde la partida para recorrerlo en
    picada, dos grupos de 4 con la misma lógica a los lados, y 8 sueltos en los espacios más vacíos
    con altura promedio de media montaña; después la semilla borra 8 al azar y quedan 16;
  - esferas sin hilo, de radio 0,009, que revientan a 0,017; pop sintetizado; sombra; contador;
  - en picada el avión responde y gira más (la curva queda ~40 % más abierta, no 3 veces).
- **Reloj** (rama `feat/reloj`):
  - `reloj.js` (tests): `m:ss.cc` sin redondear; corre desde el despegue hasta el último globo;
  - al terminar, "¡16 globos en …!" por 6 s y se sigue volando con el tiempo quieto (probado en
    tiempo real con Chromium por su protocolo de depuración);
  - despegue suave (los mandos entran en 3 s) y aviso si se niega el sensor;
  - la velocidad se conserva: cruzar en olas toma ~15 s contra ~32 s en recta (simulado);
  - dev: tecla P revienta todos los globos.
- **Tabla y desafío** (rama `feat/tabla`):
  - `tabla.js` (tests): semilla y hasta 5 récords en base64 para URL (6 caracteres cada uno),
    anotar ordenado (5 mejores, empate para el primero), links dañados se ignoran;
  - al ganar, el juego se pausa y aparece una tarjeta al centro: el tiempo, tres letras con ▲ ▼
    (en el PC: A y D eligen, W y S cambian, Enter aprieta), y después la tabla y Compartir
    (menú del teléfono, o copia el link);
  - el desafío vuela la misma isla y el inicio muestra el tiempo a ganar; si cambia el #, recarga;
  - control más estable en el teléfono: sensor suavizado, zona muerta del 10 %, curva cuadrática,
    giro máximo a 35° y picada a 29°;
  - dev: P y el link `?uno` dejan un solo globo; pruebas en tiempo real con Chromium por su
    protocolo de depuración (scripts en el scratchpad).

## Decisiones

- **Techo: 2.953 bytes** (v40, corrección L). En el CV el QR va a 5 cm o más (2026-11-30).
- **Juego crudo en el `#`**, no base64 (33 % más de juego).
- **Huella vía CSP:** `script-src` con el hash de cada versión oficial; el lector no calcula nada.
- **Cloudflare Workers** con static assets, no Pages (lo que recomienda la documentación).
- **Favicon:** el navegador lo pide solo y recibe 404; no se gastan bytes del lector en evitarlo.
- **Estimados ×1,5** antes de anotarlos (los de la isla salieron 2 a 3 veces bajo lo medido).
- **Compresión con `DecompressionStream`** desde un descompresor mínimo en el QR (el lector no descomprime).
  Medido sobre la isla: 2.703 B → 1.468 en deflate → ~1.807 en caracteres seguros para el link.
- **El build puede pasar el techo mientras se desarrolla;** se escribe compacto y se optimiza todo al final.
- **La montaña se queda** (138 B): cada isla tiene una cumbre nevada sobre 0,5, tierra adentro.
- **WebGL1**, no WebGL2 (que exige un `#`). Plano cercano a 0,01 para que los cerros lejanos no parpadeen.
- **Globos en caminos** (decidido por el autor): reemplaza la regla de "costa y tierra adentro" de
  `CONCEPTO.md`. 16 globos; el borrado al azar puede tocar cualquier grupo.
- **Sin ráfagas en la montaña:** se probaron y el autor las sacó.

## Para tareas futuras

- **Cambios del autor para después de la v1:** tenía pendientes algunos sobre el vuelo o el aspecto; preguntarle antes de una v1.1.
- **Sensor negado en iOS:** sin probar en el iPhone; si iOS ya guardó el "no", puede que no vuelva
  a preguntar hasta reabrir Safari.
- **Pruebas con navegador:** los perfiles de Chromium van en el scratchpad y se borran al terminar
  (unos `mktemp -d` en `/tmp` contribuyeron a llenar la cuota de `/tmp` del autor).
- **Tarea 8:** cuidar que achicar no cambie la sensación de vuelo; probar en el iPhone después.
- **v1:** la versión provisoria es oficial solo para probar el deploy. Se saca del lector cuando salga
  la v1; ningún QR la lleva.

## Tarea 8, achicar y comprimir (cerrada, PR #9)

- El QR lleva el juego comprimido: deflate-raw, datos en el **modo alfanumérico** del QR (44
  caracteres, 3 por cada 2 bytes, probado con la cámara del iPhone) y un descompresor con
  `DecompressionStream`. La CSP lleva dos huellas por versión (paquete y juego). El techo se mide
  en bits: cabe en un QR v40-L (23.644 bits).
- Medido por parte (QR comprimido) para decidir con datos, no a ojo.
- Cortes decididos por el autor: brillo del agua, niebla, tabla con link de desafío, sombra de
  los globos (orden de `CONCEPTO.md`); los 8 globos sueltos y el borrado al azar (quedan 16:
  camino de 8 y dos grupos de 4); **todo el texto en pantalla** (el inicio es un velo que se toca;
  quedan solo el reloj y el contador).
- Avance: 266 % → 212 % (alfanumérico) → 165 % (cortes del concepto) → 158 % (generador) →
  153 % (achicar) → 145 % (sin textos) → 123 % (volar tranquilo, sin reloj) → 111 % (sin giro
  de 90°, luz simple, sin despegue suave ni suavizado) → 105 % (detalles) → **100 %: cabe en
  un QR v40-L** (23.591 / 23.644 bits), leído de vuelta idéntico.
- Cambio de alcance (decidido por el autor): el juego es **volar tranquilo y explorar**. Avión más
  chico y lento, sin reloj, 16 globos al azar sobre la isla, solo el contador "n/16".
- Defectos visibles conocidos: sin niebla, el horizonte es una línea dura; con una sola luz, el
  agua muestra vetas del fondo del mar que convergen al horizonte.
- Después (decidido por el autor): 8 globos, sin audio, avión sin límites que se endereza solo
  (con mando fuerte, toneles y loops). **QR: 96 % de un v40-L, link de 3.941 caracteres.**
- La pantalla en blanco al escanear se debía al largo: la cámara del iPhone corta los links de
  más de 4.096 caracteres. Ahora es regla del build.
- Versión oficial publicada en `sitio/index.html` (393 B, 2 huellas; se sacó la provisoria, que
  nunca viajó en un QR). `qr.png` en la raíz es el QR real.

- **Tarea 8 cerrada** (PR #9). El sitio sirve el lector nuevo (393 B, idéntico byte a byte) y el
  autor escaneó `qr.png` con la cámara del iPhone: el juego corre desde el QR real.

## Próximo paso

**La v1.0.0 está publicada** en GitHub (Release) e itch.io. Lo que sigue es la tarea 11: prueba a
mano del QR impreso a 5 cm (idealmente también con un Android). La tarea 7 (link de desafío) ya no
aplica: se cortó.

Si el juego cambia (por ejemplo, los cambios de vuelo y aspecto que el autor dejó para después de
la v1), actualizar las cifras, el lector (`npm run construir -- --oficial`), `qr.png`, el enlace
del PC de los README (es el link del QR con el paquete escapado como `%XX`) y la página de itch.
