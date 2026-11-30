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

// Fragmentos. g: color del pasto (sale de la semilla); k: color fijo para el avión y el viento
// (0 = terreno). Casi atardecer: l es el sol, bajo (~20° sobre el horizonte) y ya normalizado;
// S su luz tibia; A la luz fresca del cielo en las sombras.
// (El brillo del agua y la niebla se cortaron para caber en el QR, en el orden de CONCEPTO.md.)
let FRAGMENTOS = glsl`
  precision mediump float;
  varying vec3 P, N;
  uniform vec3 g, k;
  void main() {
    vec3 l = vec3(.77, .33, .55), S = vec3(1.1, .92, .72), A = vec3(.42, .45, .55), C;
    float h = P.y;
    if (k.x > 0.) {
      // avión, sombra y viento: su color, con luz por las dos caras
      C = k * (A + S * abs(dot(N, l)));
    } else if (h < 0.) {
      // agua: turquesa en la orilla, azul en lo hondo
      C = mix(vec3(.1, .5, .55), vec3(0, .15, .3), min(-h * 20., 1.));
    } else {
      // arena, pasto, roca en las pendientes y lo alto, nieve en las cumbres
      C = mix(vec3(.9, .8, .5), g, smoothstep(.004, .015, h));
      C = mix(C, vec3(.45, .4, .35), min(smoothstep(.8, .6, N.y) + smoothstep(.16, .24, h), 1.));
      C = mix(C, vec3(1), smoothstep(.26, .3, h));
      C *= A + S * max(dot(N, l), 0.);
    }
    gl_FragColor = vec4(C, 1);
  }`;
