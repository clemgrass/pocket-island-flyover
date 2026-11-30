# Pocket Island Flyover

**A 3D game about planes and balloons that fits entirely inside a QR code.** Scan it and play: the island, the plane, the balloons and the graphics engine all travel inside the QR. Every scan generates a new island.

[Versión en español](README.md)

<p align="center"><img src="qr.png" alt="The game's QR code: scan it with your phone's camera" width="320"></p>

**Scan it with your phone's camera**, or play in the browser: [pif.clemgrass.workers.dev](https://pif.clemgrass.workers.dev/) (with nothing after the `#` there is no game: the game is the QR's link).

## How to play

- **Phone:** turn it sideways, hold it however feels comfortable and tap the screen. That position becomes the center. Tilt it like a steering wheel to turn, and forward or back to dive or climb.
- **PC:** click to take off; A and D turn, W lowers the nose, S raises it.
- Fly around the island at your own pace and pop the 8 balloons. Tilt hard and the plane does barrel rolls and loops; let go and it levels itself.

## The two numbers

| | |
|---|---|
| **The QR** | 22,617 of 23,644 bits: **96% of a version 40 QR code** (the largest there is), with low error correction. A 3,941-character link. |
| **The reader** | **393 bytes**: the site's only page. |

## Everything else is in this QR

This is the entire page the site serves. It brings nothing of the game: no graphics, no sounds, no helpers.

```html
<!doctype html><meta http-equiv=content-security-policy content="default-src 'none';script-src 'sha256-t3TUMxpEMuqRqOUmI3RKeEoz3dU7K0F3nX80fu6POOY=' 'sha256-EJlxjI9d8laljxxZXuc6WOKB8dZEcxw1CEEz5MNaDfI=' 'sha256-wjYJXuEc2cIX7wMrseJKeo/BAe8udbtMLOY42pRQpNU='"><body><script>s=document.createElement("script");s.text=unescape(location.hash.slice(1)).split("#")[0];document.body.append(s)</script>
```

It takes whatever comes after the link's `#` and runs it. Nothing else.

**Proof there's no trick:**
- **The server never sees the game:** what comes after the `#` is not sent when the page is requested.
- **A single request:** the reader's. After that there are no more connections (check the network tab of the developer tools).
- **The browser guarantees it:** the reader's security policy (CSP) forbids any connection (`default-src 'none'`) and only runs code whose SHA-256 fingerprint is on the list. So the domain only runs official versions: a tampered link doesn't run.
- **Anyone can read the QR** with an app that shows its text and see the whole game in the link.

## How it fits

1. **The game** (WebGL, about 4,700 minified bytes) is compressed with deflate.
2. **The compressed bytes** are written with the 44 characters of the QR's alphanumeric mode (`0-9 A-Z space $*+-./:`), which stores each character in 5.5 bits instead of 8: every 2 bytes take 3 characters, with almost no padding. qrencode mixes modes: the code goes in byte mode and the data in alphanumeric.
3. **A tiny decompressor** travels in front, in the same link: it decodes the characters, decompresses with the browser's `DecompressionStream` and runs the game. The CSP holds two fingerprints per version: the package's and the decompressed game's.
4. **The island doesn't travel:** it comes from a random seed. Five-octave noise terrain, a snowy mountain and a mesh that stretches to the horizon.

The iPhone camera cuts links longer than 4,096 characters, so the build checks that too.

## Tribute

The game is a direct homage to **Island Flyover**, the flying mode in *Wii Sports Resort* (Nintendo), where you fly over an island and pop balloons. What I loved most was that flying felt good. This is my take, built under the constraint of fitting in a QR code. The island, the style and the code are my own; it uses no images, sounds, logos or characters from that game, and it is not affiliated with Nintendo.

## Development

```
npm install            # terser, for minifying
npm test               # tests for the pure logic (node --test)
npm run construir      # builds the QR, measures the two numbers and fails if it doesn't fit
```

Requires Node, `qrencode` and `zbarimg`. The game code is in `src/`, the build in `herramientas/` and the published reader in `sitio/`. How the project is worked on is in [AGENTS.md](AGENTS.md) (Spanish); progress is in [AVANCE.md](AVANCE.md).
