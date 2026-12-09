// ---------- SONIDO (se fabrica con codigo, sin archivos) ----------
let audio = null, silencio = false;
function iniciarAudio() {
  if (!audio) {
    try {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      audio.maestro = audio.createGain();   // volumen general: todos los sonidos pasan por aqui
      audio.maestro.connect(audio.destination);
    } catch (e) { audio = null; }
  }
  if (audio && audio.state === "suspended") audio.resume();
}
function ruido(dur, vol, freq, tipoFiltro = "highpass") {
  const n = Math.floor(audio.sampleRate * dur);
  const buf = audio.createBuffer(1, n, audio.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = audio.createBufferSource(); src.buffer = buf;
  const f = audio.createBiquadFilter(); f.type = tipoFiltro; f.frequency.value = freq;
  const g = audio.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(audio.maestro); src.start();
}
function tono(freq, dur, vol, tipo = "sine", freqFinal = null) {
  const o = audio.createOscillator(); o.type = tipo;
  o.frequency.setValueAtTime(freq, audio.currentTime);
  if (freqFinal) o.frequency.exponentialRampToValueAtTime(freqFinal, audio.currentTime + dur);
  const g = audio.createGain();
  g.gain.setValueAtTime(vol, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
  o.connect(g); g.connect(audio.maestro); o.start(); o.stop(audio.currentTime + dur);
}
function sonido(nombre) {
  if (!audio || silencio) return;
  try {
    audio.maestro.gain.value = stats.opciones.volumen;   // el volumen de las opciones
    if (nombre === "carta") ruido(0.07, 0.25, 2500);
    if (nombre === "ficha") { tono(1800, 0.05, 0.08); setTimeout(() => tono(2300, 0.05, 0.06), 60); }
    if (nombre === "letra") {   // la "voz" del vaquero cambia con su humor
      const h = humor();
      const base = h === "enfadado" ? 115 : h === "suplica" ? 230 : h === "loco" ? 90 + Math.random() * 260 : 170;
      tono(base + Math.random() * 40, 0.03, 0.025, "square");
    }
    if (nombre === "tic") tono(1400, 0.02, 0.012, "square");                 // reloj de pared
    if (nombre === "tac") tono(1050, 0.02, 0.012, "square");
    if (nombre === "tecla") tono(800 + Math.random() * 300, 0.025, 0.04, "square");          // maquina de escribir
    if (nombre === "viento") ruido(2.5, 0.016, 350, "lowpass");             // rafaga de viento (muy suave)
    if (nombre === "crujido") tono(80 + Math.random() * 40, 0.25, 0.014, "sawtooth", 50);   // la madera cruje (muy suave)
    if (nombre === "boton") tono(600, 0.04, 0.05);
    if (nombre === "vida") tono(220, 0.5, 0.2, "triangle", 110);
    if (nombre === "clac") { ruido(0.05, 0.6, 1500); setTimeout(() => ruido(0.07, 0.6, 800), 140); tono(90, 0.12, 0.3); }
    if (nombre === "bang") { ruido(1.0, 1.0, 120, "lowpass"); ruido(0.3, 0.8, 1000); tono(60, 0.7, 0.6, "sine", 30); }
    if (nombre === "puerta") { tono(170, 1.4, 0.12, "sawtooth", 85); }
    if (nombre === "moneda") { tono(2600, 0.25, 0.08); setTimeout(() => tono(3100, 0.4, 0.06), 90); }
    if (nombre === "logro") { tono(660, 0.15, 0.08, "triangle"); setTimeout(() => tono(880, 0.15, 0.08, "triangle"), 120); setTimeout(() => tono(1320, 0.35, 0.08, "triangle"), 240); }
    if (nombre === "latido") {   // corazon: pum-pum (fuerte, con un golpe sordo debajo)
      tono(60, 0.16, 0.5); ruido(0.08, 0.35, 120, "lowpass");
      setTimeout(() => { tono(52, 0.2, 0.42); ruido(0.08, 0.3, 110, "lowpass"); }, 180);
    }
    if (nombre === "zumbido") tono(55, 3.5, 0.04, "sawtooth", 50);                                   // nota grave de tension
    if (nombre === "pillado") { tono(300, 0.1, 0.15, "square"); setTimeout(() => tono(600, 0.25, 0.15, "square"), 100); }
    if (nombre === "trago") { ruido(0.3, 0.08, 600, "lowpass"); setTimeout(() => ruido(0.25, 0.06, 500, "lowpass"), 350); }
    if (nombre === "silla") tono(150, 0.6, 0.07, "sawtooth", 85);   // la silla gira y chirria
    if (nombre === "apagon") { tono(70, 0.5, 0.3, "sine", 40); ruido(0.25, 0.15, 3500); }   // se va la luz: chasquido
    if (nombre === "golpes") for (let i = 0; i < 3; i++) setTimeout(() => { ruido(0.08, 0.7, 220, "lowpass"); tono(90, 0.14, 0.35); }, i * 380);   // llaman a la puerta
    if (nombre === "pasos") for (let i = 0; i < 6; i++) setTimeout(() => { ruido(0.07, 0.3, 300, "lowpass"); tono(65, 0.08, 0.12); }, i * 430);   // alguien camina arriba
    if (nombre === "risa") for (let i = 0; i < 4; i++) setTimeout(() => tono(210 - i * 12, 0.09, 0.07, "sawtooth"), i * 120);   // je, je, je
    if (nombre === "dado") for (let i = 0; i < 4; i++) setTimeout(() => { ruido(0.04, 0.35, 1800 + Math.random() * 1200); tono(300 + Math.random() * 200, 0.03, 0.05, "square"); }, i * 140 + Math.random() * 40);   // el dado rueda por la mesa
    if (nombre === "hallazgo") { tono(523, 0.2, 0.07, "triangle"); setTimeout(() => tono(784, 0.4, 0.07, "triangle"), 150); }
    if (nombre === "respiro") ruido(0.7, 0.014, 650, "lowpass");                                      // respira fuerte (muy flojito)
    if (nombre === "ronquido") { tono(72, 1.1, 0.05, "sawtooth", 58); ruido(1.0, 0.03, 400, "lowpass"); }   // ronca
    if (nombre === "porrazo") { ruido(0.25, 0.9, 220, "lowpass"); tono(58, 0.35, 0.5, "sine", 35); }        // golpe con la mano en la mesa
    if (nombre === "dedo") { tono(150 + Math.random() * 30, 0.04, 0.06, "triangle"); ruido(0.03, 0.1, 900, "lowpass"); }   // tamborilea
    if (nombre === "sorpresa") tono(320, 0.2, 0.08, "triangle", 760);                                  // ¡eh!
    if (nombre === "chillido") { tono(2600, 0.05, 0.04, "square", 3200); setTimeout(() => tono(2900, 0.06, 0.035, "square", 3400), 110); }   // la rata
    if (nombre === "trueno") { ruido(2.8, 0.35, 140, "lowpass"); tono(42, 2.4, 0.3, "sine", 28); }
    if (nombre === "lluvia") ruido(2.6, 0.022, 1400, "lowpass");
    if (nombre === "golpe") { ruido(0.3, 0.7, 260, "lowpass"); tono(65, 0.6, 0.45, "sine", 38); tono(98, 2.2, 0.06, "sawtooth", 92); tono(147, 2.2, 0.05, "triangle", 140); }   // golpe + acorde grave de jefe
  } catch (e) {}
}

