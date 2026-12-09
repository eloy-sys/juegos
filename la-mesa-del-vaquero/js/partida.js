// ---------- ESCENAS ----------
let sonidosPres = {};   // sonidos de la presentacion del menu que ya han sonado
function cambiarEscena(nueva) {
  if (nueva === "menu") { sonidosPres = {}; historia = null; modo = null; }   // en el menu ya no estas en ninguna noche
  escena = nueva;
  tiempoEscena = 0;
  if (nueva === "menu" && !introMenuHecha && stats.presentacionVista) presentacionCorta();   // ya la has visto: version corta
  if (nueva === "fin" && finTipo === "compania") { stats.finalSecreto = true; guardarStats(); conseguirLogro("compania"); }
  else if (nueva === "fin") {   // apunta el final que has visto
    stats.finales[finTipo] = true; guardarStats();
    if (Object.keys(stats.finales).length >= 3) conseguirLogro("finales");
  }
}

function empezarJuego() {
  derrotasVaquero = 0;
  revancha = false;
  decidiendoPuerta = false;
  partida = null;
  dialogo = null;
  bocadillo = null;
  aviso = null;
  eligiendo = false;
  juegoElegido = null;
  verReglas = false;
  panel = null;
  verSalir = false;
  fichasVolando = [];
  golpe = null;
  cartelMesa = null;
  consejo = null;
  animoVaquero = 0;
  objetoMesa = null;
  reiniciarVivo();
  esperas = [];
  cambiarEscena("intro");
}

function terminarIntro() {
  cambiarEscena("mesa");
  if (historia) { empezarCharlaNoche(); return; }   // modo historia: Jeremias habla de esta noche
  if (horaBruja()) conseguirLogro("horabruja");
  const saludo = saludoMemoria();   // si ya te conoce, te saluda distinto (y no repite toda la presentacion)
  const frases = saludo ? ["...", saludo, "Ya sabes cómo va esto. La puerta solo se abre si me ganas."] : FRASES.inicio.slice(0, -1);
  const elegir = () => decir(["¿A qué quieres jugar?"], () => { eligiendo = true; });
  if (esCumple()) {   // tu cumpleanos (Opciones): te felicita y tienes logro
    conseguirLogro("cumple");
    decir(FRASES_CUMPLE, elegir);
    return;
  }
  // La mitad de las veces (y siempre la segunda visita) te hace una pregunta antes de jugar
  const preguntar = saludo && (memoria().visitas === 2 || Math.random() < 0.5);
  decir(frases, preguntar ? () => hacerPregunta(elegir) : elegir);
}

function volverAlMenu() {
  partida = null;
  dialogo = null;
  bocadillo = null;
  aviso = null;
  eligiendo = false;
  decidiendoPuerta = false;
  verSalir = false;
  derrotasVaquero = 0;   // en el menu el vaquero vuelve a estar tranquilo
  revancha = false;
  esperas = [];
  animVaquero = null;
  objetoMesa = null;
  reiniciarVivo();
  cambiarEscena("menu");
}

// Despues de la 3a victoria: irte por la puerta o aceptar la revancha
function elegirPuerta() {
  decidiendoPuerta = false;
  decir(FRASES.dejarIr, () => { sonido("puerta"); cambiarEscena("salida"); });
}
function elegirRevancha() {
  decidiendoPuerta = false;
  revancha = true;
  decir(FRASES.revancha, () => { eligiendo = true; });
}

// =====================================================================
//  PARTIDA (comun a los 3 juegos)
// =====================================================================
function empezarPartida(juego, dif = "normal", opciones = {}) {
  eligiendo = false;
  juegoElegido = null;
  dificultad = dif;
  borrarPartidaGuardada();   // empiezas otra: la guardada (si habia) ya no vale
  const d = DIFICULTADES[dif];
  // La moneda: decide ya quien empieza; la animacion solo lo ensena
  const gana = Math.random() < 0.5 ? "j" : "v";
  // Primero cae un cartel con el nombre del juego; la moneda sale cuando se va (ESPERA segundos despues)
  esconderObjeto();   // a veces aparece un objeto escondido en la habitacion
  suceso = null;
  const ESPERA = 2.8;
  cartelMesa = opciones.cartel ? Object.assign({ t: tiempoTotal + 0.3 }, opciones.cartel)
    : historia
    ? { t: tiempoTotal + 0.3, arriba: historia.serie === 2 ? `LA FAMILIA · NOCHE ${historia.noche + 1}` : `NOCHE ${historia.noche + 1}`, nombre: JUEGOS[juego].nombre.toUpperCase(), abajo: nocheActual().titulo }
    : { t: tiempoTotal + 0.3, arriba: revancha ? "LA REVANCHA" : "JEREMÍAS TE RETA A", nombre: JUEGOS[juego].nombre.toUpperCase(), abajo: `Dificultad: ${DIFICULTADES[dif].nombre}` };
  despues(0.3, () => sonido("golpe"));
  // Reglas especiales (noches, modos extra): vidas, fichas, sin tienda, dos jugadores...
  let vj = opciones.vidasJ || d.vidasJ, vv = opciones.vidasV || d.vidasV;
  const fi = opciones.fichas || FICHAS_INICIALES;
  if (juego === "mentiroso") { vj = 1; vv = 1; opciones = Object.assign({}, opciones, { sinTienda: true }); }   // el Mentiroso: una ronda, 1 vida, sin fichas
  partida = {
    juego,
    vidas: { j: vj, v: vv },
    vidasMax: { j: Math.max(vj, opciones.vidasMaxJ || 0), v: vv },
    fichasIni: fi,
    fichas: { j: fi, v: fi },
    sinTienda: !!opciones.sinTienda,
    dos: !!opciones.dos,   // dos jugadores en el mismo movil (lado = de quien son las cartas que se ven)
    lado: "j",
    terminada: false,
    empieza: gana,      // quien empieza la proxima mano (despues se va turnando)
    fase: "moneda",
    moneda: { t: tiempoTotal + ESPERA, gana },
    usados: {},          // objetos de la tienda ya usados en esta partida
    todoUsado: false,    // "todo o nada" solo una vez por partida
    apuestaVida: false,  // ¿la mano de ahora es a todo o nada?
    vela: false,         // con la vela encendida no hay trampas
    trampa: null,        // trampa en marcha: { t }
    tiempos: [],         // cuanto tardas en cada jugada (para decirte como juegas)
    experto: !!opciones.experto || (!modo && !historia && !!stats.opciones.experto),   // modo experto: sin tienda y sin manias
  };
  if (partida.experto) partida.sinTienda = true;
  if (!["maldita", "dados", "tambor"].includes(juego)) despues(ESPERA + DUR_MONEDA + 0.6, () => empezarAnim("barajar"));   // el vaquero baraja
  despues(ESPERA + DUR_MONEDA, () => sonido("moneda"));
  despues(ESPERA + DUR_MONEDA + 1.2, () => {
    if (!enJuego()) return;
    avisar(gana === "j" ? "Sale tu cara: empiezas tú." : "Sale el sombrero: empieza el vaquero.");
    if (juego === "maldita" || juego === "memoria") partida.turno = gana;
    empezarMano();
  });
}

// Eliges juego en la mesa. La primera vez que juegas a uno, Jeremias te lo explica antes de empezar.
function elegirJuego(clave) {
  if (!stats.explicado) stats.explicado = {};
  if (stats.explicado[clave]) { empezarPartida(clave, dificultad); return; }
  stats.explicado[clave] = true; guardarStats();
  eligiendo = false;
  decir(EXPLICACION[clave], () => empezarPartida(clave, dificultad));
}

// ¿Se puede seguir jugando? (sirve para que nada pase despues de que la partida termine)
function enJuego() { return partida && !partida.terminada; }

function empezarMano() {
  if (!enJuego()) return;
  guardarPartida();   // cada mano nueva se guarda en el dispositivo (guardado.js)
  const p = partida;
  p.trampaEnMano = false;
  p.apuestaVida = false;
  if (p.juego === "veintiuno") manoVeintiuno();
  if (p.juego === "duelo") manoDuelo();
  if (p.juego === "maldita") manoMaldita();
  if (p.juego === "mentiroso") manoMentiroso();
  if (p.juego === "poker") manoPoker();
  if (p.juego === "dados") manoDados();
  if (p.juego === "memoria") manoMemoria();
  if (p.juego === "tambor") manoTambor();
}

function siguienteMano() {
  if (!enJuego()) return;
  barajarEntreManos();   // Jeremias baraja antes de repartir (animaciones.js)
  despues(2.2, empezarMano);
}

// "quien" pierde n fichas y se las da al otro. Si se queda sin fichas, pierde una vida.
function perderFichas(quien, n, texto) {
  const p = partida;
  const real = Math.min(n, p.fichas[quien]);
  p.fichas[quien] -= real;
  p.fichas[otro(quien)] += real;
  for (let i = 0; i < real; i++) fichasVolando.push({ t: tiempoTotal + i * 0.12, de: quien });   // animacion
  sonido("ficha");
  avisar(texto);
  const sinFichas = p.dos ? ` · ¡${nombreJugador(quien)} se queda sin fichas y pierde una vida!`
    : quien === "j" ? " · Sin fichas: ¡pierdes una vida!" : " · El vaquero se queda sin fichas: ¡pierde una vida!";
  if (p.fichas[quien] <= 0) perderVida(quien, texto + sinFichas);
}

function perderVida(quien, texto) {
  const p = partida;
  if (p.terminada) return;
  p.vidas[quien]--;
  p.fichas.j = p.fichasIni;   // los dos vuelven a empezar con fichas
  p.fichas.v = p.fichasIni;
  sonido("vida");
  golpe = { t: tiempoTotal, quien };
  avisar(texto);
  if (quien === "j" && movil() && navigator.vibrate) navigator.vibrate([150, 80, 250]);   // el movil vibra (solo en Android)
  if (quien === "j" && p.vidas.j > 0 && !p.dos) { despues(3, () => darConsejo("vida")); consejoUtil(); }   // y un consejo que ayuda de verdad (gestos.js)
  if (p.vidas[quien] === 1) {   // ¡ultima vida! cartel dramatico y latido
    cartelMesa = p.dos
      ? { t: tiempoTotal + 1.2, arriba: nombreJugador(quien).toUpperCase(), nombre: "ÚLTIMA VIDA", abajo: "Una mano más y se acabó" }
      : quien === "j"
      ? { t: tiempoTotal + 1.2, arriba: "¡CUIDADO, FORASTERO!", nombre: "ÚLTIMA VIDA", abajo: "Una mano más y se acabó" }
      : { t: tiempoTotal + 1.2, arriba: "JEREMÍAS CUERVO", nombre: "ÚLTIMA VIDA", abajo: "«Ahora sí que voy en serio»" };
    despues(1.2, () => { sonido("golpe"); sonido("latido"); });
  }
  if (p.vidas[quien] <= 0) {
    p.terminada = true;
    borrarPartidaGuardada();
    esperas = [];
    despues(2, () => finPartida(otro(quien)));
  }
}

// El vaquero reacciona cuando gana o pierde una mano
// Cuando el vaquero te gana una mano, te cuenta el siguiente secreto de su pasado
function reaccionar(ganador) {
  const rv = rivalActual();
  if (rv) {   // otro rival: sus propias frases (y no cuenta secretos de Jeremias)
    if (Math.random() < 0.5) ponerGesto(ganador === "v" ? "risa" : "sorpresa");
    comentar(azar(ganador === "v" ? rv.gana : rv.pierde));
    return;
  }
  if (partida && partida.dos) {   // dos jugadores: Jeremias solo mira y comenta
    ponerGesto(Math.random() < 0.5 ? "risa" : "sorpresa");
    comentar(azar(["Je. Buena mano.", "Eso ha dolido.", "Interesante...", "Seguid, seguid. Me encanta mirar.", "Uy, uy, uy."]));
    return;
  }
  if (ganador === "v" && Math.random() < 0.45) ponerGesto("risa");      // a veces se rie cuando te gana
  if (ganador === "j" && Math.random() < 0.5 && humor() !== "loco") ponerGesto("sorpresa");   // o se sorprende cuando pierde
  if (ganador === "v") {
    if (secretosVistos < FRASES.secretos.length) {
      comentar(FRASES.secretos[secretosVistos]);
      secretosVistos++;
      guardarSecretos();
      if (secretosVistos >= FRASES.secretos.length) conseguirLogro("secretos");
    } else comentar(azar(FRASES.ganaMano));   // ya te lo ha contado todo
  }
  else if (humor() === "loco") comentar(azar(FRASES.locuras));
  else if (humor() === "suplica") comentar("Por favor...");
  else comentar(azar(FRASES.pierdeMano[humor()]));
}

function finPartida(ganador) {
  borrarPartidaGuardada();   // partida acabada: ya no hay nada que continuar
  esperas = [];
  verReglas = false;
  if (partida && !partida.dos && !rivalActual()) estiloPendiente = comentarioEstilo();   // te dira como juegas (gestos.js)
  // Dos jugadores y "a tu medida" no cuentan para estadisticas ni logros
  if (modo && (modo.tipo === "dos" || modo.tipo === "medida")) { finModo(ganador); return; }
  if (partida) apuntarPartida(partida.juego, ganador === "j");   // estadisticas por juego y rachas
  premioBolsa(ganador === "j");   // fichas para tu bolsa (el Baul)
  if (ganador === "j") {
    if (!modo) derrotasVaquero++;   // en los modos extra no se enfada ni se abre la puerta
    stats.ganadas++; guardarStats();
    conseguirLogro("victoria");
    if (partida && partida.experto) conseguirLogro("experto");
    ganarCromoAlAzar();   // un cromo por cada victoria (modos.js)
    if (partida && partida.vidas.j === partida.vidasMax.j) conseguirLogro("intocable");
    if (dificultad === "pesadilla") conseguirLogro("pesadilla");
    if (historia) { finNoche("j"); return; }
    if (modo) { finModo("j"); return; }
    const n = derrotasVaquero;
    if (n >= 4) decir(FRASES.derrota4, empezarMuerte);
    else if (n === 3) decir(FRASES.derrota3, () => { partida = null; decidiendoPuerta = true; });
    else decir(FRASES["derrota" + n], () => { partida = null; eligiendo = true; });
  } else {
    stats.perdidas++; guardarStats();
    if (historia) { finNoche("v"); return; }
    if (modo) { finModo("v"); return; }
    decir(FRASES.vaqueroGana, () => { partida = null; finTipo = "perder"; cambiarEscena("fin"); });
  }
}

function empezarMuerte() {
  partida = null;
  armaFinal = Math.random() < 0.5 ? "escopeta" : "pistola";
  sonidosMuerte = {};
  cambiarEscena("muerte");
}

