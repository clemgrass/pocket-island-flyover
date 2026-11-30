// Los shaders. Se escriben legibles y el build los minifica (glsl`...`).
// Nombres de una letra porque viajan tal cual en el QR.

// Vértices. p: posición; n: normal; c: cámara (xyz) y ancho/alto (w); a: rumbo, cabeceo, alabeo y zoom.
let VERTICES = glsl`
  attribute vec3 p, n;
  uniform vec4 c, a;
  varying vec3 P, N;
  // giro de un ángulo en un plano: q.xz *= R(rumbo). Truco corto: cos(t + 33) ≈ -sin(t) y
  // cos(t + 11) ≈ sin(t) (33 ≈ 10,5π y 11 ≈ 3,5π; el error, hasta 0,013 rad = 0,75°, no se ve).
  mat2 R(float t) { return mat2(cos(t + vec4(0, 33, 11, 0))); }
  void main() {
    P = p;
    N = n;
    // el agua es plana: lo que está bajo cero se dibuja a nivel del mar
    vec3 q = max(p, vec3(-99, 0, -99)) - c.xyz;
    // rumbo, cabeceo y alabeo: el horizonte gira con el avión
    q.xz *= R(a.x);
    q.yz *= R(a.y);
    q.xy *= R(a.z);
    // perspectiva sin plano lejano (la niebla se encarga de la distancia). Plano cercano a 0,01:
    // más chico haría que los cerros lejanos parpadeen y se crucen por falta de precisión.
    gl_Position = vec4(q.x * a.w / c.w, q.y * a.w, q.z - .02, q.z);
  }`;

// Fragmentos. k: color fijo para el avión, su sombra y los globos (0 = terreno). l es el sol, bajo (~20° sobre el horizonte) y ya normalizado; luz simple
// (la luz tibia y la sombra fresca del atardecer se sacaron para caber).
// (El brillo del agua y la niebla se cortaron para caber en el QR, en el orden de CONCEPTO.md.)
let FRAGMENTOS = glsl`
  precision mediump float;
  varying vec3 P, N;
  uniform vec3 k;
  void main() {
    // el color: el del avión o los globos; si no, agua (turquesa en la orilla, azul en lo
    // hondo) o pasto con nieve en las cumbres (la arena y la roca se sacaron para caber)
    vec3 C = k.x > 0. ? k
      : P.y < 0. ? mix(vec3(.2, .7, .75), vec3(0, .25, .45), min(-P.y * 20., 1.))
      : mix(vec3(.3, .55, .2), vec3(1), smoothstep(.26, .3, P.y));
    // una sola luz para todo: el sol, bajo (~20° sobre el horizonte), ya normalizado
    gl_FragColor = vec4(C * (.5 + .6 * max(dot(N, vec3(.77, .33, .55)), 0.)), 1);
  }`;
