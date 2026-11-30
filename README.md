# Pocket Island Flyover

**Un juego 3D de aviones y globos que cabe entero en un código QR.** Lo escaneas y juegas: la isla, el avión, los globos y el motor gráfico viajan adentro del QR. Cada escaneo genera una isla nueva.

[English version](README.en.md)

<p align="center"><img src="qr.png" alt="El QR del juego: escanéalo con la cámara del teléfono" width="320"></p>

**Escanéalo con la cámara del teléfono**, o juega en el navegador: [pif.clemgrass.workers.dev](https://pif.clemgrass.workers.dev/) (sin nada después del `#` no hay juego: el juego es el link del QR).

## Cómo se juega

- **Teléfono:** ponlo de lado, sostenlo como te acomode y toca la pantalla. Esa posición es el centro. Inclínalo como un volante para girar y hacia adelante o atrás para bajar o subir.
- **PC:** clic para despegar; A y D giran, W baja la nariz, S la sube.
- Vuela tranquilo por la isla y revienta los 8 globos. Inclinando fuerte, el avión hace toneles y loops; al soltar, se endereza solo.

## Las dos cifras

| | |
|---|---|
| **El QR** | 22.617 de 23.644 bits: **el 96 % de un QR versión 40** (el más grande que existe), con corrección de errores baja. Link de 3.941 caracteres. |
| **El lector** | **393 bytes**: la única página del sitio. |

## Todo lo demás está en este QR

Esta es la página entera que sirve el sitio. No trae nada del juego: ni gráficos, ni sonidos, ni ayudas.

```html
<!doctype html><meta http-equiv=content-security-policy content="default-src 'none';script-src 'sha256-t3TUMxpEMuqRqOUmI3RKeEoz3dU7K0F3nX80fu6POOY=' 'sha256-EJlxjI9d8laljxxZXuc6WOKB8dZEcxw1CEEz5MNaDfI=' 'sha256-wjYJXuEc2cIX7wMrseJKeo/BAe8udbtMLOY42pRQpNU='"><body><script>s=document.createElement("script");s.text=unescape(location.hash.slice(1)).split("#")[0];document.body.append(s)</script>
```

Toma lo que viene después del `#` del link y lo ejecuta. Nada más.

**Pruebas de que no hay trampa:**
- **El servidor nunca ve el juego:** lo que va después del `#` no se envía al pedir la página.
- **Una sola petición:** la del lector. Después no hay ninguna conexión más (se ve en la pestaña de red de las herramientas de desarrollo).
- **El navegador lo garantiza:** la política de seguridad (CSP) del lector prohíbe cualquier conexión (`default-src 'none'`) y solo deja correr código cuya huella SHA-256 esté en la lista. Así el dominio solo ejecuta las versiones oficiales: un link alterado no corre.
- **Cualquiera puede leer el QR** con una app que muestre el texto y ver el juego entero en el link.

## Cómo cabe

1. **El juego** (WebGL, unos 4.700 bytes minificados) se comprime con deflate.
2. **Los bytes comprimidos** se escriben con los 44 caracteres del modo alfanumérico del QR (`0-9 A-Z espacio $*+-./:`), que guarda cada carácter en 5,5 bits en vez de 8: cada 2 bytes ocupan 3 caracteres, casi sin relleno. qrencode mezcla los modos: el código va en modo byte y los datos, en alfanumérico.
3. **Un descompresor mínimo** viaja adelante, en el mismo link: decodifica los caracteres, descomprime con `DecompressionStream` del navegador y ejecuta el juego. La CSP lleva dos huellas por versión: la del paquete y la del juego descomprimido.
4. **La isla no viaja:** sale de una semilla al azar. Terreno por ruido en cinco octavas, una montaña nevada y una malla que se estira hasta el horizonte.

La cámara del iPhone corta los links de más de 4.096 caracteres, así que el build revisa también eso.

## Homenaje

El juego es una inspiración directa en **Island Flyover**, la modalidad de vuelo de *Wii Sports Resort* (Nintendo), donde se vuela sobre una isla y se revientan globos. Lo que más me gustaba es que volar se sentía bien. Esta es mi versión, hecha con la restricción de caber en un QR. La isla, el estilo y el código son propios; no usa imágenes, sonidos, logos ni personajes de ese juego, y no tiene relación con Nintendo.

## Desarrollo

```
npm install            # terser, para minificar
npm test               # tests de la lógica pura (node --test)
npm run construir      # arma el QR, mide las dos cifras y falla si no cabe
```

Necesita Node, `qrencode` y `zbarimg`. El código del juego está en `src/`, el build en `herramientas/` y el lector publicado en `sitio/`. Cómo se trabaja está en [AGENTS.md](AGENTS.md); el avance, en [AVANCE.md](AVANCE.md).
