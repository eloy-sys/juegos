// =====================================================================
//  JEREMIAS VIVO
//  Cosas que hacen que el vaquero parezca de verdad: se acuerda de ti,
//  mira el reloj, pasan cosas raras en la habitacion, te hace preguntas,
//  pone caras, hay objetos escondidos, un final secreto y musica.
// =====================================================================

// ---------- MEMORIA: se acuerda de como juegas (se guarda en el navegador) ----------
function memoria() {
  if (!stats.memoria) stats.memoria = { apuestasAltas: 0, retiradas: 0, visitas: 0, ultimaVisita: 0, respuestas: 0 };
  return stats.memoria;
}
function apuntarJugada(tipo) { memoria()[tipo] = (memoria()[tipo] || 0) + 1; }

// Al acabar una partida: estadisticas por juego y rachas
function apuntarPartida(juego, gano) {
  if (!stats.porJuego) stats.porJuego = {};
  const j = stats.porJuego[juego] || (stats.porJuego[juego] = { jugadas: 0, ganadas: 0 });
  j.jugadas++;
  if (gano) j.ganadas++;
  stats.racha = gano ? (stats.racha || 0) + 1 : 0;
  stats.mejorRacha = Math.max(stats.mejorRacha || 0, stats.racha);
  if (stats.racha >= 3) conseguirLogro("racha");
  if ((stats.perdidas || 0) >= 10) conseguirLogro("cabezota");
  if (gano && partida && Object.keys(partida.usados || {}).length === 0) conseguirLogro("sintienda");
  guardarStats();
}
function juegoFavorito() {
  const pj = stats.porJuego || {};
  let fav = null;
  for (const k in pj) if (JUEGOS[k] && pj[k].jugadas >= 3 && (!fav || pj[k].jugadas > pj[fav].jugadas)) fav = k;
  return fav;
}

// Lo que te dice al llegar, segun lo que recuerda de ti (null = es tu primera vez)
function saludoMemoria() {
  const m = memoria();
  const antes = m.ultimaVisita;
  const dias = antes ? (Date.now() - antes) / 86400000 : 0;
  m.visitas++; m.ultimaVisita = Date.now(); guardarStats();
  if (!antes) return null;
  if (horaBruja()) return "Las tres de la madrugada... A esta hora las cartas hablan más alto.";
  if (dias >= 3) return `${Math.floor(dias)} días sin venir. Creí que te habías olvidado de mí, forastero.`;
  const frases = [];
  if (m.apuestasAltas >= 5) frases.push("El que siempre apuesta tres fichas... Bienvenido otra vez.");
  if (m.retiradas >= 4) frases.push("Otra vez tú. El que se retira cuando las cosas se ponen feas.");
  const fav = juegoFavorito();
  if (fav) frases.push(`¿Vienes a jugar a ${JUEGOS[fav].nombre} otra vez? Ya te conozco.`);
  if (stats.perdidas >= 3 && stats.perdidas > stats.ganadas * 2) frases.push("Otra vez tú. Me gusta ganarte.");
  if (stats.ganadas >= 3) frases.push(`Me has ganado ${stats.ganadas} veces. No lo olvido, forastero. Nunca.`);
  if (m.visitas >= 10) frases.push(`Ya van ${m.visitas} noches. Empiezas a ser de la casa.`);
  if (madrugada()) frases.push("¿Tú tampoco puedes dormir? Ya somos dos.");
  return frases.length ? azar(frases) : "Otra vez tú. Siéntate.";
}

// ---------- RELOJ REAL: de madrugada todo es mas raro ----------
const madrugada = () => { const h = new Date().getHours(); return h >= 2 && h < 5; };
const horaBruja = () => { const d = new Date(); return d.getHours() === 3 && d.getMinutes() < 15; };
const FRASES_MADRUGADA = [
  "¿Has oído eso? A estas horas la casa respira.",
  "Deberías estar durmiendo, forastero. ...Ah, claro. Lo estás.",
  "A esta hora hace frío hasta en el infierno.",
  "Las fichas pesan más de madrugada.",
  "Shhh. Ahora mismo hay alguien más mirando las cartas.",
];
let relojMadrugada = 25;

// ---------- SUCESOS: cosas que pasan en mitad de la partida ----------
let suceso = null;       // { tipo: "apagon" | "llaman" | "pasos" | "rata" | "lampara" | "tormenta", t, dur }
let relojSuceso = 45;
function empezarSuceso(tipo) {
  suceso = { tipo, t: tiempoTotal, dur: { apagon: 7, rata: 3.4, lampara: 1.7, tormenta: 26 }[tipo] || 4 };
  empezarSucesoNuevo(tipo);   // la rata, la lampara y la tormenta (ambiente.js)
  if (tipo === "apagon") {
    sonido("apagon");
    despues(1.5, () => comentar(azar(["No te muevas. Ya volverá.", "Sigue jugando. Yo te veo perfectamente.", "Cuando se apaga, alguien escucha."])));
  }
  if (tipo === "llaman") {
    sonido("golpes");
    despues(1.8, () => comentar(azar(["No abras. No es para ti.", "Llevan llamando cien años. No les hagas caso.", "...Hoy no, Elías."])));
  }
  if (tipo === "pasos") {
    sonido("pasos");
    despues(2.4, () => comentar(azar(["Arriba no hay nadie. Nunca hay nadie.", "Es solo el viento. El viento con botas.", "Clementine bailaba ahí arriba."])));
  }
}
// Apagon: casi todo negro, solo se ven sus ojos (y, un poco, tus cartas)
function dibujarApagon() {
  const t = tiempoTotal - suceso.t, d = suceso.dur;
  let osc = entre(t / 0.25, 0, 1) * 0.86;
  if (t > d - 0.8) osc *= Math.random() < 0.5 ? 0.2 : 1;   // al volver la luz, parpadea
  ctx.fillStyle = `rgba(0,0,0,${osc})`; ctx.fillRect(0, 0, W, H);
  if (osc > 0.5) {
    const hy = mesaY() - 165 * s;
    ctx.shadowColor = "#ffe9b0"; ctx.shadowBlur = 12 * s; ctx.fillStyle = "#ffe9b0";
    for (const dx of [-10, 10]) { ctx.beginPath(); ctx.arc(W / 2 + dx * s, hy - 3 * s, 3 * s, 0, Math.PI * 2); ctx.fill(); }
    ctx.shadowBlur = 0;
  }
}
// Pasos arriba: cae polvo del techo
function dibujarPolvo() {
  const t = tiempoTotal - suceso.t;
  ctx.fillStyle = `rgba(200, 180, 140, ${0.5 * (1 - t / suceso.dur)})`;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 137) % 100) / 100 * W;
    const y = ((t * 70 + i * 53) * s) % (H * 0.7);
    ctx.fillRect(x, y, 2 * s, 2 * s);
  }
}

// ---------- PREGUNTAS: Jeremias te pregunta algo y tu respuesta le cambia el humor ----------
// animo: -1 = le has picado (juega mejor), 0 = nada, +1 = le has caido bien (se despista un poco mas)
const PREGUNTAS = [
  { texto: "¿Por qué has vuelto, forastero?", opciones: [
    { t: "Para ganarte.", animo: -1, respuesta: ["Je. Eso ya lo veremos."] },
    { t: "No lo sé. Me desperté aquí.", animo: 0, respuesta: ["Nadie lo sabe nunca. Ese es el problema."] },
    { t: "Para hacerte compañía.", animo: 1, respuesta: ["...", "Hacía mucho tiempo que nadie me decía eso."] } ] },
  { texto: "¿Tienes miedo?", opciones: [
    { t: "Ni un poco.", animo: -1, respuesta: ["Ya lo tendrás."] },
    { t: "Un poco.", animo: 0, respuesta: ["Bien. El miedo te mantiene despierto."] },
    { t: "¿Y tú?", animo: 1, respuesta: ["...", "Más del que crees, forastero."] } ] },
  { texto: "¿Te gusta mi sombrero?", opciones: [
    { t: "Es precioso.", animo: 1, respuesta: ["Era de mi padre. ...Gracias."] },
    { t: "Está muy viejo.", animo: -1, respuesta: ["Cuidado con lo que dices de este sombrero."] },
    { t: "Ni me había fijado.", animo: 0, respuesta: ["Hm. Nadie se fija en nada."] } ] },
  { texto: "Si se abre la puerta... ¿te irás?", opciones: [
    { t: "Sin mirar atrás.", animo: -1, respuesta: ["Todos dicen eso. Y todos vuelven."] },
    { t: "Depende.", animo: 0, respuesta: ["Depende. Je. Buena respuesta."] },
    { t: "Me quedaría un rato.", animo: 1, respuesta: ["...¿De verdad?", "Nadie se queda nunca."] } ] },
  { texto: "¿Crees que hago trampas?", opciones: [
    { t: "Seguro que sí.", animo: -1, respuesta: ["Demuéstralo, forastero."] },
    { t: "No lo sé.", animo: 0, respuesta: ["Las cartas me hablan. Eso no es hacer trampas."] },
    { t: "No. Juegas limpio.", animo: 1, respuesta: ["...Gracias. Casi nadie lo cree."] } ] },
];
let pregunta = null;      // { p, alTerminar }
let animoVaquero = 0;
function hacerPregunta(alTerminar) { pregunta = { p: azar(PREGUNTAS), alTerminar }; }
function responder(op) {
  const fin = pregunta.alTerminar;
  pregunta = null;
  animoVaquero = op.animo;
  memoria().respuestas = (memoria().respuestas || 0) + 1; guardarStats();
  if (memoria().respuestas >= 5) conseguirLogro("charla");
  decir(op.respuesta, fin);
}
function dibujarPregunta() {
  const p = pregunta.p;
  const x = W * (vertical ? 0.04 : 0.1), w = W * (vertical ? 0.92 : 0.8);
  const alto = (vertical ? 250 : 150) * s, y = H - alto - 20 * s;
  ctx.fillStyle = "rgba(10, 6, 3, 0.92)"; ctx.strokeStyle = "#7a5a30"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, alto, 10 * s); ctx.fill(); ctx.stroke();
  texto("JEREMÍAS", x + 20 * s, y + 22 * s, 14 * s, "#c0392b", "left");
  texto(p.texto, W / 2, y + 52 * s, 20 * s, "#f3e3c0", "center", false, w - 30 * s);
  filaBotones(p.opciones.map((op) => ({ t: op.t, w: 250 * s, accion: () => responder(op) })), y + 80 * s, 44 * s, 12 * s);
}

// ---------- CARAS: se rie, se sorprende o se enfada un momento ----------
let gesto = null;          // { tipo: "risa" | "sorpresa" | "furia", t }
function ponerGesto(tipo) {
  gesto = { tipo, t: tiempoTotal };
  // Si hay una grabacion de esa reaccion (risa de verdad, "¡¿Qué?!"...), suena; si no, el sonido de siempre
  if (vozReaccion(tipo)) return;
  if (tipo === "risa") sonido("risa");
  if (tipo === "sorpresa") sonido("sorpresa");
}
const gestoActual = () => (gesto && tiempoTotal - gesto.t < 1.8 ? gesto.tipo : null);
// Dibuja los ojos y la boca del gesto (sustituye a la cara normal). cx, hy = centro de la cara.
function dibujarGesto(tipo, cx, hy, hueso) {
  ctx.lineWidth = 2.5 * s; ctx.strokeStyle = hueso; ctx.fillStyle = "#e8e0c8";
  if (tipo === "risa") {          // ojos cerrados de felicidad (^ ^) y boca muy abierta
    ctx.beginPath();
    ctx.moveTo(cx - 15 * s, hy - 1 * s); ctx.lineTo(cx - 10 * s, hy - 6 * s); ctx.lineTo(cx - 5 * s, hy - 1 * s);
    ctx.moveTo(cx + 5 * s, hy - 1 * s); ctx.lineTo(cx + 10 * s, hy - 6 * s); ctx.lineTo(cx + 15 * s, hy - 1 * s);
    ctx.stroke();
    ctx.fillStyle = "#120806"; ctx.beginPath(); ctx.moveTo(cx - 10 * s, hy + 9 * s); ctx.lineTo(cx + 10 * s, hy + 9 * s);
    ctx.quadraticCurveTo(cx, hy + 24 * s, cx - 10 * s, hy + 9 * s); ctx.fill(); ctx.stroke();
  } else if (tipo === "sorpresa") {   // ojos como platos y boca en "O"
    for (const dx of [-10, 10]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, hy - 3 * s, 5.5 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + dx * s, hy - 3 * s, 1.8 * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(cx - 17 * s, hy - 15 * s); ctx.lineTo(cx - 5 * s, hy - 17 * s); ctx.moveTo(cx + 17 * s, hy - 15 * s); ctx.lineTo(cx + 5 * s, hy - 17 * s); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, hy + 15 * s, 4 * s, 6 * s, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (tipo === "furia") {      // ojos rojos, cejas muy bajas y dientes apretados
    ctx.shadowColor = "#ff2020"; ctx.shadowBlur = 10 * s; ctx.fillStyle = "#ff3030";
    for (const dx of [-10, 10]) { ctx.beginPath(); ctx.arc(cx + dx * s, hy - 2 * s, 3.5 * s, 0, Math.PI * 2); ctx.fill(); }
    ctx.shadowBlur = 0; ctx.lineWidth = 3.5 * s;
    ctx.beginPath(); ctx.moveTo(cx - 18 * s, hy - 14 * s); ctx.lineTo(cx - 4 * s, hy - 6 * s); ctx.moveTo(cx + 18 * s, hy - 14 * s); ctx.lineTo(cx + 4 * s, hy - 6 * s); ctx.stroke();
    ctx.lineWidth = 2 * s; ctx.strokeRect(cx - 10 * s, hy + 10 * s, 20 * s, 7 * s);
    ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(cx + i * 5 * s, hy + 10 * s); ctx.lineTo(cx + i * 5 * s, hy + 17 * s); } ctx.stroke();
  }
}

// ---------- OBJETOS ESCONDIDOS: a veces aparece algo en la habitacion ----------
const OBJETOS = [
  { id: "foto", nombre: "Una foto vieja", desc: "Dos niños con sombreros enormes delante de El Último Trago. Detrás pone: «Jeremías y Elías, 1853»." },
  { id: "carta", nombre: "Una carta sin enviar", desc: "«Querido Jeremías: no me fui por la carta de la manga. Me fui porque ya solo mirabas tus cartas. — C.»" },
  { id: "llave", nombre: "Una llave oxidada", desc: "Tiene grabado el número 112. Alguien rayó debajo: «Algunas puertas se abren esperando»." },
  { id: "bala", nombre: "Una bala con una C", desc: "Una bala sin disparar con una C grabada. ¿Cuervo? ¿Clementine?" },
  { id: "caballito", nombre: "Un caballito de madera", desc: "Un caballo blanco tallado a mano. Le falta una pata. Elías se lo talló a su hermano pequeño." },
  { id: "libro", nombre: "El libro de cuentas", desc: "Ciento doce nombres tachados. El último no está tachado. Está en blanco." },
];
let objetoMesa = null;     // objeto escondido en esta partida: { id, sitio }
let objetoVisto = null;    // objeto recien encontrado (se ensena en grande): { o, t }
const objetosEncontrados = () => Object.keys(stats.objetos || {}).length;
// Al empezar una partida, a veces se esconde un objeto que aun no tienes
function esconderObjeto() {
  objetoMesa = null;
  const faltan = OBJETOS.filter((o) => !(stats.objetos || {})[o.id]);
  if (faltan.length && Math.random() < 0.35) objetoMesa = { id: azar(faltan).id, sitio: Math.floor(Math.random() * 2) };
}
function posObjeto() {
  if (objetoMesa.sitio === 0) { const { px, py, ph } = posPuerta(); return { x: px - 26 * s, y: py + ph - 14 * s }; }   // en el suelo, junto a la puerta
  return { x: W / 2 - (vertical ? 92 : 120) * s, y: mesaY() - 215 * s };                                              // colgado en la pared
}
function dibujarObjetoEscondido() {
  if (!objetoMesa || escena !== "mesa") return;
  const { x, y } = posObjeto();
  dibujarObjeto(objetoMesa.id, x, y, 1);
  // Brillo que avisa (sin ser muy descarado)
  const b = 0.5 + 0.5 * Math.sin(tiempoTotal * 3);
  ctx.fillStyle = `rgba(255, 240, 190, ${0.5 * b})`;
  ctx.beginPath(); ctx.arc(x + 12 * s, y - 12 * s, 2.5 * s * (0.6 + b), 0, Math.PI * 2); ctx.fill();
  if (!dialogo && !pregunta) zonas.push({ x: x - 22 * s, y: y - 22 * s, w: 44 * s, h: 44 * s, accion: encontrarObjeto });
}
function encontrarObjeto() {
  const o = OBJETOS.find((x) => x.id === objetoMesa.id);
  objetoMesa = null;
  if (!stats.objetos) stats.objetos = {};
  stats.objetos[o.id] = true; guardarStats();
  ganarCromo(o.id, true);   // cada objeto es tambien un cromo (modos.js); el cartel ya lo ensena el objeto
  objetoVisto = { o, t: tiempoTotal };
  sonido("hallazgo");
  if (objetosEncontrados() >= OBJETOS.length) conseguirLogro("coleccionista");
}
// Cada objeto dibujado con formas sencillas. k = tamano.
function dibujarObjeto(id, x, y, k) {
  const u = s * k;
  ctx.save(); ctx.translate(x, y);
  if (id === "foto") { ctx.fillStyle = "#6b4a25"; ctx.fillRect(-12 * u, -9 * u, 24 * u, 18 * u); ctx.fillStyle = "#b8ab90"; ctx.fillRect(-9 * u, -6 * u, 18 * u, 12 * u); ctx.fillStyle = "#5a5040"; ctx.fillRect(-5 * u, -2 * u, 3 * u, 7 * u); ctx.fillRect(2 * u, -2 * u, 3 * u, 7 * u); }
  if (id === "carta") { ctx.fillStyle = "#e8dcc0"; ctx.fillRect(-12 * u, -8 * u, 24 * u, 16 * u); ctx.strokeStyle = "#8a7050"; ctx.lineWidth = 1.5 * u; ctx.beginPath(); ctx.moveTo(-12 * u, -8 * u); ctx.lineTo(0, 2 * u); ctx.lineTo(12 * u, -8 * u); ctx.stroke(); ctx.fillStyle = "#a01515"; ctx.beginPath(); ctx.arc(0, 2 * u, 2.5 * u, 0, Math.PI * 2); ctx.fill(); }
  if (id === "llave") { ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.arc(-8 * u, 0, 5 * u, 0, Math.PI * 2); ctx.moveTo(-3 * u, 0); ctx.lineTo(13 * u, 0); ctx.moveTo(9 * u, 0); ctx.lineTo(9 * u, 5 * u); ctx.moveTo(13 * u, 0); ctx.lineTo(13 * u, 4 * u); ctx.stroke(); }
  if (id === "bala") { ctx.fillStyle = "#c9a24a"; ctx.fillRect(-4 * u, -4 * u, 8 * u, 12 * u); ctx.fillStyle = "#9a7a3a"; ctx.beginPath(); ctx.moveTo(-4 * u, -4 * u); ctx.quadraticCurveTo(0, -14 * u, 4 * u, -4 * u); ctx.fill(); texto("C", 0, 3 * u, 6 * u, "#5a3a10"); }
  if (id === "caballito") { ctx.fillStyle = "#e8e0d0"; ctx.beginPath(); ctx.ellipse(0, 0, 10 * u, 5 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(7 * u, -10 * u, 4 * u, 8 * u); ctx.fillRect(7 * u, -12 * u, 8 * u, 4 * u); ctx.strokeStyle = "#e8e0d0"; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(-6 * u, 3 * u); ctx.lineTo(-7 * u, 10 * u); ctx.moveTo(6 * u, 3 * u); ctx.lineTo(7 * u, 10 * u); ctx.moveTo(-2 * u, 3 * u); ctx.lineTo(-2 * u, 10 * u); ctx.stroke(); }
  if (id === "libro") { ctx.fillStyle = "#5a1a1a"; ctx.fillRect(-10 * u, -12 * u, 20 * u, 24 * u); ctx.fillStyle = "#3a0e0e"; ctx.fillRect(-10 * u, -12 * u, 4 * u, 24 * u); ctx.fillStyle = "#c9a24a"; ctx.fillRect(-2 * u, -6 * u, 9 * u, 2 * u); }
  ctx.restore();
}
// Cartel grande con el objeto que acabas de encontrar
function dibujarObjetoVisto() {
  const c = tiempoTotal - objetoVisto.t;
  if (c > 7) { objetoVisto = null; return; }
  const a = entre(c / 0.3, 0, 1) * (1 - entre((c - 6.4) / 0.6, 0, 1));
  const w = Math.min(W * 0.9, 460 * s), h = 200 * s, x = W / 2 - w / 2, y = H * 0.3 - h / 2;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = "#d8c49a"; ctx.strokeStyle = "#7a5a30"; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8 * s); ctx.fill(); ctx.stroke();
  texto("HAS ENCONTRADO", W / 2, y + 22 * s, 13 * s, "#a01515");
  dibujarObjeto(objetoVisto.o.id, W / 2, y + 58 * s, 1.6);
  texto(objetoVisto.o.nombre, W / 2, y + 96 * s, 20 * s, "#2b1d10", "center", true, w - 30 * s);
  textoLargo(objetoVisto.o.desc, W / 2, y + 124 * s, w - 40 * s, 14 * s, "#4a3520", "center");
  texto(`Nuevo cromo para tu colección (${objetosEncontrados()}/${OBJETOS.length} objetos)`, W / 2, y + h - 14 * s, 12 * s, "#6a5030", "center", false);
  ctx.restore();
  zonas.push({ x: 0, y: 0, w: W, h: H, accion: () => { objetoVisto = null; } });
}

// ---------- FINAL SECRETO: "Compania" ----------
// Si cuando se abre la puerta no eliges nada durante 40 segundos, Jeremias entiende que te quedas con el.
let esperaPuerta = 0;
const FRASES_COMPANIA = [
  "...",
  "¿No te vas? ¿Y no quieres jugar?",
  "...",
  "Entonces... ¿te quedas? ¿Solo a hacerme compañía?",
  "Nadie había hecho eso nunca. En cien años, nadie.",
  "Siéntate, forastero. Sin cartas. Sin fichas. Solo... quédate un rato.",
];
function actualizarEsperaPuerta(dt) {
  if (!(escena === "mesa" && decidiendoPuerta && !dialogo)) { esperaPuerta = 0; return; }
  const antes = esperaPuerta;
  esperaPuerta += dt;
  if (antes < 20 && esperaPuerta >= 20) comentar("...¿Qué haces? La puerta está abierta.");
  if (antes < 40 && esperaPuerta >= 40) {
    decidiendoPuerta = false;
    decir(FRASES_COMPANIA, () => { finTipo = "compania"; cambiarEscena("fin"); });
  }
}

// ---------- MUSICA: una armonica del Oeste hecha con codigo ----------
// Notas (en hercios) de una escala que suena a western: la menor pentatonica
const N = { A2: 110, C3: 130.8, E2: 82.4, G2: 98, A3: 220, C4: 261.6, D4: 293.7, E4: 329.6, G4: 392, A4: 440 };
// La melodia: cada hueco es medio tiempo. null = silencio.
const MELODIA = [
  "E4", null, "G4", "E4", "D4", null, "C4", null, "A3", null, "C4", "D4", "E4", null, null, null,
  "E4", null, "G4", "A4", "G4", "E4", "D4", null, "C4", null, "D4", "C4", "A3", null, null, null,
];
const BAJO = ["A2", "A2", "C3", "G2"];   // una nota grave por compas
const musica = { paso: 0, reloj: 0 };
const TEMPO = 0.3;   // segundos por hueco
function notaArmonica(freq, dur, vol) {
  const t = audio.currentTime;
  const o = audio.createOscillator(); o.type = "square"; o.frequency.value = freq;
  const vib = audio.createOscillator(); vib.frequency.value = 5.5;             // vibrato: la nota tiembla un poco
  const vg = audio.createGain(); vg.gain.value = freq * 0.012; vib.connect(vg); vg.connect(o.frequency);
  const f = audio.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1300;   // suaviza el sonido
  const g = audio.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.06);
  g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f); f.connect(g); g.connect(audio.maestro);
  o.start(t); vib.start(t); o.stop(t + dur); vib.stop(t + dur);
}
// En la mesa la musica cambia segun como va la partida:
//  "ganas" = melodia normal y flojita · "pierdes" = mas grave y lenta · "tension" (alguien a 1 vida) = rapida, solo graves
//  "loco" = desafinada
function estadoMusica() {
  if (escena !== "mesa") return "menu";
  const p = partida;
  if (!p || p.terminada || p.fase === "moneda") return null;
  if (humor() === "loco") return "loco";
  if (p.vidas.j === 1 || p.vidas.v === 1) return "tension";
  return p.vidas.j >= p.vidas.v ? "ganas" : "pierdes";
}
function actualizarMusica(dt) {
  const enMesa = escena === "mesa";
  const suena = stats.opciones.musica !== false && audio && !silencio && !trailer &&
    ((escena === "menu" && introMenuHecha) || escena === "noche" || escena === "creditos" || (enMesa && estadoMusica()));
  if (!suena) { musica.reloj = 0; return; }
  const est = estadoMusica();
  const tempo = est === "tension" ? 0.2 : est === "pierdes" ? 0.4 : TEMPO;
  musica.reloj -= dt;
  if (musica.reloj > 0) return;
  musica.reloj = tempo;
  try {
    audio.maestro.gain.value = stats.opciones.volumen;
    const i = musica.paso % MELODIA.length;
    const tono0 = est === "pierdes" ? 0.75 : est === "loco" ? 0.94 + Math.random() * 0.1 : 1;   // mas grave / desafinada
    const vol = enMesa ? 0.016 : 0.035;   // en la mesa, muy bajita (que no tape a Jeremias)
    if (MELODIA[i] && est !== "tension" && (!enMesa || i % 2 === 0)) notaArmonica(N[MELODIA[i]] * tono0, tempo * 1.8, vol);
    if (i % (est === "tension" ? 2 : 8) === 0) tono(N[BAJO[Math.floor(i / 8) % BAJO.length]] * tono0, tempo * (est === "tension" ? 1.5 : 6), enMesa ? 0.04 : 0.06, "triangle");
  } catch (e) {}
  musica.paso++;
}

// ---------- TODO LO QUE HAY QUE ACTUALIZAR EN CADA FOTOGRAMA ----------
function actualizarVivo(dt) {
  actualizarMusica(dt);
  actualizarEsperaPuerta(dt);
  if (suceso && tiempoTotal - suceso.t > suceso.dur) suceso = null;
  if (escena !== "mesa" || !enJuego() || dialogo || pregunta || cartelMesa || partida.fase === "moneda") return;
  // Sucesos cada 50-90 segundos
  relojSuceso -= dt;
  if (relojSuceso <= 0 && !suceso) { relojSuceso = 40 + Math.random() * 35; empezarSuceso(azar(["apagon", "llaman", "pasos", "rata", "rata", "lampara", "lampara", "tormenta"])); }
  // De madrugada, frases raras de vez en cuando
  if (madrugada()) {
    relojMadrugada -= dt;
    if (relojMadrugada <= 0) { relojMadrugada = 25 + Math.random() * 20; comentar(azar(FRASES_MADRUGADA)); }
  }
}
// Al empezar una partida nueva (o volver al menu), se reinicia lo de esta noche
function reiniciarVivo() {
  suceso = null; relojSuceso = 45 + Math.random() * 20;
  pregunta = null; gesto = null; objetoVisto = null; esperaPuerta = 0;
  reiniciarGestos(); reiniciarAmbiente();
}
