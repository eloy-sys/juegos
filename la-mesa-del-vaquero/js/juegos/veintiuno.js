// =====================================================================
//  JUEGO 1: EL VEINTIUNO
// =====================================================================
// Baraja de poker recortada: del As al 7 de los 4 palos, y algunas figuras con poderes
function mazoVeintiuno() {
  const m = [];
  for (const palo of PALOS) for (let v = 1; v <= 7; v++) m.push({ tipo: "num", valor: v, palo });
  for (const palo of ["♠", "♥"]) m.push({ tipo: "pasa", palo });          // J: pasa
  for (const palo of ["♣", "♦", "♥"]) m.push({ tipo: "menos3", palo });   // Q: resta 3
  for (const palo of ["♠", "♦"]) m.push({ tipo: "espejo", palo });        // K: espejo
  return barajar(m);
}

function robarVeintiuno(retraso = 0) {
  const p = partida;
  if (p.mazo.length === 0) p.mazo = mazoVeintiuno();
  return marcar(p.mazo.pop(), "mazo", retraso);
}

function manoVeintiuno() {
  const p = partida;
  p.ultima = null;
  p.manos = null;
  p.turno = p.empieza;     // quien empieza esta mano, tambien decide la apuesta
  p.empieza = otro(p.empieza);
  if (p.turno === "j" || p.dos) p.fase = "apuesta";   // eliges cuanto apostar (con dos jugadores, apuesta el que empieza)
  else {
    p.fase = "apuestaVaquero";
    despues(PAUSA_VAQUERO, () => {
      if (!enJuego() || p.fase !== "apuestaVaquero") return;
      const n = Math.min(maxApuesta(), 1 + Math.floor(Math.random() * 3));
      comentar(n === 3 ? "Tres fichas. ¿Tienes miedo?" : `Apuesto ${n}.`);
      apostarVeintiuno(n);
    });
  }
}

function apostarVeintiuno(n) {
  if (!enJuego()) return;
  const p = partida;
  p.apuesta = n;
  p.mazo = mazoVeintiuno();
  // Repartir: una a una, alternando, con un poquito de retraso para que se vean volar
  p.manos = { j: [], v: [] };
  for (let i = 0; i < 3; i++) { p.manos.j.push(robarVeintiuno(i * 0.2)); p.manos.v.push(robarVeintiuno(i * 0.2 + 0.1)); }
  sonido("carta");
  p.total = 0;
  p.restantes = 1;          // cartas que le quedan por jugar al del turno
  p.espejoPendiente = false;
  p.fase = "juego";
  avisar(`Apuesta: ${n} ficha${n > 1 ? "s" : ""}. ${p.dos ? `Empieza el ${nombreJugador(p.turno)}.` : p.turno === "j" ? "Empiezas tú." : "Empieza el vaquero."}`);
  if (p.turno === "v" && !p.dos) despues(PAUSA_VAQUERO + 0.6, turnoVaqueroVeintiuno);
}

function jugarVeintiuno(quien, idx) {
  if (!enJuego()) return;
  const p = partida;
  const c = marcar(p.manos[quien].splice(idx, 1)[0], quien === "j" ? "manoJ" : "manoV");
  p.manos[quien].push(robarVeintiuno(0.3));
  p.ultima = c;
  sonido("carta");
  if (c.tipo === "num") p.total += c.valor;
  if (c.tipo === "menos3") p.total = Math.max(0, p.total - 3);
  if (c.tipo === "espejo") p.espejoPendiente = true;

  if (p.total > LIMITE) {
    p.fase = "fin";
    pagarMano(quien, p.apuesta, (p.dos ? `¡El ${nombreJugador(quien)} se pasa de ${LIMITE}!` : quien === "j" ? `¡Te pasas de ${LIMITE}!` : `¡El vaquero se pasa de ${LIMITE}!`) + ` (${p.total})`);
    reaccionar(otro(quien));
    siguienteMano();
    return;
  }
  avisar(`${p.dos ? nombreJugador(quien) + " juega" : quien === "j" ? "Juegas" : "El vaquero juega"} ${nombreCarta(c)}`);

  p.restantes--;
  if (p.restantes <= 0) {
    p.turno = otro(p.turno);
    p.restantes = p.espejoPendiente ? 2 : 1;
    p.espejoPendiente = false;
  }
  if (p.turno === "v" && !p.dos) despues(PAUSA_VAQUERO, turnoVaqueroVeintiuno);
}

// Cerebro del vaquero en El Veintiuno
function turnoVaqueroVeintiuno() {
  const p = partida;
  if (!enJuego() || p.fase !== "juego" || p.turno !== "v") return;
  const mano = p.manos.v;
  if (p.trampa) return;   // esta haciendo trampas: espera
  if (seDespista()) { jugarVeintiuno("v", Math.floor(Math.random() * mano.length)); return; }   // se despista
  const buscar = (tipo) => mano.findIndex((c) => c.tipo === tipo);
  const seguras = mano.map((c, i) => ({ c, i })).filter((o) => o.c.tipo === "num" && p.total + o.c.valor <= LIMITE);
  // Sin salida y en Pesadilla: ¡trampa! Saca una J de la manga y la cambia por su carta mas alta
  const sinSalida = !seguras.length && buscar("espejo") < 0 && buscar("pasa") < 0 && buscar("menos3") < 0;
  if (sinSalida && puedeHacerTrampa() && Math.random() < 0.75) {
    hacerTrampa(() => {
      let peor = 0;
      mano.forEach((c, i) => { if (c.tipo === "num" && c.valor > (mano[peor].valor || 0)) peor = i; });
      mano[peor] = { tipo: "pasa", palo: "♣" };
      turnoVaqueroVeintiuno();
    });
    return;
  }
  let idx;
  if (p.total >= LIMITE - 5 && buscar("espejo") >= 0 && Math.random() < 0.6) idx = buscar("espejo");
  else if (seguras.length) idx = seguras.sort((a, b) => b.c.valor - a.c.valor)[0].i;  // la mas alta sin pasarse
  else if (buscar("espejo") >= 0) idx = buscar("espejo");
  else if (buscar("pasa") >= 0) idx = buscar("pasa");
  else if (buscar("menos3") >= 0) idx = buscar("menos3");
  else idx = 0;   // no le queda otra: se pasa
  jugarVeintiuno("v", idx);
}

