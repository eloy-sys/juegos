// =====================================================================
//  JEREMIAS MAS VIVO (v0.19)
//  - Los ojos siguen al raton (o a donde tocaste) y parpadea a ratos (no como un reloj).
//  - Respira fuerte (muy flojito) solo cuando esta nervioso o desquiciado.
//  - Golpea la mesa, tamborilea con los dedos, se rasca la barbilla, fuma en pipa.
//  - Si tardas en jugar se impacienta, se enfada... y al final se duerme (logros).
//  - Reacciona si le tocas el sombrero o la cara.
//  - Mira el reloj de la pared, cuenta chistes malos, da consejos de verdad,
//    te dice como juegas al acabar y te felicita en tu cumpleanos.
// =====================================================================

// ---------- OJOS ----------
let mirandoReloj = -99;   // cuando empezo a mirar el reloj de la pared (ambiente.js)
function dirMirada(dx, dy, k) {
  const d = Math.hypot(dx, dy) || 1;
  return { x: (dx / d) * 2.8 * s * k, y: (dy / d) * 2 * s * k };
}
// Hacia donde miran sus pupilas: el reloj (si lo esta mirando), si no tu raton / tu dedo
function mirarA(cx, hy) {
  if (tiempoTotal - mirandoReloj < 1.6) { const r = posReloj(); return dirMirada(r.x - cx, r.y - hy, 1); }
  const p = movil() ? puntoAyuda() : raton;
  if (!p || p.x < -999 || (p.x === 0 && p.y === 0)) return { x: 0, y: 0 };
  return dirMirada(p.x - cx, p.y - hy, Math.min(1, Math.hypot(p.x - cx, p.y - hy) / (220 * s)));
}
// Parpadeo: cada 2-6 segundos, y a veces dos veces seguidas
let proxParpadeo = 3, parpadeoDesde = -9;
function parpadeando() {
  if (tiempoTotal > proxParpadeo) {
    parpadeoDesde = tiempoTotal;
    proxParpadeo = tiempoTotal + (Math.random() < 0.2 ? 0.3 : 2 + Math.random() * 4);
  }
  return tiempoTotal - parpadeoDesde < 0.13;
}

// ---------- RESPIRACION ----------
let enfadoT = -99;   // la ultima vez que se enfado de verdad
const agitado = () => { const h = humor(); return h === "loco" || h === "enfadado" || ticVaquero() === "nervioso" || tiempoTotal - enfadoT < 5; };
// Cuanto sube y baja el cuerpo: casi nada normalmente; rapido y fuerte si esta nervioso
const respiracion = () => (agitado() ? Math.sin(tiempoTotal * 4.2) * 3 * s : Math.sin(tiempoTotal * 1.5) * 1.2 * s);

// ---------- GOLPE EN LA MESA ----------
let polvoTecho = -99;          // cuando empezo a caer polvo del techo (ambiente.js)
let temblorCartasHasta = -99;  // hasta cuando tiemblan las cartas
function golpearMesa() {
  if (escena !== "mesa" || (animVaquero && animVaquero.tipo === "golpe")) return;
  empezarAnim("golpe");
}
function impactoMesa() {   // el momento en que la mano da contra la mesa
  sonido("porrazo");
  golpeMesa = tiempoTotal;           // la lampara se balancea
  polvoTecho = tiempoTotal;          // cae polvo del techo
  temblorCartasHasta = tiempoTotal + 0.7;
  vibrar(70);
}
// El movil vibra (solo en Android: los iPhone no dejan)
function vibrar(ms) { if (movil() && navigator.vibrate && !trailer) try { navigator.vibrate(ms); } catch (e) {} }

// ---------- LA PIPA (antes era una paja) ----------
let humoGrande = -99;   // calada fuerte: sale una nube de humo
function dibujarPipa(cx, hy, mov) {
  const bx = cx + 30 * s, by = hy + 17 * s + mov * 0.4;   // la cazoleta
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 3.2 * s;   // boquilla
  ctx.beginPath(); ctx.moveTo(cx + 4 * s, hy + 12 * s); ctx.quadraticCurveTo(cx + 18 * s, hy + 19 * s + mov * 0.3, bx - 3 * s, by); ctx.stroke();
  ctx.fillStyle = "#5a3a1e";                               // cazoleta
  ctx.beginPath(); ctx.moveTo(bx - 6 * s, by - 9 * s); ctx.lineTo(bx + 6 * s, by - 9 * s); ctx.lineTo(bx + 5 * s, by + 3 * s);
  ctx.quadraticCurveTo(bx, by + 7 * s, bx - 5 * s, by + 3 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255, ${Math.round(120 + 60 * Math.sin(tiempoTotal * 3))}, 40, 0.85)`;   // la brasa
  ctx.fillRect(bx - 4.5 * s, by - 10 * s, 9 * s, 2 * s);
  ctx.restore();
  dibujarHumo(bx, by - 11 * s);
}
function dibujarHumo(x, y) {
  const rapido = agitado() ? 1.8 : 1;
  const grande = tiempoTotal - humoGrande < 3 ? 1 - (tiempoTotal - humoGrande) / 3 : 0;
  for (let i = 0; i < 5; i++) {
    const f = (tiempoTotal * 0.35 * rapido + i / 5) % 1;
    ctx.fillStyle = `rgba(200, 195, 185, ${(0.2 + grande * 0.25) * (1 - f)})`;
    ctx.beginPath(); ctx.arc(x + Math.sin(f * 6 + i) * 6 * s * f, y - f * 46 * s * (1 + grande), (2 + f * 7 + grande * 10) * s, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------- SI LE TOCAS ----------
let toquesCara = 0;
function contarToque() {
  toquesCara++;
  stats.toques = (stats.toques || 0) + 1; guardarStats();
  if (stats.toques >= 10) conseguirLogro("manos");
}
function tocarSombrero() {
  contarToque();
  if (!animVaquero) empezarAnim("sombrero");
  comentar(azar(["Las manos quietas, forastero.", "El sombrero no se toca. Era de mi padre.", "¿Quieres uno? Gánatelo.", "Cuidado con el ala. Tiene más años que tu abuelo."]));
}
function tocarCara() {
  contarToque();
  if (toquesCara >= 5) {
    toquesCara = 0; enfadoT = tiempoTotal;
    ponerGesto("furia"); golpearMesa();
    comentar("¡BASTA! Otra vez y te cobro una ficha.");
    return;
  }
  ponerGesto("sorpresa");
  comentar(azar(["¡Eh! ¿Qué haces?", "No me toques la cara, forastero.", "Je. Eso hace cosquillas.", "Fría, ¿verdad? Llevo así cien años."]));
}
// Zonas para tocarle (las pone el dibujo del vaquero)
function zonasTocarVaquero(cx, hy, by) {
  if (escena !== "mesa" || dialogo || pregunta || verSalir || rivalActual() || (partida && partida.trampa) || trailer) return;
  zonas.push({ x: cx - 60 * s, y: by - 46 * s, w: 120 * s, h: 50 * s, accion: tocarSombrero });
  zonas.push({ x: cx - 26 * s, y: hy - 16 * s, w: 52 * s, h: 44 * s, accion: tocarCara });
}

// ---------- SI TARDAS: SE IMPACIENTA, SE ENFADA Y SE DUERME ----------
let ultimaAccion = 0, turnoDesde = 0, antesTu = false, enfado = 0, dormido = false;
let relojRonquido = 0, relojRespiro = 0, relojRisa = 50;
const FRASES_IMPACIENTE = ["¿Vas a jugar o qué?", "Tic, tac, forastero.", "No tengo toda la noche. Bueno... sí la tengo. Pero no.", "¿Te has quedado dormido? Porque yo casi."];
function apuntarAccion() {   // cada clic o tecla
  ultimaAccion = tiempoTotal;
  if (dormido) despertar();
}
function despertar() {
  dormido = false; enfado = 0; turnoDesde = tiempoTotal;
  ponerGesto("sorpresa");
  comentar(azar(["¡¿Eh?! ...No estaba dormido. Estaba pensando.", "¡Ah! ...¿Ya? Por fin.", "Zzz... ¿eh? ¡Las cartas! Sí. Las cartas."]));
}
function dibujarZetas(cx, hy) {
  if (!dormido) return;
  for (let i = 0; i < 3; i++) {
    const f = (tiempoTotal * 0.45 + i / 3) % 1;
    ctx.globalAlpha = 1 - f;
    texto(i % 2 ? "Z" : "z", cx + 32 * s + f * 34 * s, hy - 26 * s - f * 46 * s, (11 + f * 13) * s, "#e8e0c8");
  }
  ctx.globalAlpha = 1;
}

// ---------- CHISTES MALOS ----------
const CHISTES = [
  "¿Cómo se despide un vaquero de su silla? «Silla-nara». ...Je.",
  "¿Qué le dice una carta a otra? «Nos vemos en la baraja». ...Je, je.",
  "¿Por qué los esqueletos no juegan al póker? Porque no tienen agallas. ...Ni nada.",
  "¿Cuál es el colmo de un vaquero? Llamarse Jeremías y que todos le digan «¡Je!».",
  "Un forastero entra en un saloon con un caballo de madera. «¿Es de carreras?» «No, de muebles». ...Me lo contó Elías.",
  "¿Qué hace una lámpara en una partida de cartas? Se apaga cuando pierde. ...Como yo.",
];
function contarChiste() {
  const c = azar(CHISTES);
  comentar(c);
  despues(2.5 + c.length / 20, () => { if (escena === "mesa") ponerGesto("risa"); });
}

// ---------- CONSEJOS QUE AYUDAN DE VERDAD (cuando pierdes una vida) ----------
const CONSEJOS_JUEGO = {
  veintiuno: ["Un consejo gratis: con 17 o más, plántate. Con 11 o menos, pide sin miedo.", "Mira mi carta de arriba. Si es baja, es fácil que me pase."],
  duelo: ["Un consejo: guarda tu 10 para cuando yo apueste fuerte.", "Mírame la cara. Cuando sudo, voy de farol."],
  maldita: ["Cuenta las calaveras que quedan. Si son muchas, mira antes de robar.", "Guarda el Empujón para cuando sepas que arriba hay una calavera."],
  mentiroso: ["Solo hay 8 cartas buenas. Si ya han salido muchas, acúsame.", "Mezcla una carta buena con una mala. Así no sabré qué pensar."],
  poker: ["Cambia las cartas que no te sirvan. Una pareja ya gana a mucho.", "Si no cambio ninguna carta, ten cuidado: llevo algo bueno."],
  dados: ["Cuando te falte poco para 12, plántate. Pasarte te deja sin nada.", "Si llevas mucho en el bote, plántate antes de que salga la calavera."],
  memoria: ["Acuérdate de dónde salen las calaveras. Y si sabes una pareja, levántala primero.", "No levantes una carta nueva si ya sabes dónde está su pareja."],
};
function consejoUtil() {
  const p = partida;
  if (!p || p.dos || rivalActual() || p.consejoDado || trailer || !CONSEJOS_JUEGO[p.juego]) return;
  p.consejoDado = true;
  despues(3.6, () => { if (enJuego() && !dialogo) comentar(azar(CONSEJOS_JUEGO[p.juego])); });
}

// ---------- COMO JUEGAS (lo dice al acabar la partida) ----------
let estiloPendiente = null;   // decir() lo pone delante de lo siguiente que diga
function comentarioEstilo() {
  const t = (partida && partida.tiempos) || [];
  if (t.length < 3) return null;
  const media = t.reduce((a, b) => a + b, 0) / t.length;
  if (media < 1.8) return "Madre mía, eres como un perdigón: rapidísimo. Ni piensas.";
  if (media < 3.5) return "Juegas rápido y sin miedo. Eso me gusta... y me asusta.";
  if (media < 7) return "Piensas cada jugada. Como un buen tahúr.";
  return "Piensas más que un juez de paz. Casi me duermo.";
}

// ---------- TU CUMPLEANOS (se pone en Opciones) ----------
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
function esCumple() {
  const o = stats.opciones, d = new Date();
  return !!o.cumpleDia && o.cumpleMes !== undefined && o.cumpleMes !== null && d.getDate() === o.cumpleDia && d.getMonth() === o.cumpleMes;
}
const FRASES_CUMPLE = ["...", "Espera. Hoy es tu cumpleaños, ¿verdad?", "Feliz cumpleaños, forastero. Hoy la primera ronda la pago yo."];
function dibujarCumpleMenu() {   // letras amarillas en el menu
  if (!esCumple()) return;
  const b = 0.75 + 0.25 * Math.sin(tiempoTotal * 3);
  ctx.save(); ctx.shadowColor = "#ffd400"; ctx.shadowBlur = 14 * s * b;
  texto("¡FELIZ CUMPLEAÑOS, FORASTERO!", W / 2, H * 0.12 + (vertical ? 62 : 76) * s, (vertical ? 20 : 26) * s, `rgba(255, 221, 60, ${b})`, "center", true, W * 0.92);
  ctx.restore();
}

// ---------- CADA FOTOGRAMA ----------
function actualizarGestos(dt) {
  if (trailer) return;
  if (escena === "mesa" && agitado()) { relojRespiro -= dt; if (relojRespiro <= 0) { sonido("respiro"); relojRespiro = 1.6; } }
  if (dormido) { relojRonquido -= dt; if (relojRonquido <= 0) { sonido("ronquido"); relojRonquido = 2.8; } }
  if (escena !== "mesa" || !partida || partida.dos || rivalActual()) { antesTu = false; return; }
  if (!partida.tiempos) partida.tiempos = [];
  // Cuanto tardas en decidir (para decirte como juegas)
  const tu = enJuego() && decidesTu() && !pregunta && !verSalir;
  if (tu && !antesTu) { turnoDesde = tiempoTotal; enfado = 0; }
  if (!tu && antesTu) { const d = tiempoTotal - turnoDesde; if (d < 60) partida.tiempos.push(d); }
  antesTu = tu;
  // A veces se rie solo, sin decir nada; y una vez por partida, a lo mejor, un chiste malo
  if (enJuego() && !dialogo && !dormido) {
    relojRisa -= dt;
    if (relojRisa <= 0) { relojRisa = 45 + Math.random() * 45; if (Math.random() < 0.5) ponerGesto("risa"); }
    if (!partida.chiste && partida.fase !== "moneda" && tiempoTotal - partida.moneda.t > 45 && !bocadillo && Math.random() < dt / 40) {
      partida.chiste = true;
      if (Math.random() < 0.55) contarChiste();
    }
  }
  if (!tu || dormido) return;
  const espera = tiempoTotal - Math.max(ultimaAccion, turnoDesde);
  if (espera > 20 && enfado === 0) { enfado = 1; mirandoReloj = tiempoTotal; comentar(azar(FRASES_IMPACIENTE)); }
  else if (espera > 38 && enfado === 1) {
    enfado = 2; enfadoT = tiempoTotal;
    ponerGesto("furia"); golpearMesa();
    comentar(azar(["¡JUEGA DE UNA VEZ!", "¡¿Hoy o mañana, forastero?!", "Se me está apagando la pipa..."]));
    conseguirLogro("impaciente");
  } else if (espera > 65 && enfado === 2) {
    enfado = 3; dormido = true; relojRonquido = 1; bocadillo = null;
    conseguirLogro("dormilon");
  }
}
function reiniciarGestos() {
  dormido = false; enfado = 0; antesTu = false; toquesCara = 0; estiloPendiente = null;
  ultimaAccion = tiempoTotal; turnoDesde = tiempoTotal;
}
