// =====================================================================
//  EXTRAS: EL SALOON DE ARRIBA
//  Cuando completas Las Cinco Noches, la puerta del menu brilla. Si la tocas,
//  subes al saloon (la primera vez con una pequena escena) y aparece el boton EXTRAS.
//  Modos: Supervivencia, Reto del dia, Noche a tu medida y Dos jugadores.
// =====================================================================
let modo = null;   // modo extra en marcha: { tipo: "supervivencia" | "reto" | "medida" | "dos", ... } o null

const trastiendaAbierta = () => nochesHechas() >= NOCHES.length;   // ¿ya se puede subir?
const trastiendaVista = () => !!stats.trastienda;                 // ¿ya has subido alguna vez?

// ---------- LA PUERTA SECRETA (en el menu) ----------
function dibujarPuertaSecreta() {
  if (!trastiendaAbierta()) return;
  const { px, py, pw, ph } = posPuerta();
  const k = 0.5 + 0.5 * Math.sin(tiempoTotal * 2.5);   // late despacio, como si respirara
  ctx.save();
  ctx.shadowColor = "rgba(255, 190, 90, 0.95)"; ctx.shadowBlur = (12 + 16 * k) * s;
  ctx.strokeStyle = `rgba(255, 205, 120, ${0.45 + 0.45 * k})`; ctx.lineWidth = 3 * s;
  ctx.strokeRect(px, py, pw, ph);
  ctx.restore();
  // Luz que se escapa por debajo de la puerta
  const g = ctx.createLinearGradient(0, py + ph, 0, py + ph + 30 * s);
  g.addColorStop(0, `rgba(255, 200, 110, ${0.35 + 0.3 * k})`); g.addColorStop(1, "rgba(255, 200, 110, 0)");
  ctx.fillStyle = g; ctx.fillRect(px - 10 * s, py + ph, pw + 20 * s, 30 * s);
  if (!trastiendaVista()) texto("?", px + pw / 2, py - 16 * s, 22 * s, `rgba(255, 215, 140, ${0.5 + 0.5 * k})`);
  zonas.push({ x: px, y: py, w: pw, h: ph, accion: abrirPuertaSecreta });
}
function abrirPuertaSecreta() {
  sonido("puerta");
  if (trastiendaVista()) { panel = "extras"; return; }
  cambiarEscena("trastienda");   // la primera vez: escena de las escaleras
}

// ---------- ESCENA: SUBES AL SALOON (solo la primera vez) ----------
const FRASES_TRASTIENDA = [
  "La puerta del sótano cruje. Esta vez no da a la calle.",
  "Detrás hay unas escaleras que suben. Huele a whisky viejo y a serrín.",
  "Arriba está el saloon de El Último Trago: mesas tapadas con sábanas, un piano sin teclas, una barra llena de polvo.",
  "En la barra hay una nota con letra temblorosa: «Para el forastero que aguantó cinco noches. Aquí arriba se juega a otras cosas. — J.»",
];
function dibujarTrastienda() {
  ctx.fillStyle = "#0b0704"; ctx.fillRect(0, 0, W, H);
  // Escaleras en perspectiva: cada escalon mas estrecho y mas arriba, hacia una luz
  const cx = W / 2, abajo = H * 0.98, arriba = H * 0.3;
  const luz = ctx.createRadialGradient(cx, arriba, 5 * s, cx, arriba, 260 * s);
  luz.addColorStop(0, "rgba(255, 200, 120, 0.55)"); luz.addColorStop(1, "rgba(255, 200, 120, 0)");
  ctx.fillStyle = luz; ctx.fillRect(0, 0, W, H);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const k0 = i / n, k1 = (i + 1) / n;
    const y0 = mezcla(abajo, arriba, k0), y1 = mezcla(abajo, arriba, k1);
    const a0 = mezcla(Math.min(W * 0.9, 520 * s), 90 * s, k0) / 2, a1 = mezcla(Math.min(W * 0.9, 520 * s), 90 * s, k1) / 2;
    ctx.fillStyle = i % 2 ? "#3a2614" : "#4a311a";
    ctx.beginPath(); ctx.moveTo(cx - a0, y0); ctx.lineTo(cx + a0, y0); ctx.lineTo(cx + a1, y1); ctx.lineTo(cx - a1, y1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(255, 210, 140, ${0.08 + k1 * 0.25})`; ctx.lineWidth = 1.5 * s;
    ctx.beginPath(); ctx.moveTo(cx - a1, y1); ctx.lineTo(cx + a1, y1); ctx.stroke();
  }
  // El texto sale frase a frase, encima de un velo oscuro para que se lea
  ctx.fillStyle = "rgba(0, 0, 0, 0.55)"; ctx.fillRect(0, 0, W, H * 0.62);
  const ancho = Math.min(W * 0.86, 720 * s), tam = (vertical ? 16 : 18) * s;
  let y = H * (vertical ? 0.08 : 0.1);
  texto("EL SALOON DE ARRIBA", W / 2, y, (vertical ? 26 : 34) * s, "#ffcf7a"); y += 46 * s;
  let listo = true;
  FRASES_TRASTIENDA.forEach((frase, i) => {
    const a = entre((tiempoEscena - 0.8 - i * 2.2) / 0.8, 0, 1);
    if (a < 1) listo = false;
    ctx.globalAlpha = a;
    const lineas = textoLargo(frase, W / 2, y, ancho, tam, i === FRASES_TRASTIENDA.length - 1 ? "#f3e3c0" : "#b8a080", "center");
    y += lineas * tam * 1.35 + 14 * s;
  });
  ctx.globalAlpha = 1;
  if (!listo) {
    texto(`${toca(true)} para ver todo`, W - 20 * s, H - 20 * s, 12 * s, "#6a5a40", "right", false);
    zonas.push({ x: 0, y: 0, w: W, h: H, accion: () => { tiempoEscena = 99; } });
    return;
  }
  boton("Subir", W / 2 - 100 * s, H * 0.72, 200 * s, 54 * s, () => {
    stats.trastienda = true; guardarStats();
    conseguirLogro("trastienda");
    cambiarEscena("menu");
    panel = "extras";
  });
}

// ---------- PANEL EXTRAS (en el menu) ----------
function dibujarExtras() {
  const h = hojaPapel("EL SALOON DE ARRIBA");
  const reto = retoDeHoy();
  const lista = [
    { t: "Supervivencia", sub: `Partidas seguidas sin recuperar vidas · Récord: ${stats.mejorSuperv || 0} rondas`, accion: () => empezarModo({ tipo: "supervivencia", ronda: 1, vidasJ: 3 }) },
    { t: `Reto del día${reto.hecho ? "  ✓" : ""}`, sub: `Hoy: ${JUEGOS[reto.juego].nombre} · ${reto.giro.nombre}${reto.hecho ? " — ¡superado!" : ""}`, accion: () => empezarModo({ tipo: "reto" }) },
    { t: "Noche a tu medida", sub: "Tú pones las reglas: vidas, fichas, tienda...", accion: () => { panel = "medida"; } },
    { t: "Dos jugadores", sub: "El Veintiuno en el mismo móvil. Jeremías reparte.", accion: () => empezarModo({ tipo: "dos" }) },
    { t: `Noche 6: El otro lado${stats.logros.otrolado ? "  ✓" : ""}`, sub: "Ahora el sombrero es tuyo. Alguien despierta enfrente.", accion: () => empezarModo({ tipo: "noche6", rival: "forastero" }) },
    { t: `La familia Cuervo${familiaCompleta() ? "  ✓" : ""}`, sub: `Clementine, Elías, Abigail y Josiah. Ganas a uno y sale el siguiente (${FAMILIA.filter((f) => familiaVencida(f.id)).length}/${FAMILIA.length})`, accion: () => { panel = "familia"; } },
    { t: `El Torneo${stats.logros.torneo ? "  ✓" : ""}`, sub: `Todos los juegos seguidos. Gana 4 y eres el campeón · Récord: ${stats.mejorTorneo || 0}`, accion: () => empezarModo({ tipo: "torneo", i: 0, ganadas: 0 }) },
    { t: `Encuesta del forastero${stats.encuesta && stats.encuesta.hecha ? "  ✓" : ""}`, sub: "Cinco preguntas sobre el juego. Es un requisito para El Tambor.", accion: () => { panel = "encuesta"; encuestaPaso = 0; } },
    { t: tamborAbierto() ? `El Tambor${stats.logros.ruleta ? "  ✓" : ""}` : "El Tambor  🔒", sub: tamborAbierto() ? "Un revólver, balas de verdad y de fogueo. Tres tandas." : `Juego secreto · Requisitos: ${requisitosTambor().filter((r) => r.ok).length}/5`, accion: () => { panel = "tambor"; } },
  ];
  const alto = Math.min((vertical ? 60 : 52) * s, (h.alto - 170 * s) / lista.length - 8 * s), hueco = 8 * s, bw = h.ancho - 40 * s;
  lista.forEach((o, i) => boton(o.t, h.x + 20 * s, h.y + 66 * s + i * (alto + hueco), bw, alto, o.accion, true, o.sub));
  const yInfo = h.y + 66 * s + lista.length * (alto + hueco) + 14 * s;
  textoLargo("Aquí arriba no hay puerta que abrir. Solo se juega por jugar.", W / 2, yInfo, h.ancho - 40 * s, 14 * s, "#5a4530", "center");
  boton("Volver", W / 2 - 70 * s, h.y + h.alto - 60 * s, 140 * s, 42 * s, () => { panel = null; });
}

// ---------- EMPEZAR UN MODO ----------
// Sin la intro del despertar: directos a la mesa, Jeremias dice algo y empieza
function empezarModo(m) {
  panel = null;
  empezarJuego();
  modo = m;
  cambiarEscena("mesa");
  if (m.tipo === "supervivencia") {
    decir(["Supervivencia. Partida tras partida, y las vidas que pierdas no vuelven.", "Cada tres rondas te invito a un trago. A ver cuánto aguantas, forastero."], siguienteRonda);
  } else if (m.tipo === "reto") {
    const r = retoDeHoy();
    modo.reto = r;
    decir([`El reto de hoy: ${JUEGOS[r.juego].nombre}. ${r.giro.desc}`, r.hecho ? "Ya lo superaste hoy. Pero puedes volver a intentarlo." : "Mañana habrá otro. Hoy, este."],
      () => explicarAntes(r.juego, () => empezarPartida(r.juego, r.dif, Object.assign({ cartel: { arriba: "RETO DEL DÍA", nombre: JUEGOS[r.juego].nombre.toUpperCase(), abajo: r.giro.nombre } }, r.giro.reglas))));
  } else if (m.tipo === "medida") {
    const md = medida();
    decir(["Tus reglas, forastero. A ver si te salen bien."],
      () => explicarAntes(md.juego, () => empezarPartida(md.juego, md.dif, { vidasJ: md.vidasJ, vidasV: md.vidasV, fichas: md.fichas, sinTienda: !md.tienda,
        cartel: { arriba: "NOCHE A TU MEDIDA", nombre: JUEGOS[md.juego].nombre.toUpperCase(), abajo: `Tú ${md.vidasJ} ♥ · Él ${md.vidasV} ♥ · ${md.fichas} fichas` } })));
  } else if (m.tipo === "clementine") {
    decir(FRASES_CLEMENTINE.intro, () => explicarAntes("poker", () => empezarPartida("poker", "normal",
      { cartel: { arriba: "LA DAMA DEL SALOON", nombre: "CLEMENTINE CUERVO", abajo: "«la de la carta en la manga»" } })));
  } else if (m.tipo === "familia") {
    const f = FAMILIA[m.familiar];
    decir(f.intro, () => explicarAntes(f.juego, () => empezarPartida(f.juego, f.dif,
      { vidasV: f.vidasV, cartel: { arriba: `LA FAMILIA CUERVO · ${f.parentesco.toUpperCase()}`, nombre: RIVALES[f.id].nombreLargo, abajo: JUEGOS[f.juego].nombre } })));
  } else if (m.tipo === "torneo") {
    modo.lista = JUEGOS_DE_MESA().filter((k) => !juegoBloqueado(k));
    decir(["El Torneo del Cuervo. Todos mis juegos, uno detrás de otro.", `Son ${modo.lista.length}. Si me ganas ${Math.ceil(modo.lista.length / 2 + 0.01)}, eres el campeón de El Último Trago.`, "Dos vidas por juego. Sin descanso."], siguienteTorneo);
  } else if (m.tipo === "tambor") {
    explicarAntes("tambor", () => empezarPartida("tambor", "normal", { vidasJ: TANDAS[0].vidas, vidasV: TANDAS[0].vidas, sinTienda: true, cartel: { arriba: "EL JUEGO SECRETO", nombre: "EL TAMBOR", abajo: "Tanda 1 de 3 · balas de verdad y de fogueo" } }));
  } else if (m.tipo === "noche6") {
    // Primero la camara da la vuelta a la mesa; el forastero despierta; y entonces habla
    modo.giroT = tiempoTotal + 0.5;
    despues(0.5 + DUR_GIRO + 3, () => decir(FRASES_NOCHE6.intro, () => empezarPartida("veintiuno", "normal",
      { sinTienda: true, cartel: { arriba: "NOCHE 6", nombre: "EL OTRO LADO", abajo: "Ahora la silla es tuya" } })));
  } else if (m.tipo === "dos") {
    decir(["¿Dos forasteros? Hacía años que no veía algo así.", "Yo reparto y vosotros jugáis al Veintiuno. Pasaos el móvil cuando os toque...", "...y no miréis las cartas del otro. Lo sabré."],
      () => empezarPartida("veintiuno", "normal", { dos: true, vidasJ: 3, vidasV: 3, cartel: { arriba: "JUGADOR 1 CONTRA JUGADOR 2", nombre: "EL VEINTIUNO", abajo: "Jeremías reparte" } }));
  }
}
// La primera vez que juegas a algo, Jeremias te lo explica
function explicarAntes(clave, alTerminar) {
  if (!stats.explicado) stats.explicado = {};
  if (stats.explicado[clave] || !EXPLICACION[clave]) { alTerminar(); return; }
  stats.explicado[clave] = true; guardarStats();
  decir(EXPLICACION[clave], alTerminar);
}
// Nombre de cada lado de la mesa (en Dos jugadores no hay vaquero jugando)
function nombreJugador(quien) {
  if (partida && partida.dos) return quien === "j" ? "Jugador 1" : "Jugador 2";
  return quien === "j" ? "Tú" : "El vaquero";
}

// ---------- SUPERVIVENCIA ----------
function siguienteRonda() {
  const r = modo.ronda;
  const juegos = JUEGOS_DE_MESA().filter((k) => k !== modo.ultimo);   // nunca el mismo dos veces seguidas
  const juego = azar(juegos);
  modo.ultimo = juego;
  const dif = r <= 2 ? "facil" : r <= 5 ? "normal" : "pesadilla";   // cada vez mas dificil
  explicarAntes(juego, () => empezarPartida(juego, dif, { vidasJ: modo.vidasJ, vidasMaxJ: 3,
    cartel: { arriba: `SUPERVIVENCIA · RONDA ${r}`, nombre: JUEGOS[juego].nombre.toUpperCase(), abajo: `${DIFICULTADES[dif].nombre} · te quedan ${modo.vidasJ} ♥` } }));
}

// ---------- RETO DEL DIA ----------
// La fecha decide el reto: todos los jugadores tienen el mismo reto el mismo dia
function hoy() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
// Numeros "al azar" que salen siempre iguales con la misma semilla (asi el reto de hoy no cambia)
function azarConSemilla(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const GIROS = [
  { nombre: "Una sola vida",    desc: "Los dos tenéis una sola vida.",                   reglas: { vidasJ: 1, vidasV: 1 } },
  { nombre: "Tienda cerrada",   desc: "Hoy la tienda está cerrada.",                     reglas: { sinTienda: true } },
  { nombre: "Bolsillos vacíos", desc: "Empezáis con solo 2 fichas.",                     reglas: { fichas: 2 } },
  { nombre: "Noche larga",      desc: "El vaquero tiene 4 vidas.",                       reglas: { vidasV: 4 } },
  { nombre: "Bolsillos llenos", desc: "Empezáis con 8 fichas: manos largas.",            reglas: { fichas: 8 } },
  { nombre: "Pesadilla",        desc: "Dificultad Pesadilla... pero tú tienes 4 vidas.", reglas: { vidasJ: 4 }, dif: "pesadilla" },
];
function retoDeHoy() {
  const fecha = hoy();
  const azarHoy = azarConSemilla(Number(fecha.replace(/-/g, "")));
  const juegos = JUEGOS_DE_MESA();
  const juego = juegos[Math.floor(azarHoy() * juegos.length)];
  const giro = GIROS[Math.floor(azarHoy() * GIROS.length)];
  return { fecha, juego, giro, dif: giro.dif || "normal", hecho: !!(stats.retos || {})[fecha] };
}

// ---------- NOCHE A TU MEDIDA ----------
function medida() {
  stats.medida = Object.assign({ juego: "veintiuno", dif: "normal", vidasJ: 3, vidasV: 3, fichas: 4, tienda: true }, stats.medida || {});
  return stats.medida;
}
function dibujarMedida() {
  const h = hojaPapel("NOCHE A TU MEDIDA", false);
  const md = medida();
  const paso = Math.min(54 * s, (h.alto - 170 * s) / 6);
  const fila = (i, etiqueta, valor, cambiar) => {
    const yy = h.y + 80 * s + i * paso, derecha = h.x + h.ancho - 20 * s;
    texto(etiqueta, h.x + 22 * s, yy, (vertical ? 15 : 17) * s, "#2b1d10", "left", true, h.ancho - 250 * s);
    boton("<", derecha - 200 * s, yy - 16 * s, 42 * s, 32 * s, () => { cambiar(-1); guardarStats(); });
    texto(valor, derecha - 100 * s, yy, 15 * s, "#3a2410", "center", true, 110 * s);
    boton(">", derecha - 42 * s, yy - 16 * s, 42 * s, 32 * s, () => { cambiar(1); guardarStats(); });
  };
  const rodar = (lista, actual, d) => lista[(lista.indexOf(actual) + d + lista.length) % lista.length];
  const juegos = Object.keys(JUEGOS).filter((k) => !juegoBloqueado(k));
  fila(0, "Juego", JUEGOS[md.juego].nombre, (d) => { md.juego = rodar(juegos, md.juego, d); });
  fila(1, "Dificultad", DIFICULTADES[md.dif].nombre, (d) => { md.dif = rodar(Object.keys(DIFICULTADES), md.dif, d); });
  fila(2, "Tus vidas", "♥".repeat(md.vidasJ), (d) => { md.vidasJ = entre(md.vidasJ + d, 1, 5); });
  fila(3, "Sus vidas", "♥".repeat(md.vidasV), (d) => { md.vidasV = entre(md.vidasV + d, 1, 5); });
  fila(4, "Fichas", `${md.fichas}`, (d) => { md.fichas = entre(md.fichas + d * 2, 2, 10); });
  fila(5, "Tienda", md.tienda ? "Abierta" : "Cerrada", () => { md.tienda = !md.tienda; });
  texto("No cuenta para logros ni récords: es para practicar y divertirse.", W / 2, h.y + h.alto - 92 * s, 12.5 * s, "#5a4530", "center", false, h.ancho - 30 * s);
  filaBotones([
    { t: "Volver", w: 130 * s, accion: () => { panel = "extras"; } },
    { t: "¡A jugar!", w: 170 * s, accion: () => empezarModo({ tipo: "medida" }) },
  ], h.y + h.alto - 64 * s, 44 * s, 14 * s);
}

// ---------- DOS JUGADORES: el telon para pasarse el movil ----------
function dibujarTelon(quien) {
  ctx.fillStyle = "rgba(10, 6, 3, 0.97)"; ctx.fillRect(0, 0, W, H);
  texto("PÁSALE EL MÓVIL AL", W / 2, H * 0.34, 16 * s, "#c9ad78");
  texto(nombreJugador(quien).toUpperCase(), W / 2, H * 0.34 + 48 * s, (vertical ? 36 : 44) * s, "#e8d3a0");
  texto("Que el otro no mire tus cartas", W / 2, H * 0.34 + 90 * s, 14 * s, "#8a7a60", "center", false);
  boton("Estoy listo", W / 2 - 100 * s, H * 0.34 + 120 * s, 200 * s, 52 * s, () => { partida.lado = quien; });
}

// ---------- AL ACABAR LA PARTIDA DE UN MODO ----------
function finModo(ganador) {
  const m = modo, gana = ganador === "j";
  const fin = (frases, res) => decir(frases, () => { partida = null; mostrarResultado(res); });
  const otraVez = { t: "Otra vez", accion: () => empezarModo(Object.assign({}, m, m.tipo === "supervivencia" ? { ronda: 1, vidasJ: 3, ultimo: null } : {})) };
  const alSaloon = { t: "Al saloon", accion: () => { volverAlMenu(); panel = "extras"; } };
  if (m.tipo === "supervivencia") {
    if (gana) {
      const hechas = m.ronda;
      stats.mejorSuperv = Math.max(stats.mejorSuperv || 0, hechas); guardarStats();
      if (hechas >= 5) conseguirLogro("superviviente");
      if (partida.juego !== "mentiroso") m.vidasJ = partida.vidas.j;   // el Mentiroso se juega a 1 vida: no cuenta
      m.ronda++;
      const trago = hechas % 3 === 0 && m.vidasJ < 3;   // cada 3 rondas, un trago: +1 vida
      if (trago) m.vidasJ++;
      decir([`Ronda ${hechas} superada.`, trago ? "Toma, un trago de whisky. Invita la casa. (+1 vida)" : azar(["Siguiente.", "No te relajes.", "Je. Otra más.", "Aún te quedan fuerzas, ¿eh?"])],
        () => { partida = null; siguienteRonda(); });
    } else {
      const hechas = m.ronda - 1;
      fin(["Se acabó, forastero.", `Has aguantado ${hechas} ronda${hechas === 1 ? "" : "s"}.`], {
        titulo: "SUPERVIVENCIA", color: "#e8d3a0",
        lineas: [`Rondas superadas: ${hechas}`, `Tu récord: ${stats.mejorSuperv || 0}`], botones: [otraVez, alSaloon] });
    }
  } else if (m.tipo === "reto") {
    if (gana) {
      if (!stats.retos) stats.retos = {};
      stats.retos[m.reto.fecha] = true; guardarStats();
      conseguirLogro("reto");
    }
    fin(gana ? ["Reto superado. Je. Mañana será más difícil."] : ["Hoy no ha sido tu día, forastero."], {
      titulo: gana ? "RETO SUPERADO" : "RETO FALLIDO", color: gana ? "#ffcf7a" : "#a01515",
      lineas: [`${JUEGOS[m.reto.juego].nombre} · ${m.reto.giro.nombre}`, `Retos superados: ${Object.keys(stats.retos || {}).length}`, "Mañana hay un reto nuevo."], botones: [otraVez, alSaloon] });
  } else if (m.tipo === "medida") {
    fin(gana ? ["Con tus reglas y todo... bien jugado."] : ["Tus reglas, y aun así te gano. Je."], {
      titulo: gana ? "HAS GANADO" : "HAS PERDIDO", color: gana ? "#ffcf7a" : "#a01515", lineas: ["Noche a tu medida"], botones: [otraVez, alSaloon] });
  } else if (m.tipo === "clementine") {
    if (gana) premioClementine();
    fin(gana ? FRASES_CLEMENTINE.gana : FRASES_CLEMENTINE.pierde, {
      titulo: gana ? "LA NOCHE DE CLEMENTINE" : "GANA CLEMENTINE", color: gana ? "#ffcf7a" : "#c0392b",
      lineas: gana ? ["Le has ganado a la dama del saloon.", "Premio: la flor de Clementine, gratis en el Baúl."] : ["Vigila sus mangas: si ves brillar una carta, tócala.", "La vela de la tienda no la deja hacer trampas."],
      botones: [otraVez, alSaloon] });
  } else if (m.tipo === "familia") {
    const f = FAMILIA[m.familiar];
    if (gana) {
      if (!stats.familia) stats.familia = {};
      stats.familia[f.id] = true; guardarStats();
      ganarCromo(f.id);
      if (familiaCompleta()) conseguirLogro("familia");
    }
    const sig = FAMILIA[m.familiar + 1];
    fin(gana ? f.victoria : f.derrota, {
      titulo: gana ? `HAS VENCIDO A ${RIVALES[f.id].nombreLargo}` : `GANA ${RIVALES[f.id].nombreLargo}`, color: gana ? "#ffcf7a" : "#c0392b",
      lineas: gana ? [sig ? `Siguiente: ${RIVALES[sig.id].nombreLargo} (${sig.parentesco.toLowerCase()})` : "Has vencido a toda la familia Cuervo.", familiaCompleta() && nochesHechas() >= NOCHES.length ? "¡La segunda parte de la historia está abierta!" : ""] : [`${JUEGOS[f.juego].nombre} · ${DIFICULTADES[f.dif].nombre}`],
      botones: [gana && sig ? { t: "Siguiente", accion: () => empezarFamiliar(m.familiar + 1) } : otraVez, { t: "La familia", accion: () => { volverAlMenu(); panel = "familia"; } }] });
  } else if (m.tipo === "torneo") {
    if (gana) m.ganadas++;
    m.i++;
    const n = m.lista.length, meta = Math.ceil(n / 2 + 0.01);
    if (m.i < n) {
      decir([gana ? azar(["Ese es tuyo.", "Hm. Uno para ti.", "Bien jugado. Siguiente."]) : azar(["Ese es mío. Je.", "La casa gana. Siguiente.", "Uno para mí."]), `Llevas ${m.ganadas} de ${m.i}.`], () => { partida = null; siguienteTorneo(); });
    } else {
      stats.mejorTorneo = Math.max(stats.mejorTorneo || 0, m.ganadas); guardarStats();
      const campeon = m.ganadas >= meta;
      if (campeon) conseguirLogro("torneo");
      if (m.ganadas >= n) conseguirLogro("torneo7");
      fin(campeon ? ["...", `${m.ganadas} de ${n}. Eres el campeón del Cuervo, forastero.`] : [`${m.ganadas} de ${n}. El campeón sigo siendo yo.`], {
        titulo: campeon ? "¡CAMPEÓN DEL CUERVO!" : "FIN DEL TORNEO", color: campeon ? "#ffcf7a" : "#b8a080",
        lineas: [`Juegos ganados: ${m.ganadas} de ${n}`, `Tu récord: ${stats.mejorTorneo}`], botones: [{ t: "Otro torneo", accion: () => empezarModo({ tipo: "torneo", i: 0, ganadas: 0 }) }, alSaloon] });
    }
  } else if (m.tipo === "tambor") {
    if (gana) conseguirLogro("ruleta");
    fin(gana ? ["...", "Se acabó. Has ganado al juego que nadie gana.", "Ahora sí, forastero. Ya no tengo nada más que enseñarte."] : ["Je. La suerte también se acaba.", "Vuelve cuando quieras. El tambor siempre está cargado."], {
      titulo: gana ? "HAS GANADO EL TAMBOR" : "GANA JEREMÍAS", color: gana ? "#ffcf7a" : "#a01515", lineas: ["El Tambor · el juego secreto"], botones: [otraVez, alSaloon] });
  } else if (m.tipo === "noche6") {
    if (gana) conseguirLogro("otrolado");
    // Aqui no se va directo al resultado: antes hay una pequena escena (otrolado.js)
    decir(gana ? FRASES_NOCHE6.gana : FRASES_NOCHE6.pierde, () => empezarFinOtroLado(gana, {
      titulo: gana ? "NOCHE 6 · EL OTRO LADO" : "EL FORASTERO SE VA", color: gana ? "#ffcf7a" : "#b8a080",
      lineas: gana ? ["La mesa es tuya. Y ahora, también la compañía.", "Cada noche despertará alguien nuevo en esa silla."] : ["La puerta se abre... para él.", "Tú te quedas. Esperando al siguiente."],
      botones: [otraVez, alSaloon] }));
  } else if (m.tipo === "dos") {
    const nombre = nombreJugador(ganador);
    fin([`¡Gana el ${nombre}!`, "Je. Hacía cien años que no me divertía tanto mirando."], {
      titulo: `¡GANA EL ${nombre.toUpperCase()}!`, color: "#ffcf7a", lineas: ["El Veintiuno · Dos jugadores"], botones: [{ t: "Revancha", accion: () => empezarModo({ tipo: "dos" }) }, alSaloon] });
  }
}

// Pantalla de resultado de los modos extra
let resultado = null;   // { titulo, color, lineas, botones }
function mostrarResultado(res) { resultado = res; cambiarEscena("resultado"); }
function dibujarResultado() {
  ctx.fillStyle = "#0b0704"; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = Math.min(1, tiempoEscena / 0.8);
  let y = H * (vertical ? 0.3 : 0.32);
  texto(resultado.titulo, W / 2, y, (vertical ? 32 : 48) * s, resultado.color, "center", true, W * 0.92); y += 56 * s;
  resultado.lineas.forEach((l) => { texto(l, W / 2, y, 18 * s, "#b8a080", "center", false, W * 0.9); y += 30 * s; });
  ctx.globalAlpha = 1;
  if (tiempoEscena > 0.8) filaBotones(resultado.botones.map((b) => ({ t: b.t, w: 200 * s, accion: b.accion })), y + 30 * s, 50 * s, 16 * s);
}
