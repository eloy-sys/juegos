// =====================================================================
//  VOCES
//  Lo que los personajes dicen "oficialmente" (el cuadro de dialogo de abajo) se oye en voz alta.
//  Los comentarios cortos (bocadillos: "Je.", secretos...) NO tienen voz.
//  Solo suenan las frases GRABADAS (audio/voces, hechas con ElevenLabs con la voz de Eloy).
//  Si una frase no esta grabada, no suena nada (la voz robot del navegador se quito: rompia el ambiente).
//  - El texto sale al ritmo de la voz (no mas rapido).
//  - Cuando acaba de hablar, pasa solo a la siguiente frase. Un clic salta a la siguiente.
//  - La voz pasa por un "eco de sotano" y un filtro de habitacion vieja (Web Audio).
//  - La boca de Jeremias se abre segun lo fuerte que habla (analizador de volumen).
// =====================================================================
let vozDicha = null;   // la ultima frase que se ha dicho: { d (el dialogo), i (que frase) }
let audioVoz = null;   // la grabacion que esta sonando
let finVoz = -99;      // cuando termino de hablar (para pasar sola a la siguiente frase)
let cadenaVoz = null;  // efectos: filtro + eco + analizador (se crea una vez)

// Lo que se compara para saber si una frase esta grabada: sin comillas ni simbolos raros.
function limpiarParaVoz(t) {
  return String(t).replace(/\([^)]*\)/g, "").replace(/[«»"“”*_♥♦♣♠★]/g, "").replace(/\.{3,}|…/g, ", ").trim();
}

// Cada frase grabada es un archivo audio/voces/<clave>.mp3. La clave sale del personaje y del TEXTO:
// si cambias una frase, su clave cambia y se queda muda hasta que la grabes otra vez.
function personajeVoz() {
  const rv = rivalActual();
  return rv ? rv.voz || "forastero" : "jeremias";
}
function claveVoz(personaje, frase) {
  const t = limpiarParaVoz(frase);
  let h = 5381;   // "huella" del texto (algoritmo djb2): el mismo texto siempre da el mismo numero
  for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
  return `${personaje}-${h.toString(36)}`;
}
const fraseGrabada = (frase) => typeof VOCES_GRABADAS !== "undefined" && !!VOCES_GRABADAS[claveVoz(personajeVoz(), frase)];

// El "eco de sotano": la voz se mezcla con una copia que rebota (reverberacion) y se le quita un poco de brillo
function crearCadenaVoz() {
  if (cadenaVoz || !audio) return cadenaVoz;
  try {
    const entrada = audio.createGain();
    const filtro = audio.createBiquadFilter(); filtro.type = "lowpass"; filtro.frequency.value = 5200;   // habitacion vieja
    const graves = audio.createBiquadFilter(); graves.type = "highpass"; graves.frequency.value = 90;
    // Eco: un "impulso" de ruido que se apaga en 1,1 s (asi suena una sala de madera pequena)
    const eco = audio.createConvolver();
    const n = Math.floor(audio.sampleRate * 1.1), buf = audio.createBuffer(2, n, audio.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
    eco.buffer = buf;
    const seco = audio.createGain(); seco.gain.value = 1;
    const mojado = audio.createGain(); mojado.gain.value = 0.22;
    const analizador = audio.createAnalyser(); analizador.fftSize = 512;
    entrada.connect(graves); graves.connect(filtro);
    filtro.connect(seco); filtro.connect(eco); eco.connect(mojado);
    seco.connect(analizador); mojado.connect(audio.maestro); seco.connect(audio.maestro);
    cadenaVoz = { entrada, analizador, datos: new Uint8Array(analizador.fftSize) };
  } catch (e) { cadenaVoz = null; }
  return cadenaVoz;
}

function decirEnVoz(frase) {
  callarVoces();   // corta la frase anterior si aun hablaba
  if (silencio || !stats.opciones.voces || stats.opciones.volumen <= 0 || !fraseGrabada(frase)) return;
  audioVoz = new Audio(`audio/voces/${claveVoz(personajeVoz(), frase)}.mp3`);
  const cadena = crearCadenaVoz();
  if (cadena) {   // por los efectos (el volumen lo pone el volumen general del juego)
    try { audio.createMediaElementSource(audioVoz).connect(cadena.entrada); } catch (e) { audioVoz.volume = stats.opciones.volumen; }
  } else audioVoz.volume = stats.opciones.volumen;
  const este = audioVoz;
  audioVoz.onended = () => { if (audioVoz === este) finVoz = tiempoTotal; };
  audioVoz.play().catch(() => {});
}

// Reacciones cortas grabadas (risa, sorpresa, furia...): archivos "jeremias-r-risa-1.mp3", "jeremias-r-risa-2.mp3"...
// Suenan sin texto. Si no hay ninguna grabada de ese tipo, devuelve false (y suena el sonido de siempre).
let audioReaccion = null;
function vozReaccion(tipo) {
  if (silencio || !stats.opciones.voces || stats.opciones.volumen <= 0 || vozHablando() || trailer || typeof VOCES_GRABADAS === "undefined") return false;
  const prefijo = `${personajeVoz()}-r-${tipo}-`;
  const lista = Object.keys(VOCES_GRABADAS).filter((k) => k.startsWith(prefijo));
  if (!lista.length) return false;
  audioReaccion = new Audio(`audio/voces/${azar(lista)}.mp3`);
  const cadena = crearCadenaVoz();
  if (cadena) { try { audio.createMediaElementSource(audioReaccion).connect(cadena.entrada); } catch (e) { audioReaccion.volume = stats.opciones.volumen; } }
  else audioReaccion.volume = stats.opciones.volumen;
  audioReaccion.play().catch(() => {});
  return true;
}
// ¿Esta hablando ahora mismo una grabacion?
const vozHablando = () => !!(audioVoz && !audioVoz.paused && !audioVoz.ended);
// Lo fuerte que habla (0 = callado, 1 = gritando): para abrir la boca
function nivelVoz() {
  if (!vozHablando() || !cadenaVoz) return vozHablando() ? 0.5 + 0.5 * Math.abs(Math.sin(tiempoTotal * 16)) : 0;
  cadenaVoz.analizador.getByteTimeDomainData(cadenaVoz.datos);
  let suma = 0;
  for (const v of cadenaVoz.datos) suma += (v - 128) * (v - 128);
  return Math.min(1, Math.sqrt(suma / cadenaVoz.datos.length) / 30);
}

// Se llama en cada fotograma
function actualizarVoces() {
  if (typeof trailer !== "undefined" && trailer) return;   // el trailer se graba sin voces
  if (!dialogo) { vozDicha = null; return; }
  if (!vozDicha || vozDicha.d !== dialogo || vozDicha.i !== dialogo.i) {   // frase nueva: se dice
    vozDicha = { d: dialogo, i: dialogo.i, conVoz: false, t: tiempoTotal };
    finVoz = -99;
    decirEnVoz(dialogo.frases[dialogo.i]);
    vozDicha.conVoz = !!audioVoz;
  }
  const frase = dialogo.frases[dialogo.i];
  // Un silencio ("...") en medio de una charla con voz: se queda un momento y pasa solo
  if (!vozDicha.conVoz) {
    const hayVoces = stats.opciones.voces && !silencio && dialogo.frases.some(fraseGrabada);
    if (hayVoces && /^[\s.…]*$/.test(frase) && tiempoTotal - vozDicha.t > 1.3) avanzarDialogo(true);
    return;
  }
  // El texto sale al ritmo de la voz: si lleva la mitad del audio, se ve la mitad de la frase
  if (audioVoz && !(audioVoz.duration > 0)) dialogo.letras = 0;   // aun no ha cargado: espera a la voz
  else if (audioVoz && !audioVoz.ended) dialogo.letras = Math.min(frase.length, frase.length * (audioVoz.currentTime / audioVoz.duration) * 1.08);
  // Acabo de hablar: se ve entera y, tras una pausa (mas larga si termina en "..."), pasa sola
  if (finVoz > 0) {
    dialogo.letras = frase.length;
    const pausa = /(\.\.\.|…)\s*$/.test(frase) ? 1.3 : 0.7;
    if (tiempoTotal - finVoz > pausa) { finVoz = -99; avanzarDialogo(true); }
  }
}
// ¿La frase de ahora tiene voz? (para que un clic salte directamente a la siguiente)
const fraseConVoz = () => !!(vozDicha && dialogo && vozDicha.d === dialogo && vozDicha.i === dialogo.i && vozDicha.conVoz);

// Callar (al quitar el sonido o las voces, o al saltar la frase)
function callarVoces() {
  if (audioVoz) { audioVoz.pause(); audioVoz = null; }
}
