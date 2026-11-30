# AGENTS.md

Pocket Island Flyover: juego web 3D que cabe entero en un QR. El concepto está en `CONCEPTO.md` y no se reabre. Si ves una mejora grande, detente y explica beneficios, costos y desventajas.

## Cómo trabajamos

- Español de Chile, tuteo, nunca voseo. Oraciones cortas, lo importante primero.
- Interfaz, código, comentarios y README en español; además `README.en.md` en inglés.
- Una tarea a la vez (lista en `AVANCE.md`). Al terminar: evidencia (comando y salida, capturas o video) y esperar aprobación. Un plan aprobado no aprueba el código.
- Dudas menores: decide y cuéntalo. Grandes: pregunta con una recomendación.
- Editar con las herramientas de edición, no con scripts de shell.
- Instalar lo hace el autor: dale el comando listo con `!` adelante. Versiones exactas, verificadas en la documentación oficial y con 7 días o más de publicadas. Mientras menos herramientas, mejor.
- Git: nunca en `main`; rama y PR. Conventional Commits, tipo en inglés y descripción en español. Push al final de la tarea, después de verificar. Mostrar título y cuerpo del PR antes de crearlo.
- `AVANCE.md` al día: lo hecho y el próximo paso concreto.

## Lo que el código no dice

- **Volar tiene que sentirse bien.** Entre bytes y sensación de vuelo, gana el vuelo.
- **Techo del QR: un v40-L lleno** (23.644 bits; 2.953 bytes si todo fuera modo byte), medido en la tarea 1 con iPhone desde un monitor. En el CV el QR va a 5 cm o más. Android sin probar.
- **El link no pasa los 4.096 caracteres:** la cámara del iPhone corta los más largos (uno de 4.118 abría en blanco). `construir` lo revisa.
- **Cómo va el juego en el QR:** comprimido con deflate-raw, los datos en el modo alfanumérico del QR (44 caracteres, 3 por cada 2 bytes) y un descompresor mínimo en modo byte (lo caro: cada carácter suyo cuenta). El juego descomprimido no pasa por la URL: puede llevar `#` y `%`; las reglas de caracteres aplican solo al paquete.
- **Alcance actual (decidido por el autor):** volar tranquilo y explorar. 8 globos al azar y un contador; sin reloj, tabla, desafío, textos ni audio. El avión se endereza solo y con mando fuerte hace toneles y loops. Lo cortado y su orden está en `AVANCE.md`.
- Todo el juego viaja en el QR, incluido cualquier descompresor. El lector (`sitio/index.html`) solo deshace los escapes de la URL y crea el script; la CSP verifica la huella. Nunca descomprime ni aporta nada al juego.
- **Compresión (decidido por el autor, 2026-11-30):** el juego puede llevar en el QR un descompresor mínimo que use `DecompressionStream` del navegador. El lector sigue sin descomprimir. La huella del código descomprimido también va en la CSP, así no hace falta `'unsafe-eval'`.
- **Mientras se desarrolla, el build puede pasar el techo** (decidido por el autor): el código se escribe lo más compacto posible, la cifra va en la evidencia de cada tarea sin detenerse a discutirla, y se achica y comprime todo al final. La versión publicada siempre cabe.
- Siempre dos cifras: bytes del QR y bytes del lector. `npm run construir` las mide y falla si el QR pasa el techo.
- Antes de escribir una parte, anota su peso estimado en `presupuesto.json`; después, el medido. Si se pasa, avisa antes de seguir. Si no cabe, se corta en el orden de `CONCEPTO.md`.
- **Todo estimado se multiplica por 1,5** antes de anotarlo: mejor estimar hacia arriba. En la isla los estimados salieron 2 a 3 veces bajo lo medido. Si se puede, mide un prototipo mínimo antes de estimar.
- El juego no tiene dependencias. Las herramientas de build no cuentan en el peso.
- El paquete (lo que va en el `#`) es ASCII imprimible: sin `#`, sin saltos de línea, y nunca `%` seguido de un hexadecimal o de `u`. `construir` lo revisa.
- Link del QR: `https://<sitio>/#<paquete>`. Cada versión oficial suma dos huellas a la CSP del lector (paquete y juego).
- TDD (`npm test`, con `node --test`) para la lógica pura: semilla y terreno, ubicación de los globos, reloj, link (semilla y tabla) y huella del lector. Los tests no viajan en el QR. El dibujo y el vuelo se prueban en el navegador y en el iPhone.
- Probar en el celular: `npm run servir` y `tailscale serve --bg 8123`, y abrir `https://<máquina>.<tailnet>.ts.net/` (HTTPS, que exige el sensor). Apagar con `tailscale serve --https=443 off`.

## Herramientas

- Node 26: corre el build y los tests, sin instalar nada más.
- terser 5.51.4: minifica; es lo único que se instala.
- qrencode 4.1.1: genera el QR (del sistema).
- zbarimg 0.23.95: lee el QR de vuelta para verificar que salió idéntico (del sistema).
- python3 `http.server`: servidor local, ya instalado.
- Tailscale: HTTPS al celular sin publicar nada.
