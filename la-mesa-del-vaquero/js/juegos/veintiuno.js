// =====================================================================
//  JUEGO 1: EL VEINTIUNO (como el de verdad)
//  Baraja normal: del As al 10 y figuras (J, Q, K valen 10). El As vale 1 u 11.
//  Cada uno tiene 2 cartas: la primera, boca abajo (el rival no la ve).
//  Por turnos: PEDIR una carta o PLANTARSE. Cuando los dos se plantan, se ensenan:
//  gana quien se acerque mas a 21 sin pasarse.
//  Primero se apuesta (sin ver cartas). Jeremias hace trampas en Normal y Pesadilla (en Facil no).
// =====================================================================
const FIGURAS = ["J", "Q", "K"];
function mazoVeintiuno() {
  const m = [];
  for (const palo of PALOS) {
    for (let v = 1; v <= 10; v++) m.push({ tipo: "num", valor: v, palo });
    for (const letra of FIGURAS) m.push({ tipo: "fig", letra, valor: 10, palo });
  }
  return barajar(m);
}
const valorBJ = (c) => c.valor;   // las figuras ya valen 10
// Total de una mano: los Ases valen 11 si no te pasas, si no valen 1
function totalBJ(mano) {
  let t = 0, ases = 0;
  for (const c of mano) { t += valorBJ(c); if (c.tipo === "num" && c.valor === 1) ases++; }
  if (ases && t + 10 <= 21) t += 10;
  return t;
}
// Lo que el otro ve de tu mano (todas menos la primera, que esta boca abajo)
const visibleBJ = (mano) => totalBJ(mano.slice(1));

function robarVeintiuno(retraso = 0, origen = "mazo") {
  const p = partida;
  if (p.mazo.length === 0) { p.mazo = mazoVeintiuno(); sonido("carta"); }
  return marcar(p.mazo.pop(), origen, retraso);
}

function manoVeintiuno() {
  const p = partida;
  p.manos = null;
  p.reveladoEn = null;
  p.tic = null;
  p.turno = p.empieza;     // quien empieza la mano, tambien decide la apuesta
  p.empieza = otro(p.empieza);
  if (p.turno === "j" || p.dos) p.fase = "apuesta";   // con dos jugadores, apuesta el que empieza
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
  p.plantado = { j: false, v: false };
  p.vista = { j: false, v: false };
  p.mazo = mazoVeintiuno();
  // Repartir: una a una, alternando. La primera de cada uno va boca abajo.
  p.manos = { j: [], v: [] };
  for (let i = 0; i < 2; i++) { p.manos.j.push(robarVeintiuno(i * 0.25)); p.manos.v.push(robarVeintiuno(i * 0.25 + 0.12)); }
  sonido("carta");
  p.fase = "juego";
  avisar(`Apuesta: ${n} ficha${n > 1 ? "s" : ""}. ${p.dos ? `Empieza el ${nombreJugador(p.turno)}.` : p.turno === "j" ? "Empiezas tú." : "Empieza el vaquero."}`);
  turnoBJ();
}

// Le toca a "p.turno": si es el vaquero, piensa
function turnoBJ() {
  const p = partida;
  if (!enJuego() || p.fase !== "juego") return;
  if (p.turno === "v" && !p.dos) { ticBJ(); despues(PAUSA_VAQUERO, vaqueroBJ); }
}
// Termina el turno de "quien": pasa al otro (si no se ha plantado) o se ensenan las cartas
function acabarTurnoBJ(quien) {
  const p = partida;
  if (!enJuego()) return;
  if (p.plantado.j && p.plantado.v) { destaparBJ(); return; }
  p.turno = p.plantado[otro(quien)] ? quien : otro(quien);
  turnoBJ();
}

// ---------- LAS ACCIONES ----------
function pedirBJ(quien) {
  const p = partida;
  if (!enJuego() || p.fase !== "juego" || p.turno !== quien || p.plantado[quien]) return;
  const c = robarVeintiuno(0);
  p.manos[quien].push(c);
  sonido("carta");
  const t = totalBJ(p.manos[quien]);
  if (quien === "j" || p.dos) avisar(`${p.dos ? nombreJugador(quien) + " pide" : "Pides"}: ${nombreCarta(c)}. ${p.dos ? "Total" : "Tu total"}: ${t}`);
  else comentar(azar(["Carta.", "Otra.", "Dame otra.", "Una más."]));
  if (t > 21) {   // te pasas: te plantas solo (el otro no lo sabe: no ve tu carta escondida)
    if (quien === "v" && !p.dos) { despues(0.7, vaqueroBJ); return; }   // el vaquero piensa... (puede tirar de manga)
    p.plantado[quien] = true;
  }
  acabarTurnoBJ(quien);
}
function plantarseBJ(quien) {
  const p = partida;
  if (!enJuego() || p.fase !== "juego" || p.turno !== quien) return;
  p.plantado[quien] = true;
  if (quien === "j" || p.dos) avisar(`${p.dos ? nombreJugador(quien) + " se planta" : "Te plantas"} con ${totalBJ(p.manos[quien])}.`);
  else comentar(azar(["Me planto.", "Me quedo así.", "Suficiente."]));
  acabarTurnoBJ(quien);
}
// ---------- SE ENSENAN LAS CARTAS ----------
function destaparBJ() {
  const p = partida;
  p.fase = "fin";
  p.reveladoEn = tiempoTotal;
  p.tic = null;
  sonido("carta");
  const tj = totalBJ(p.manos.j), tv = totalBJ(p.manos.v);
  const pasaJ = tj > 21, pasaV = tv > 21;
  despues(1.2, () => {
    if (!enJuego()) return;
    const nj = p.dos ? nombreJugador("j") : "Tú", nv = p.dos ? nombreJugador("v") : "el vaquero";
    let gana = null, motivo;
    if (pasaJ && pasaV) motivo = `Os pasáis los dos (${tj} y ${tv}). Nadie paga.`;
    else if (pasaJ) { gana = "v"; motivo = `${nj} ${p.dos ? "se pasa" : "te pasas"} (${tj}).`; }
    else if (pasaV) { gana = "j"; motivo = `${p.dos ? nv : "El vaquero"} se pasa (${tv}).`; }
    else if (tj === tv) motivo = `Empate a ${tj}. Nadie paga.`;
    else { gana = tj > tv ? "j" : "v"; motivo = `${tj} contra ${tv}.`; }
    if (!gana) { avisar(motivo); p.apuestaVida = false; siguienteMano(); return; }
    // Veintiuno "de mano" (As + figura o 10 con solo 2 cartas): cobra 1 ficha mas
    const natural = p.manos[gana].length === 2 && totalBJ(p.manos[gana]) === 21;
    const cuanto = p.apuesta + (natural ? 1 : 0);
    const quienGana = p.dos ? `Gana el ${nombreJugador(gana)}` : gana === "j" ? "Ganas" : "Gana el vaquero";
    pagarMano(otro(gana), cuanto, `${motivo} ${quienGana}${natural ? " con ¡VEINTIUNO DE MANO!" : ""}.`);
    reaccionar(gana);
    siguienteMano();
  });
}

// ---------- CEREBRO DEL VAQUERO ----------
// Cuanto cree el vaquero que tienes: lo que ve + su carta escondida (si la ha visto) o una media de 7
function totalEstimadoJ() {
  const p = partida;
  return p.vista.v ? totalBJ(p.manos.j) : Math.min(30, visibleBJ(p.manos.j) + 7);
}
function vaqueroBJ() {
  const p = partida;
  if (!enJuego() || p.fase !== "juego" || p.turno !== "v") return;
  if (p.trampa) { despues(0.5, vaqueroBJ); return; }
  const mano = p.manos.v, t = totalBJ(mano);
  // Se despista: pide o se planta al azar
  if (seDespista()) { if (t < 21 && Math.random() < 0.5) pedirBJ("v"); else plantarseBJ("v"); return; }
  const est = totalEstimadoJ();
  // ¿Hasta donde pide? Si tu ya te has plantado y cree que tienes mas, sigue pidiendo
  const limite = dificultad === "facil" ? 15 : 17;
  let pide = t < limite;
  if (p.plantado.j && est <= 21) pide = t < est || (t === est && t < 17);
  if (p.plantado.j && est > 21) pide = t < 15;   // cree que te has pasado: no arriesga
  // LA MANGA: en Normal y Pesadilla (en Facil nunca). Si se ha pasado, o si va a perder seguro,
  // cambia su ultima carta por la que le viene bien. En Pesadilla lo intenta mas veces y se le nota menos.
  const vaMal = t > 21 || (p.plantado.j && pide && t >= 12);
  const ganas = { normal: 0.3, pesadilla: 0.75 }[dificultad] || 0;
  const honrado = rivalActual() && !rivalActual().tramposa;   // el forastero de la Noche 6 no sabe hacer trampas
  if (vaMal && !honrado && mano.length > 2 && puedeHacerTrampa(true) && Math.random() < ganas) {
    hacerTrampa(() => {
      const sin = totalBJ(mano.slice(0, -1));
      const quiere = Math.max(sin + 1, Math.min(21, Math.max(est, 18) + (Math.random() < 0.5 ? 1 : 0)));
      mano[mano.length - 1] = { tipo: "num", valor: entre(quiere - sin, 1, 10), palo: azar(PALOS) };
      vaqueroBJ();
    });
    return;
  }
  if (t > 21) { plantarseBJ("v"); return; }
  if (pide) pedirBJ("v"); else plantarseBJ("v");
}

// TIC del Veintiuno: suda si esta entre 12 y 16 (la zona peligrosa); sonrie con 20 o 21. A veces finge.
function ticBJ() {
  const p = partida, t = totalBJ(p.manos.v);
  if (Math.random() < 0.12) { p.tic = azar(["nervioso", "confiado"]); return; }
  p.tic = t > 21 || (t >= 12 && t <= 16) ? "nervioso" : t >= 20 ? "confiado" : null;
}

// ---------- DIBUJO DE LA MESA DEL VEINTIUNO ----------
// Una fila de cartas que se monta (se solapan) si no cabe a lo ancho
function filaApretada(lista, y, w, h, dibujarUna) {
  const n = lista.length, max = W - 30 * s;
  const paso = n > 1 ? Math.min(w * 1.15, (max - w) / (n - 1)) : 0;
  const total = (n - 1) * paso + w;
  lista.forEach((c, i) => dibujarUna(c, W / 2 - total / 2 + i * paso, y, i));
}
function dibujarMesaVeintiuno(g, yo, telon) {
  const p = partida;
  const { yT, centroY, filaManoY, filaBotonesY, cw, ch, turnoJ } = g;
  if (telon) return;   // dos jugadores: el telon lo tapa todo
  if (p.fase === "apuesta") {
    texto(p.dos ? `${nombreJugador(yo)}: ¿cuánto apuestas?` : "¿Cuánto apuestas? (antes de ver las cartas)", W / 2, centroY, 22 * s, "#f3e3c0");
    g.botonesApuesta(apostarVeintiuno);
    return;
  }
  if (p.fase === "apuestaVaquero") { texto("El vaquero está decidiendo cuánto apostar...", W / 2, centroY, 20 * s, "#aaa"); return; }
  if (!p.manos) return;
  const el = otro(yo), fin = p.fase === "fin";
  const nomEl = p.dos ? nombreJugador(el) : "El vaquero";

  // Cartas del rival: en el centro de la mesa, la primera boca abajo (hasta el final)
  const rw = 46 * s, rh = 66 * s, ry = yT + 8 * s;
  filaApretada(p.manos[el], ry, rw, rh, (c, x, y, i) => {
    if (i === 0 && fin) carta(c, x, y, rw, rh, true, null, false, { t: p.reveladoEn, o: null, girar: true });
    else carta(c, x, y, rw, rh, i !== 0);
  });
  const infoEl = fin && tiempoTotal - p.reveladoEn > 0.5 ? `${totalBJ(p.manos[el])}` : `${visibleBJ(p.manos[el])} + ?`;
  texto(`${nomEl}: ${infoEl}${p.plantado[el] && !fin ? " · se planta" : ""}`, W / 2, ry + rh + 16 * s, 15 * s, "#f3e3c0");

  // Tu total, grande
  const tuyo = totalBJ(p.manos[yo]);
  const colorT = tuyo > 21 ? "#ff5040" : tuyo === 21 ? "#7dff8a" : tuyo >= 17 ? "#ffd36b" : "#f3e3c0";
  // En vertical, en el centro de la mesa; en horizontal, a la izquierda de tus cartas (en el centro no cabe)
  const xTotal = vertical ? W / 2 : W / 2 - 230 * s, yTotal = vertical ? centroY + 22 * s : filaManoY + 30 * s;
  texto(`${tuyo}`, xTotal, yTotal, 44 * s, colorT);
  texto(tuyo > 21 ? "¡te pasas!" : `de 21${p.plantado[yo] && !fin ? " · plantado" : ""}`, xTotal, yTotal + 32 * s, 14 * s, "#c8b88a");
  texto(`Apuesta: ${p.apuesta}`, W - 20 * s, filaBotonesY - 20 * s, 15 * s, "#e0c060", "right");

  // Tus cartas (la primera, la escondida, con una marca para que sepas que el otro no la ve)
  filaApretada(p.manos[yo], filaManoY, cw, ch, (c, x, y, i) => {
    carta(c, x, y, cw, ch, true);
    if (i === 0 && !fin) texto("escondida", x + cw / 2, vertical ? y - 8 * s : y + ch + 9 * s, 11 * s, "#c8b88a");
  });

  // Botones: pedir o plantarse (hasta que te plantes)
  if (fin) return;
  const miTurno = turnoJ && p.fase === "juego" && p.turno === yo;
  if (!miTurno) { texto(p.dos ? `Turno del ${nombreJugador(p.turno)}...` : "Turno del vaquero...", W / 2, filaBotonesY + 18 * s, 18 * s, "#aaa"); return; }
  const bw = (vertical ? 140 : 160) * s;
  filaBotones([
    { t: "Pedir carta", w: bw, accion: () => pedirBJ(yo), activo: tuyo <= 21 },
    { t: "Plantarse", w: bw, accion: () => plantarseBJ(yo), activo: true },
  ], filaBotonesY, 40 * s, 10 * s);
}
