// =====================================================================
//  MODOS NUEVOS (v0.19)
//  - Cromos coleccionables (sustituyen al Diario).
//  - Tu personaje: eliges como eres (sale en tu marcador y en el cartel de SE BUSCA).
//  - La familia Cuervo: Clementine, Elias, Abigail y Josiah. Ganas a uno y se abre el siguiente.
//  - El Torneo: los 7 juegos seguidos.
//  - Modo experto: sin tienda y sin manias (se elige al pulsar JUGAR).
//  - Historia, segunda parte: "La familia" (cuando completas las 5 noches y a toda la familia).
//  - La encuesta del forastero (requisito para El Tambor).
//  - El Tambor: el juego secreto del revolver (juegos/tambor.js) y sus requisitos.
// =====================================================================

// ---------- TU PERSONAJE ----------
const PERSONAJES = {
  forastero: { nombre: "El Forastero", cartel: "EL FORASTERO" },
  forastera: { nombre: "La Forastera", cartel: "LA FORASTERA" },
  tahur:     { nombre: "El Tahúr",     cartel: "EL TAHÚR" },
  pistolera: { nombre: "La Pistolera", cartel: "LA PISTOLERA" },
};
const personajeId = () => (PERSONAJES[stats.opciones.personaje] ? stats.opciones.personaje : "forastero");
// Una cara dibujada con lineas (para el cartel de SE BUSCA, tu marcador y el panel). r = radio de la cabeza.
function caraPersonaje(id, cx, cy, r, color) {
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(1, r * 0.12); ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  for (const dx of [-0.38, 0.38]) { ctx.beginPath(); ctx.arc(cx + dx * r, cy - 0.05 * r, r * 0.1, 0, Math.PI * 2); ctx.fill(); }   // ojos
  const sombreroAncho = (ala, copaAlta) => {
    ctx.beginPath(); ctx.moveTo(cx - ala * r, cy - 0.7 * r); ctx.lineTo(cx + ala * r, cy - 0.7 * r);
    ctx.moveTo(cx - 0.8 * r, cy - 0.7 * r); ctx.lineTo(cx - 0.72 * r, cy - copaAlta * r); ctx.lineTo(cx + 0.72 * r, cy - copaAlta * r); ctx.lineTo(cx + 0.8 * r, cy - 0.7 * r); ctx.stroke();
  };
  if (id === "forastero") { sombreroAncho(1.7, 1.75); ctx.beginPath(); ctx.moveTo(cx - 0.35 * r, cy + 0.45 * r); ctx.lineTo(cx + 0.35 * r, cy + 0.45 * r); ctx.stroke(); }
  if (id === "forastera") {
    sombreroAncho(1.45, 1.55);
    ctx.beginPath(); ctx.moveTo(cx - 0.95 * r, cy - 0.3 * r); ctx.quadraticCurveTo(cx - 1.25 * r, cy + 0.9 * r, cx - 0.9 * r, cy + 1.5 * r);
    ctx.moveTo(cx + 0.95 * r, cy - 0.3 * r); ctx.quadraticCurveTo(cx + 1.25 * r, cy + 0.9 * r, cx + 0.9 * r, cy + 1.5 * r); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy + 0.3 * r, 0.3 * r, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  }
  if (id === "tahur") {   // bombin y bigote
    ctx.beginPath(); ctx.arc(cx, cy - 0.75 * r, 0.75 * r, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 1.05 * r, cy - 0.72 * r); ctx.lineTo(cx + 1.05 * r, cy - 0.72 * r); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 0.5 * r, cy + 0.42 * r); ctx.quadraticCurveTo(cx - 0.25 * r, cy + 0.2 * r, cx, cy + 0.35 * r); ctx.quadraticCurveTo(cx + 0.25 * r, cy + 0.2 * r, cx + 0.5 * r, cy + 0.42 * r); ctx.stroke();
  }
  if (id === "pistolera") {   // panuelo tapando la boca y una trenza
    sombreroAncho(1.5, 1.6);
    ctx.beginPath(); ctx.moveTo(cx - 0.9 * r, cy + 0.15 * r); ctx.lineTo(cx + 0.9 * r, cy + 0.15 * r); ctx.lineTo(cx, cy + 0.95 * r); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 0.9 * r, cy); for (let i = 1; i <= 4; i++) ctx.lineTo(cx + (i % 2 ? 1.2 : 1.0) * r, cy + i * 0.35 * r); ctx.stroke();
  }
  ctx.restore();
}

// ---------- CROMOS ----------
const CROMOS = [
  { id: "jeremias",   nombre: "Jeremías Cuervo", desc: "El dueño de la mesa. Fuma en pipa y nunca pierde. Casi nunca." },
  { id: "clementine", nombre: "Clementine",      desc: "Su mujer. Canta, juega y esconde cartas en la manga.", gana: true },
  { id: "elias",      nombre: "Elías Cuervo",    desc: "El hermano mayor. Su caballo blanco volvió solo.", gana: true },
  { id: "abigail",    nombre: "Abigail Cuervo",  desc: "La madre. Tiraba los dados mejor que nadie en Polvo Seco.", gana: true },
  { id: "josiah",     nombre: "Josiah Cuervo",   desc: "El padre. «Nunca pierdas, Jeremías.»", gana: true },
  { id: "forastero",  nombre: "El forastero",    desc: "Alguien que se quedó dormido en el saloon equivocado." },
  { id: "lampara",    nombre: "La lámpara",      desc: "Lleva parpadeando desde 1887." },
  { id: "puerta",     nombre: "La puerta",       desc: "Solo se abre para quien gana tres veces." },
  { id: "botella",    nombre: "El whisky",       desc: "Nadie sabe quién rellena la botella." },
  { id: "pipa",       nombre: "La pipa",         desc: "Antes era una paja. Ahora echa humo cuando está nervioso." },
  { id: "reloj",      nombre: "El reloj",        desc: "Siempre es casi medianoche." },
  { id: "cartel",     nombre: "SE BUSCA",        desc: "Quinientos dólares. Vivo o muerto." },
  { id: "bartolo",    nombre: "Bartolo",         desc: "La rata del sótano. Tócala cuando cruce la mesa.", especial: true },
  { id: "espejo",     nombre: "El espejo",       desc: "Encuentra las 5 cosas raras del espejo.", especial: true },
  ...OBJETOS.map((o) => ({ id: o.id, nombre: o.nombre, desc: o.desc, objeto: true })),
];
const cromosTengo = () => Object.keys(stats.cromos || {}).filter((id) => CROMOS.some((c) => c.id === id)).length;
// silencioso: no sale el cartel (por ejemplo, los objetos ya ensenan el suyo)
function ganarCromo(id, silencioso = false) {
  if (trailer) return;
  const c = CROMOS.find((x) => x.id === id);
  if (!c) return;
  if (!stats.cromos) stats.cromos = {};
  if (stats.cromos[id]) return false;
  stats.cromos[id] = true; guardarStats();
  if (!silencioso) avisosLogro.push({ titulo: "¡CROMO NUEVO!", nombre: c.nombre, desc: `Colección: ${cromosTengo()} de ${CROMOS.length}`, extra: "", t: null });
  if (cromosTengo() >= 10) conseguirLogro("cromos10");
  if (cromosTengo() >= CROMOS.length) conseguirLogro("cromos");
  return true;
}
// Al ganar una partida: un sobre con un cromo al azar (si sale repetido, 2 fichas para tu bolsa)
function ganarCromoAlAzar() {
  if (trailer) return;
  const sobre = CROMOS.filter((c) => !c.gana && !c.especial && !c.objeto);
  const faltan = sobre.filter((c) => !(stats.cromos || {})[c.id]);
  const c = faltan.length && Math.random() < 0.7 ? azar(faltan) : azar(sobre);
  if (!ganarCromo(c.id)) ganarBolsa(2);
}
// El dibujito de cada cromo
function iconoCromo(id, cx, cy, k) {
  const c = CROMOS.find((x) => x.id === id);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  if (c.objeto) dibujarObjeto(id, 0, 0, 1.6);
  else if (FAMILIA_ROPA[id]) dibujarCabecita(FAMILIA_ROPA[id], 0, 4 * s, id === "jeremias");
  else if (id === "lampara") {
    ctx.fillStyle = "#2c2c2c"; ctx.beginPath(); ctx.moveTo(-18 * s, 0); ctx.lineTo(18 * s, 0); ctx.lineTo(7 * s, -12 * s); ctx.lineTo(-7 * s, -12 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe6a0"; ctx.beginPath(); ctx.arc(0, 3 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,220,150,0.25)"; ctx.beginPath(); ctx.moveTo(-10 * s, 3 * s); ctx.lineTo(10 * s, 3 * s); ctx.lineTo(24 * s, 30 * s); ctx.lineTo(-24 * s, 30 * s); ctx.closePath(); ctx.fill();
  } else if (id === "puerta") {
    ctx.fillStyle = "#3a2414"; ctx.fillRect(-14 * s, -26 * s, 28 * s, 52 * s); ctx.fillStyle = "#fff0c0"; ctx.fillRect(-14 * s, 24 * s, 28 * s, 3 * s);
    ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.arc(8 * s, 2 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill();
  } else if (id === "botella") dibujarBotella(0, -20 * s, 0.3);
  else if (id === "pipa") { ctx.scale(1.6, 1.6); dibujarPipa(-28 * s, -14 * s, 0); }
  else if (id === "reloj") {
    ctx.fillStyle = "#3b2414"; ctx.beginPath(); ctx.arc(0, 0, 22 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d8c8a0"; ctx.beginPath(); ctx.arc(0, 0, 18 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -14 * s); ctx.moveTo(0, 0); ctx.lineTo(-9 * s, -3 * s); ctx.stroke();
  } else if (id === "cartel") {
    ctx.fillStyle = "#b89a68"; ctx.fillRect(-18 * s, -24 * s, 36 * s, 48 * s);
    texto("SE BUSCA", 0, -16 * s, 6.5 * s, "#3a2410");
    ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.arc(0, 2 * s, 7 * s, 0, Math.PI * 2); ctx.stroke();
    texto("$500", 0, 18 * s, 6 * s, "#5a1a10");
  } else if (id === "bartolo") dibujarRataEn(0, 8 * s, 1, 1.4);
  else if (id === "espejo") {
    ctx.fillStyle = "#4a3218"; ctx.beginPath(); ctx.ellipse(0, 0, 18 * s, 25 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3a4550"; ctx.beginPath(); ctx.ellipse(0, 0, 14 * s, 21 * s, 0, 0, Math.PI * 2); ctx.fill();
    dibujarRareza("ojos", 0, 0, 0.9);
  }
  ctx.restore();
}
// Panel CROMOS (en el menu; sustituye al Diario)
let cromoElegido = null;
function dibujarCromos() {
  const h = hojaPapel("CROMOS");
  texto(`${cromosTengo()} de ${CROMOS.length} · Ganas uno con cada victoria`, W / 2, h.y + 58 * s, 13 * s, "#5a4530", "center", false);
  const cols = vertical ? 3 : 5, filas = vertical ? 3 : 2;
  const porPagina = cols * filas, paginas = Math.ceil(CROMOS.length / porPagina);
  const hueco = 10 * s, cw = Math.min(120 * s, (h.ancho - 40 * s - (cols - 1) * hueco) / cols), chh = Math.min(cw * 1.4, (h.alto - 230 * s) / filas - hueco);
  const x0 = W / 2 - (cols * cw + (cols - 1) * hueco) / 2, y0 = h.y + 78 * s;
  CROMOS.slice(paginaPanel * porPagina, (paginaPanel + 1) * porPagina).forEach((c, i) => {
    const x = x0 + (i % cols) * (cw + hueco), y = y0 + Math.floor(i / cols) * (chh + hueco);
    const tiene = !!(stats.cromos || {})[c.id];
    ctx.fillStyle = tiene ? "#efe2c0" : "#a8946c"; ctx.strokeStyle = cromoElegido === c.id ? "#a01515" : "#7a5a30"; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.roundRect(x, y, cw, chh, 6 * s); ctx.fill(); ctx.stroke();
    if (tiene) {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, cw, chh - 22 * s); ctx.clip();
      iconoCromo(c.id, x + cw / 2, y + (chh - 22 * s) / 2, Math.min(1.3, cw / (80 * s)));
      ctx.restore();
      texto(c.nombre, x + cw / 2, y + chh - 12 * s, 11 * s, "#2b1d10", "center", true, cw - 6 * s);
    } else texto("?", x + cw / 2, y + chh / 2, 30 * s, "#6a5530");
    zonas.push({ x, y, w: cw, h: chh, accion: () => { cromoElegido = c.id; } });
  });
  const el = CROMOS.find((c) => c.id === cromoElegido);
  if (el) {
    const tiene = !!(stats.cromos || {})[el.id];
    textoLargo(tiene ? `${el.nombre}: ${el.desc}` : el.objeto ? "Un objeto escondido. A veces brilla algo en la habitación." : el.gana ? "Gánale a este familiar en La familia Cuervo." : el.especial ? el.desc : "Sale al azar al ganar partidas.", W / 2, h.y + h.alto - 96 * s, h.ancho - 50 * s, 13 * s, "#3a2410", "center");
  }
  botonesPagina(h, paginas);
  texto(`${toca(true)} fuera para cerrar`, W / 2, h.y + h.alto - 14 * s, 12 * s, "#6a5030", "center", false);
}

// ---------- LA FAMILIA CUERVO ----------
const FAMILIA_ROPA = {
  jeremias:   { copa: "#4a2f1a", ala: "#553620", panuelo: "#7d1d1d", ojos: "#ffe9b0" },
  clementine: RIVALES.clementine.ropa,
  forastero:  RIVALES.forastero.ropa,
};
Object.assign(RIVALES, {
  elias: {
    nombre: "Elías", nombreLargo: "ELÍAS CUERVO", voz: "elias",
    ropa: { copa: "#d8d0c0", ala: "#e2dccd", panuelo: "#3a5a8a", abrigo: "#6a5a40", adorno: "pluma", paja: false, cicatriz: false, ojos: "#bfe6ff" },
    gana: ["Je. Como cuando éramos niños.", "Hermanito, eso no se hace así.", "Te leo la cara, forastero. Igual que a él."],
    pierde: ["Vaya. Me recuerdas a alguien.", "Hm. Buen ojo.", "Esa mano tenía que ser mía..."],
    cambios: [["del vaquero", "de Elías"], ["Del vaquero", "De Elías"], ["al vaquero", "a Elías"], ["El vaquero", "Elías"], ["el vaquero", "Elías"], ["VAQUERO", "ELÍAS"], ["JEREMÍAS CUERVO", "ELÍAS CUERVO"]],
    comentarios: [["Jeremías", "Elías"]],
  },
  abigail: {
    nombre: "Abigail", nombreLargo: "ABIGAIL CUERVO", voz: "abigail",
    ropa: { copa: "#2a2a2a", ala: "#333333", panuelo: "#8a2a2a", abrigo: "#3a2a3a", adorno: "flor", paja: false, cicatriz: false, pelo: "#bdbdbd", ojos: "#ffd9a8" },
    gana: ["Los dados quieren a las madres.", "Ay, criatura. Otra vez será.", "Mis hijos tampoco me ganaban."],
    pierde: ["Qué buena mano tienes, criatura.", "Vaya, vaya. Como mi Josiah.", "Uy. Eso no me lo esperaba."],
    cambios: [["del vaquero", "de Abigail"], ["Del vaquero", "De Abigail"], ["al vaquero", "a Abigail"], ["El vaquero", "Abigail"], ["el vaquero", "Abigail"], ["VAQUERO", "ABIGAIL"], ["JEREMÍAS CUERVO", "ABIGAIL CUERVO"]],
    comentarios: [["Jeremías", "Abigail"]],
  },
  josiah: {
    nombre: "Josiah", nombreLargo: "JOSIAH CUERVO", voz: "josiah",
    ropa: { copa: "#111111", ala: "#1a1a1a", panuelo: "#5a0a0a", abrigo: "#151515", adorno: "estrella", paja: false, cicatriz: true, barba: "#cfcfcf", ojos: "#ff6040" },
    tramposa: true,   // el padre tambien hace trampas: de ahi lo aprendio Jeremias
    gana: ["Nunca pierdas. Eso es lo que te digo.", "El que pierde en esta mesa, lo pierde todo.", "Mi hijo jugaba mejor. Y aun así perdía."],
    pierde: ["...Hm.", "Nadie me había hecho eso en cincuenta años.", "No te acostumbres, forastero."],
    cambios: [["del vaquero", "de Josiah"], ["Del vaquero", "De Josiah"], ["al vaquero", "a Josiah"], ["El vaquero", "Josiah"], ["el vaquero", "Josiah"], ["VAQUERO", "JOSIAH"], ["JEREMÍAS CUERVO", "JOSIAH CUERVO"]],
    comentarios: [["Jeremías", "Josiah"]],
  },
});
RIVALES.clementine.voz = "clementine";
RIVALES.forastero.voz = "forastero";
Object.assign(FAMILIA_ROPA, { elias: RIVALES.elias.ropa, abigail: RIVALES.abigail.ropa, josiah: RIVALES.josiah.ropa });
// En orden: ganas a uno y se abre el siguiente
const FAMILIA = [
  { id: "clementine", parentesco: "La mujer", juego: "poker", dif: "normal" },
  { id: "elias", parentesco: "El hermano", juego: "duelo", dif: "normal",
    intro: ["...", "Así que tú llevas ahora la silla de mi hermanito.", "Soy Elías. El mayor. El del caballo blanco.", "Juguemos al Duelo al Sol. Si te leo la cara, pierdes."],
    victoria: ["...", "Me has ganado. Una sola vez. Como yo a él.", "No te preocupes: esta vez el caballo no volverá solo.", "Ve. Mi madre quiere conocerte."],
    derrota: ["Je. Te leí la cara desde el principio.", "Vuelve cuando aprendas a esconderla."] },
  { id: "abigail", parentesco: "La madre", juego: "dados", dif: "normal",
    intro: ["...", "Así que tú eres el que tiene a mis hijos tan nerviosos.", "Soy Abigail, criatura. La madre de todos estos Cuervos.", "Yo no juego a las cartas. Yo tiro dados. Siéntate."],
    victoria: ["...", "Qué buena suerte tienes. O qué buena cabeza.", "Josiah te espera. Es el padre. Ten cuidado: él sí que hace trampas.", "Fue él quien le enseñó a Jeremías a no perder nunca."],
    derrota: ["Los dados quieren a las madres, criatura.", "Vuelve cuando quieras. Te haré un café."] },
  { id: "josiah", parentesco: "El padre", juego: "veintiuno", dif: "pesadilla", vidasV: 4,
    intro: ["...", "Siéntate. Derecho.", "Soy Josiah Cuervo. Este saloon era mío antes de ser de nadie.", "Le enseñé a mi hijo una sola regla: nunca pierdas.", "Veamos si tú la conoces. El Veintiuno. Y vigila mis mangas."],
    victoria: ["...", "...", "Has perdido... no. He perdido yo.", "Cincuenta años sin perder. Y ahora entiendo lo que sintió mi hijo.", "No es tan malo. Es casi un alivio.", "Gracias, forastero. Dile a Jeremías que... que lo siento."],
    derrota: ["Nunca pierdas. Eso te enseño hoy.", "Vuelve cuando sepas ganar."] },
];
const familiaVencida = (id) => (id === "clementine" ? !!stats.clementine : !!(stats.familia || {})[id]);
const familiaCompleta = () => FAMILIA.every((f) => familiaVencida(f.id));
function familiaAbierta(i) { return i === 0 || familiaVencida(FAMILIA[i - 1].id); }
function dibujarPanelFamilia() {
  const h = hojaPapel("LA FAMILIA CUERVO", false);
  const alto = (vertical ? 66 : 58) * s, hueco = 10 * s, bw = h.ancho - 40 * s;
  FAMILIA.forEach((f, i) => {
    const y = h.y + 70 * s + i * (alto + hueco);
    const abierta = familiaAbierta(i), hecha = familiaVencida(f.id), rv = RIVALES[f.id];
    const sub = abierta ? `${f.parentesco} · ${JUEGOS[f.juego].nombre} · ${DIFICULTADES[f.dif].nombre}${hecha ? " — ✓ Vencido" : ""}` : "Gana al familiar de antes para conocerle";
    boton(abierta ? rv.nombreLargo : "???", h.x + 20 * s, y, bw, alto, () => empezarFamiliar(i), abierta, sub);
  });
  const yInfo = h.y + 70 * s + FAMILIA.length * (alto + hueco) + 10 * s;
  textoLargo("Cada familiar te cuenta su parte de la historia. Si los vences a todos y has completado las cinco noches, se abre la segunda parte de la historia.", W / 2, yInfo, h.ancho - 40 * s, 13.5 * s, "#5a4530", "center");
  boton("Volver", W / 2 - 70 * s, h.y + h.alto - 60 * s, 140 * s, 42 * s, () => { panel = "extras"; });
}
function empezarFamiliar(i) {
  const f = FAMILIA[i];
  if (f.id === "clementine") { empezarModo({ tipo: "clementine", rival: "clementine" }); return; }
  empezarModo({ tipo: "familia", rival: f.id, familiar: i });
}
// Dibujo extra de los familiares: la barba de Josiah
function dibujarBarba(color, cx, hy) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(cx - 20 * s, hy + 6 * s); ctx.quadraticCurveTo(cx - 18 * s, hy + 38 * s, cx, hy + 44 * s);
  ctx.quadraticCurveTo(cx + 18 * s, hy + 38 * s, cx + 20 * s, hy + 6 * s); ctx.quadraticCurveTo(cx, hy + 22 * s, cx - 20 * s, hy + 6 * s); ctx.fill();
}
// Cabeza pequena con sombrero (para los cromos)
function dibujarCabecita(ropa, cx, cy, pipa) {
  if (ropa.pelo) { ctx.fillStyle = ropa.pelo; ctx.beginPath(); ctx.ellipse(cx, cy + 8 * s, 30 * s, 30 * s, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#14100c"; ctx.strokeStyle = "#d9d2c3"; ctx.lineWidth = 2.5 * s;
  ctx.beginPath(); ctx.arc(cx, cy, 22 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ropa.ojos || "#ffe9b0"; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 6 * s;
  for (const dx of [-8, 8]) { ctx.beginPath(); ctx.arc(cx + dx * s, cy - 2 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill(); }
  ctx.shadowBlur = 0;
  if (ropa.barba) dibujarBarba(ropa.barba, cx, cy - 4 * s);
  if (pipa) dibujarPipa(cx - 4 * s, cy - 6 * s, 0);
  ctx.fillStyle = ropa.copa; ctx.fillRect(cx - 20 * s, cy - 50 * s, 40 * s, 30 * s);
  ctx.fillStyle = ropa.ala; ctx.beginPath(); ctx.ellipse(cx, cy - 20 * s, 42 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
}

// ---------- EL TORNEO ----------
function siguienteTorneo() {
  const juego = modo.lista[modo.i];
  explicarAntes(juego, () => empezarPartida(juego, "normal", { vidasJ: 2, vidasV: 2,
    cartel: { arriba: `TORNEO · JUEGO ${modo.i + 1} DE ${modo.lista.length}`, nombre: JUEGOS[juego].nombre.toUpperCase(), abajo: `Llevas ${modo.ganadas} ganado${modo.ganadas === 1 ? "" : "s"}` } }));
}

// ---------- HISTORIA, SEGUNDA PARTE: LA FAMILIA ----------
const NOCHES2 = [
  {
    titulo: "El hermano", rival: "elias", juego: "duelo", dificultad: "normal",
    intro: ["...", "Has vuelto. Y ahora llevas su sombrero.", "Mi hermano no está. Esta noche juegas conmigo.", "Te voy a contar lo que nadie sabe. Pero antes, gáname."],
    gana: ["...", "Igual que aquella noche. Escucha."],
    historia: [
      "Polvo Seco, 1869. Elías gana una partida a su hermano pequeño. Se ríe, recoge las fichas y sube a dormir.",
      "Esa noche, su padre entra en su cuarto. «En esta casa no se le gana a un Cuervo», le dice. «Vete y no vuelvas.»",
      "Elías se va antes del amanecer. A pie. Deja el caballo blanco para su hermano.",
      "Jeremías creyó toda su vida que el caballo había vuelto solo. Nadie le contó la verdad.",
    ],
  },
  {
    titulo: "La madre", rival: "abigail", juego: "dados", dificultad: "normal",
    intro: ["...", "Criatura. Siéntate, que hace frío.", "Yo lo vi todo, ¿sabes? Desde la cocina se oye todo.", "Tira los dados. Y luego te cuento."],
    gana: ["Qué buena mano, criatura.", "Escucha bien."],
    historia: [
      "Polvo Seco, 1872. Abigail Cuervo cose una carta dentro del sombrero de su hijo pequeño.",
      "«Para cuando estés solo», le dice. Jeremías tiene veintiocho años y no sabe leer letra de madre.",
      "La carta sigue ahí, dentro del sombrero. Nadie la ha leído nunca.",
      "Dice: «Perder no es lo peor que te puede pasar, hijo. Lo peor es no tener a nadie con quien perder.»",
    ],
  },
  {
    titulo: "La dama", rival: "clementine", juego: "poker", dificultad: "normal",
    intro: ["...", "Otra vez tú, querido. Ya conoces a toda la familia.", "Te falta mi parte. La de verdad.", "Póker. Y esta vez no vigiles mis mangas... vigila mis ojos."],
    gana: ["...", "Bien jugado. Ahora sí te lo cuento."],
    historia: [
      "Polvo Seco, 1880. Clementine lee la carta del sombrero mientras Jeremías duerme.",
      "Esa noche esconde una carta en su manga. Quiere perder. Quiere que él, por una vez, la vea perder y no le importe.",
      "Jeremías ve el brillo. No ve el motivo. Grita. Ella se va en la diligencia de las seis.",
      "Desde la diligencia, Clementine deja caer una flor roja en el polvo de la calle principal.",
    ],
  },
  {
    titulo: "El padre", rival: "josiah", juego: "veintiuno", dificultad: "pesadilla", vidasV: 4,
    intro: ["...", "Así que has conocido a toda mi familia.", "Ahora conoces mi regla: nunca pierdas.", "Si me ganas, la rompo. Si no... te sientas en esa silla para siempre."],
    gana: ["...", "He perdido.", "Y no pasa nada. ...No pasa nada.", "Dile a mi hijo que puede levantarse de la mesa."],
    historia: [
      "Polvo Seco, hoy. Josiah Cuervo se quita el sombrero por primera vez en cincuenta años.",
      "Arriba, en el saloon, alguien quita las sábanas de las mesas. Huele a café. Se oye un piano sin teclas.",
      "Elías, Abigail y Clementine se sientan juntos. Al fondo, Jeremías deja su pipa sobre la barra.",
      "La mesa del sótano está vacía. Por primera vez, en El Último Trago se juega... solo por jugar.",
    ],
  },
];
let serieHistoria = 1;   // que lista ensena el panel de historia (1 = las cinco noches, 2 = la familia)
const segundaParteAbierta = () => nochesHechas() >= NOCHES.length && familiaCompleta();
const nochesDe = (serie) => (serie === 2 ? NOCHES2 : NOCHES);
const nocheActual = () => nochesDe(historia.serie || 1)[historia.noche];
const nochesHechas2 = () => stats.noches2 || 0;
// Cartel de SE BUSCA: 0 = la cara de Jeremias, 1 = la tuya (va cambiando noche a noche en el modo historia)
const progresoCartel = () => (!historia ? 0 : historia.serie === 2 ? 1 : historia.noche / (NOCHES.length - 1));

// ---------- LA ENCUESTA DEL FORASTERO ----------
const ENCUESTA = [
  { p: "¿Qué es lo que más te gusta de El Último Trago?", o: ["Los juegos de cartas", "La historia", "Jeremías", "Los secretos"] },
  { p: "¿Cuál es tu juego favorito?", o: ["El Veintiuno", "El Mentiroso", "Duelo o Póker", "Dados o Memoria"] },
  { p: "¿Qué te parece la dificultad?", o: ["Muy fácil", "Justa", "Muy difícil"] },
  { p: "¿Te dan miedo los sustos de la habitación?", o: ["Nada", "Un poco", "Mucho"] },
  { p: "¿Se lo recomendarías a un amigo?", o: ["¡Sí!", "Puede", "No"] },
];
let encuestaPaso = 0;
function dibujarEncuesta() {
  const h = hojaPapel("LA ENCUESTA DEL FORASTERO", false);
  const e = stats.encuesta;
  if (e && e.hecha && encuestaPaso === 0) {
    let y = h.y + 80 * s;
    texto("¡Gracias, forastero!", W / 2, y, 20 * s, "#2b1d10"); y += 34 * s;
    ENCUESTA.forEach((q, i) => { y += 22 * s * textoLargo(`${q.p} → ${e.respuestas[i]}`, W / 2, y, h.ancho - 50 * s, 13.5 * s, "#3a2410", "center") + 6 * s; });
    textoLargo("Tus respuestas se guardan en este dispositivo. Enséñaselas a Eloy: le ayudan a mejorar el juego.", W / 2, y + 10 * s, h.ancho - 50 * s, 13 * s, "#5a4530", "center");
    filaBotones([{ t: "Repetirla", w: 150 * s, accion: () => { encuestaPaso = 1; stats.encuesta.nuevas = []; } }, { t: "Volver", w: 150 * s, accion: () => { panel = "extras"; } }], h.y + h.alto - 64 * s, 44 * s, 14 * s);
    return;
  }
  if (encuestaPaso === 0) { encuestaPaso = 1; stats.encuesta = Object.assign(stats.encuesta || {}, { nuevas: [] }); }
  const q = ENCUESTA[encuestaPaso - 1];
  texto(`Pregunta ${encuestaPaso} de ${ENCUESTA.length}`, W / 2, h.y + 66 * s, 13 * s, "#a01515");
  textoLargo(q.p, W / 2, h.y + 100 * s, h.ancho - 50 * s, 20 * s, "#2b1d10", "center");
  const bw = Math.min(360 * s, h.ancho - 60 * s);
  q.o.forEach((op, i) => boton(op, W / 2 - bw / 2, h.y + 160 * s + i * 58 * s, bw, 48 * s, () => {
    stats.encuesta.nuevas.push(op);
    encuestaPaso++;
    if (encuestaPaso > ENCUESTA.length) {
      stats.encuesta.respuestas = stats.encuesta.nuevas; stats.encuesta.hecha = true; stats.encuesta.fecha = hoy();
      delete stats.encuesta.nuevas; encuestaPaso = 0;
      guardarStats(); conseguirLogro("encuesta");
    }
  }));
  boton("Volver", W / 2 - 70 * s, h.y + h.alto - 60 * s, 140 * s, 42 * s, () => { encuestaPaso = 0; panel = "extras"; });
}

// ---------- EL TAMBOR: REQUISITOS ----------
const JUEGOS_DE_MESA = () => Object.keys(JUEGOS).filter((k) => k !== "tambor");
const LOGROS_TAMBOR = ["pesadilla", "trampa", "secretos", "otrolado"];
function requisitosTambor() {
  const pj = stats.porJuego || {};
  const juegosGanados = JUEGOS_DE_MESA().filter((k) => pj[k] && pj[k].ganadas > 0).length;
  return [
    { t: `Gana al menos una vez en cada juego (${juegosGanados}/${JUEGOS_DE_MESA().length})`, ok: juegosGanados >= JUEGOS_DE_MESA().length },
    { t: `Logros: ${LOGROS_TAMBOR.map((id) => LOGROS.find((l) => l.id === id).nombre).join(", ")}`, ok: LOGROS_TAMBOR.every((id) => stats.logros[id]) },
    { t: `Descubre los 3 finales (${Object.keys(stats.finales).length}/3)`, ok: Object.keys(stats.finales).length >= 3 },
    { t: `Completa la historia: las 5 noches y La familia (${nochesHechas()}/5 · ${nochesHechas2()}/${NOCHES2.length})`, ok: nochesHechas() >= NOCHES.length && nochesHechas2() >= NOCHES2.length },
    { t: "Responde la encuesta del forastero", ok: !!(stats.encuesta && stats.encuesta.hecha) },
  ];
}
const tamborAbierto = () => requisitosTambor().every((r) => r.ok);
function dibujarPanelTambor() {
  const h = hojaPapel("EL TAMBOR", false);
  let y = h.y + 70 * s;
  y += 20 * s * textoLargo("Un revólver. Balas de verdad y balas de fogueo. Tres tandas y nueve objetos. Jeremías guarda este juego para quien lo ha hecho todo.", W / 2, y, h.ancho - 50 * s, 14.5 * s, "#2b1d10", "center") + 14 * s;
  requisitosTambor().forEach((r) => {
    texto(r.ok ? "✓" : "✗", h.x + 30 * s, y, 18 * s, r.ok ? "#2f5d34" : "#a01515");
    y += 21 * s * textoLargo(r.t, h.x + 50 * s, y - 8 * s, h.ancho - 80 * s, 14 * s, r.ok ? "#2b1d10" : "#6a5530") + 10 * s;
  });
  filaBotones([
    { t: "Volver", w: 140 * s, accion: () => { panel = "extras"; } },
    { t: "Jugar", w: 160 * s, accion: () => empezarModo({ tipo: "tambor" }), activo: tamborAbierto() },
  ], h.y + h.alto - 64 * s, 44 * s, 14 * s);
}
