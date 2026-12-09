// =====================================================================
//  RIVALES: otros personajes que se sientan al otro lado de la mesa
//  - Clementine: la mujer de Jeremias. Vuelve para jugar al Poker... y hace trampas (en cualquier dificultad).
//  - El forastero (Noche 6): ahora TU llevas el sombrero. Un forastero nuevo despierta enfrente.
//  Se dibujan con el mismo cuerpo que Jeremias, cambiando la ropa, el pelo, la pipa y la cicatriz.
// =====================================================================
const RIVALES = {
  clementine: {
    nombre: "Clementine", nombreLargo: "CLEMENTINE CUERVO",
    ropa: { copa: "#3b1630", ala: "#4a1d3c", panuelo: "#e6dccb", abrigo: "#5a1a2e", adorno: "flor", paja: false, pelo: "#8a3416", cicatriz: false, ojos: "#c8ffd8" },
    tramposa: true,   // hace trampas aunque no sea Pesadilla: ¡vigila sus mangas!
    gana: ["Je. Querido, eso no se hace así.", "Las cartas me quieren más a mí.", "¿Otra vez? Qué pena.", "Jeremías jugaba igual de mal."],
    pierde: ["Vaya. Tienes buen ojo.", "Hm. No está mal, forastero.", "Me has pillado sin ganas.", "Esa mano era mía..."],
    // Asi cambian los textos de la mesa cuando juega ella
    cambios: [["del vaquero", "de Clementine"], ["Del vaquero", "De Clementine"], ["al vaquero", "a Clementine"], ["El vaquero", "Clementine"], ["el vaquero", "Clementine"], ["VAQUERO", "CLEMENTINE"], ["JEREMÍAS CUERVO", "CLEMENTINE CUERVO"]],
    comentarios: [["Jeremías", "una dama"]],   // solo en sus bocadillos (las frases de la tienda son de Jeremias)
  },
  forastero: {
    nombre: "El forastero", nombreLargo: "EL FORASTERO",
    ropa: { copa: "#55585c", ala: "#63676b", panuelo: "#2b4a6e", abrigo: "#4a3b2a", adorno: "nada", paja: false, cicatriz: false, ojos: "#d8ecff" },
    gana: ["¡Toma! ...Perdón. Es que nunca gano.", "¿He ganado? ¡He ganado!", "Creo que le estoy pillando el truco."],
    pierde: ["No, no, no...", "¿Cómo haces eso?", "Esto no es justo. Llevas ese sombrero.", "Me tiemblan las manos..."],
    cambios: [["del vaquero", "del forastero"], ["Del vaquero", "Del forastero"], ["al vaquero", "al forastero"], ["El vaquero", "El forastero"], ["el vaquero", "el forastero"], ["VAQUERO", "FORASTERO"], ["JEREMÍAS CUERVO", "EL FORASTERO"]],
    comentarios: [["Jeremías", "el forastero"]],
  },
};

// ¿Hay un rival en la mesa ahora? (solo en los modos que lo ponen)
function rivalActual() {
  return modo && modo.rival && (escena === "mesa" || escena === "intro" || escena === "finOtroLado") ? RIVALES[modo.rival] : null;
}
function rivalTexto(t, rv, lista = rv.cambios) {
  if (typeof t !== "string") return t;
  for (const [a, b] of lista) if (t.includes(a)) t = t.split(a).join(b);
  return t;
}

// ---------- CLEMENTINE ----------
const FRASES_CLEMENTINE = {
  intro: [
    "...",
    "Vaya, vaya. Así que tú eres el forastero que le ganó cinco noches a mi Jeremías.",
    "Me llamo Clementine. Y no, querido: no me fui en la diligencia de las seis.",
    "Juguemos al Póker. Y vigila mis mangas... si puedes.",
  ],
  gana: [
    "...",
    "Me has pillado bien, forastero. Mejor que él.",
    "Te contaré la verdad: no me fui por la carta de la manga.",
    "Me fui porque Jeremías no dejaba de jugar. Ni por mí, ni por nadie. Solo existía esa mesa.",
    "Toma. Mi flor. Dásela de mi parte... él sabrá lo que significa.",
  ],
  pierde: ["La casa no siempre gana, querido.", "A veces gana la dama."],
};

// ---------- NOCHE 6: EL OTRO LADO ----------
const FRASES_NOCHE6 = {
  intro: [
    "...",
    "¿Dónde... dónde estoy? ¿Esto es un sótano?",
    "¿Quién eres tú? ¿Por qué llevas ese sombrero? ¿Y esa pipa?",
    "Hay una nota en la mesa. Dice que si te gano, la puerta se abre.",
    "Vale. Vale. Juguemos al Veintiuno. Es el único que conozco.",
  ],
  gana: [
    "No... no puede ser. ¿Otra vez?",
    "Entonces... ¿me quedo aquí? ¿Contigo?",
    "...",
    "Bueno. Al menos no estarás solo. Reparte otra vez.",
  ],
  pierde: [
    "¡Te he ganado! ¡La puerta! ¡Se ha abierto!",
    "...",
    "Lo siento. De verdad. Ojalá el próximo te dure más que yo.",
  ],
};

// Al ganar a Clementine, su flor se queda en el Baul gratis
function premioClementine() {
  stats.clementine = true;
  if (!stats.compras) stats.compras = {};
  stats.compras["adorno:flor"] = true;
  guardarStats();
  conseguirLogro("clementine");
  ganarCromo("clementine");   // su cromo (modos.js)
}

// Dibujo extra del rival: melena larga (Clementine), detras de la cabeza
function dibujarPeloRival(ropa, cx, hy) {
  if (!ropa.pelo) return;
  ctx.fillStyle = ropa.pelo;
  ctx.beginPath();
  ctx.moveTo(cx - 30 * s, hy - 10 * s);
  ctx.quadraticCurveTo(cx - 44 * s, hy + 40 * s, cx - 30 * s, hy + 70 * s);
  ctx.lineTo(cx + 30 * s, hy + 70 * s);
  ctx.quadraticCurveTo(cx + 44 * s, hy + 40 * s, cx + 30 * s, hy - 10 * s);
  ctx.closePath(); ctx.fill();
}
