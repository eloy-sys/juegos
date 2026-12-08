// =====================================================================
//  MODO HISTORIA: LAS CINCO NOCHES
//  Cada noche: un juego y una dificultad fijos, Jeremias habla antes de empezar
//  y, si ganas, descubres un trozo de su historia. Si pierdes, repites la noche.
//  Las noches se juegan en orden (stats.noches = cuantas has completado).
// =====================================================================
const NOCHES = [
  {
    titulo: "El forastero",
    juego: "veintiuno", dificultad: "facil",
    intro: [
      "...",
      "Otra vez tú. ¿O es la primera vez? Aquí abajo cuesta saberlo.",
      "Siéntate, forastero. Tenemos cinco noches por delante.",
      "Si me ganas las cinco... te contaré cómo acabó todo. Y cómo empezó.",
      "Esta noche, algo sencillo. El Veintiuno.",
    ],
    gana: ["Je. Buen comienzo.", "Te has ganado un recuerdo. Escucha."],
    historia: [
      "Polvo Seco, 1851. Un niño de siete años barre el suelo de El Último Trago, el saloon de su padre.",
      "Por las noches, su padre le enseña a jugar en el sótano. Le pega en los dedos cada vez que pierde una mano.",
      "«Nunca pierdas, Jeremías», le dice. «El que pierde en esta mesa, lo pierde todo.»",
      "El niño aprende rápido. Demasiado rápido.",
    ],
  },
  {
    titulo: "La calle principal",
    juego: "duelo", dificultad: "normal",
    intro: [
      "Segunda noche.",
      "Mi hermano Elías jugaba al Duelo al Sol mejor que nadie. Decía que me leía la cara.",
      "Veamos si tú también sabes leerla.",
    ],
    gana: ["...Elías también me miraba así.", "Escucha."],
    historia: [
      "Polvo Seco, 1869. Elías Cuervo vuelve al pueblo después de diez años. Trae un caballo blanco y ganas de jugar.",
      "Esa noche le gana a su hermano pequeño una partida. Una sola. Se ríe, recoge las fichas y se va a dormir.",
      "A la mañana siguiente, el caballo blanco vuelve solo por la calle principal.",
      "Jeremías nunca volvió a hablar de su hermano. Pero desde entonces, muerde una paja cuando está nervioso.",
    ],
  },
  {
    titulo: "Clementine",
    juego: "maldita", dificultad: "normal",
    intro: [
      "Tercera noche.",
      "Esta baraja era de mi mujer, Clementine. Decía que daba suerte.",
      "Las calaveras no dan suerte, forastero. Ten cuidado con lo que robas.",
    ],
    gana: ["Clementine también robaba bien las cartas.", "Demasiado bien."],
    historia: [
      "Polvo Seco, 1880. Clementine Cuervo canta en el saloon y juega mejor que la mitad del pueblo.",
      "Una noche, Jeremías ve algo brillar en su manga. Una carta. Las demás cartas se lo susurran.",
      "Al día siguiente, Clementine se marcha en la diligencia de las seis. Sin despedirse. Sin su baraja.",
      "Desde esa noche, El Último Trago fue solo de Jeremías. Y la mesa del sótano, también.",
    ],
  },
  {
    titulo: "1887",
    juego: "veintiuno", dificultad: "normal", vidasV: 4,
    intro: [
      "Cuarta noche.",
      "Esta noche juego en serio. Cuatro vidas. Como aquella noche.",
      "Aquella noche entró por esa puerta un forastero sin nombre. Se sentó en tu silla.",
      "Se parecía mucho a ti, ¿sabes? Muchísimo.",
    ],
    gana: ["...", "Así ganaba él. Exactamente así.", "Mira detrás de ti, forastero. El espejo de la pared."],
    historia: [
      "Polvo Seco, 1887. Un forastero sin nombre baja al sótano. Gana tres veces seguidas.",
      "Jeremías le suplica la revancha. El forastero acepta... y vuelve a ganar.",
      "Se oye un disparo. La lámpara se apaga. La puerta del sótano no se vuelve a abrir.",
      "En el espejo roto de la pared ves la cara del forastero. Tiene tus ojos. Tiene tu cara.",
    ],
  },
  {
    titulo: "El Último Trago",
    juego: "mentiroso", dificultad: "normal", vidasV: 4,
    intro: [
      "Última noche.",
      "Ya lo sabes, ¿verdad? Siempre has sido tú. Llevo más de cien años esperándote.",
      "El Mentiroso. Mi juego favorito. Esta noche no habrá trampas... ni mentiras entre tú y yo.",
      "Bueno. Solo las del juego.",
    ],
    gana: [
      "...",
      "Cinco noches. Por fin.",
      "¿Sabes, forastero? Aquella noche no disparé a nadie. Disparé a la lámpara. No quería que vieras cómo lloraba.",
      "Gracias por volver. Ahora puedo descansar.",
    ],
    historia: [
      "Jeremías Cuervo se quita el sombrero y lo deja sobre la mesa. Escupe la paja. Sonríe.",
      "La lámpara parpadea una vez. Cuando vuelve la luz, la silla de enfrente está vacía.",
      "La puerta del sótano está abierta. Pero tú no te mueves. Coges el sombrero.",
      "Polvo Seco, hoy. Alguien se ha quedado dormido en el saloon equivocado. Abre los ojos... y al otro lado de la mesa, estás tú.",
    ],
  },
];

let historia = null;          // si juegas una noche: { noche (0 a 4), gano: true/false al acabar }
const nochesHechas = () => stats.noches || 0;

// Empezar una noche (n = 0 es la primera)
function empezarNoche(n) {
  empezarJuego();             // reinicia todo y pone la intro (con el texto de la noche)
  historia = { noche: n, gano: null };
}

// Despues de la intro, Jeremias habla y empieza la partida de esa noche
function empezarCharlaNoche() {
  const noche = NOCHES[historia.noche];
  let frases = noche.intro;
  if (!stats.explicado) stats.explicado = {};
  if (!stats.explicado[noche.juego]) {   // primera vez con este juego: te lo explica
    stats.explicado[noche.juego] = true; guardarStats();
    frases = [...frases, ...EXPLICACION[noche.juego]];
  }
  decir(frases, () => empezarPartida(noche.juego, noche.dificultad, { vidasV: noche.vidasV }));
}

// Se acaba la partida de una noche
function finNoche(ganador) {
  const noche = NOCHES[historia.noche];
  historia.gano = ganador === "j";
  if (historia.gano) {
    stats.noches = Math.max(nochesHechas(), historia.noche + 1); guardarStats();
    if (stats.noches >= NOCHES.length) conseguirLogro("historia");
    decir(noche.gana, () => { partida = null; cambiarEscena("noche"); });
  } else {
    decir(["La casa siempre gana, forastero.", "Esta noche no ha sido la tuya. Vuelve a sentarte cuando quieras."], () => { partida = null; cambiarEscena("noche"); });
  }
}

// Pantalla entre noches: si ganas, el trozo de historia (frase a frase); si pierdes, reintentar
function dibujarPantallaNoche() {
  const noche = NOCHES[historia.noche];
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  const ancho = Math.min(W * 0.86, 720 * s);
  let y = H * (vertical ? 0.14 : 0.16);
  texto(`NOCHE ${historia.noche + 1}`, W / 2, y, 16 * s, "#c0392b", "center", true); y += 40 * s;
  texto(noche.titulo.toUpperCase(), W / 2, y, (vertical ? 30 : 38) * s, "#e8d3a0", "center", true, ancho); y += 50 * s;
  let listo = true;   // ¿ya se ven todas las frases?
  if (historia.gano) {
    noche.historia.forEach((frase, i) => {
      const aparece = 0.8 + i * 2.2;   // cada frase sale 2,2 segundos despues de la anterior
      const a = entre((tiempoEscena - aparece) / 0.8, 0, 1);
      if (a < 1) listo = false;
      ctx.globalAlpha = a;
      const tam = (vertical ? 16 : 18) * s;
      const n = textoLargo(frase, W / 2, y, ancho, tam, i === noche.historia.length - 1 ? "#f3e3c0" : "#a8957a", "center");
      y += n * tam * 1.35 + 18 * s;
    });
    ctx.globalAlpha = 1;
  } else {
    texto("Jeremías te ha ganado esta noche.", W / 2, y, 20 * s, "#888", "center", false, ancho); y += 40 * s;
  }
  if (!listo) {
    texto(`${toca(true)} para ver todo`, W - 20 * s, H - 20 * s, 12 * s, "#444", "right", false);
    zonas.push({ x: 0, y: 0, w: W, h: H, accion: () => { tiempoEscena = 99; } });
    return;
  }
  // Botones: siguiente noche, reintentar, creditos al final...
  const botones = [];
  const ultima = historia.noche === NOCHES.length - 1;
  if (historia.gano && !ultima) botones.push({ t: `Noche ${historia.noche + 2}`, w: 200 * s, accion: () => empezarNoche(historia.noche + 1) });
  if (!historia.gano) botones.push({ t: "Reintentar", w: 200 * s, accion: () => empezarNoche(historia.noche) });
  if (historia.gano && ultima) botones.push({ t: "Ver créditos", w: 200 * s, accion: () => cambiarEscena("creditos") });
  botones.push({ t: "Volver al menú", w: 200 * s, accion: volverAlMenu });
  filaBotones(botones, Math.max(H * 0.72, y + 20 * s), 50 * s, 16 * s);
}

// Panel del menu: la lista de las cinco noches
function dibujarPanelHistoria() {
  const h = hojaPapel("LAS CINCO NOCHES");
  const hechas = nochesHechas();
  const alto = (vertical ? 62 : 54) * s, hueco = 8 * s;
  const bw = h.ancho - 40 * s;
  NOCHES.forEach((noche, i) => {
    const y = h.y + 70 * s + i * (alto + hueco);
    const abierta = i <= hechas, hecha = i < hechas;
    const estado = hecha ? "✓ Completada" : abierta ? "Jugar" : "Bloqueada";
    const sub = abierta ? `${JUEGOS[noche.juego].nombre} · ${DIFICULTADES[noche.dificultad].nombre}${noche.vidasV ? " · el vaquero tiene " + noche.vidasV + " vidas" : ""} — ${estado}` : "Gana la noche anterior para abrirla";
    boton(`Noche ${i + 1}: ${abierta ? noche.titulo : "???"}`, h.x + 20 * s, y, bw, alto, () => { panel = null; empezarNoche(i); }, abierta, sub);
  });
  const yInfo = h.y + 70 * s + NOCHES.length * (alto + hueco) + 16 * s;
  textoLargo("Cada noche, un juego y un trozo de la historia de Jeremías. Si pierdes, repites la noche.", W / 2, yInfo, h.ancho - 40 * s, 14 * s, "#5a4530", "center");
  boton("Volver", W / 2 - 70 * s, h.y + h.alto - 60 * s, 140 * s, 42 * s, () => { panel = null; });
}
