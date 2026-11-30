# Concepto: Pocket Island Flyover

Un juego web en 3D donde vuelas un avión sobre una isla generada y revientas globos chocándolos. **El juego entero viaja dentro de un código QR**: lo escaneas y juegas. La isla sale de una semilla y la tabla de récords viaja en el link, así que una partida se comparte como un desafío, sin servidor.

## Por qué existe

El autor ya hizo un juego de 13 KB estilo js13k y lo pasó bien. Esta vez la restricción es más extrema y más llamativa: que el juego quepa en un QR. Quiere que quien lo juegue se pregunte **"¿cómo logró meter tanto en un QR?"**: que sea impresionante en lo técnico **y** muy entretenido.

El QR va en el README de su GitHub, en su página de itch.io y, cuando corresponda, en un CV hecho para un estudio de videojuegos, en la parte de "qué juegos has hecho". Quien lo juega es alguien de un estudio que le dedica uno o dos minutos. **Tiene que funcionar bien a la primera.** El repo es público y de portafolio.

**Inspiración:** el juego de avión de Wii Sports Resort donde se revientan globos. Lo que más le gustaba al autor es que **volar se sentía bien**. Se toma la mecánica (volar y reventar globos chocándolos), como Stardew Valley se inspira en Harvest Moon. No se copia la isla, el estilo, la música, los personajes, los logos ni las imágenes de ese juego.

**El nombre es un homenaje directo, decidido por el autor.** "Island Flyover" es el nombre de esa modalidad en Wii Sports Resort. El README y la página de itch.io lo dicen sin rodeos: es una inspiración directa, hecha con estas restricciones y a la manera del autor. La mención es solo de texto, sin logos ni imágenes de Nintendo. *(Claude advirtió que usar el nombre trae un riesgo de reclamo de propiedad intelectual; el autor lo asumió con la referencia explícita.)*

## Regla número uno

**Volar tiene que sentirse bien.** Si hay que elegir entre bytes y cómo se siente el vuelo, gana el vuelo. Lo que da esa sensación cuesta pocos bytes *(propuesta de Claude, el autor no la objetó)*:
- el avión se inclina al girar y el horizonte lo acompaña;
- la cámara sigue al avión con un poco de retraso, no pegada;
- en picada, además de acelerar, la vista se abre y aparecen líneas de viento.

## Restricciones

- **Peso:** todo el juego cabe en un QR. El techo es **el QR más grande que se escanee a la primera, impreso al tamaño real que tendrá en el CV y también desde un monitor**, aunque sea más chico que el máximo. El máximo teórico es de unos 2.953 bytes en binario (versión 40, corrección L; no verificado: la tabla de qrcode.com no se pudo leer). La versión 40 mide 177 × 177 módulos (https://www.qrcode.com/en/about/version.html). Ojo: en un QR de 3 a 4 cm, una versión 40 tiene módulos de unos 0,2 mm y probablemente no se lea; ahí el techo podría bajar a unos cientos de bytes.
- **Primera tarea del proyecto, antes de escribir el juego:** imprimir QR de varios tamaños de datos al tamaño real del CV y escanearlos con un iPhone y un Android, con la app de cámara de cada uno. El techo sale de esa prueba. Si el QR no alcanza a ese tamaño, una salida es que en el CV vaya más grande (por ejemplo de 6 a 8 cm), como el elemento visual de esa sección.
- **Dos cifras públicas:** los bytes del QR y los bytes del lector que vive en el sitio. Se miden en cada cambio y van en el README.
- **Presupuesto antes que código:** cada parte tiene su peso estimado antes de escribirse, y se compara con lo medido. Si no alcanza, el autor está dispuesto a inventar una forma de compresión: es parte de la gracia.
- **Compresión solo dentro del QR (decidido por el autor):** el código puede llevar su propio descompresor y descomprimirse solo al correr, siempre que el descompresor también venga en el QR. Su peso cuenta en el presupuesto. El lector nunca descomprime.
- **Nada externo:** ningún archivo de imagen ni de audio, ninguna librería ni recurso de otro servidor. Todo se genera con código.
- **Plataforma:** web estática. Repo público en GitHub conectado a Cloudflare, gratis. Sin servidor ni backend. HTTPS, que la inclinación del teléfono exige.
- **Aparatos:** el celular es lo principal y el que más limita, porque casi todos llegan escaneando. También tiene que andar en el PC, desde GitHub o itch.io.

## Qué lleva el QR (opción B, elegida por el autor)

El QR trae un link: `https://<sitio>/#<juego>`. El sitio solo tiene un **lector mínimo** que abre lo que viene después del `#`. Escaneas y juegas. Lo que va después del `#` nunca llega al servidor.

**Qué hace el lector (decidido por el autor):** **solo ejecuta**, sin descomprimir. Es genérico: no trae nada del juego (ni ayudas de WebGL ni de audio). Además **verifica la huella (hash) del código** y solo ejecuta las versiones oficiales, para que nadie arme un link al dominio del autor que corra otro código, por ejemplo una página falsa con su nombre. Cada versión nueva del juego agrega su huella al lector, así los links viejos siguen funcionando. La huella cuesta bytes en el lector, no en el QR.

**El lector es un espacio vacío, llevado al extremo (decidido por el autor).** La página no aporta nada al juego: ni ayudas, ni contenido, ni estilos que el juego use. Si trajera algo que apoya, la experiencia perdería su sentido. Solo ofrece un espacio seguro donde corre el código del QR, y se minimiza todo lo posible. Sin nada después del `#`, la página no muestra nada.
- **Verificar la huella no cuenta como apoyo:** usa una función del navegador y no agrega nada del juego.
- **Pruebas públicas de que no hay trampa:**
  - **El servidor nunca ve el juego:** lo que va después del `#` no se envía al pedir la página.
  - **Una sola petición:** la del lector. Después no hay ninguna conexión más, y se comprueba en la pestaña de red de las DevTools.
  - **El navegador lo garantiza:** el lector declara una política de seguridad (CSP) que le prohíbe conectarse a cualquier cosa, y queda escrita en su código fuente. Quien construye verifica que la CSP sea compatible con ejecutar el código y con verificar la huella.
  - **El lector es público:** está en el repo, y el sitio se publica desde ese repo. El README lo muestra completo, con su peso, y dice "todo lo demás está en este QR".
  - **Cualquiera puede leer el QR** con una app que muestre texto y ver el juego entero en el link.
- **Opcional, para puristas:** el lector se puede descargar como archivo y abrir en el PC sin internet, con el juego en el `#`.
- **No hay forma segura de evitar el sitio:** los navegadores bloquean los links `data:`, y los links `javascript:` no se abren desde un lector de QR (esto último no verificado). Es a propósito: un QR que ejecuta código sin mostrar un dominio es lo que usaría un estafador.

- No sirve meter el HTML entero en el QR: "top-level navigation to `data:` URLs is blocked in all modern browsers" (https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/data). Al escanearlo, el celular mostraría texto, no un juego.
- **Codificación:** el código puede ir crudo en el `#` (caben casi todos los bytes del QR, pero hay que probar que los lectores de QR acepten espacios y comillas en un link) o en base64 para URL (ocupa 4/3 y quedan unos 2.200 bytes de juego). Lo decide quien construye, probando.
- **Sin compresión en el lector (decidido por el autor):** "es más puro y más difícil". El lector no usa `DecompressionStream` (https://developer.mozilla.org/en-US/docs/Web/API/DecompressionStream) ni ninguna otra descompresión. Todo lo que el juego trae, lo trae tal cual.

## Cómo se juega

- **Vuelo libre.** El avión va a velocidad constante, salvo en picada, donde acelera. Al nivelar vuelve de a poco a la velocidad de crucero *(lo de volver de a poco lo propuso Claude)*.
- **Globos:** chocarlos los revienta, con un **pop sintetizado**. El generador lee el terreno y los pone donde la ruta es entretenida de volar: entre cerros, sobre valles, a lo largo de la costa. No quedan dentro de un cerro ni al azar en medio del mar. Son más fáciles de chocar de lo que parecen y tienen sombra en el suelo, para calcular la distancia en 3D *(propuesta de Claude)*.
- **El reloj** parte al despegar y sube. Cuando revientas el último globo, **se detiene**, aparece tu tiempo y puedes **seguir volando** lo que quieras.
- **Sin game over.** Si chocas con el terreno, el avión rebota o reaparece arriba y sigue *(propuesta de Claude, en la opción que el autor eligió)*. El reloj no se detiene por un choque.

## El inicio

Es un poco más lento a propósito, para que el jugador quede bien ubicado:
1. **Poner el teléfono en horizontal.** El juego lo pide.
2. **Calibración:** "sostén el teléfono como te acomode y toca la pantalla". **Esa posición es el centro**, y la inclinación se mide desde ahí, no desde la vertical perfecta. El mismo toque pide el permiso del sensor en iPhone: `requestPermission()` "requires transient activation, meaning that it must be triggered by a UI event such as a button click", y solo funciona en HTTPS (https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static).
3. **Despegue suave:** los primeros segundos el avión vuela recto y tranquilo, para que el jugador sienta cómo responde.

**Si el sensor no está o el permiso se niega** *(decisión de Claude)*: el juego dice que hay que permitir el sensor y deja reintentar. Un control táctil de respaldo entra solo si sobran bytes (ver "Si los bytes no alcanzan").

**El giro de pantalla:** al inclinar el teléfono, la página puede rotar sola si la rotación no está bloqueada. Lo ideal es que el juego aguante ese giro. Si no se puede, las instrucciones del inicio piden bloquear la rotación. Bloquearla desde la página no es una salida segura: `screen.orientation.lock()` suele exigir pantalla completa y no es Baseline (https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock). Si funciona en Safari de iOS: no verificado.

## Controles

- **Celular:** inclinar el teléfono, en horizontal.
- **PC:** WASD maneja el avión. El mapeo exacto lo decide quien construye. *Propuesta de Claude:* A y D inclinan y giran; W baja la nariz (picada) y S la sube, como una palanca de avión.

## El dibujo

**Prioridad: lo que se vea mejor y dé la mejor experiencia.** No hace falta partir de cero.
- **Primero WebGL:** 60 cuadros por segundo, niebla en la distancia, luz del sol sobre los cerros y agua que brilla. Dibujar el terreno con una malla o calcularlo dentro del shader lo decide quien construye. El criterio: que se vea mejor y se mantenga fluido en un celular de gama media.
- **Plan B, solo si WebGL no cabe en el QR:** un renderer propio de tipo *voxel space* (por cada columna de la pantalla se recorre el mapa de alturas de adelante hacia atrás). Es muy corto y está hecho para volar sobre terreno. Simula la inclinación rotando la imagen, y los globos van como círculos que se ocultan detrás de lo ya pintado en cada columna.
- La isla y su aspecto (colores, arena, pasto, roca, nieve, mar) salen de la misma semilla. La isla es propia, no la del juego que inspira.

## El sonido

- Se puede jugar en silencio. El sonido no da pistas obligatorias.
- El **pop** de los globos es sintetizado, con Web Audio.
- Un buen sonido ambiente (viento, motor) suma si los bytes alcanzan.

## El link: semilla y tabla de récords

- **Cada escaneo es una isla nueva, al azar.** El QR no trae semilla: el juego elige una al abrirse. Así cada persona que escanea vuela una isla distinta. Los tiempos se comparan solo a través del link del desafío, que sí lleva la semilla.
- **Al terminar:** el jugador se anota en la tabla con **tres letras al estilo arcade**, para no abrir el teclado del celular *(propuesta de Claude)*. El juego explica en una línea cómo se comparte, genera el link del desafío con la semilla y la tabla, y después **se sigue volando**.
- **El link del desafío** lleva el juego, la semilla y la tabla. Cada récord pesa unos 6 bytes (tres letras y el tiempo). Quien lo abre ve la tabla y el tiempo que tiene que ganar.
- **Pesa lo mismo que el QR** (unos 3 KB), porque lleva el juego. Hay que probar en la práctica que pasa bien por WhatsApp y otros chats (no verificado).
- **Compartir:** en el celular sirve el menú de compartir del sistema (`navigator.share`, que exige un toque y HTTPS y no es Baseline: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share). Si no está, se copia el link. Lo decide quien construye.
- **Trampas en la tabla: se aceptan.** Es una tabla de bar: cualquiera puede editar la tabla del link y anotarse un tiempo falso. Una suma de verificación contra la edición casual es opcional y la decide quien construye según los bytes. Esto es distinto de la huella del código: el lector igual se niega a correr un juego alterado.

## Si los bytes no alcanzan

Se corta en este orden, de lo primero a lo último *(propuesta de Claude, aprobada por el autor)*:
1. el sonido ambiente;
2. el control táctil de respaldo;
3. el agua que brilla;
4. la niebla;
5. la tabla de récords con link de desafío (queda el tiempo solo);
6. la sombra de los globos.

**Nunca se cortan:** el vuelo y cómo se siente, la isla generada, los globos, el pop, el reloj y la calibración.

## Dónde vive

- **Sitio:** el subdominio gratis de Cloudflare *(decisión de Claude: cuesta 20 a 30 bytes más que un dominio corto, alrededor del 1 % del QR; un dominio propio queda como opción)*.
- **itch.io** *(decisión de Claude)*: en el PC, el juego va empaquetado como HTML y se juega con WASD. En el celular, la página manda al link del sitio, porque dentro del marco de itch.io el sensor y la pantalla completa pueden quedar bloqueados.

## Metas, no-metas y anti-metas

- **Metas:** que volar se sienta bien; que quien juega se pregunte cómo cupo todo en un QR; que funcione a la primera, escaneando o con un clic; que se entienda sin instrucciones de juego (vuela y revienta globos); que el peso sea una cifra pública.
- **No-metas para la primera versión:** el fantasma (ver V2); verificar los récords; que el juego genere un QR.
- **Anti-metas:** un clon (la isla, el estilo, la música, los personajes, los logos o las imágenes de Wii Sports Resort); un game over que corte el vuelo; que haga falta sonido para jugar; recursos externos, librerías o servidor; un QR que cueste escanear; que el dominio del autor ejecute código que no es suyo; que la página del lector aporte cualquier cosa al juego.

## V2 posible: el fantasma

El link del desafío lleva el vuelo grabado de quien va primero: un avión transparente vuela su ruta junto a ti, y su tiempo se verifica volviendo a correr el vuelo. Graba solo las entradas (la inclinación en cada instante), no las posiciones. Pesaría unos 1,5 KB más por vuelo de dos minutos (estimación de Claude). El riesgo: la física tiene que dar exactamente lo mismo en todos los teléfonos, y funciones como `Math.sin` pueden variar entre navegadores (no verificado). Solo si al autor le interesa después de la primera versión.

## Caminos considerados

- **El juego:** salió de tres rondas. La primera lluvia (19 ideas) llevó a un laberinto 3D de miedo con niveles por semilla y una IA que persigue. Se descartó porque el miedo depende mucho del audio y la primera persona no se siente natural en el celular. La segunda ronda (13 ideas pensadas para el dedo) dejó claro que el celular es lo que más limita. En la tercera (16 ideas, con 3D y mundo generado obligatorios), el autor eligió el avión y los globos.
- **Mezclar con las reglas de la Nokia 3310 Jam** (84×48, dos colores, un canal de sonido): el autor lo descartó y se quedó solo con la restricción del QR.
- **Qué lleva el QR:** (A) el HTML entero, que no se juega al escanearlo; (B) el link con el juego en el `#` y un lector mínimo, elegida; (C) una consola en el sitio con cartuchos en QR, que diluye el desafío.
- **Cómo dibujar:** (A) voxel space propio; (B) rasterizador de triángulos propio; (C) WebGL. El autor priorizó el aspecto y la experiencia: WebGL primero y voxel space como plan B.
- **La partida:** contrarreloj, tiempo fijo o vuelo libre con meta suave. Ganó el vuelo libre con un reloj que se detiene al reventar el último globo.
- **Trampas:** tabla de bar (elegida, al autor le da lo mismo), fantasma verificado (V2) o las dos en etapas.
- **El lector:** (A) solo ejecuta, elegida al final; (B) descomprime y ejecuta, elegida primero y descartada después porque "sin comprimir es más puro y más difícil"; (C) además trae ayudas de WebGL y audio, que le quita mérito al QR. Se le sumó la huella del código, elegida por el autor.
- **La isla al escanear:** primero Claude la dejó fija, por leer mal una frase sin coma. El autor lo corrigió: es al azar.
- **No alojar nada:** el autor preguntó si se podía jugar sin ningún sitio, para que no hubiera trampa posible. No hay forma segura, así que el sitio queda como un espacio vacío, mínimo y comprobable. Se descartó también la "vitrina" (mostrar el QR y el lector al abrir el sitio sin juego), porque la página no debe mostrar nada más.
- **El nombre:** Claude propuso evitar "Island Flyover" y usar algo como "Pocket Island". El autor prefirió "Pocket Island Flyover" como homenaje explícito, reconocido en el README y en itch.io.

## Lo que queda para quien construye

- El idioma de la interfaz. *Propuesta de Claude:* inglés y casi sin texto, como en el juego anterior, pensando en itch.io.
- La sintaxis del link (dónde termina el código y empiezan la semilla y la tabla), el orden de los bits de la tabla y el máximo de récords.
- Código crudo o en base64, con el cálculo de bytes escrito antes.
- Cómo guarda el lector las huellas de las versiones oficiales.
- Malla o shader para el terreno, y el plan B si WebGL no cabe.
- Las curvas de sensibilidad de la inclinación, el mapeo de WASD y cuánto acelera la picada.
- Cuántos globos tiene la isla, de qué tamaño es y qué pasa al salir de ella. *Propuesta de Claude:* una isla con mar alrededor, y al alejarse el avión gira suave de vuelta.
- Qué pasa exactamente al chocar con el terreno (rebote o reaparecer).
- El aspecto: colores, el avión, los globos y la interfaz del reloj y de la tabla.
- El sonido ambiente, si cabe.
- El presupuesto de bytes por parte.
- Las herramientas para minificar, medir y generar el QR, con versiones verificadas en la documentación oficial.
