// =====================================================================
//  JUEGO 6: LOS DADOS DEL CUERVO
//  En tu turno tiras el dado las veces que quieras y vas sumando puntos en el "bote".
//  Si te plantas, guardas el bote. Si sale la CALAVERA (el 1), pierdes el bote y pasa el turno.
//  Hay que llegar JUSTO a 12: si te pasas, pierdes el bote (como en el 21). El que llega cobra 2 fichas.
//  Si te falta 1 punto, la calavera es lo unico que te salva: el cuervo te lleva justo a 12.
// =====================================================================
const META_DADOS = 12;
const PAGO_DADOS = 2;
const DUR_DADO = 0.7;   // segundos que rueda el dado

function manoDados() {
  const p = partida;
  p.puntos = { j: 0, v: 0 };
  p.bote = 0;
  p.dado = null;        // ultimo dado: { valor, t, quien }
  p.turno = p.empieza;
  p.empieza = otro(p.empieza);
  p.fase = "turno";
  p.tic = null;
  avisar(`Hay que llegar JUSTO a ${META_DADOS}. Si te pasas, pierdes el bote.`);
  if (p.turno === "v") despues(PAUSA_VAQUERO, vaqueroDados);
}

function tirarDado(quien) {
  const p = partida;
  if (!enJuego() || p.fase !== "turno" || p.turno !== quien) return;
  p.fase = "rodando";
  const valor = 1 + Math.floor(Math.random() * 6);
  p.dado = { valor, t: tiempoTotal, quien };
  sonido("dado");
  despues(DUR_DADO, () => resolverDado(quien, valor));
}

function resolverDado(quien, valor) {
  const p = partida;
  if (!enJuego()) return;
  const falta = META_DADOS - p.puntos[quien] - p.bote;
  if (valor === 1 && falta === 1) {   // a 1 de la meta, la calavera te lleva justo a 12
    p.bote += 1;
    ganaDados(quien, "¡La calavera te lleva justo a 12!", "La calavera lleva al vaquero justo a 12.");
    return;
  }
  if (valor === 1) {
    // Pesadilla: al vaquero le sale calavera... y gira el dado con el dedo. ¡Pillale!
    if (quien === "v" && puedeHacerTrampa() && Math.random() < 0.5) {
      const bueno = Math.min(6, falta);   // gira el dado justo al numero que le conviene
      hacerTrampa(() => { p.dado = { valor: bueno, t: tiempoTotal - DUR_DADO, quien }; resolverDado("v", bueno); });
      return;
    }
    p.bote = 0;
    p.fase = "calavera";
    avisar(quien === "j" ? "¡CALAVERA! Pierdes los puntos de este turno." : "¡Calavera para el vaquero! Pierde su bote.");
    if (quien === "v") comentar(azar(["Maldito hueso.", "Grrr...", "Ese dado me odia."]));
    pasarTurnoDados(quien);
    return;
  }
  if (valor > falta) {   // ¡te pasas! como en el 21: adios bote
    p.bote = 0;
    p.fase = "calavera";
    avisar(quien === "j" ? `¡Sale un ${valor}! Te pasas de ${META_DADOS} y pierdes el bote.` : `El vaquero saca un ${valor} y se pasa. Pierde su bote.`);
    if (quien === "v") comentar(azar(["Me he pasado. Maldita sea.", "Demasiada suerte también es mala suerte.", "Grrr..."]));
    pasarTurnoDados(quien);
    return;
  }
  p.bote += valor;
  if (p.puntos[quien] + p.bote === META_DADOS) {   // ¡justo en la meta!
    ganaDados(quien, `¡Justo ${META_DADOS}!`, `El vaquero llega justo a ${META_DADOS}.`);
    return;
  }
  p.fase = "turno";
  if (quien === "v") ticDados();
  if (quien === "v") despues(PAUSA_VAQUERO * 0.8, vaqueroDados);
}

function ganaDados(quien, textoJ, textoV) {
  const p = partida;
  p.puntos[quien] += p.bote;
  p.bote = 0;
  p.fase = "fin";
  pagarMano(otro(quien), PAGO_DADOS, quien === "j" ? textoJ : textoV);
  reaccionar(quien);
  siguienteMano();
}

function plantarseDados(quien) {
  const p = partida;
  if (!enJuego() || p.fase !== "turno" || p.turno !== quien || p.bote === 0) return;
  p.puntos[quien] += p.bote;
  avisar(`${quien === "j" ? "Te plantas" : "El vaquero se planta"} con ${p.bote}. Total: ${p.puntos[quien]}`);
  p.bote = 0;
  pasarTurnoDados(quien);
}

function pasarTurnoDados(quien) {
  const p = partida;
  if (p.fase !== "calavera") p.fase = "espera";
  despues(1.5, () => {
    if (!enJuego()) return;
    p.turno = otro(quien);
    p.fase = "turno";
    p.dado = null;
    p.tic = null;
    if (p.turno === "v") despues(PAUSA_VAQUERO, vaqueroDados);
  });
}

// TIC de los dados: con mucho bote, suda (le da miedo la calavera)
function ticDados() {
  const p = partida;
  p.tic = p.bote >= 6 ? "nervioso" : p.puntos.v + p.bote >= META_DADOS - 3 ? "confiado" : null;
}

// Cerebro del vaquero: tira hasta tener un bote "suficiente" y se planta
function vaqueroDados() {
  const p = partida;
  if (!enJuego() || p.fase !== "turno" || p.turno !== "v" || p.trampa) return;
  const falta = META_DADOS - p.puntos.v;
  let limite = { facil: 3, normal: 6, pesadilla: 99 }[dificultad] || 6;   // en Pesadilla apura hasta el final
  if (p.puntos.j >= META_DADOS - (dificultad === "pesadilla" ? 4 : 3)) limite = 99;    // si tu estas a punto de ganar, arriesga todo
  if (seDespista()) limite = 2 + Math.floor(Math.random() * 4);
  // Lo que le faltaria despues de plantarse: si es poco, tirar es casi seguro pasarse
  const quedaria = falta - p.bote;
  const arriesgado = quedaria <= (limite === 99 ? 1 : { facil: 5, normal: 2 }[dificultad] || 2);
  if (p.bote > 0 && (p.bote >= Math.min(limite, falta) || arriesgado)) plantarseDados("v");
  else tirarDado("v");
}

// ---------- DIBUJO ----------
// Un dado: cuadrado con puntos. El 1 es una calavera.
function dibujarDado(x, y, tam, valor, color = "#f2ead6") {
  ctx.fillStyle = color;
  ctx.strokeStyle = "#6b5535"; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.roundRect(x - tam / 2, y - tam / 2, tam, tam, tam * 0.18); ctx.fill(); ctx.stroke();
  if (valor === 1) { dibujarCalavera(x, y, tam * 0.3, "#1c1a18", color); return; }
  const puntos = { 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[valor];
  ctx.fillStyle = "#2b1d10";
  for (const [a, b] of puntos) { ctx.beginPath(); ctx.arc(x + a * tam * 0.27, y + b * tam * 0.27, tam * 0.085, 0, Math.PI * 2); ctx.fill(); }
}

function dibujarMesaDados(g) {
  const p = partida;
  if (!p.puntos) return;
  const { centroY, filaBotonesY, turnoJ } = g;
  // Marcador: dos barras de progreso hacia la meta
  const ancho = Math.min(W * (vertical ? 0.66 : 0.8), 420 * s), x0 = W / 2 - ancho / 2 + (vertical ? 28 * s : 0);   // en vertical, a la derecha de tus fichas
  const barra = (quien, y) => {
    const total = p.puntos[quien], bote = p.turno === quien ? p.bote : 0;
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(x0, y, ancho, 14 * s);
    ctx.fillStyle = quien === "j" ? "#d9b26a" : "#a05030"; ctx.fillRect(x0, y, ancho * Math.min(1, total / META_DADOS), 14 * s);
    ctx.fillStyle = "rgba(255, 230, 160, 0.45)"; ctx.fillRect(x0 + ancho * Math.min(1, total / META_DADOS), y, ancho * Math.min(1, bote / META_DADOS), 14 * s);
    texto(`${quien === "j" ? "Tú" : "Vaquero"}: ${total}${bote ? " (+" + bote + ")" : ""} / ${META_DADOS}`, x0, y - 11 * s, 14 * s, "#f3e3c0", "left", true);
  };
  barra("v", centroY - 86 * s);
  barra("j", centroY - 46 * s);
  // El dado: mientras rueda, salta y cambia de cara
  if (p.dado) {
    const k = (tiempoTotal - p.dado.t) / DUR_DADO;
    const rodando = k < 1;
    const cara = rodando ? 1 + Math.floor((tiempoTotal * 23) % 6) : p.dado.valor;
    const salto = rodando ? Math.abs(Math.sin(k * Math.PI * 3)) * 26 * s * (1 - k) : 0;
    ctx.save();
    ctx.translate(W / 2, centroY + 24 * s - salto);
    if (rodando) ctx.rotate((1 - k) * 6);
    dibujarDado(0, 0, 58 * s, cara, p.dado.valor === 1 && !rodando ? "#d8c8b0" : "#f2ead6");
    ctx.restore();
  }
  // Botones y textos
  const tuTurno = turnoJ && p.turno === "j" && p.fase === "turno";
  if (p.turno === "j" && (p.fase === "turno" || p.fase === "rodando")) {
    const falta = META_DADOS - p.puntos.j - p.bote;
    texto(p.bote ? `Bote: ${p.bote}. Te faltan ${falta} para ${META_DADOS}. ¿Sigues?` : `Tu turno: te faltan ${falta} para ${META_DADOS}`, W / 2, filaBotonesY - 16 * s, 17 * s, "#ffd36b");
    filaBotones([
      { t: "Tirar dado", w: 180 * s, accion: () => tirarDado("j"), activo: tuTurno },
      { t: p.bote ? `Plantarse (+${p.bote})` : "Plantarse", w: 180 * s, accion: () => plantarseDados("j"), activo: tuTurno && p.bote > 0 },
    ], filaBotonesY + 4 * s, 42 * s, 14 * s);
  } else if (p.turno === "v" && p.fase !== "fin") texto(p.bote ? `El vaquero lleva ${p.bote} en el bote...` : "Turno del vaquero...", W / 2, filaBotonesY + 18 * s, 18 * s, "#aaa");
}
