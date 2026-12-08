// =====================================================================
//  JUEGO 5: POKER DE 3
//  Tres cartas cada uno. Puedes cambiar las que quieras una vez, el que abre apuesta,
//  el otro ve la apuesta o se retira, y se ensenan las cartas. Gana la mejor jugada.
// =====================================================================
// De peor a mejor (en el poker de 3 cartas, el trio es mas dificil que la escalera)
const JUGADAS_POKER = ["Carta alta", "Pareja", "Color", "Escalera", "Trío", "Escalera de color"];

function mazoPoker() {
  const m = [];
  for (const palo of PALOS) for (let v = 1; v <= 10; v++) m.push({ tipo: "num", valor: v, palo });
  return barajar(m);
}
const valorPoker = (c) => (c.valor === 1 ? 14 : c.valor);   // el As es la carta mas alta

// "Puntos" de una mano: [jugada, desempates...]. Se comparan numero a numero: el primero que sea mayor gana.
function puntosPoker(mano) {
  const v = mano.map(valorPoker).sort((a, b) => b - a);
  const color = mano.every((c) => c.palo === mano[0].palo);
  let escalera = v[0] - v[1] === 1 && v[1] - v[2] === 1, alta = v[0];
  if (!escalera && v[0] === 14 && v[1] === 3 && v[2] === 2) { escalera = true; alta = 3; }   // A-2-3 tambien vale
  if (escalera && color) return [5, alta];
  if (v[0] === v[2]) return [4, v[0]];
  if (escalera) return [3, alta];
  if (color) return [2, ...v];
  if (v[0] === v[1] || v[1] === v[2]) return [1, v[1], v[0] === v[1] ? v[2] : v[0]];
  return [0, ...v];
}
function compararPoker(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; }
  return 0;
}
const nombreValorPoker = (v) => (v === 14 ? "ases" : v === 1 ? "ases" : `${v}`);
function nombreJugadaPoker(mano) {
  const p = puntosPoker(mano);
  if (p[0] === 1) return `Pareja de ${nombreValorPoker(p[1])}`;
  if (p[0] === 4) return `Trío de ${nombreValorPoker(p[1])}`;
  if (p[0] === 0) return `Carta alta (${p[1] === 14 ? "A" : p[1]})`;
  return JUGADAS_POKER[p[0]];
}
// Lo buena que es una mano, de 0 a 1 (para que el vaquero decida)
function fuerzaPoker(mano) {
  const p = puntosPoker(mano);
  if (p[0] === 0) return (p[1] - 5) / 30;          // nada: como mucho 0,3
  if (p[0] === 1) return 0.35 + p[1] / 50;         // pareja: de 0,39 a 0,63
  return 0.7 + p[0] * 0.05;                         // color o mejor
}

function manoPoker() {
  const p = partida;
  p.mazo = mazoPoker();
  p.manos = { j: [], v: [] };
  for (let i = 0; i < 3; i++) { p.manos.j.push(marcar(p.mazo.pop(), "mazo", i * 0.2)); p.manos.v.push(marcar(p.mazo.pop(), "mazo", i * 0.2 + 0.1)); }
  sonido("carta");
  p.marcadas = [];          // las cartas que has tocado para cambiar
  p.turno = p.empieza;      // quien abre la apuesta
  p.empieza = otro(p.empieza);
  p.apuesta = 0;
  p.reveladoEn = null;
  p.tic = null;
  p.fase = "cambiar";
  p.cambiarV = eleccionCambioVaquero();   // el vaquero decide a la vez que tu (no ves cuales cambia)
}

// Que cartas cambia el vaquero
function eleccionCambioVaquero() {
  const mano = partida.manos.v, pts = puntosPoker(mano);
  if (seDespista()) return [Math.floor(Math.random() * 3)];
  if (pts[0] >= 2) return [];                                                    // color o mas: se planta
  if (pts[0] === 1) return [mano.findIndex((c) => valorPoker(c) !== pts[1])];    // pareja: cambia la suelta
  return [0, 1, 2].filter((i) => valorPoker(mano[i]) < 12);                       // nada: cambia las bajas
}

function marcarCartaPoker(i) {
  const p = partida;
  if (!enJuego() || p.fase !== "cambiar") return;
  p.marcadas = p.marcadas.includes(i) ? p.marcadas.filter((k) => k !== i) : [...p.marcadas, i];
  sonido("carta");
}

// Cambiais los dos a la vez
function confirmarCambioPoker() {
  const p = partida;
  if (!enJuego() || p.fase !== "cambiar") return;
  p.marcadas.forEach((i, k) => { p.manos.j[i] = marcar(p.mazo.pop(), "mazo", k * 0.15); });
  p.cambiarV.forEach((i, k) => { const c = marcar(p.mazo.pop(), "mazo", 0.1 + k * 0.15); if (p.usados.lupa) c._lupa = true; p.manos.v[i] = c; });
  if (p.marcadas.length || p.cambiarV.length) sonido("carta");
  const n = p.marcadas.length, m = p.cambiarV.length;
  avisar(`Cambias ${n} carta${n === 1 ? "" : "s"}. El vaquero cambia ${m}.`);
  p.marcadas = [];
  // Pesadilla: si no tiene nada, saca de la manga una carta igual a su mas alta (¡pillale!)
  if (puntosPoker(p.manos.v)[0] === 0 && puedeHacerTrampa() && Math.random() < 0.6) {
    despues(1, () => {
      if (!enJuego()) return;
      hacerTrampa(() => {
        const mano = p.manos.v;
        const alta = mano.reduce((a, c) => (valorPoker(c) > valorPoker(a) ? c : a));
        let baja = 0;
        mano.forEach((c, i) => { if (valorPoker(c) < valorPoker(mano[baja])) baja = i; });
        mano[baja] = { tipo: "num", valor: alta.valor, palo: PALOS.find((x) => x !== alta.palo) };
        ticPoker();
      });
    });
  }
  p.fase = p.turno === "j" ? "apuesta" : "apuestaVaquero";
  ticPoker();
  if (p.turno === "v") despues(PAUSA_VAQUERO + 0.6, apuestaVaqueroPoker);
}

// TIC del poker: con buena mano se le escapa una sonrisa; con mala, a veces suda (y alguna vez finge)
function ticPoker() {
  const f = fuerzaPoker(partida.manos.v);
  partida.tic = Math.random() < 0.12 ? azar(["nervioso", "confiado"]) : f >= 0.7 ? "confiado" : f < 0.3 && Math.random() < 0.6 ? "nervioso" : null;
}

function apuestaVaqueroPoker() {
  const p = partida;
  if (!enJuego() || p.fase !== "apuestaVaquero") return;
  if (p.trampa) { despues(0.5, apuestaVaqueroPoker); return; }   // esta con la trampa: espera
  const f = fuerzaPoker(p.manos.v);
  let n = f > 0.75 ? 3 : f > 0.5 ? 2 : 1;
  if (f < 0.3 && Math.random() < 0.25) n = 3;   // ¡farol!
  n = Math.min(n, maxApuesta());
  comentar(n === 3 ? "Tres fichas. A ver si tienes agallas." : `Apuesto ${n}.`);
  apostarPoker(n);
}

function apostarPoker(n) {
  const p = partida;
  if (!enJuego()) return;
  p.apuesta = n;
  if (p.turno === "j") { p.fase = "vaqueroResponde"; despues(PAUSA_VAQUERO + 0.4, respuestaVaqueroPoker); }
  else p.fase = "responder";
}

// El vaquero ve tu apuesta o se retira
function respuestaVaqueroPoker() {
  const p = partida;
  if (!enJuego() || p.fase !== "vaqueroResponde") return;
  if (p.trampa) { despues(0.5, respuestaVaqueroPoker); return; }
  const f = fuerzaPoker(p.manos.v);
  let ve = f > 0.25 + 0.1 * p.apuesta;   // cuanto mas apuestas, mejor mano necesita
  if (p.apuestaVida) ve = f > 0.45;
  if (seDespista()) ve = Math.random() < 0.5;
  if (ve) { comentar(azar(["Veo.", "Lo veo. Enseña.", "Je. Veo."])); verPoker(); }
  else retirarsePoker("v");
}

function retirarsePoker(quien) {
  const p = partida;
  if (!enJuego()) return;
  p.fase = "fin";
  p.apuestaVida = false;   // retirarse solo cuesta 1 ficha, tambien en el todo o nada
  perderFichas(quien, 1, quien === "j" ? "Te retiras. Pierdes 1 ficha." : "El vaquero se retira. Te paga 1 ficha.");
  if (quien === "v") comentar("Hoy no me gustan mis cartas.");
  siguienteMano();
}

// Se ensenan las cartas
function verPoker() {
  const p = partida;
  if (!enJuego()) return;
  p.fase = "fin";
  p.reveladoEn = tiempoTotal;
  p.tic = null;
  sonido("carta");
  const pj = puntosPoker(p.manos.j), pv = puntosPoker(p.manos.v), d = compararPoker(pj, pv);
  despues(1, () => {
    if (!enJuego()) return;
    if (d === 0) { avisar(`¡Empate! Los dos con ${nombreJugadaPoker(p.manos.j)}. Nadie paga.`); p.apuestaVida = false; siguienteMano(); return; }
    const gana = d > 0 ? "j" : "v";
    pagarMano(otro(gana), p.apuesta, `${gana === "j" ? "Ganas" : "Gana el vaquero"} con ${nombreJugadaPoker(p.manos[gana])}`);
    reaccionar(gana);
    siguienteMano();
  });
}

// ---------- DIBUJO DE LA MESA DEL POKER ----------
function dibujarMesaPoker(g) {
  const p = partida;
  if (!p.manos) return;
  const { yT, centroY, filaManoY, filaBotonesY, cw, ch, turnoJ } = g;
  // Las cartas del vaquero: boca abajo y pequenas; al final, grandes y dandose la vuelta
  if (p.fase === "fin" && p.reveladoEn) {
    const w = 50 * s, h = 72 * s, hueco = 10 * s, x0 = W / 2 - (3 * w + 2 * hueco) / 2, y = centroY - h / 2 - 10 * s;
    p.manos.v.forEach((c, i) => carta(c, x0 + i * (w + hueco), y, w, h, true, null, false, { t: p.reveladoEn + i * 0.12, o: null, girar: true }));
    if (tiempoTotal - p.reveladoEn > 0.6) texto(nombreJugadaPoker(p.manos.v), W / 2, y + h + 18 * s, 16 * s, "#ffd36b");
  } else g.filaCartas(p.manos.v, yT + 6 * s, 34 * s, 48 * s, false);

  // Tus cartas: las marcadas para cambiar suben y brillan
  const hueco = cw * 0.18, total = 3 * cw + 2 * hueco;
  const puedes = turnoJ && p.fase === "cambiar";
  p.manos.j.forEach((c, i) => {
    const marcada = p.marcadas.includes(i);
    carta(c, W / 2 - total / 2 + i * (cw + hueco), filaManoY - (marcada ? 22 * s : 0), cw, ch, true, puedes ? () => marcarCartaPoker(i) : null, marcada);
  });
  texto(`Tu jugada: ${nombreJugadaPoker(p.manos.j)}`, W / 2, filaManoY - 42 * s, 15 * s, "#f3e3c0");

  const abajo = filaBotonesY + 18 * s;
  if (p.fase === "cambiar") {
    texto("Toca las cartas que quieras cambiar (una sola vez)", W / 2, filaBotonesY - 16 * s, 17 * s, "#ffd36b");
    const n = p.marcadas.length;
    boton(n ? `Cambiar ${n} carta${n > 1 ? "s" : ""}` : "No cambio ninguna", W / 2 - 110 * s, filaBotonesY + 4 * s, 220 * s, 38 * s, confirmarCambioPoker, turnoJ);
  }
  if (p.fase === "apuesta") { texto("Abres tú: ¿cuánto apuestas?", W / 2, filaBotonesY - 16 * s, 17 * s, "#ffd36b"); g.botonesApuesta(apostarPoker); }
  if (p.fase === "apuestaVaquero") texto("El vaquero mira sus cartas y piensa cuánto apostar...", W / 2, abajo, 17 * s, "#aaa");
  if (p.fase === "vaqueroResponde") texto(`Apuestas ${p.apuesta}. El vaquero se lo piensa...`, W / 2, abajo, 17 * s, "#aaa");
  if (p.fase === "responder") {
    texto(`El vaquero apuesta ${p.apuesta}${p.apuestaVida ? " (¡todo o nada!)" : ""}`, W / 2, filaBotonesY - 16 * s, 17 * s, "#ffd36b");
    filaBotones([
      { t: "Ver y enseñar", w: 190 * s, accion: verPoker, activo: turnoJ },
      { t: "Retirarse (pierdes 1)", w: 220 * s, accion: () => { apuntarJugada("retiradas"); retirarsePoker("j"); }, activo: turnoJ },
    ], filaBotonesY + 4 * s, 38 * s, 12 * s);
  }
}
