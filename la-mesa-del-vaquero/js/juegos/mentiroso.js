// =====================================================================
//  JUEGO 4: EL MENTIROSO (como el de verdad)
//  Baraja: 6 Ases, 6 Reyes, 6 Reinas, 6 Jotas y 2 comodines (26 cartas). 8 cartas cada uno.
//  Se juega a UNA sola ronda, sin fichas y con 1 vida: el primero que se queda sin cartas gana la partida.
//  En la mesa hay una CARTA (por ejemplo, REYES). Por turnos echas de 1 a 3 cartas boca abajo
//  y dices "son reyes"... lo sean o no. El otro te cree o grita "¡MENTIROSO!".
//  - Si te pillan mintiendo: te llevas TODO el monton a la mano.
//  - Si acusan y decias la verdad: el que acuso se lleva el monton.
//  El COMODIN vale siempre como la carta de la mesa.
// =====================================================================
const RANGOS_MENTIROSO = ["A", "K", "Q", "J"];
const NOMBRE_RANGO = { A: "ASES", K: "REYES", Q: "REINAS", J: "JOTAS" };
const NOMBRE_UNO = { A: "un as", K: "un rey", Q: "una reina", J: "una jota" };
const COPIAS_MENTIROSO = 6, COMODINES = 2, CARTAS_MANO = 8;
const BUENAS_TOTAL = COPIAS_MENTIROSO + COMODINES;   // cartas que "valen" en cada ronda (8)

function mazoMentiroso() {
  const m = [];
  for (const r of RANGOS_MENTIROSO) for (let i = 0; i < COPIAS_MENTIROSO; i++) {
    const palo = PALOS[i % 4];
    m.push(r === "A" ? { tipo: "num", valor: 1, palo } : { tipo: "fig", letra: r, valor: 10, palo });
  }
  for (let i = 0; i < COMODINES; i++) m.push({ tipo: "comodin" });
  return barajar(m);
}
const rangoM = (c) => (c.tipo === "comodin" ? "*" : c.tipo === "num" ? "A" : c.letra);
const vale = (c) => c.tipo === "comodin" || rangoM(c) === partida.mesa;   // ¿esta carta es "de la mesa"?
const nombreMesa = () => NOMBRE_RANGO[partida.mesa];

function manoMentiroso() {
  const p = partida;
  const mazo = mazoMentiroso();
  p.manos = { j: [], v: [] };
  for (let i = 0; i < CARTAS_MANO; i++) {
    p.manos.j.push(marcar(mazo.pop(), "mazo", i * 0.12));
    p.manos.v.push(marcar(mazo.pop(), "mazo", i * 0.12 + 0.06));
  }
  sonido("carta");
  if (!p.memoria) p.memoria = { vistas: 0, mentiras: 0 };   // lo que el vaquero recuerda de tus mentiras
  p.monton = [];
  p.jugada = null;          // { quien, cartas } la ultima que se echo (boca abajo)
  p.elegidas = [];
  p.reveladoEn = null;
  p.tic = null;
  p.declara = p.empieza;
  p.empieza = otro(p.empieza);
  nuevaMesa();
  turnoMentiroso();
}
// Sale una carta nueva para la mesa (al empezar y despues de cada "¡Mentiroso!")
function nuevaMesa() {
  const p = partida;
  p.mesa = azar(RANGOS_MENTIROSO);
  p.mesaT = tiempoTotal;
  p.vistasV = {};   // cartas que el vaquero sabe que estan fuera de tu mano (no las cuenta)
}
function turnoMentiroso() {
  const p = partida;
  p.jugada = null;
  if (p.declara === "j") p.fase = "elegirCarta";
  else { p.fase = "vaqueroDeclara"; despues(PAUSA_VAQUERO * 0.6, vaqueroDeclara); }   // piensa rapido: la partida no se alarga
}

// ---------- TU TURNO: eliges de 1 a 3 cartas y las echas ----------
function elegirMentiroso(i) {
  const p = partida;
  if (!enJuego() || p.fase !== "elegirCarta") return;
  if (p.elegidas.includes(i)) p.elegidas = p.elegidas.filter((k) => k !== i);
  else if (p.elegidas.length < 3) p.elegidas.push(i);
  sonido("carta");
}
function echarMentiroso() {
  const p = partida;
  if (!enJuego() || p.fase !== "elegirCarta" || !p.elegidas.length) return;
  const idx = [...p.elegidas].sort((a, b) => b - a);
  const cartas = idx.map((i) => marcar(p.manos.j.splice(i, 1)[0], "manoJ"));
  p.elegidas = [];
  echar("j", cartas);
  p.fase = "vaqueroPiensa";
  despues(PAUSA_VAQUERO * 0.7, vaqueroResponde);
}
function echar(quien, cartas) {
  const p = partida;
  p.jugada = { quien, cartas, t: tiempoTotal };
  p.monton.push(...cartas);
  sonido("carta");
  const n = cartas.length, txt = n > 1 ? `${n} ${nombreMesa().toLowerCase()}` : NOMBRE_UNO[p.mesa];
  if (quien === "j") avisar(`Echas ${n} carta${n > 1 ? "s" : ""}: «${n === 1 ? "es" : "son"} ${txt}». El vaquero te mira...`);
  else comentar(`${n === 1 ? "Una" : n === 2 ? "Dos" : "Tres"}. ${n === 1 ? "Es" : "Son"} ${txt}. Palabra de Cuervo.`);
}

// ---------- EL VAQUERO ECHA ----------
function vaqueroDeclara() {
  const p = partida;
  if (!enJuego() || p.fase !== "vaqueroDeclara") return;
  if (p.trampa) { despues(0.5, vaqueroDeclara); return; }
  const mano = p.manos.v;
  let buenas = mano.filter(vale), malas = mano.filter((c) => !vale(c));
  // Pesadilla (o Clementine): si no tiene ninguna buena, saca un comodin de la manga
  if (!buenas.length && puedeHacerTrampa() && Math.random() < 0.6) {
    hacerTrampa(() => { mano[0] = { tipo: "comodin" }; vaqueroDeclara(); });
    return;
  }
  let echa = [];
  if (seDespista()) echa = barajar([...mano]).slice(0, 1 + Math.floor(Math.random() * Math.min(3, mano.length)));
  else if (buenas.length) {
    // Echa verdades (si le quedan pocas cartas, todas las que pueda)
    const n = Math.min(buenas.length, mano.length <= 4 ? 3 : dificultad === "facil" && Math.random() < 0.5 ? 1 : 2);
    echa = buenas.slice(0, n);
    // ...y a veces cuela una mentira con su carta buena (con tres seria muy sospechoso)
    const ganas = { facil: 0.2, normal: 0.3, pesadilla: 0.4 }[dificultad];
    if (malas.length && echa.length === 1 && p.monton.length < 8 && Math.random() < ganas) echa.push(malas[0]);   // con el monton grande no se arriesga
  } else {
    // No tiene ninguna: tiene que mentir (1 carta, o 2 si se siente valiente)
    echa = malas.slice(0, Math.random() < 0.3 && malas.length > 1 ? 2 : 1);
  }
  echa.forEach((c) => mano.splice(mano.indexOf(c), 1));
  echa.forEach((c) => marcar(c, "manoV"));
  const miente = echa.some((c) => !vale(c));
  // TIC: cuando miente suda (en Facil casi siempre; en Normal a veces). En Pesadilla los tics son FALSOS.
  if (dificultad === "pesadilla") p.tic = Math.random() < 0.35 ? azar(["nervioso", "confiado"]) : null;
  else {
    const seLeNota = dificultad === "facil" ? 0.85 : 0.35;
    p.tic = (miente && Math.random() < seLeNota) || (!miente && Math.random() < (dificultad === "facil" ? 0.08 : 0.15)) ? "nervioso" : null;
  }
  echar("v", echa);
  p.fase = "creer";
}

// ---------- EL VAQUERO DECIDE SI TE CREE ----------
// Cuenta cartas: sabe cuantas "buenas" tiene el y cuantas han salido. Si dices mas de las que pueden quedar... ¡te pilla seguro!
function probMentira(n) {
  const p = partida;
  const mias = p.manos.v.filter(vale).length;
  const fuera = p.vistasV.buenas || 0;                       // buenas que ya ha visto destapadas en esta mesa
  const posibles = BUENAS_TOTAL - mias - fuera;              // las que, como mucho, puedes tener tu
  if (n > posibles) return 1;                                // imposible: mientes seguro
  // Tambien se acuerda de las que ya has dicho en esta mesa: si dijiste 3 reyes antes, ya te quedan menos
  const dichas = p.vistasV.dichasJ || 0;
  const quedan = Math.max(0, posibles - dichas * 0.8);
  // Cuantas "buenas" se esperan en tu mano (antes de echar): proporcion de buenas entre las cartas que no conoce
  const desconocidas = Math.max(1, 26 - p.manos.v.length - (p.vistasV.total || 0));
  const tuMano = p.manos.j.length + n;
  const esperadas = Math.min(quedan, tuMano * (quedan / desconocidas) * 1.6);
  let prob = entre((n - esperadas) / 2 + 0.15, 0.05, 0.92);
  if (p.memoria.vistas > 1) prob = prob * 0.5 + 0.5 * (p.memoria.mentiras / p.memoria.vistas);   // se acuerda de ti
  prob = Math.max(prob, { facil: 0.12, normal: 0.3, pesadilla: 0.44 }[dificultad]);   // nunca se fia del todo
  if (p.manos.j.length === 0) prob += 0.35;                  // si te crees, ganas: hay que mirar
  else if (p.manos.j.length <= 2) prob += 0.15;             // te quedan pocas: mas cuidado
  if (dificultad === "facil") prob = prob * 0.7 + 0.1;
  return entre(prob, 0, 1);
}
function vaqueroResponde() {
  const p = partida;
  if (!enJuego() || p.fase !== "vaqueroPiensa") return;
  const prob = probMentira(p.jugada.cartas.length);
  const acusa = prob >= 1 && dificultad !== "facil" ? true : seDespista() ? Math.random() < 0.4 : Math.random() < prob;
  if (acusa) { comentar(azar(["¡MENTIROSO!", "Eso no te lo crees ni tú.", "Enséñalas."])); despues(0.9, () => destaparMentiroso("v")); }
  else { comentar(azar(["Te creo... por esta vez.", "Hm. Vale.", "Si tú lo dices."])); creerMentiroso(); }
}

// "Te creo": las cartas se quedan en el monton sin ensenarse y le toca al otro
function creerMentiroso() {
  const p = partida;
  if (!enJuego()) return;
  const quien = p.jugada.quien;
  p.tic = null;
  if (quien === "j") p.vistasV.dichasJ = (p.vistasV.dichasJ || 0) + p.jugada.cartas.length;   // el vaquero se acuerda de lo que dijiste
  // Si con esas se ha quedado sin cartas... ¡gana la mano!
  if (p.manos[quien].length === 0) { ganaManoMentiroso(quien); return; }
  p.declara = otro(quien);
  p.fase = "pausa";
  despues(0.6, turnoMentiroso);
}

// "¡Mentiroso!": se dan la vuelta las cartas echadas
function destaparMentiroso(acusa) {
  const p = partida;
  if (!enJuego()) return;
  p.fase = "fin";
  p.tic = null;
  p.reveladoEn = tiempoTotal;
  sonido("golpe");
  golpeMesa = tiempoTotal;   // golpe en la mesa: la lampara se mueve (vivo)
  const declara = p.jugada.quien, cartas = p.jugada.cartas;
  const mintio = cartas.some((c) => !vale(c));
  if (declara === "j") { p.memoria.vistas++; if (mintio) p.memoria.mentiras++; }
  // El vaquero apunta lo que ha visto (para contar cartas)
  p.vistasV.total = (p.vistasV.total || 0) + cartas.length;
  p.vistasV.buenas = (p.vistasV.buenas || 0) + cartas.filter(vale).length;
  const pierde = mintio ? declara : acusa;
  despues(1.4, () => {
    if (!enJuego()) return;
    const lista = cartas.map(nombreCarta).join(", ");
    if (mintio && declara === "v") {
      stats.mentirasPilladas = (stats.mentirasPilladas || 0) + 1; guardarStats();
      if (stats.mentirasPilladas >= 3) conseguirLogro("mentiras");
    }
    // Quien pierde se lleva el monton a la mano
    const n = p.monton.length;
    p.monton.forEach((c, k) => p.manos[pierde].push(marcar(c, "centro", k * 0.05)));
    p.monton = [];
    sonido("carta");
    const texto = mintio
      ? (declara === "j" ? `Eran ${lista}: ¡te pilla! Te llevas el montón (${n}).` : `Eran ${lista}: ¡le pillas! Se lleva el montón (${n}).`)
      : (acusa === "j" ? `Eran ${lista}: decía la verdad. Te llevas el montón (${n}).` : `Eran ${lista}: ¡decías la verdad! Se lleva el montón (${n}).`);
    avisar(texto);   // aqui no hay fichas: el castigo es llevarte el monton
    reaccionar(otro(pierde));
    if (!enJuego()) return;
    // Si el que echo sus ultimas cartas decia la verdad, gana la mano
    if (!mintio && p.manos[declara].length === 0) { despues(1.6, () => ganaManoMentiroso(declara)); return; }
    // Nueva carta en la mesa; empieza el que se llevo el monton
    despues(1.8, () => {
      if (!enJuego()) return;
      p.reveladoEn = null;
      p.jugada = null;
      nuevaMesa();
      p.declara = pierde;
      turnoMentiroso();
    });
  });
}

function ganaManoMentiroso(quien) {
  const p = partida;
  if (!enJuego()) return;
  p.fase = "finMano";
  // Una sola ronda: el que se queda sin cartas gana la partida entera (el otro pierde su unica vida)
  reaccionar(quien);
  perderVida(otro(quien), quien === "j" ? "¡Te quedas sin cartas! Ganas la ronda... y la partida." : "El vaquero se queda sin cartas. Gana la ronda... y la partida.");
}

// ---------- DIBUJO DE LA MESA DEL MENTIROSO ----------
function dibujarMesaMentiroso(g) {
  const p = partida;
  if (!p.manos) return;
  const { yT, centroY, filaManoY, filaBotonesY, cw, ch, turnoJ } = g;
  // Las cartas del vaquero, boca abajo (cuantas tiene se ve bien)
  filaApretada(p.manos.v, yT + 6 * s, 30 * s, 42 * s, (c, x, y) => carta(c, x, y, 30 * s, 42 * s, false));
  texto(`${p.manos.v.length} carta${p.manos.v.length === 1 ? "" : "s"}`, W / 2, yT + 62 * s, 13 * s, "#c8b88a");

  // La carta de la mesa, a la izquierda: cae girando cuando cambia
  const mx = W / 2 - (vertical ? 150 : 200) * s, my = centroY - 46 * s;
  const ejemplo = p.mesa === "A" ? { tipo: "num", valor: 1, palo: "♠" } : { tipo: "fig", letra: p.mesa, valor: 10, palo: "♥" };
  carta(ejemplo, mx, my, 60 * s, 86 * s, true, null, true, { t: p.mesaT, o: null, girar: true });
  texto("MESA", mx + 30 * s, my - 12 * s, 13 * s, "#c8b88a");
  texto(nombreMesa(), mx + 30 * s, my + 100 * s, 15 * s, "#ffd36b");

  // El monton: cartas boca abajo un poco revueltas
  const ox = W / 2 + (vertical ? 20 : 0) * s, oy = centroY - 40 * s;
  const enMonton = p.monton.length - (p.jugada ? p.jugada.cartas.length : 0);
  for (let i = 0; i < Math.min(enMonton, 8); i++) {
    ctx.save(); ctx.translate(ox + 28 * s, oy + 40 * s); ctx.rotate(Math.sin(i * 2.3) * 0.25);
    carta(null, -28 * s, -40 * s, 56 * s, 80 * s, false);
    ctx.restore();
  }
  // La ultima jugada: encima del monton, abiertas en abanico (y se dan la vuelta si alguien grita)
  if (p.jugada) {
    p.jugada.cartas.forEach((c, i) => {
      const x = ox + i * 22 * s + (p.reveladoEn ? i * 26 * s : 0), y = oy - 8 * s;
      if (p.reveladoEn) carta(c, x, y, 56 * s, 80 * s, true, null, false, { t: p.reveladoEn + i * 0.25, o: null, girar: true });
      else carta(c, x, y, 56 * s, 80 * s, false, null, false, { t: p.jugada.t, o: p.jugada.quien === "j" ? "manoJ" : "manoV" });
    });
    // El grito, grande
    if (p.reveladoEn) {
      const k = tiempoTotal - p.reveladoEn;
      if (k < 1.2) {
        ctx.globalAlpha = 1 - Math.max(0, k - 0.8) / 0.4;
        ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(0, centroY - 34 * s, W, 52 * s);
        texto("¡MENTIROSO!", W / 2, centroY - 8 * s, (vertical ? 30 : 40) * s * (1 + 0.3 * Math.max(0, 0.2 - k) / 0.2), "#ff5040");
        ctx.globalAlpha = 1;
      }
    }
  }
  if (p.monton.length) texto(`Montón: ${p.monton.length}`, ox + 28 * s, oy + 96 * s, 13 * s, "#c8b88a");

  // Tus cartas: las elegidas suben. Las de la mesa (y comodines) con un brillo suave para ayudarte
  const puedes = turnoJ && p.fase === "elegirCarta";
  filaApretada(p.manos.j, filaManoY, cw, ch, (c, x, y, i) => {
    const elegida = p.elegidas.includes(i);
    carta(c, x, y - (elegida ? 22 * s : 0), cw, ch, true, puedes ? () => elegirMentiroso(i) : null, elegida);
  });

  const abajo = filaBotonesY + 18 * s;
  if (p.fase === "elegirCarta") {
    const n = p.elegidas.length;
    texto(n ? "Pulsa ECHAR... y pon cara de póker" : `Te toca: elige de 1 a 3 cartas y di que son ${nombreMesa().toLowerCase()}`, W / 2, filaBotonesY - 16 * s, 16 * s, "#ffd36b");
    boton(n ? `Echar ${n}: «son ${nombreMesa().toLowerCase()}»` : "Elige cartas...", W / 2 - 140 * s, filaBotonesY + 2 * s, 280 * s, 40 * s, echarMentiroso, turnoJ && n > 0);
  }
  if (p.fase === "vaqueroPiensa") texto("El vaquero cuenta las cartas con los ojos...", W / 2, abajo, 17 * s, "#aaa");
  if (p.fase === "vaqueroDeclara") texto("El vaquero está eligiendo cartas...", W / 2, abajo, 17 * s, "#aaa");
  if (p.fase === "creer") {
    const n = p.jugada.cartas.length, bw = (vertical ? 170 : 210) * s;
    texto(`Dice que son ${n} ${nombreMesa().toLowerCase()}. ¿Le crees?`, W / 2, filaBotonesY - 16 * s, 16 * s, "#ffd36b");
    filaBotones([
      { t: "Te creo", w: bw, accion: creerMentiroso, activo: turnoJ },
      { t: "¡MENTIROSO!", w: bw, accion: () => destaparMentiroso("j"), activo: turnoJ },
    ], filaBotonesY + 2 * s, 42 * s, 12 * s);
  }
}
