// =====================================================================
//  JUEGO 7: MEMORIA MALDITA
//  12 cartas boca abajo: 5 parejas y 2 calaveras. Por turnos, levantas dos cartas.
//  Pareja: el otro te paga 1 ficha y vuelves a tirar. Si no, se dan la vuelta y pasa el turno.
//  Si levantas LAS DOS calaveras en el mismo turno, pierdes una vida.
//  Jeremias tiene buena memoria... segun la dificultad.
// =====================================================================
const MEMORIA_VAQUERO = { facil: 0.45, normal: 0.8, pesadilla: 1 };   // probabilidad de acordarse de cada carta

function nuevoTableroMemoria() {
  const p = partida;
  const valores = barajar([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 5);
  const cartas = ["calavera", "calavera"];
  for (const v of valores) { const palo = azar(PALOS); cartas.push({ tipo: "num", valor: v, palo }, { tipo: "num", valor: v, palo }); }
  p.tablero = barajar(cartas).map((c) => ({ c, fuera: false, boca: false, giro: null }));
  p.recuerdo = {};       // lo que el vaquero recuerda: posicion -> carta
  p.elegidas = [];       // las (como mucho 2) cartas levantadas en este turno
  avisar("Nuevo tablero: 5 parejas y 2 calaveras.");
}
const mismaCarta = (a, b) => a === b || (a.tipo && b.tipo && a.valor === b.valor && a.palo === b.palo);
const parejasQuedan = () => partida.tablero.filter((t) => !t.fuera && t.c !== "calavera").length / 2;

function manoMemoria() {
  const p = partida;
  if (!p.tablero || parejasQuedan() === 0) nuevoTableroMemoria();
  if (!p.turno) p.turno = "j";
  p.elegidas = [];
  p.fase = "elegir";
  ticMemoria();
  if (p.turno === "v") despues(PAUSA_VAQUERO, vaqueroMemoria);
}

function levantarMemoria(quien, i) {
  const p = partida;
  if (!enJuego() || p.fase !== "elegir" || p.turno !== quien) return;
  const t = p.tablero[i];
  if (t.fuera || t.boca) return;
  t.boca = true;
  t.giro = tiempoTotal;
  sonido("carta");
  p.elegidas.push(i);
  // Lo que se levanta, el vaquero lo puede recordar
  if (Math.random() < (MEMORIA_VAQUERO[dificultad] || 0.7)) p.recuerdo[i] = t.c;
  if (p.elegidas.length < 2) return;
  p.fase = "mirando";
  const [a, b] = p.elegidas.map((k) => p.tablero[k]);
  despues(1.1, () => {
    if (!enJuego()) return;
    if (a.c === "calavera" && b.c === "calavera") {   // ¡las dos calaveras!
      a.fuera = b.fuera = true;
      p.tablero = null;   // el tablero se rehace en la proxima mano
      perderVida(quien, quien === "j" ? "¡LAS DOS CALAVERAS! Pierdes una vida." : "¡El vaquero levanta las dos calaveras! Pierde una vida.");
      reaccionar(otro(quien));
      p.turno = otro(quien);
      siguienteMano();
      return;
    }
    if (mismaCarta(a.c, b.c)) {   // ¡pareja! cobras y repites
      a.fuera = b.fuera = true;
      p.elegidas.forEach((k) => delete p.recuerdo[k]);
      perderFichas(otro(quien), 1, quien === "j" ? "¡Pareja! El vaquero te paga 1 ficha." : "Pareja para el vaquero. Le pagas 1 ficha.");
      if (!enJuego()) return;
      if (parejasQuedan() === 0) { avisar("¡Tablero terminado! Nuevo tablero..."); siguienteMano(); return; }
      p.elegidas = [];
      p.fase = "elegir";
      ticMemoria();
      if (quien === "v") despues(PAUSA_VAQUERO, vaqueroMemoria);
      return;
    }
    // No es pareja: se dan la vuelta y pasa el turno
    a.boca = b.boca = false;
    a.giro = b.giro = null;
    p.elegidas = [];
    p.turno = otro(quien);
    p.fase = "elegir";
    ticMemoria();
    if (p.turno === "v") despues(PAUSA_VAQUERO, vaqueroMemoria);
  });
}

// TIC: si el vaquero ya sabe donde hay una pareja, se le escapa una sonrisa
function ticMemoria() {
  const p = partida;
  p.tic = parejaConocida() ? "confiado" : null;
}
function parejaConocida() {
  const p = partida, sabe = Object.keys(p.recuerdo).map(Number).filter((i) => !p.tablero[i].fuera);
  for (const a of sabe) for (const b of sabe) if (a < b && p.recuerdo[a] !== "calavera" && mismaCarta(p.recuerdo[a], p.recuerdo[b])) return [a, b];
  return null;
}

// Cerebro del vaquero
function vaqueroMemoria() {
  const p = partida;
  if (!enJuego() || p.fase !== "elegir" || p.turno !== "v") return;
  const libres = p.tablero.map((t, i) => i).filter((i) => !p.tablero[i].fuera && !p.tablero[i].boca);
  const desconocidas = libres.filter((i) => !(i in p.recuerdo));
  let i;
  if (p.elegidas.length === 0) {
    const par = parejaConocida();
    i = par && !seDespista() ? par[0] : azar(desconocidas.length ? desconocidas : libres);
  } else {
    const primera = p.tablero[p.elegidas[0]].c;
    // ¿Recuerda donde esta su pareja?
    const conocida = libres.find((k) => k in p.recuerdo && p.recuerdo[k] !== "calavera" && mismaCarta(p.recuerdo[k], primera));
    // Si la primera es calavera, evita la otra calavera que recuerde
    const seguras = desconocidas.length ? desconocidas : libres.filter((k) => p.recuerdo[k] !== "calavera");
    if (conocida !== undefined && primera !== "calavera" && !seDespista()) i = conocida;
    else i = azar(seguras.length ? seguras : libres);
  }
  levantarMemoria("v", i);
  if (p.fase === "elegir" && p.turno === "v" && p.elegidas.length === 1) despues(0.9, vaqueroMemoria);
}

// ---------- DIBUJO ----------
function dibujarMesaMemoria(g) {
  const p = partida;
  if (!p.tablero) return;
  const { yT, filaBotonesY, turnoJ } = g;
  // En vertical: 4 columnas x 3 filas. En horizontal: 6 x 2 (asi cabe encima de los botones)
  const cols = vertical ? 4 : 6, filas = 12 / cols;
  // Aqui no hay botones: en horizontal las cartas pueden bajar casi hasta abajo del todo
  const arriba = yT + 40 * s, abajo = vertical ? filaBotonesY - 26 * s : H - 64 * s;
  const yTexto = vertical ? filaBotonesY + 18 * s : H - 36 * s;
  const ch = Math.min(84 * s, (abajo - arriba - (filas - 1) * 10 * s) / filas), cw = ch * 0.7, hueco = 10 * s;
  const x0 = W / 2 - (cols * cw + (cols - 1) * hueco) / 2;
  const tuTurno = turnoJ && p.turno === "j" && p.fase === "elegir";
  const lupa = p.lupaHasta && tiempoTotal < p.lupaHasta;   // la lupa ensena las calaveras un momento
  p.tablero.forEach((t, i) => {
    if (t.fuera) return;
    const x = x0 + (i % cols) * (cw + hueco), y = arriba + Math.floor(i / cols) * (ch + hueco);
    const anim = t.boca && t.giro ? { t: t.giro, o: null, girar: true } : null;
    carta(t.c, x, y, cw, ch, t.boca, tuTurno && !t.boca ? () => levantarMemoria("j", i) : null, false, anim);
    if (lupa && !t.boca && t.c === "calavera") { ctx.globalAlpha = 0.55; dibujarCalavera(x + cw / 2, y + ch / 2, cw * 0.28, "#f2ead6", "#1c1a18"); ctx.globalAlpha = 1; }
  });
  const linea = `Parejas: ${parejasQuedan()} · Calaveras: 2`;
  texto(linea, W / 2, arriba - 18 * s, 14 * s, "#c8b88a");
  if (p.turno === "j" && p.fase !== "fin") texto(tuTurno ? (p.elegidas.length ? "Levanta otra carta" : "Tu turno: levanta dos cartas") : "", W / 2, yTexto, 18 * s, "#ffd36b");
  else if (p.turno === "v") texto("Turno del vaquero...", W / 2, yTexto, 18 * s, "#aaa");
}
