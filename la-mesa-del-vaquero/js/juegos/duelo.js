// =====================================================================
//  JUEGO 2: DUELO AL SOL
// =====================================================================
function cartaDuelo() {
  const r = Math.random();
  if (r < 0.08) return { tipo: "sombra" };
  if (r < 0.15) return { tipo: "polvo" };
  return { tipo: "num", valor: 1 + Math.floor(Math.random() * 10), palo: azar(PALOS) };
}

function manoDuelo() {
  const p = partida;
  if (!p.manos || p.manos.j.length === 0 || p.manos.v.length === 0) {
    p.manos = { j: [], v: [] };
    for (let i = 0; i < 5; i++) {
      p.manos.j.push(marcar(cartaDuelo(), "mazo", i * 0.15));
      p.manos.v.push(marcar(cartaDuelo(), "mazo", i * 0.15 + 0.07));
    }
    sonido("carta");
  }
  p.cartaJ = null;
  p.cartaV = null;
  p.tic = null;
  const abre = p.empieza;     // quien abre esta mano (se van turnando)
  p.empieza = otro(abre);
  if (abre === "j") {
    p.fase = "elegir";   // eliges carta, luego apuestas
    // TIC: si sus cartas son malas, se pone nervioso (se le nota en la paja). En Pesadilla no se le nota nada.
    const mejor = Math.max(0, ...p.manos.v.filter((c) => c.tipo === "num").map((c) => c.valor));
    if (mejor <= 5 && dificultad !== "pesadilla") p.tic = "nervioso";
  }
  else {
    p.fase = "vaqueroAbre";
    despues(PAUSA_VAQUERO, vaqueroAbreDuelo);
  }
}

// El vaquero abre: elige carta boca abajo y apuesta. A veces va de farol.
function vaqueroAbreDuelo() {
  const p = partida;
  if (!enJuego() || p.fase !== "vaqueroAbre") return;
  const mano = p.manos.v;
  const nums = mano.map((c, i) => ({ c, i })).filter((o) => o.c.tipo === "num").sort((a, b) => b.c.valor - a.c.valor);
  const max = maxApuesta();
  let idx, n;
  if (seDespista() || !nums.length) { idx = Math.floor(Math.random() * mano.length); n = 1 + Math.floor(Math.random() * max); }
  else if (nums[0].c.valor >= 8) { idx = nums[0].i; n = max; }                         // carta buena: apuesta fuerte
  else if (Math.random() < 0.3) { idx = nums[nums.length - 1].i; n = max; }            // ¡farol!
  else { idx = nums[nums.length - 1].i; n = 1; }                                       // gasta su peor carta
  p.cartaV = marcar(mano.splice(idx, 1)[0], "manoV");
  p.apuesta = Math.min(n, max);
  // TIC: si su carta es mala se pone nervioso; si es buena, sonrie. (En Pesadilla, cara de poker.)
  if (dificultad !== "pesadilla" && p.cartaV.tipo === "num") p.tic = p.cartaV.valor <= 5 ? "nervioso" : p.cartaV.valor >= 8 ? "confiado" : null;
  sonido("carta");
  avisar(`El vaquero apuesta ${p.apuesta}. Elige tu carta o retírate.`);
  p.fase = "responder";
}

function responderDuelo(idx) {
  if (!enJuego() || partida.fase !== "responder") return;
  const p = partida;
  p.cartaJ = marcar(p.manos.j.splice(idx, 1)[0], "manoJ");
  sonido("carta");
  p.fase = "revelar";
  despues(1.0, resolverDuelo);
}

function retirarseDuelo() {
  if (!enJuego() || partida.fase !== "responder") return;
  const p = partida;
  p.manos.v.push(p.cartaV);   // el vaquero recupera su carta sin ensenarla
  p.cartaV = null;
  p.fase = "fin";
  perderFichas("j", 1, "Te retiras. Pierdes 1 ficha.");
  comentar("Je. Sabia eleccion... o no.");
  siguienteMano();
}

function elegirDuelo(idx) {
  if (!enJuego()) return;
  const p = partida;
  p.cartaJ = marcar(p.manos.j.splice(idx, 1)[0], "manoJ");
  sonido("carta");
  p.fase = "apuesta";
}

function apostarDuelo(n) {
  if (!enJuego()) return;
  const p = partida;
  p.apuesta = n;
  p.fase = "vaquero";
  avisar(`Apuestas ${n}. El vaquero te mira fijamente...`);
  despues(PAUSA_VAQUERO, vaqueroDuelo);
}

function vaqueroDuelo() {
  const p = partida;
  if (!enJuego() || p.fase !== "vaquero") return;
  const mano = p.manos.v;
  const nums = mano.map((c, i) => ({ c, i })).filter((o) => o.c.tipo === "num");
  const mejor = nums.length ? Math.max(...nums.map((o) => o.c.valor)) : 0;
  if (p.apuestaVida) {   // todo o nada: se juega su mejor carta, sin retirarse
    const idx = nums.length ? nums.sort((a, b) => b.c.valor - a.c.valor)[0].i : 0;
    p.cartaV = marcar(mano.splice(idx, 1)[0], "manoV");
    sonido("carta");
    p.fase = "revelar";
    despues(1.2, resolverDuelo);
    return;
  }

  // ¿Se retira? Si apuestas el maximo y el tiene cartas malas, puede asustarse (¡farol!)
  if (p.apuesta === maxApuesta() && p.apuesta > 1 && mejor <= 5 && Math.random() < (dificultad === "pesadilla" ? 0.25 : 0.6)) {
    p.fase = "fin";
    perderFichas("v", 1, "El vaquero se retira. Te llevas 1 ficha.");
    comentar("No me fío de ti.");
    siguienteMano();
    return;
  }

  // Pesadilla y malas cartas: ¡trampa! Saca un 10 de la manga
  if (mejor <= 6 && puedeHacerTrampa() && Math.random() < 0.5) {
    hacerTrampa(() => {
      const peor = nums.length ? nums.sort((a, b) => a.c.valor - b.c.valor)[0].i : 0;
      mano.splice(peor, 1);
      p.cartaV = marcar({ tipo: "num", valor: 10, palo: azar(PALOS) }, "manoV");
      sonido("carta");
      p.fase = "revelar";
      despues(1.2, resolverDuelo);
    });
    return;
  }

  let idx;
  const buscar = (tipo) => mano.findIndex((c) => c.tipo === tipo);
  if (buscar("polvo") >= 0 && mejor <= 4 && p.apuesta >= 2) idx = buscar("polvo");
  else if (seDespista() || !nums.length) idx = Math.floor(Math.random() * mano.length);
  else if (p.apuesta >= 2) idx = nums.sort((a, b) => b.c.valor - a.c.valor)[0].i;   // su mejor carta
  else idx = nums.sort((a, b) => a.c.valor - b.c.valor)[0].i;                       // su peor carta
  p.cartaV = marcar(mano.splice(idx, 1)[0], "manoV");
  sonido("carta");
  p.fase = "revelar";
  despues(1.2, resolverDuelo);
}

// ¿Quien gana entre dos cartas? Devuelve "j", "v" o null (nadie)
function compararDuelo(a, b) {
  if (a.tipo === "polvo" || b.tipo === "polvo") return null;
  if (a.tipo === "sombra" && b.tipo === "sombra") return null;
  if (a.tipo === "sombra") return b.valor === 10 ? "j" : "v";
  if (b.tipo === "sombra") return a.valor === 10 ? "v" : "j";
  if (a.valor > b.valor) return "j";
  if (a.valor < b.valor) return "v";
  return null;
}

function resolverDuelo() {
  const p = partida;
  if (!enJuego() || p.fase !== "revelar") return;
  p.fase = "fin";
  p.reveladoEn = tiempoTotal;   // para la animacion de dar la vuelta a la carta
  sonido("carta");
  const ganador = compararDuelo(p.cartaJ, p.cartaV);
  const txt = `${nombreCarta(p.cartaJ)} contra ${nombreCarta(p.cartaV)}`;
  if (!ganador) { avisar(txt + ": nadie gana."); p.apuestaVida = false; }
  else {
    pagarMano(otro(ganador), p.apuesta, txt + (ganador === "j" ? ": ¡ganas la mano!" : ": gana el vaquero."));
    reaccionar(ganador);
  }
  siguienteMano();
}

