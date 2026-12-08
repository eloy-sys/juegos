// ---------- ESCENAS ----------
let sonidosPres = {};   // sonidos de la presentacion del menu que ya han sonado
function cambiarEscena(nueva) {
  if (nueva === "menu") { sonidosPres = {}; historia = null; }   // en el menu ya no estas en ninguna noche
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
  const d = DIFICULTADES[dif];
  // La moneda: decide ya quien empieza; la animacion solo lo ensena
  const gana = Math.random() < 0.5 ? "j" : "v";
  // Primero cae un cartel con el nombre del juego; la moneda sale cuando se va (ESPERA segundos despues)
  esconderObjeto();   // a veces aparece un objeto escondido en la habitacion
  suceso = null;
  const ESPERA = 2.8;
  cartelMesa = historia
    ? { t: tiempoTotal + 0.3, arriba: `NOCHE ${historia.noche + 1}`, nombre: JUEGOS[juego].nombre.toUpperCase(), abajo: NOCHES[historia.noche].titulo }
    : { t: tiempoTotal + 0.3, arriba: revancha ? "LA REVANCHA" : "JEREMÍAS TE RETA A", nombre: JUEGOS[juego].nombre.toUpperCase(), abajo: `Dificultad: ${DIFICULTADES[dif].nombre}` };
  despues(0.3, () => sonido("golpe"));
  partida = {
    juego,
    vidas: { j: d.vidasJ, v: opciones.vidasV || d.vidasV },          // en algunas noches el vaquero tiene vidas de mas
    vidasMax: { j: d.vidasJ, v: opciones.vidasV || d.vidasV },
    fichas: { j: FICHAS_INICIALES, v: FICHAS_INICIALES },
    terminada: false,
    empieza: gana,      // quien empieza la proxima mano (despues se va turnando)
    fase: "moneda",
    moneda: { t: tiempoTotal + ESPERA, gana },
    usados: {},          // objetos de la tienda ya usados en esta partida
    todoUsado: false,    // "todo o nada" solo una vez por partida
    apuestaVida: false,  // ¿la mano de ahora es a todo o nada?
    vela: false,         // con la vela encendida no hay trampas
    trampa: null,        // trampa en marcha: { t }
  };
  if (juego !== "maldita") despues(ESPERA + DUR_MONEDA + 0.6, () => empezarAnim("barajar"));   // el vaquero baraja
  despues(ESPERA + DUR_MONEDA, () => sonido("moneda"));
  despues(ESPERA + DUR_MONEDA + 1.2, () => {
    if (!enJuego()) return;
    avisar(gana === "j" ? "Sale tu cara: empiezas tú." : "Sale el sombrero: empieza el vaquero.");
    if (juego === "maldita") partida.turno = gana;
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
  const p = partida;
  p.trampaEnMano = false;
  p.apuestaVida = false;
  if (p.juego === "veintiuno") manoVeintiuno();
  if (p.juego === "duelo") manoDuelo();
  if (p.juego === "maldita") manoMaldita();
  if (p.juego === "mentiroso") manoMentiroso();
}

function siguienteMano() {
  if (enJuego()) despues(2.2, empezarMano);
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
  if (p.fichas[quien] <= 0) perderVida(quien, texto + (quien === "j" ? " · Sin fichas: ¡pierdes una vida!" : " · El vaquero se queda sin fichas: ¡pierde una vida!"));
}

function perderVida(quien, texto) {
  const p = partida;
  if (p.terminada) return;
  p.vidas[quien]--;
  p.fichas.j = FICHAS_INICIALES;   // los dos vuelven a empezar con fichas
  p.fichas.v = FICHAS_INICIALES;
  sonido("vida");
  golpe = { t: tiempoTotal, quien };
  avisar(texto);
  if (quien === "j" && movil() && navigator.vibrate) navigator.vibrate([150, 80, 250]);   // el movil vibra (solo en Android)
  if (quien === "j" && p.vidas.j > 0) despues(3, () => darConsejo("vida"));
  if (p.vidas[quien] === 1) {   // ¡ultima vida! cartel dramatico y latido
    cartelMesa = quien === "j"
      ? { t: tiempoTotal + 1.2, arriba: "¡CUIDADO, FORASTERO!", nombre: "ÚLTIMA VIDA", abajo: "Una mano más y se acabó" }
      : { t: tiempoTotal + 1.2, arriba: "JEREMÍAS CUERVO", nombre: "ÚLTIMA VIDA", abajo: "«Ahora sí que voy en serio»" };
    despues(1.2, () => { sonido("golpe"); sonido("latido"); });
  }
  if (p.vidas[quien] <= 0) {
    p.terminada = true;
    esperas = [];
    despues(2, () => finPartida(otro(quien)));
  }
}

// El vaquero reacciona cuando gana o pierde una mano
// Cuando el vaquero te gana una mano, te cuenta el siguiente secreto de su pasado
function reaccionar(ganador) {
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
  esperas = [];
  if (partida) apuntarPartida(partida.juego, ganador === "j");   // estadisticas por juego y rachas
  verReglas = false;
  if (ganador === "j") {
    derrotasVaquero++;
    stats.ganadas++; guardarStats();
    conseguirLogro("victoria");
    if (partida && partida.vidas.j === partida.vidasMax.j) conseguirLogro("intocable");
    if (dificultad === "pesadilla") conseguirLogro("pesadilla");
    if (historia) { finNoche("j"); return; }
    const n = derrotasVaquero;
    if (n >= 4) decir(FRASES.derrota4, empezarMuerte);
    else if (n === 3) decir(FRASES.derrota3, () => { partida = null; decidiendoPuerta = true; });
    else decir(FRASES["derrota" + n], () => { partida = null; eligiendo = true; });
  } else {
    stats.perdidas++; guardarStats();
    if (historia) { finNoche("v"); return; }
    decir(FRASES.vaqueroGana, () => { partida = null; finTipo = "perder"; cambiarEscena("fin"); });
  }
}

function empezarMuerte() {
  partida = null;
  armaFinal = Math.random() < 0.5 ? "escopeta" : "pistola";
  sonidosMuerte = {};
  cambiarEscena("muerte");
}

