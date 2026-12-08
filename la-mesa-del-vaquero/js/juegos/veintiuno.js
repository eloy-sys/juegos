// =====================================================================
//  JUEGO 1: EL VEINTIUNO (como el de verdad, con cartas de triunfo)
//  Baraja normal: del As al 10 y figuras (J, Q, K valen 10). El As vale 1 u 11.
//  Cada uno tiene 2 cartas: la primera, boca abajo (el rival no la ve).
//  Por turnos: PEDIR una carta o PLANTARSE. Cuando los dos se plantan, se ensenan:
//  gana quien se acerque mas a 21 sin pasarse.
//  TRIUNFOS: cartas de poder del Oeste. Cada mano recibes una (como mucho 3).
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

// ---------- LOS TRIUNFOS ----------
const TRIUNFOS = {
  herradura: { nombre: "Herradura", icono: "∩", desc: "Herradura: robas la mejor carta que queda en el mazo." },
  lazo:      { nombre: "Lazo",      icono: "∞", desc: "Lazo: le quitas al rival su última carta y te la quedas." },
  vuelta:    { nombre: "Vuelta",    icono: "↺", desc: "Vuelta: devuelves tu última carta al mazo." },
  bala:      { nombre: "Bala",      icono: "•", desc: "Bala: el rival tiene que coger una carta (aunque se haya plantado)." },
  catalejo:  { nombre: "Catalejo",  icono: "◎", desc: "Catalejo: ves la carta escondida del rival." },
  plata:     { nombre: "Plata",     icono: "+1", desc: "Ficha de plata: la apuesta de esta mano sube 1." },
};
const MAX_TRIUNFOS = 3;
const triunfoAlAzar = () => ({ tipo: "triunfo", poder: azar(Object.keys(TRIUNFOS)) });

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
  if (!p.triunfos) p.triunfos = { j: [], v: [] };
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
  p.doblado = { j: false, v: false };
  p.plantado = { j: false, v: false };
  p.vista = { j: false, v: false };   // ¿ha visto (con el catalejo) la carta escondida del otro?
  p.mazo = mazoVeintiuno();
  // Repartir: una a una, alternando. La primera de cada uno va boca abajo.
  p.manos = { j: [], v: [] };
  for (let i = 0; i < 2; i++) { p.manos.j.push(robarVeintiuno(i * 0.25)); p.manos.v.push(robarVeintiuno(i * 0.25 + 0.12)); }
  sonido("carta");
  // Un triunfo nuevo para cada uno (si cabe)
  for (const q of ["j", "v"]) if (p.triunfos[q].length < MAX_TRIUNFOS) p.triunfos[q].push(marcar(triunfoAlAzar(), "mazo", 0.6));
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
  // Te pasas y no tienes Vuelta para arreglarlo: te plantas solo (el otro no lo sabe... si no ve tu carta escondida)
  if (t > 21 && !p.triunfos[quien].some((x) => x.poder === "vuelta")) p.plantado[quien] = true;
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
// Doblar: con 2 cartas, doblas la apuesta, coges UNA carta y te plantas
const puedeDoblar = (q) => { const p = partida; return p.manos[q].length === 2 && !p.doblado.j && !p.doblado.v && !p.apuestaVida; };
function doblarBJ(quien) {
  const p = partida;
  if (!enJuego() || p.fase !== "juego" || p.turno !== quien || !puedeDoblar(quien)) return;
  p.doblado[quien] = true;
  p.apuesta *= 2;
  comentar(quien === "v" && !p.dos ? "Doblo. Je." : "¿Doblas? Valiente...");
  const c = robarVeintiuno(0);
  p.manos[quien].push(c);
  sonido("ficha");
  p.plantado[quien] = true;
  if (quien === "j" || p.dos) avisar(`Doblas: la apuesta sube a ${p.apuesta}. Te sale ${nombreCarta(c)} (total ${totalBJ(p.manos[quien])}).`);
  acabarTurnoBJ(quien);
}

// Usar un triunfo NO gasta el turno: puedes usarlo y luego pedir o plantarte
function usarTriunfo(quien, i) {
  const p = partida;
  if (!enJuego() || p.fase !== "juego" || p.turno !== quien) return;
  const tr = p.triunfos[quien][i];
  if (!tr || !triunfoUsable(quien, tr.poder)) return;
  p.triunfos[quien].splice(i, 1);
  const rival = otro(quien), yo = quien === "j" || p.dos;
  const dice = (t) => (yo ? avisar(t) : comentar(t));
  sonido("boton");
  p.ultimoTriunfo = { poder: tr.poder, quien, t: tiempoTotal };   // para la animacion del centro
  if (tr.poder === "herradura") {
    // Busca en el mazo la carta que mas te acerca a 21 sin pasarte (si no hay, la mas baja)
    const mano = p.manos[quien];
    let mejor = -1, mejorT = -1;
    p.mazo.forEach((c, k) => { const t = totalBJ([...mano, c]); if (t <= 21 && t > mejorT) { mejorT = t; mejor = k; } });
    if (mejor < 0) mejor = p.mazo.reduce((a, c, k) => (c.valor < p.mazo[a].valor ? k : a), 0);
    const c = marcar(p.mazo.splice(mejor, 1)[0], "mazo");
    mano.push(c);
    sonido("carta");
    dice(yo ? `Herradura: te sale ${nombreCarta(c)} (total ${totalBJ(mano)}).` : "Herradura. La suerte es mía.");
  }
  if (tr.poder === "lazo") {
    const c = p.manos[rival].pop();
    p.manos[quien].push(marcar(c, rival === "j" ? "manoJ" : "manoV"));
    sonido("carta");
    dice(yo ? `¡Lazo! Le quitas su ${nombreCarta(c)}.` : `¡Lazo! Tu ${nombreCarta(c)} ahora es mía.`);
  }
  if (tr.poder === "vuelta") {
    const c = p.manos[quien].pop();
    p.mazo.splice(Math.floor(Math.random() * (p.mazo.length + 1)), 0, c);
    sonido("carta");
    dice(yo ? `Vuelta: devuelves el ${nombreCarta(c)} al mazo.` : "Esa carta no me gustaba. Vuelta al mazo.");
  }
  if (tr.poder === "bala") {
    const c = robarVeintiuno(0);
    p.manos[rival].push(c);
    sonido("golpe");
    dice(yo ? `¡Bala! ${p.dos ? nombreJugador(rival) : "El vaquero"} tiene que coger una carta: ${nombreCarta(c)}.` : `¡Bala! Coge esta: ${nombreCarta(c)}.`);
    if (totalBJ(p.manos[rival]) > 21 && !p.triunfos[rival].some((x) => x.poder === "vuelta")) p.plantado[rival] = true;
  }
  if (tr.poder === "catalejo") {
    p.vista[quien] = true;
    if (quien === "j" || p.dos) p.manos[rival][0]._lupa = true;   // la ves a traves del dorso
    dice(yo ? `Catalejo: su carta escondida es ${nombreCarta(p.manos[rival][0])}.` : "Hm. Con el catalejo se ve todo más claro...");
  }
  if (tr.poder === "plata") {
    p.apuesta += 1;
    sonido("ficha");
    dice(yo ? `Ficha de plata: la apuesta sube a ${p.apuesta}.` : `Ficha de plata. Ahora nos jugamos ${p.apuesta}.`);
  }
  if (!yo) ponerGesto(azar(["risa", "sorpresa"]));
}
function triunfoUsable(quien, poder) {
  const p = partida, rival = otro(quien);
  if (poder === "lazo") return p.manos[rival].length > 1;      // la escondida no se puede robar
  if (poder === "vuelta") return p.manos[quien].length > 1;    // la escondida tampoco
  if (poder === "catalejo") return !p.vista[quien];
  if (poder === "herradura") return totalBJ(p.manos[quien]) <= 21;
  return true;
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
  const mano = p.manos.v, t = totalBJ(mano), tengo = (poder) => p.triunfos.v.findIndex((x) => x.poder === poder && triunfoUsable("v", poder));
  const listo = dificultad !== "facil";
  const usa = (poder) => { usarTriunfo("v", tengo(poder)); despues(1.1, vaqueroBJ); };
  // Se despista: pide o se planta al azar
  if (seDespista()) { if (t < 21 && Math.random() < 0.5) pedirBJ("v"); else plantarseBJ("v"); return; }
  // Pasado: si tiene Vuelta, la usa. Si no, en Pesadilla... ¡la manga!
  if (t > 21) {
    if (tengo("vuelta") >= 0) { usa("vuelta"); return; }
    if (puedeHacerTrampa() && Math.random() < 0.7) {
      hacerTrampa(() => {
        const sin = totalBJ(mano.slice(0, -1));
        const valor = entre(21 - sin, 1, 10);
        mano[mano.length - 1] = { tipo: "num", valor, palo: azar(PALOS) };
        vaqueroBJ();
      });
      return;
    }
    plantarseBJ("v"); return;
  }
  // El catalejo, lo primero (en Normal y Pesadilla)
  if (listo && tengo("catalejo") >= 0 && !p.plantado.j) { usa("catalejo"); return; }
  const est = totalEstimadoJ();
  // Si tu te has plantado y te ve fuerte: ¡bala! (a ver si te pasas)
  if (tengo("bala") >= 0 && p.plantado.j && est >= 17 && est <= 21) { usa("bala"); return; }
  // Lazo: si tu ultima carta le viene bien
  if (tengo("lazo") >= 0) {
    const tuya = p.manos.j[p.manos.j.length - 1], con = totalBJ([...mano, tuya]);
    if (con <= 21 && con >= 18 && con > t) { usa("lazo"); return; }
  }
  // Con una mano muy buena, sube la apuesta
  if (tengo("plata") >= 0 && t >= 19) { usa("plata"); return; }
  // Doblar con 10 u 11
  if (listo && puedeDoblar("v") && (t === 10 || t === 11) && Math.random() < 0.7) { doblarBJ("v"); return; }
  // ¿Hasta donde pide? Si tu ya te has plantado y cree que tienes mas, sigue pidiendo
  const limite = dificultad === "facil" ? 15 : 17;
  let pide = t < limite;
  if (p.plantado.j && est <= 21) pide = t < est || (t === est && t < 17);
  if (p.plantado.j && est > 21 && !p.vista.v) pide = t < 15;   // cree que te has pasado: no arriesga
  if (p.plantado.j && p.vista.v && totalBJ(p.manos.j) > 21) pide = false;   // sabe que te has pasado
  if (pide && tengo("herradura") >= 0 && t >= 12) { usa("herradura"); return; }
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
// Un triunfo: carta pequena color pergamino con su icono y su nombre
function dibujarTriunfo(tr, x, y, w, h, accion, activo = true) {
  if (tr._t !== undefined && tiempoTotal < tr._t) return;
  const encima = accion && activo && raton.x > x && raton.x < x + w && raton.y > y && raton.y < y + h;
  if (encima) y -= 8 * s;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 6 * s;
  ctx.fillStyle = activo ? "#e8d3a0" : "#8a7d62";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 5 * s); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = encima ? "#ffd36b" : "#7a4a1a"; ctx.lineWidth = encima ? 3 : 2; ctx.stroke();
  ctx.strokeStyle = "rgba(122, 74, 26, 0.5)"; ctx.lineWidth = 1;
  ctx.strokeRect(x + 3 * s, y + 3 * s, w - 6 * s, h - 6 * s);
  ctx.restore();
  const info = TRIUNFOS[tr.poder];
  texto(info.icono, x + w / 2, y + h * 0.4, w * 0.42, "#5a2a0a");
  texto(info.nombre, x + w / 2, y + h * 0.8, Math.min(w * 0.2, 11 * s), "#5a2a0a");
  // Ayuda al pasar por encima
  const pa = puntoAyuda();
  if (pa.x > x && pa.x < x + w && pa.y > y && pa.y < y + h) ayuda = info.desc;
  if (accion && activo) zonas.push({ x, y, w, h, accion });
}

function dibujarMesaVeintiuno(g, yo, telon) {
  const p = partida;
  const { yT, centroY, filaManoY, filaBotonesY, cw, ch, turnoJ } = g;
  if (telon) return;   // dos jugadores: el telon lo tapa todo
  if (p.fase === "apuesta") {
    texto(p.dos ? `${nombreJugador(yo)}: ¿cuánto apuestas?` : "¿Cuánto apuestas en esta mano?", W / 2, centroY, 22 * s, "#f3e3c0");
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
  const nt = p.triunfos[el].length;   // cuantos triunfos guarda (no se sabe cuales)
  texto(`${nomEl}: ${infoEl}${p.plantado[el] && !fin ? " · se planta" : ""}${nt ? ` · ${nt} triunfo${nt > 1 ? "s" : ""}` : ""}`, W / 2, ry + rh + 16 * s, 15 * s, "#f3e3c0");

  // Tu total, grande
  const tuyo = totalBJ(p.manos[yo]);
  const colorT = tuyo > 21 ? "#ff5040" : tuyo === 21 ? "#7dff8a" : tuyo >= 17 ? "#ffd36b" : "#f3e3c0";
  // En vertical, en el centro de la mesa; en horizontal, a la izquierda de tus cartas (en el centro no cabe)
  const xTotal = vertical ? W / 2 : W / 2 - 230 * s, yTotal = vertical ? centroY + 22 * s : filaManoY + 30 * s;
  texto(`${tuyo}`, xTotal, yTotal, 44 * s, colorT);
  texto(tuyo > 21 ? "¡te pasas!" : `de 21${p.plantado[yo] && !fin ? " · plantado" : ""}`, xTotal, yTotal + 32 * s, 14 * s, "#c8b88a");
  texto(`Apuesta: ${p.apuesta}`, W - 20 * s, filaBotonesY - 20 * s, 15 * s, "#e0c060", "right");

  // Triunfo recien usado: aparece grande en el centro un momento
  if (p.ultimoTriunfo && tiempoTotal - p.ultimoTriunfo.t < 1.4) {
    const k = (tiempoTotal - p.ultimoTriunfo.t) / 1.4;
    ctx.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4;
    const w = 70 * s * (1 + 0.15 * Math.sin(k * Math.PI)), h = w * 1.4;
    dibujarTriunfo({ poder: p.ultimoTriunfo.poder }, W / 2 + (vertical ? 110 : 0) * s - w / 2, centroY - h / 2 + (vertical ? 22 : 0) * s, w, h, null);
    ctx.globalAlpha = 1;
  }

  // Tus cartas (la primera, la escondida, con una marca para que sepas que el otro no la ve)
  filaApretada(p.manos[yo], filaManoY, cw, ch, (c, x, y, i) => {
    carta(c, x, y, cw, ch, true);
    if (i === 0 && !fin) texto("escondida", x + cw / 2, vertical ? y - 8 * s : y + ch + 9 * s, 11 * s, "#c8b88a");
  });

  // Tus triunfos
  const miTurno = turnoJ && p.fase === "juego" && p.turno === yo;
  const tw = 44 * s, th = 60 * s, mis = p.triunfos[yo];
  if (mis.length) {
    const tx0 = vertical ? W / 2 - (mis.length * (tw + 8 * s) - 8 * s) / 2 : W - 30 * s - mis.length * (tw + 8 * s);
    const ty = vertical ? filaBotonesY - 76 * s : centroY - th / 2;
    if (!vertical) texto("Tus triunfos", tx0 + (mis.length * (tw + 8 * s)) / 2, ty - 12 * s, 12 * s, "#c8b88a");
    mis.forEach((tr, i) => dibujarTriunfo(tr, tx0 + i * (tw + 8 * s), ty, tw, th, () => usarTriunfo(yo, i), miTurno && triunfoUsable(yo, tr.poder)));
  }

  // Botones
  if (fin) return;
  if (!miTurno) { texto(p.dos ? `Turno del ${nombreJugador(p.turno)}...` : "Turno del vaquero...", W / 2, filaBotonesY + 18 * s, 18 * s, "#aaa"); return; }
  const pasado = tuyo > 21, bw = (vertical ? 108 : 140) * s;
  filaBotones([
    { t: "Pedir carta", w: bw, accion: () => pedirBJ(yo), activo: !pasado },
    { t: "Plantarse", w: bw, accion: () => plantarseBJ(yo), activo: true },
    { t: "Doblar", w: bw, accion: () => doblarBJ(yo), activo: puedeDoblar(yo) && !pasado },
  ], filaBotonesY, 40 * s, 10 * s);
  if (pasado) texto("¡Te has pasado! Usa la Vuelta o plántate", W / 2, filaBotonesY + 56 * s, 14 * s, "#ff8a70");
}
