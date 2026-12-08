// ---------- INTERFAZ DE LA PARTIDA ----------
function corazones(n, max) { return "♥".repeat(Math.max(0, n)) + "♡".repeat(Math.max(0, max - n)); }

function dibujarPartida() {
  const p = partida;
  const yT = mesaY();
  const turnoJ = !dialogo && !p.terminada && !verReglas;

  // Marcadores
  texto(p.dos ? "JUGADOR 1" : "TÚ", 20 * s, 26 * s, 18 * s, "#f3e3c0", "left");
  texto(corazones(p.vidas.j, p.vidasMax.j), 20 * s, 52 * s, 22 * s, "#d33", "left");
  texto(`${p.fichas.j} fichas`, 20 * s, 78 * s, 16 * s, "#e0c060", "left");
  texto(p.dos ? "JUGADOR 2" : "VAQUERO", W - 20 * s, 26 * s, 18 * s, "#f3e3c0", "right");
  texto(corazones(p.vidas.v, p.vidasMax.v), W - 20 * s, 52 * s, 22 * s, "#d33", "right");
  texto(`${p.fichas.v} fichas`, W - 20 * s, 78 * s, 16 * s, "#e0c060", "right");
  const colorDif = dificultad === "pesadilla" ? "#e05050" : "#d9b26a";
  if (vertical) {   // en vertical no cabe en una linea: juego arriba, dificultad debajo (las reglas van en el boton "?")
    texto(JUEGOS[p.juego].nombre, W / 2, 18 * s, 15 * s, colorDif);
    texto(DIFICULTADES[dificultad].nombre, W / 2, 36 * s, 13 * s, colorDif, "center", false);
  } else {
    texto(`${JUEGOS[p.juego].nombre} · ${DIFICULTADES[dificultad].nombre}`, W / 2, 22 * s, 18 * s, colorDif);
    boton("? Reglas", W / 2 - 50 * s, 38 * s, 100 * s, 26 * s, () => { verReglas = true; }, !verReglas);
  }

  // Fichas encima de la mesa
  const montonJ = vertical ? { x: 34 * s, y: yT + 70 * s } : { x: W * 0.1, y: H - 40 * s };   // tus fichas
  dibujarFichas(p.fichas.j, montonJ.x, montonJ.y, 18 * s);
  dibujarFichas(p.fichas.v, W / 2 + 150 * s, yT + 30 * s, 11 * s);
  // Fichas volando de un monton al otro, haciendo un arco
  const montonV = { x: W / 2 + 150 * s, y: yT + 30 * s };
  fichasVolando = fichasVolando.filter((f) => tiempoTotal - f.t < 0.6);
  for (const f of fichasVolando) {
    const k = (tiempoTotal - f.t) / 0.6;
    if (k < 0) continue;
    const a = f.de === "j" ? montonJ : montonV, b = f.de === "j" ? montonV : montonJ;
    const e = suave(k);
    const x = mezcla(a.x, b.x, e), y = mezcla(a.y, b.y, e) - Math.sin(k * Math.PI) * 80 * s;
    dibujarFichas(1, x, y, mezcla(f.de === "j" ? 18 : 11, f.de === "j" ? 11 : 18, e) * s);
  }

  // Al principio: la moneda (todavia no hay cartas en la mesa)
  if (p.fase === "moneda") {
    if (tiempoTotal >= p.moneda.t) dibujarMoneda(p.moneda);   // la moneda espera a que se vaya el cartel del juego
    if (verReglas) dibujarReglas(p.juego);
    return;
  }

  const cw = 64 * s, ch = 92 * s;              // tamano de tus cartas
  const filaManoY = H - 108 * s;                // tus cartas
  const filaBotonesY = H - (vertical ? 214 : 160) * s;   // botones (en vertical caben 2 filas)
  const centroY = yT + (vertical ? 128 : 62) * s;        // centro de la mesa

  // Mazo a la izquierda (de ahi salen las cartas al repartir)
  if (!["maldita", "dados", "memoria"].includes(p.juego)) {
    const o = puntoOrigen("mazo");
    for (let i = 3; i >= 0; i--) carta(null, o.x - 22 * s + i * 1.5 * s, o.y - 31 * s - i * 1.5 * s, 44 * s, 62 * s, false);
  }

  // Botones de apuesta (Veintiuno y Duelo)
  const botonesApuesta = (accion) => {
    const max = maxApuesta();
    const lista = [];
    for (let n = 1; n <= APUESTA_MAX; n++) lista.push({ t: `Apostar ${n}`, w: 118 * s, accion: () => { if (n === APUESTA_MAX) apuntarJugada("apuestasAltas"); accion(n); }, activo: turnoJ && n <= max });
    // Todo o nada: una vez por partida, te juegas una vida en vez de fichas
    if (!p.todoUsado) lista.push({ t: "Todo o nada (1 vida)", w: 190 * s, activo: turnoJ, accion: () => {
      p.todoUsado = true;
      p.apuestaVida = true;
      comentar(p.dos ? "¿Una vida entera? Je. Esto se pone bueno." : "¿Tu vida contra la mía? Je... Acepto.");
      accion(1);
    } });
    filaBotones(lista, filaBotonesY, 38 * s, 12 * s);
  };

  // Fila de cartas de una mano
  const filaCartas = (lista, y, w, h, boca, alClic) => {
    const hueco = w * 0.18, total = lista.length * w + (lista.length - 1) * hueco;
    lista.forEach((c, i) => carta(c, W / 2 - total / 2 + i * (w + hueco), y, w, h, boca, alClic ? () => alClic(i) : null));
  };

  // Dos jugadores: las cartas de abajo son las del que tiene el movil (lado). Si le toca al otro, telon.
  const yo = p.dos ? p.lado : "j";
  let telon = null;
  if (p.dos && (p.fase === "apuesta" || p.fase === "juego") && p.turno !== yo) telon = p.turno;
  if (p.juego === "veintiuno" && telon) {
    // no se dibujan las manos: el telon lo tapa todo (mas abajo)
  } else if (p.juego === "veintiuno") {
    if (p.fase === "apuesta") {
      texto(p.dos ? `${nombreJugador(yo)}: ¿cuánto apuestas?` : "¿Cuánto apuestas en esta mano?", W / 2, centroY, 22 * s, "#f3e3c0");
      botonesApuesta(apostarVeintiuno);
    } else if (p.fase === "apuestaVaquero") {
      texto("El vaquero está decidiendo cuánto apostar...", W / 2, centroY, 20 * s, "#aaa");
    } else if (p.manos) {
      filaCartas(p.manos[otro(yo)], yT + 6 * s, 34 * s, 48 * s, false);
      texto(`${p.total}`, W / 2 - 50 * s, centroY, 46 * s, p.total >= LIMITE - 4 ? "#ff6b4a" : "#f3e3c0");
      texto(`/ ${LIMITE}`, W / 2 - 50 * s, centroY + 34 * s, 16 * s, "#c8b88a");
      if (p.ultima) carta(p.ultima, W / 2 + 20 * s, centroY - 40 * s, 56 * s, 80 * s, true);
      const miTurno = turnoJ && p.fase === "juego" && p.turno === yo;
      const quienTurno = p.dos ? nombreJugador(yo) : "Tu turno";
      if (miTurno) texto(p.restantes > 1 ? `${quienTurno}: juega 2 cartas (¡espejo!)` : `${quienTurno}: elige una carta`, W / 2, filaBotonesY + 18 * s, 18 * s, "#ffd36b");
      else if (p.fase === "juego") texto("Turno del vaquero...", W / 2, filaBotonesY + 18 * s, 18 * s, "#aaa");
      filaCartas(p.manos[yo], filaManoY, cw, ch, true, miTurno ? (i) => jugarVeintiuno(yo, i) : null);
      texto(`Apuesta: ${p.apuesta}`, W - 20 * s, filaBotonesY + 18 * s, 15 * s, "#e0c060", "right");
    }
  }

  if (p.juego === "duelo") {
    filaCartas(p.manos.v, yT + 6 * s, 34 * s, 48 * s, false);
    // Carta del vaquero (se da la vuelta al revelar) y la tuya en el centro
    if (p.cartaV) {
      const revelada = p.fase === "fin";
      carta(p.cartaV, W / 2 + 15 * s, centroY - 40 * s, 56 * s, 80 * s, revelada, null, false,
            revelada ? { t: p.reveladoEn, o: null, girar: true } : null);
    }
    if (p.cartaJ) carta(p.cartaJ, W / 2 - 71 * s, centroY - 40 * s, 56 * s, 80 * s, true);
    if (p.fase === "elegir") texto("Abres tú: elige tu carta (el vaquero no la ve)", W / 2, filaBotonesY + 18 * s, 18 * s, "#ffd36b");
    if (p.fase === "apuesta") botonesApuesta(apostarDuelo);
    if (p.fase === "vaqueroAbre") texto("Abre el vaquero: está eligiendo carta...", W / 2, filaBotonesY + 18 * s, 18 * s, "#aaa");
    if (p.fase === "responder") {
      texto(`El vaquero apuesta ${p.apuesta}: elige tu carta para aceptar`, W / 2, filaBotonesY - 14 * s, 17 * s, "#ffd36b");
      boton("Retirarse (pierdes 1 ficha)", W / 2 - 130 * s, filaBotonesY + 2 * s, 260 * s, 34 * s, () => { apuntarJugada("retiradas"); retirarseDuelo(); }, turnoJ);
    }
    const alElegir = turnoJ && p.fase === "elegir" ? elegirDuelo : turnoJ && p.fase === "responder" ? responderDuelo : null;
    filaCartas(p.manos.j, filaManoY, cw, ch, true, alElegir);
  }

  if (p.juego === "maldita") {
    // Mazo en el centro
    const mx = W / 2 - 28 * s, my = centroY - 42 * s;
    for (let i = Math.min(p.mazo.length, 6) - 1; i >= 0; i--) carta(null, mx + i * 2 * s, my - i * 2 * s, 56 * s, 80 * s, false);
    if (p.visto.j && p.mazo.length) carta(p.mazo[p.mazo.length - 1], mx, my - 14 * s, 56 * s, 80 * s, true);
    const lineaQuedan = `Quedan ${p.mazo.length} cartas · ${calaverasQuedan()}`;
    texto(lineaQuedan, W / 2 - 10 * s, my + 100 * s, 17 * s, "#f3e3c0");
    ctx.font = `bold ${17 * s}px Georgia, serif`;
    dibujarCalavera(W / 2 - 10 * s + ctx.measureText(lineaQuedan).width / 2 + 14 * s, my + 97 * s, 8 * s, "#f3e3c0", "#174026");
    if (p.ultimaRobada) {
      // La carta robada sale del mazo y se da la vuelta mientras vuela
      carta(p.ultimaRobada.carta, W / 2 + 70 * s, my, 56 * s, 80 * s, true, null, false, { t: p.ultimaRobada._t, o: "centro", girar: true });
      texto(p.ultimaRobada.quien === "j" ? "la robaste tú" : "la robó el vaquero", W / 2 + 98 * s, my - 12 * s, 13 * s, "#aaa");
    }
    const o = p.objetos.j, o2 = p.objetos.v;
    texto(`Objetos del vaquero: Mirar ${o2.mirar} · Empujón ${o2.empujon}`, W / 2, yT + 18 * s, 13 * s, "#aaa");
    const miTurno = turnoJ && p.fase === "turno" && p.turno === "j";
    const bw = (vertical ? 128 : 150) * s;
    filaBotones([
      { t: "Robar carta", w: bw, accion: () => accionMaldita("j", "robar"), activo: miTurno },
      { t: `Mirar (${o.mirar})`, w: bw, accion: () => accionMaldita("j", "mirar"), activo: miTurno && o.mirar > 0 && !p.visto.j },
      { t: `Empujón (${o.empujon})`, w: bw, accion: () => accionMaldita("j", "empujon"), activo: miTurno && o.empujon > 0 },
    ], filaBotonesY, 44 * s, 10 * s);
    texto(miTurno ? "Tu turno" : p.fase === "turno" ? "Turno del vaquero..." : "", W / 2, filaBotonesY + 66 * s, 18 * s, miTurno ? "#ffd36b" : "#aaa");
  }

  if (p.juego === "mentiroso" && p.manos) {
    filaCartas(p.manos.v, yT + 6 * s, 34 * s, 48 * s, false);
    // La carta declarada en el centro: la tuya la ves tu; la del vaquero, boca abajo hasta que se destapa
    const dx = W / 2 - 28 * s, dy = centroY - 40 * s;
    if (p.cartaDecl) {
      if (p.declara === "j") carta(p.cartaDecl, dx, dy, 56 * s, 80 * s, true);
      else {
        const revelada = p.fase === "fin";
        carta(p.cartaDecl, dx, dy, 56 * s, 80 * s, revelada, null, false, revelada ? { t: p.reveladoEn, o: null, girar: true } : null);
      }
    }
    if (p.valorDicho) texto(`«Es ${nombreValor(p.valorDicho)}»`, W / 2 + 120 * s, centroY, 22 * s, "#ffd36b");
    const abajo = filaBotonesY + 18 * s;
    if (p.fase === "elegirCarta") texto("Te toca declarar: elige una carta (el vaquero no la ve)", W / 2, abajo, 18 * s, "#ffd36b");
    if (p.fase === "decir") {
      texto("¿Qué dices que es? Di la verdad... o miente.", W / 2, filaBotonesY - 16 * s, 17 * s, "#ffd36b");
      // 10 botones: en ordenador en una fila; en vertical, dos filas de 5 (mas grandes para el dedo)
      const lista = [];
      for (let n = 1; n <= 10; n++) lista.push({ t: n === 1 ? "A" : String(n), w: (vertical ? 70 : 54) * s, accion: () => decirMentiroso(n), activo: turnoJ });
      filaBotones(lista, filaBotonesY, 38 * s, 8 * s);
    }
    if (p.fase === "vaqueroPiensa") texto("El vaquero se lo está pensando...", W / 2, abajo, 18 * s, "#aaa");
    if (p.fase === "vaqueroDeclara") texto("El vaquero está eligiendo carta...", W / 2, abajo, 18 * s, "#aaa");
    if (p.fase === "creer") {
      const n = premioMentiroso(p.valorDicho), bw = (vertical ? 195 : 230) * s;
      filaBotones([
        { t: `Te creo (le pagas ${n})`, w: bw, accion: creerMentiroso, activo: turnoJ },
        { t: "¡Mentira!", w: bw, accion: () => destaparMentiroso("j"), activo: turnoJ },
      ], filaBotonesY, 44 * s, 12 * s);
    }
    filaCartas(p.manos.j, filaManoY, cw, ch, true, turnoJ && p.fase === "elegirCarta" ? elegirMentiroso : null);
  }

  // Los juegos del saloon dibujan su propia mesa (en sus archivos de js/juegos/)
  const g = { yT, centroY, filaManoY, filaBotonesY, cw, ch, turnoJ, filaCartas, botonesApuesta };
  if (p.juego === "poker") dibujarMesaPoker(g);
  if (p.juego === "dados") dibujarMesaDados(g);
  if (p.juego === "memoria") dibujarMesaMemoria(g);

  // Todo o nada en marcha: que se vea bien
  if (p.apuestaVida) texto("TODO O NADA: quien pierda esta mano, pierde una vida", W / 2, vertical ? yT - 62 * s : 84 * s, 16 * s, "#ff6b4a");

  // La vela de la tienda, encendida encima de la mesa
  if (p.vela) {
    const vx = W / 2 - (vertical ? 120 : 170) * s, vy = yT + 30 * s;
    ctx.fillStyle = "#e8dcc0"; ctx.fillRect(vx - 5 * s, vy - 24 * s, 10 * s, 24 * s);
    const llama = 1 + Math.sin(tiempoTotal * 13) * 0.15;
    ctx.fillStyle = "rgba(255, 200, 90, 0.95)";
    ctx.beginPath(); ctx.ellipse(vx, vy - 31 * s, 4 * s, 8 * s * llama, 0, 0, Math.PI * 2); ctx.fill();
  }

  // La tienda del sotano: tres objetos a la izquierda (cerrada en algunos modos)
  if (!p.sinTienda && !p.dos) texto("TIENDA", 20 * s, 112 * s, 13 * s, "#c9ad78", "left");
  if (!p.sinTienda && !p.dos) Object.entries(TIENDA).forEach(([clave, o], i) => {
    const bx = 10 * s, by = 124 * s + i * 36 * s, bw = (vertical ? 116 : 138) * s, bh = 30 * s;
    const etiqueta = p.usados[clave] ? `${o.nombre} (usada)` : `${o.nombre} (${o.precio ? o.precio + " ficha" + (o.precio > 1 ? "s" : "") : "gratis"})`;
    boton(etiqueta, bx, by, bw, bh, () => usarObjeto(clave), puedeUsar(clave));
    const pa = puntoAyuda();
    if (pa.x > bx && pa.x < bx + bw && pa.y > by && pa.y < by + bh) ayuda = o.desc;
  });

  // ¡Trampa! Una carta brilla en la manga del vaquero. Clic en el vaquero para pillarle.
  if (p.trampa) {
    const k = (tiempoTotal - p.trampa.t) / DUR_TRAMPA;
    const gx = W / 2 + 62 * s, gy = yT - 48 * s;
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(-0.5);
    ctx.fillStyle = "#f2ead6"; ctx.fillRect(-6 * s, -9 * s, 12 * s, 18 * s);
    ctx.restore();
    const brillo = (10 + Math.abs(Math.sin(tiempoTotal * 14)) * 14) * s * (1 - k * 0.4);
    ctx.fillStyle = "rgba(255, 250, 210, 0.95)";
    ctx.beginPath();
    ctx.moveTo(gx, gy - brillo); ctx.lineTo(gx + brillo * 0.25, gy); ctx.lineTo(gx, gy + brillo); ctx.lineTo(gx - brillo * 0.25, gy); ctx.closePath();
    ctx.moveTo(gx - brillo, gy); ctx.lineTo(gx, gy + brillo * 0.25); ctx.lineTo(gx + brillo, gy); ctx.lineTo(gx, gy - brillo * 0.25); ctx.closePath();
    ctx.fill();
    zonas.push({ x: W / 2 - 100 * s, y: yT - 215 * s, w: 220 * s, h: 235 * s, accion: pillarTrampa });
  }

  // Aviso en la mesa
  if (aviso) {
    ctx.font = `bold ${17 * s}px Georgia, serif`;
    const ancho = Math.min(W - 8 * s, ctx.measureText(aviso.texto).width + 30 * s);
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.beginPath(); ctx.roundRect(W / 2 - ancho / 2, yT - 42 * s, ancho, 32 * s, 16 * s); ctx.fill();
    texto(aviso.texto, W / 2, yT - 26 * s, 17 * s, "#fff");
  }

  if (telon && !dialogo) dibujarTelon(telon);
  if (verReglas) dibujarReglas(p.juego);
}

function dibujarReglas(juego) {
  ctx.fillStyle = "rgba(5, 3, 2, 0.9)"; ctx.fillRect(0, 0, W, H);
  const ancho = vertical ? W * 0.92 : Math.min(W * 0.8, 700 * s), x = W / 2 - ancho / 2;
  const tam = (vertical ? 14.5 : 16) * s;
  let y = vertical ? 90 * s : H * 0.1;   // en vertical, por debajo de los iconos
  texto(JUEGOS[juego].nombre, W / 2, y, 30 * s, "#e8d3a0"); y += 44 * s;
  for (const linea of [...REGLAS[juego], REGLAS.comun, ...REGLAS.extras]) {
    const n = textoLargo("• " + linea, x, y, ancho, tam, "#f3e3c0");
    y += n * tam * 1.3 + 8 * s;
  }
  texto(`${toca(true)} para volver a la mesa`, W / 2, Math.min(H - 16 * s, y + 24 * s), 15 * s, "#8a7a60", "center", false);
  zonas.push({ x: 0, y: 0, w: W, h: H, accion: () => { verReglas = false; } });
}

// El vaquero pregunta a que jugar (la dificultad ya la elegiste al pulsar JUGAR)
function dibujarEleccion() {
  const yT = mesaY();
  const hueco = 8 * s;
  texto("¿A qué quieres jugar?", W / 2, yT + 26 * s, 22 * s, "#f3e3c0");
  texto(`Dificultad: ${DIFICULTADES[dificultad].nombre}`, W / 2, yT + 50 * s, 14 * s, dificultad === "pesadilla" ? "#e05050" : "#c9ad78", "center", false);
  // Siete juegos en dos columnas (los bloqueados se ven, pero no se pueden pulsar)
  const lista = Object.entries(JUEGOS);
  const col = Math.min(330 * s, (W - 30 * s) / 2), alto = (vertical ? 58 : 48) * s;
  lista.forEach(([clave, j], i) => {
    const solo = i === lista.length - 1 && lista.length % 2 === 1;   // el ultimo, si es impar, va centrado
    const x = solo ? W / 2 - col / 2 : W / 2 + (i % 2 === 0 ? -col - 5 * s : 5 * s);
    const y = yT + 66 * s + Math.floor(i / 2) * (alto + hueco);
    const bloqueado = juegoBloqueado(clave);
    const nombre = bloqueado ? "???" : j.nombre;
    const desc = !bloqueado ? j.desc : clave === "mentiroso" ? `Descubre los 3 finales (${Object.keys(stats.finales).length}/3)` : "Gánale una partida para abrirlo";
    boton(nombre, x, y, col, alto, () => elegirJuego(clave), !bloqueado, desc);
  });
  if (derrotasVaquero > 0) texto(`Partidas que le has ganado: ${derrotasVaquero}`, W / 2, H - 12 * s, 13 * s, "#8a7a60");
}

function dibujarDecisionPuerta() {
  const yT = mesaY();
  texto("La puerta está abierta...", W / 2, yT + 40 * s, 22 * s, "#fff1c8");
  filaBotones([
    { t: "Salir por la puerta", w: 300 * s, accion: elegirPuerta },
    { t: "Otra partida (revancha)", w: 300 * s, accion: elegirRevancha },
  ], yT + 80 * s, 60 * s, 30 * s);
}

function dibujarDialogo() {
  const d = dialogo;
  const x = W * (vertical ? 0.04 : 0.1), w = W * (vertical ? 0.92 : 0.8), h = (vertical ? 150 : 120) * s, y = H - h - 30 * s;
  ctx.fillStyle = "rgba(10, 6, 3, 0.9)";
  ctx.strokeStyle = "#7a5a30"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10 * s); ctx.fill(); ctx.stroke();
  texto(rivalActual() ? rivalActual().nombreLargo : "JEREMÍAS CUERVO", x + 20 * s, y + 22 * s, 15 * s, "#d9b26a", "left");
  textoLargo(d.frases[d.i].slice(0, Math.floor(d.letras)), x + 20 * s, y + 52 * s, w - 40 * s, (vertical ? 19 : 20) * s, "#f3e3c0");
  if (Math.floor(tiempoTotal * 2) % 2 === 0) texto("▼", x + w - 22 * s, y + h - 18 * s, 14 * s, "#d9b26a");
}

