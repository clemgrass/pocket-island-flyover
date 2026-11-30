// Los shaders. Se escriben legibles y el build los minifica (glsl`...`).
// Nombres de una letra porque viajan tal cual en el QR.

// Vértices. p: posición; n: normal; c: cámara (xyz) y ancho/alto (w); a: rumbo, cabeceo, alabeo y zoom.
let VERTICES = glsl`
  attribute vec3 p, n;
  uniform vec4 c, a;
  varying vec3 P, N, V;
  // giro de un ángulo en un plano: q.xz *= R(rumbo)
  mat2 R(float t) { return mat2(cos(t), -sin(t), sin(t), cos(t)); }
  void main() {
    P = p;
    N = n;
    // el agua es plana: lo que está bajo cero se dibuja a nivel del mar
    vec3 q = vec3(p.x, max(p.y, 0.), p.z) - c.xyz;
    V = -q;
    // rumbo, cabeceo y alabeo: el horizonte gira con el avión
    q.xz *= R(a.x);
    q.yz *= R(a.y);
    q.xy *= R(a.z);
    // perspectiva sin plano lejano (la niebla se encarga de la distancia). Plano cercano a 0,01:
    // más chico haría que los cerros lejanos parpadeen y se crucen por falta de precisión.
    gl_Position = vec4(q.x * a.w / c.w, q.y * a.w, q.z - .02, q.z);
  }`;

// Fragmentos. g: color del pasto (sale de la semilla); k: color fijo para el avión y el viento
// (0 = terreno); t: tiempo, para el brillo del agua.
// Casi atardecer: l es el sol, bajo (~20° sobre el horizonte) y ya normalizado; S su luz tibia;
// A la luz fresca del cielo en las sombras. La niebla y el cielo, un claro apenas tibio.
let FRAGMENTOS = glsl`
  precision mediump float;
  varying vec3 P, N, V;
  uniform vec3 g, k;
  uniform float t;
  void main() {
    vec3 l = vec3(.77, .33, .55), S = vec3(1.1, .92, .72), A = vec3(.42, .45, .55), C;
    float h = P.y;
    if (k.x > 0.) {
      // avión, sombra y viento: su color, con luz por las dos caras
      C = k * (A + S * abs(dot(N, l)));
    } else if (h < 0.) {
      // agua: turquesa en la orilla, azul en lo hondo, y el sol dorado brillando en las olas
      vec3 o = normalize(vec3(sin(P.x * 90. + t) * .06, 1, sin(P.z * 70. + t * 1.3) * .06));
      C = mix(vec3(.1, .5, .55), vec3(0, .15, .3), min(-h * 20., 1.))
        + S * pow(max(dot(reflect(-l, o), normalize(V)), 0.), 40.);
    } else {
      // arena, pasto, roca en las pendientes y lo alto, nieve en las cumbres
      C = mix(vec3(.9, .8, .5), g, smoothstep(.004, .015, h));
      C = mix(C, vec3(.45, .4, .35), min(smoothstep(.8, .6, N.y) + smoothstep(.16, .24, h), 1.));
      C = mix(C, vec3(1), smoothstep(.26, .3, h));
      C *= A + S * max(dot(N, l), 0.);
    }
    // niebla: lo lejano se funde con el cielo
    gl_FragColor = vec4(mix(C, vec3(.95, .87, .74), smoothstep(.8, 3., length(V))), 1);
  }`;
