// =====================================================================
//  JUEGO 3: LA BARAJA MALDITA
// =====================================================================
function nuevaBarajaMaldita() {
  const p = partida;
  const total = 8, calaveras = Math.random() < 0.5 ? 2 : 3;
  const m = [];
  for (let i = 0; i < total; i++) m.push(i < calaveras ? "calavera" : "limpia");
  p.mazo = barajar(m);
  p.objetos = { j: { empujon: 1, mirar: 1 }, v: { empujon: 1, mirar: 1 } };
  p.visto = { j: false, v: false };
  p.ultimaRobada = null;
  avisar(`Nueva baraja: ${total} cartas, ${calaveras} calaveras.`);
}

function manoMaldita() {
  const p = partida;
  if (!p.mazo || p.mazo.length === 0) nuevaBarajaMaldita();
  if (!p.turno) p.turno = "j";
  p.fase = "turno";
  ticMaldita();
  if (p.turno === "v") despues(PAUSA_VAQUERO, vaqueroMaldita);
}

function calaverasQuedan() { return partida.mazo.filter((c) => c === "calavera").length; }

// TIC de la Baraja Maldita: "las cartas le hablan". Si arriba hay una calavera, muchas veces se pone nervioso
// (y alguna vez se pone nervioso sin motivo, para despistar)
function ticMaldita() {
  const p = partida;
  const arriba = p.mazo[p.mazo.length - 1];
  p.tic = p.turno === "j" && ((arriba === "calavera" && Math.random() < 0.6) || Math.random() < 0.08) ? "nervioso" : null;
}

function robarMaldita(quien, prefijo) {
  const p = partida;
  const c = p.mazo.pop();
  p.ultimaRobada = { carta: c, quien, _t: tiempoTotal };
  p.visto = { j: false, v: false };
  sonido("carta");
  if (c === "calavera") {
    perderVida(quien, prefijo + (quien === "j" ? "¡CALAVERA! Pierdes una vida." : "¡Calavera para el vaquero! Pierde una vida."));
    reaccionar(otro(quien));
  } else {
    perderFichas(otro(quien), 1, prefijo + (quien === "j" ? "Carta limpia. El vaquero te paga 1 ficha." : "Carta limpia para el vaquero. Le pagas 1 ficha."));
  }
}

function accionMaldita(quien, accion) {
  if (!enJuego()) return;
  const p = partida;
  if (accion === "mirar") {
    p.objetos[quien].mirar--;
    p.visto[quien] = true;
    if (quien === "j") avisar(`Miras la carta de arriba: ${nombreCarta(p.mazo[p.mazo.length - 1])}`);
    else { avisar("El vaquero mira la carta de arriba..."); despues(PAUSA_VAQUERO, vaqueroMaldita); }
    return;   // mirar no gasta el turno
  }
  p.tic = null;
  if (accion === "robar") robarMaldita(quien, "");
  if (accion === "empujon") {
    p.objetos[quien].empujon--;
    robarMaldita(otro(quien), quien === "j" ? "¡Empujón! El vaquero roba: " : "¡Empujón! Robas tú: ");
  }
  if (p.terminada) return;
  p.fase = "espera";
  despues(2, () => {
    if (!enJuego()) return;
    if (p.mazo.length === 0) nuevaBarajaMaldita();
    p.turno = otro(quien);
    p.fase = "turno";
    ticMaldita();
    if (p.turno === "v") despues(PAUSA_VAQUERO, vaqueroMaldita);
  });
}

// Cerebro del vaquero en La Baraja Maldita
function vaqueroMaldita() {
  const p = partida;
  if (!enJuego() || p.fase !== "turno" || p.turno !== "v") return;
  const prob = calaverasQuedan() / p.mazo.length;
  const arriba = p.mazo[p.mazo.length - 1];
  const obj = p.objetos.v;
  if (seDespista() && !p.visto.v) { accionMaldita("v", "robar"); return; }   // roba sin pensar
  if (p.visto.v) accionMaldita("v", arriba === "calavera" && obj.empujon > 0 ? "empujon" : "robar");
  else if (prob >= 0.34 && obj.mirar > 0) accionMaldita("v", "mirar");
  else if (prob >= 0.5 && obj.empujon > 0) accionMaldita("v", "empujon");
  else accionMaldita("v", "robar");
}

