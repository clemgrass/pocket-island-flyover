// El pop: 0,09 s de ruido que se apaga muy rápido, sintetizado con Web Audio.
// AUDIO se crea con el toque del inicio (iOS solo deja sonar después de un toque).
// Se puede jugar en silencio: el sonido no avisa nada que no se vea.
let AUDIO;
let pop = () => {
  let b = AUDIO.createBuffer(1, 4e3, 44100), d = b.getChannelData(0), s = AUDIO.createBufferSource();
  for (let i = 0; i < 4e3; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 4e3) ** 8;
  s.buffer = b;
  s.connect(AUDIO.destination);
  s.start();
};
