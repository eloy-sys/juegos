// ---------- AYUDANTES ----------
const otro = (q) => (q === "j" ? "v" : "j");
const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
const entre = (v, a, b) => Math.max(a, Math.min(b, v));
const mezcla = (a, b, k) => a + (b - a) * k;          // de a hasta b segun k (0..1)
const suave = (k) => 1 - Math.pow(1 - entre(k, 0, 1), 3);  // movimiento que frena al final
function barajar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[k]] = [lista[k], lista[i]];
  }
  return lista;
}
function despues(segundos, fn) { esperas.push({ t: segundos, fn }); }
function decir(frases, alTerminar) {
  if (estiloPendiente && !trailer) { frases = [estiloPendiente, ...frases]; estiloPendiente = null; }   // "eres como un perdigon..." (gestos.js)
  dialogo = { frases, i: 0, letras: 0, alTerminar };
}
function comentar(texto) {
  const rv = rivalActual();
  if (rv) texto = rivalTexto(rivalTexto(texto, rv), rv, rv.comentarios);
  bocadillo = { texto, vida: 2.5 + texto.length / 20 };   // frases largas duran mas
}
// ¿Se equivoca el vaquero esta vez? Depende de la dificultad
function seDespista() { return Math.random() < Math.max(0, DIFICULTADES[dificultad].error + animoVaquero * 0.07); }   // animo: segun le respondiste
function avisar(texto) { aviso = { texto, vida: 2.6 }; }
// Consejo de tutorial: sale una sola vez en la vida (se apunta en stats.consejos)
function darConsejo(clave) {
  if (!stats.consejos) stats.consejos = {};
  if (stats.consejos[clave]) return;
  stats.consejos[clave] = true; guardarStats();
  consejo = { texto: CONSEJOS[clave], t: tiempoTotal };
}
function humor() {
  if (escena === "muerte" || (derrotasVaquero >= 3 && revancha)) return "loco";
  if (derrotasVaquero >= 3) return "suplica";
  if (derrotasVaquero === 2) return "enfadado";
  return "normal";
}
function maxApuesta() {
  const p = partida;
  return Math.max(1, Math.min(APUESTA_MAX, p.fichas.j, p.fichas.v));
}
// ¿Que manía tiene ahora el vaquero? "nervioso", "confiado" o null. En Pesadilla, cara de poker siempre.
function ticVaquero() {
  const p = partida;
  if (escena !== "mesa" || !p || p.terminada || p.dos || p.experto || dificultad === "pesadilla") return null;   // modo experto: sin manias
  if (p.fase === "fin" || p.fase === "moneda") return null;
  return p.tic || null;   // cada juego lo apunta en partida.tic
}

// "quien" pierde la mano. Normalmente paga fichas; si era "todo o nada", paga una vida.
function pagarMano(quien, n, texto) {
  const p = partida;
  if (p.apuestaVida) {
    p.apuestaVida = false;
    if (quien === "v" && !p.dos) conseguirLogro("todo");
    perderVida(quien, texto + (p.dos ? ` · Todo o nada: ¡${nombreJugador(quien)} pierde una vida!` : quien === "j" ? " · Todo o nada: ¡pierdes una vida!" : " · Todo o nada: ¡el vaquero pierde una vida!"));
  } else perderFichas(quien, n, texto);
}

// Botones de la tienda del sotano: cada objeto se puede usar una vez por partida
const TIENDA = {
  lupa:   { nombre: "Lupa",   precio: 2, desc: "Lupa (2 fichas): ves cartas del vaquero." },
  whisky: { nombre: "Whisky", precio: 0, desc: "Whisky (gratis): un trago y +2 fichas." },
  vela:   { nombre: "Vela",   precio: 1, desc: "Vela (1 ficha): con luz, el vaquero no puede hacer trampas." },
};
// ¿Es un momento en el que te toca decidir algo? (solo entonces se puede usar la tienda)
function decidesTu() {
  const p = partida;
  if (!enJuego() || dialogo || verReglas || p.trampa) return false;
  if (p.juego === "veintiuno") return p.fase === "apuesta" || (p.fase === "juego" && p.turno === "j");
  if (p.juego === "duelo") return ["elegir", "apuesta", "responder"].includes(p.fase);
  if (p.juego === "maldita") return p.fase === "turno" && p.turno === "j";
  if (p.juego === "mentiroso") return ["elegirCarta", "creer"].includes(p.fase);
  if (p.juego === "poker") return ["cambiar", "apuesta", "responder"].includes(p.fase);
  if (p.juego === "dados") return p.fase === "turno" && p.turno === "j";
  if (p.juego === "memoria") return p.fase === "elegir" && p.turno === "j" && p.elegidas.length === 0;
  if (p.juego === "tambor") return p.fase === "tuTurno";
  return false;
}
function puedeUsar(obj) {
  const p = partida;
  if (!decidesTu() || p.usados[obj]) return false;
  if (TIENDA[obj].precio >= p.fichas.j) return false;   // siempre te tiene que quedar 1 ficha
  if (obj === "lupa") {
    if (p.juego === "veintiuno") return !!p.manos;
    if (p.juego === "maldita") return !p.visto.j && p.mazo.length > 0;
    if (p.juego === "mentiroso") return p.fase === "creer";
    if (p.juego === "dados") return false;   // a los dados no se les puede mirar nada
  }
  return true;
}
function usarObjeto(obj) {
  const p = partida;
  if (!puedeUsar(obj)) return;
  p.usados[obj] = true;
  p.fichas.j -= TIENDA[obj].precio;
  if (obj === "whisky") {
    p.fichas.j += 2;
    vasoWhisky = tiempoTotal;   // te desliza el vaso por la mesa (animaciones.js)
    sonido("trago");
    comentar("Bebe, forastero. Que nadie diga que Jeremías no invita.");
  }
  if (obj === "vela") {
    p.vela = true;
    comentar("¿Una vela? ...Como quieras.");
  }
  if (obj === "lupa") {
    if (p.juego === "veintiuno") p.manos.v[0]._lupa = true;   // su carta escondida
    if (p.juego === "duelo") {
      if (p.cartaV) p.cartaV._lupa = true;
      else barajar([...p.manos.v]).slice(0, 2).forEach((c) => { c._lupa = true; });
    }
    if (p.juego === "maldita") { p.visto.j = true; avisar(`La lupa te deja ver la carta de arriba: ${nombreCarta(p.mazo[p.mazo.length - 1])}`); }
    if (p.juego === "mentiroso") p.jugada.cartas.forEach((c) => { c._lupa = true; });
    if (p.juego === "poker") p.manos.v.forEach((c) => { c._lupa = true; });
    if (p.juego === "memoria") { p.lupaHasta = tiempoTotal + 3; avisar("La lupa te enseña dónde están las calaveras... 3 segundos."); }
    comentar("Deja de mirar mis cartas con ese trasto.");
  }
}

// Texto cortito que se ve en una carta con la lupa
function nombreCorto(c) {
  if (c.tipo === "num" || c.tipo === "fig") return rango(c) + c.palo;
  return rango(c) || { sombra: "Somb", polvo: "Polvo" }[c.tipo] || "?";
}

// ---------- TRAMPAS DEL VAQUERO (solo en Pesadilla) ----------
const DUR_TRAMPA = 1.8;   // segundos que tienes para pillarle
function puedeHacerTrampa(tambienNormal = false) {   // tambienNormal: el Veintiuno tambien hace trampas en Normal
  const p = partida;
  const tramposa = rivalActual() && rivalActual().tramposa;   // Clementine hace trampas siempre
  return (dificultad === "pesadilla" || tramposa || (tambienNormal && dificultad === "normal")) && !p.vela && !p.trampaEnMano;
}
// Empieza la trampa: algo brilla en su manga. Si no le pillas a tiempo, "alSalirBien" cambia la carta.
function hacerTrampa(alSalirBien) {
  const p = partida;
  const truco = { t: tiempoTotal, sutil: dificultad === "pesadilla" };   // en Pesadilla el brillo casi no se ve
  p.trampa = truco;
  p.trampaEnMano = true;   // como mucho una trampa por mano
  despues(DUR_TRAMPA, () => {
    if (!enJuego() || p.trampa !== truco) return;   // le pillaste (o la partida termino)
    p.trampa = null;
    alSalirBien();
  });
}
function pillarTrampa() {
  const p = partida;
  if (!p || !p.trampa) return;
  p.trampa = null;
  p.fase = "fin";
  sonido("pillado");
  cartaManga = tiempoTotal;   // la carta se le cae de la manga a camara lenta (animaciones.js)
  golpeMesa = tiempoTotal;
  conseguirLogro("trampa");
  comentar("¡¿Qué?! ...Yo no he hecho nada. Nada.");
  ponerGesto("furia");
  perderVida("v", "¡Le pillas una carta en la manga! El vaquero pierde una vida.");
  siguienteMano();
}

// Rango que se ve en la esquina de la carta: A, 2..10, J, Q, K
function rango(c) {
  if (c.tipo === "num") return c.valor === 1 ? "A" : String(c.valor);
  if (c.tipo === "fig") return c.letra;          // figuras normales (Veintiuno y Mentiroso)
  if (c.tipo === "comodin") return "★";
  return { pasa: "J", menos3: "Q", espejo: "K" }[c.tipo] || "";
}
function nombreCarta(c) {
  if (c === "calavera") return "CALAVERA";
  if (c === "limpia") return "LIMPIA";
  if (c.tipo === "num" || c.tipo === "fig") return rango(c) + c.palo;
  if (c.tipo === "comodin") return "COMODÍN";
  return { menos3: "Q (−3)", pasa: "J (pasa)", espejo: "K (espejo)", sombra: "SOMBRA", polvo: "POLVO" }[c.tipo];
}
// Apunta en la carta de donde viene y cuando, para animarla volando hasta su sitio
function marcar(c, origen, retraso = 0) {
  c._t = tiempoTotal + retraso;
  c._o = origen;
  return c;
}

