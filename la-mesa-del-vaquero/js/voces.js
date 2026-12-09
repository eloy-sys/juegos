// =====================================================================
//  VOCES
//  Lo que los personajes dicen "oficialmente" (el cuadro de dialogo de abajo) se oye en voz alta.
//  Los comentarios cortos (bocadillos: "Je.", secretos...) NO tienen voz.
//  Si la frase esta GRABADA (audio/voces, hecha con ElevenLabs) suena la grabacion.
//  Si no, usa la voz del propio navegador (speechSynthesis), que lee cualquier texto sola.
//  Cada personaje tiene su tono: Jeremias grave y lento, Clementine (voz de mujer si la hay),
//  y el forastero de la Noche 6 mas agudo y nervioso.
// =====================================================================
const hayVoz = typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined";
let vozDicha = null;   // la ultima frase que se ha dicho: { d (el dialogo), i (que frase) }
let vocesEs = [];      // voces en espanol que tiene este dispositivo

// Nombres de voces de mujer y de hombre conocidas (Windows, Android, iPhone, Mac)
const VOCES_MUJER = /helena|laura|elvira|m[oó]nica|paulina|luc[ií]a|sabina|marisol|dalia|elena|paloma|carmen|female|mujer|ximena|isabela|esperanza/i;
const VOCES_HOMBRE = /pablo|[aá]lvaro|jorge|diego|ra[uú]l|enrique|carlos|juan|gonzalo|alonso|manuel|male|hombre|jos[eé]/i;

function cargarVoces() {
  if (!hayVoz) return;
  const todas = speechSynthesis.getVoices();
  vocesEs = todas.filter((v) => /^es/i.test(v.lang));
  // Primero las de Espana (suenan mas a lo que escribimos)
  vocesEs.sort((a, b) => (/es[-_]ES/i.test(b.lang) ? 1 : 0) - (/es[-_]ES/i.test(a.lang) ? 1 : 0));
}
if (hayVoz) { cargarVoces(); speechSynthesis.onvoiceschanged = cargarVoces; }

// En el iPhone la voz no suena hasta que tocas la pantalla una vez: la "despertamos" en el primer toque
if (hayVoz) addEventListener("pointerdown", () => {
  try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
}, { once: true });

// Quien habla ahora y como suena
function vozPersonaje() {
  const rv = rivalActual();
  const hombre = vocesEs.find((v) => VOCES_HOMBRE.test(v.name)), mujer = vocesEs.find((v) => VOCES_MUJER.test(v.name));
  if (rv && rv.nombre === "Clementine") return { voz: mujer || vocesEs[0], tono: mujer ? 0.85 : 1.35, velocidad: 0.88 };
  if (rv) return { voz: hombre || vocesEs[0], tono: 1.15, velocidad: 1.08 };   // el forastero: joven y nervioso
  return { voz: hombre || vocesEs[0], tono: 0.55, velocidad: 0.82 };          // Jeremias: grave y despacio
}

// Lo que se lee en voz alta: sin comillas ni simbolos raros. "..." solo, no se dice.
function limpiarParaVoz(t) {
  return String(t).replace(/\([^)]*\)/g, "").replace(/[«»"“”*_♥♦♣♠★]/g, "").replace(/\.{3,}|…/g, ", ").trim();
}

// Retoques para que la voz del navegador no lea raro: "Je" lo deletreaba ("jota e"),
// las PALABRAS EN MAYUSCULAS tambien, y las comas sueltas hacian pausas extranas.
function pronunciar(t) {
  return t.replace(/[A-ZÁÉÍÓÚÑ]{2,}/g, (w) => w.toLowerCase())
    .replace(/(^|[^a-záéíóúñ])([Jj])e(?![a-záéíóúñ])/g, (m, a, j) => `${a}${j}é`)
    .replace(/^[\s,]+/, "").replace(/(\s*,\s*)+/g, ", ").replace(/,\s*([.?!])/g, "$1").replace(/\s{2,}/g, " ").trim();
}

// ---------- GRABACIONES DE VERDAD (hechas con ElevenLabs) ----------
// Cada frase grabada es un archivo audio/voces/<clave>.mp3. La clave sale del personaje y del TEXTO:
// si cambias una frase, su clave cambia y vuelve a sonar la voz del navegador hasta que la grabes otra vez.
// La lista de las que ya estan grabadas esta en js/voces-lista.js (VOCES_GRABADAS).
let audioVoz = null;   // la grabacion que esta sonando
function personajeVoz() {
  const rv = rivalActual();
  return rv ? (rv.nombre === "Clementine" ? "clementine" : "forastero") : "jeremias";
}
function claveVoz(personaje, frase) {
  const t = limpiarParaVoz(frase);
  let h = 5381;   // "huella" del texto (algoritmo djb2): el mismo texto siempre da el mismo numero
  for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
  return `${personaje}-${h.toString(36)}`;
}

function decirEnVoz(frase) {
  callarVoces();   // corta la frase anterior si aun hablaba
  const t = limpiarParaVoz(frase);
  if (!/[a-záéíóúñ]/i.test(t) || silencio || !stats.opciones.voces || stats.opciones.volumen <= 0) return;
  const clave = claveVoz(personajeVoz(), frase);
  if (typeof VOCES_GRABADAS !== "undefined" && VOCES_GRABADAS[clave]) {   // ¡esta frase esta grabada!
    audioVoz = new Audio(`audio/voces/${clave}.mp3`);
    audioVoz.volume = stats.opciones.volumen;
    audioVoz.play().catch(() => {});
    return;
  }
  if (!hayVoz || stats.opciones.voces === "grabadas") return;   // "Solo grabadas": las demas, en silencio
  const u = new SpeechSynthesisUtterance(pronunciar(t));
  const p = vozPersonaje();
  if (p.voz) u.voice = p.voz;
  u.lang = p.voz ? p.voz.lang : "es-ES";
  u.pitch = p.tono;
  u.rate = p.velocidad;
  u.volume = stats.opciones.volumen;
  speechSynthesis.speak(u);
}

// Se llama en cada fotograma: cuando sale una frase nueva en el cuadro de dialogo, se dice
function actualizarVoces() {
  if (typeof trailer !== "undefined" && trailer) return;   // el trailer se graba sin voces
  if (!dialogo) { vozDicha = null; return; }
  if (vozDicha && vozDicha.d === dialogo && vozDicha.i === dialogo.i) return;
  vozDicha = { d: dialogo, i: dialogo.i };
  decirEnVoz(dialogo.frases[dialogo.i]);
}

// Callar (al quitar el sonido o las voces)
function callarVoces() {
  if (hayVoz) speechSynthesis.cancel();
  if (audioVoz) { audioVoz.pause(); audioVoz = null; }
}
