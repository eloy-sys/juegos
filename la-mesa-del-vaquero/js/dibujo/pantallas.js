// ---------- ESCENAS ----------
// Presentacion del menu: la silla esta de espaldas, se va la luz, se gira y sale su cartel de jefe
const PRES = { giro: 3.0, medio: 3.3, frente: 3.6 };   // el final: ver finPresentacion()
let uiDesde = -99;   // cuando termino la presentacion (para que el menu aparezca poco a poco)
function terminarPresentacion() {
  introMenuHecha = true; uiDesde = tiempoTotal;
  if (!stats.presentacionVista) { stats.presentacionVista = true; guardarStats(); }   // la proxima vez, version corta
}
// Version corta (a partir de la segunda vez): el vaquero ya esta de frente y solo sale su cartel
function presentacionCorta() {
  tiempoEscena = PRES.frente + 0.1;
  sonidosPres = { c1: true, c2: true, giro: true, luz: true };   // los sonidos de antes no deben sonar
}
function presentacion() {
  if (escena !== "menu" || introMenuHecha) return null;
  const t = tiempoEscena;
  const r = { espalda: t < PRES.medio, ancho: 1, oscuro: 0, zoom: 1, balanceo: 0 };
  if (t < PRES.giro) r.balanceo = Math.sin(t * 2.2) * 2.5 * s;                          // la silla se mece un poco
  if (t >= PRES.giro && t < PRES.medio) r.ancho = 1 - (t - PRES.giro) / (PRES.medio - PRES.giro);   // gira: se estrecha...
  else if (t >= PRES.medio && t < PRES.frente) r.ancho = (t - PRES.medio) / (PRES.frente - PRES.medio);   // ...y se ensancha ya de frente
  if (t >= 2.7 && t < PRES.frente) r.oscuro = Math.min(1, (t - 2.7) / 0.2) * 0.88;     // se va la luz mientras gira
  // Escena de "presentacion de jefe": franjas negras de cine, la camara se acerca despacio y sale su cartel
  const c = t - inicioCartel();
  if (c > -0.4) {
    r.barras = entre((c + 0.4) / 0.4, 0, 1) * (1 - entre((c - 2.7) / 0.4, 0, 1));   // entran y, al final, se van
    r.zoom = Math.max(r.zoom, 1 + 0.22 * suave(entre((c + 0.4) / 3, 0, 1)));        // acercamiento lento a la cara
    r.oscuro = Math.max(r.oscuro, 0.3 * r.barras);                                   // un poco mas oscuro alrededor
  }
  if (c >= 0) { r.cartel = c; if (c < 0.25) r.temblor = true; }                        // el cartel cae de golpe y tiembla todo
  return r;
}
// El cartel cae medio segundo despues de girarse
function inicioCartel() { return PRES.frente + 0.5; }
function finPresentacion() { return inicioCartel() + 3.2; }

// El apodo del vaquero cambia segun las veces que le has ganado
function apodoVaquero() {
  if (stats.ganadas >= 5) return "«busca su revancha... y no la encuentra»";
  if (stats.ganadas >= 1) return "«el que perdió contra un forastero»";
  return "«el Viejo de la Paja»";
}

// El cartel de la presentacion del menu
function dibujarCartelPresentacion(c) {
  dibujarCartelJefe(c, { arriba: "EL DUEÑO DE LA MESA", nombre: "JEREMÍAS CUERVO", abajo: apodoVaquero() }, vertical ? mesaY() + 95 * s : H * 0.76);
}

// Un cartel de madera que cae de golpe, como cuando aparece el jefe en una pelicula o un videojuego.
// c = segundos desde que cayo. Dura 3 segundos y se desvanece solo.
function dibujarCartelJefe(c, t, cy) {
  const entrada = suave(entre(c / 0.18, 0, 1));                 // cae de golpe...
  const salida = 1 - entre((c - 2.6) / 0.4, 0, 1);               // ...y al final se desvanece
  const w = Math.min(W * 0.88, 470 * s), h = 118 * s;
  const cx = W / 2;
  ctx.save();
  ctx.globalAlpha = entrada * salida;
  ctx.translate(cx, cy);
  ctx.rotate(-0.035);
  const esc = 1 + (1 - entrada) * 0.9; ctx.scale(esc, esc);
  // Tablon de madera oscura con borde dorado
  ctx.shadowColor = "rgba(0,0,0,0.8)"; ctx.shadowBlur = 24 * s; ctx.shadowOffsetY = 8 * s;
  ctx.fillStyle = "#1c120a"; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 3 * s; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = "rgba(201,162,74,0.45)"; ctx.lineWidth = 1 * s; ctx.strokeRect(-w / 2 + 7 * s, -h / 2 + 7 * s, w - 14 * s, h - 14 * s);
  // Clavos en las esquinas
  ctx.fillStyle = "#8a7a60";
  for (const [px, py] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.beginPath(); ctx.arc(px * (w / 2 - 15 * s), py * (h / 2 - 15 * s), 3 * s, 0, Math.PI * 2); ctx.fill(); }
  // Textos: arriba (pequeno), el nombre en grande y debajo (aparece un poco despues)
  texto(t.arriba, 0, -h / 2 + 26 * s, 13 * s, t.colorArriba || "#c0392b", "center", true, w - 40 * s);
  texto(t.nombre, 0, 8 * s, (vertical ? 32 : 40) * s, "#f3e3c0", "center", true, w - 40 * s);
  ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 1.5 * s;
  ctx.beginPath(); ctx.moveTo(-w * 0.3, 22 * s); ctx.lineTo(w * 0.3, 22 * s); ctx.stroke();
  ctx.globalAlpha = entrada * salida * entre((c - 0.5) / 0.4, 0, 1);
  texto(t.abajo, 0, h / 2 - 20 * s, 16 * s, "#c9ad78", "center", false, w - 40 * s);
  ctx.restore();
}

function dibujarMenu() {
  const pres = presentacion();
  // De fondo, la habitacion. Al final la "camara" se acerca despacio a la cara del vaquero.
  ctx.save();
  if (pres && pres.zoom > 1) {
    const fx = W / 2, fy = mesaY() - 165 * s;
    const tiembla = pres.temblor ? 14 * s : 0;   // solo tiembla cuando cae el cartel
    ctx.translate(fx + (Math.random() - 0.5) * tiembla, fy + (Math.random() - 0.5) * tiembla);
    ctx.scale(pres.zoom, pres.zoom); ctx.translate(-fx, -fy);
  }
  dibujarHabitacion();
  ctx.restore();
  if (pres) {
    if (pres.oscuro > 0) { ctx.fillStyle = `rgba(0,0,0,${pres.oscuro})`; ctx.fillRect(0, 0, W, H); }
    if (pres.barras > 0) {   // franjas negras de cine arriba y abajo
      const hb = H * 0.11 * pres.barras;
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, hb); ctx.fillRect(0, H - hb, W, hb);
    }
    if (pres.cartel !== undefined) dibujarCartelPresentacion(pres.cartel);
    texto(`${toca()} para saltar`, W - 20 * s, H - 20 * s, 12 * s, "#555", "right", false);
    return;   // durante la presentacion no hay botones
  }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(0,0,0,0.55)"); g.addColorStop(0.45, "rgba(0,0,0,0.35)"); g.addColorStop(1, "rgba(0,0,0,0.9)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = entre((tiempoTotal - uiDesde) / 0.8, 0, 1);   // el menu aparece poco a poco
  ctx.shadowColor = "#000"; ctx.shadowBlur = 12 * s;
  texto("EL ÚLTIMO TRAGO", W / 2, H * 0.12, (vertical ? 40 : 56) * s, "#e8d3a0");
  ctx.shadowBlur = 0;
  texto("Un juego de Eloy Studios", W / 2, H * 0.12 + (vertical ? 34 : 44) * s, 16 * s, "#a08a60", "center", false);
  const yb = H * 0.6;
  // JUGAR (partida libre) y HISTORIA (las cinco noches): uno al lado del otro; en el movil, uno encima del otro
  if (vertical) {
    boton("JUGAR", W / 2 - 110 * s, yb - 62 * s, 220 * s, 52 * s, () => { panel = "dificultad"; });
    boton("HISTORIA", W / 2 - 110 * s, yb, 220 * s, 52 * s, () => { panel = "historia"; });
  } else {
    boton("JUGAR", W / 2 - 230 * s, yb, 220 * s, 56 * s, () => { panel = "dificultad"; });
    boton("HISTORIA", W / 2 + 10 * s, yb, 220 * s, 56 * s, () => { panel = "historia"; });
  }
  // Fila de botones pequenos: leyenda, diario, logros, opciones y creditos (en movil, en dos filas)
  const fila = [["Leyenda", () => { panel = "leyenda"; }], ["Diario", () => { panel = "diario"; }], ["Logros", () => { panel = "logros"; }],
                ["Opciones", () => { panel = "opciones"; }], ["Créditos", () => cambiarEscena("creditos")]];
  const altoFila = (vertical ? 42 : 36) * s;
  const nFilas = filaBotones(fila.map(([t, f]) => ({ t, w: 118 * s, accion: f })), yb + 68 * s, altoFila, 10 * s);
  // Tu progreso
  const nFinales = Object.keys(stats.finales).length;
  const lineas = [];
  if (stats.ganadas + stats.perdidas > 0) lineas.push(`Partidas: ${stats.ganadas} ganadas · ${stats.perdidas} perdidas`);
  if (nFinales > 0) lineas.push(`Finales descubiertos: ${nFinales} / 3` + (nFinales >= 3 ? " · ¡El Mentiroso desbloqueado!" : ""));
  const nLogros = Object.keys(stats.logros).length;
  if (nLogros > 0) lineas.push(`Logros: ${nLogros} / ${LOGROS.length}`);
  const yl = yb + 68 * s + nFilas * (altoFila + 10 * s) + 14 * s;
  lineas.forEach((l, i) => texto(l, W / 2, yl + i * 20 * s, 14 * s, "#c9ad78", "center", false));
  const ayudaTeclas = movil() ? "Todo se juega tocando la pantalla"
    : "Todo con el ratón · Clic, Espacio o Enter: pasar texto · M: sonido · F: pantalla completa · Esc: salir de la mesa";
  texto(ayudaTeclas, W / 2, H - 20 * s, 13 * s, "#8a7a60", "center", false);
  ctx.globalAlpha = 1;
  if (panel === "dificultad") dibujarDificultad();
  if (panel === "historia") dibujarPanelHistoria();
  if (panel === "leyenda") dibujarLeyenda();
  if (panel === "diario") dibujarDiario();
  if (panel === "logros") dibujarLogros();
  if (panel === "opciones") dibujarOpciones();
}

// Al pulsar JUGAR: eliges la dificultad. Ya no se puede cambiar hasta que acabe la partida (hasta un final).
function dibujarDificultad() {
  const h = hojaPapel("¿QUÉ DIFICULTAD?", false);
  const bw = Math.min(440 * s, h.ancho - 30 * s), bh = 64 * s;
  Object.entries(DIFICULTADES).forEach(([clave, d], i) => {
    boton(d.nombre, W / 2 - bw / 2, h.y + 80 * s + i * (bh + 14 * s), bw, bh, () => { dificultad = clave; empezarJuego(); }, true, d.desc);
  });
  const yy = h.y + 80 * s + 3 * (bh + 14 * s) + 14 * s;
  textoLargo("La dificultad se queda fija hasta que termines la partida: no se puede cambiar a mitad.", W / 2, yy, h.ancho - 60 * s, 14 * s, "#5a4530", "center");
  boton("Volver", W / 2 - 70 * s, h.y + h.alto - 64 * s, 140 * s, 42 * s, () => { panel = null; });
}

// Hoja de papel viejo para las ventanas del menu. Devuelve donde empieza a escribir.
function hojaPapel(titulo, alClicFuera = true) {
  zonas = zonas.filter((z) => z.siempre);   // mientras esta abierta, los botones del menu no se pueden pulsar
  ctx.fillStyle = "rgba(0,0,0,0.75)"; ctx.fillRect(0, 0, W, H);
  const ancho = Math.min(W * (vertical ? 0.94 : 0.9), 720 * s), alto = Math.min(H * (vertical ? 0.9 : 0.92), (vertical ? 760 : 620) * s);
  const x = W / 2 - ancho / 2, y = H / 2 - alto / 2;
  if (alClicFuera) zonas.push({ x: 0, y: 0, w: W, h: H, accion: () => { panel = null; } });
  ctx.fillStyle = "#d8c49a";
  ctx.beginPath(); ctx.roundRect(x, y, ancho, alto, 6 * s); ctx.fill();
  ctx.strokeStyle = "#7a5a30"; ctx.lineWidth = 3 * s; ctx.stroke();
  texto(titulo, W / 2, y + 34 * s, 24 * s, "#3a2410");
  return { x, y, ancho, alto };
}

// Diario: los secretos que ya te ha contado el vaquero
function dibujarDiario() {
  const h = hojaPapel("DIARIO DE SECRETOS");
  let yy = h.y + 70 * s;
  const tam = (vertical ? 13 : 14) * s;
  FRASES.secretos.forEach((sec, i) => {
    const t = i < secretosVistos ? `${i + 1}. «${sec}»` : `${i + 1}. ???`;
    const n = textoLargo(t, h.x + 22 * s, yy, h.ancho - 44 * s, tam, i < secretosVistos ? "#2b1d10" : "#8a7050");
    yy += n * tam * 1.3 + 6 * s;
  });
  texto("Cuando el vaquero te gana una mano, te cuenta un secreto · " + toca(true) + " para cerrar", W / 2, h.y + h.alto - 18 * s, 13 * s, "#6a5030", "center", false, h.ancho - 20 * s);
}

// Logros: conseguidos (con marca) y por conseguir
function dibujarLogros() {
  const h = hojaPapel("LOGROS");
  const paso = Math.min(54 * s, (h.alto - 110 * s) / LOGROS.length);
  LOGROS.forEach((l, i) => {
    const yy = h.y + 78 * s + i * paso;
    const ok = !!stats.logros[l.id];
    // Casilla con una marca si esta conseguido
    ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 2 * s;
    ctx.strokeRect(h.x + 20 * s, yy - 11 * s, 22 * s, 22 * s);
    if (ok) { ctx.strokeStyle = "#2f5d34"; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(h.x + 24 * s, yy); ctx.lineTo(h.x + 30 * s, yy + 7 * s); ctx.lineTo(h.x + 40 * s, yy - 9 * s); ctx.stroke(); }
    texto(l.nombre, h.x + 54 * s, yy - 7 * s, 17 * s, ok ? "#2b1d10" : "#7a6545", "left", true, h.ancho - 66 * s);
    texto(l.desc + (l.dorso ? `  (premio: dorso ${DORSOS[l.dorso].nombre.toLowerCase()})` : ""), h.x + 54 * s, yy + 12 * s, 13 * s, "#5a4530", "left", false, h.ancho - 66 * s);
  });
  texto(`${toca(true)} para cerrar`, W / 2, h.y + h.alto - 18 * s, 13 * s, "#6a5030", "center", false);
}

// Opciones: volumen, texto, temblor, dorso y dispositivo
function dibujarOpciones() {
  const h = hojaPapel("OPCIONES", false);
  const o = stats.opciones;
  const paso = (vertical ? 58 : 56) * s;
  // Cada fila: nombre a la izquierda y "<  valor  >" pegado a la derecha
  const fila = (i, etiqueta, valor, menos, mas) => {
    const yy = h.y + 84 * s + i * paso;
    const derecha = h.x + h.ancho - 20 * s;
    texto(etiqueta, h.x + 22 * s, yy, (vertical ? 15 : 18) * s, "#2b1d10", "left", true, h.ancho - 230 * s);
    boton("<", derecha - 190 * s, yy - 18 * s, 42 * s, 36 * s, () => { menos(); guardarStats(); });
    texto(valor, derecha - 95 * s, yy, 16 * s, "#3a2410", "center", true, 96 * s);
    boton(">", derecha - 42 * s, yy - 18 * s, 42 * s, 36 * s, () => { mas(); guardarStats(); });
  };
  fila(0, "Volumen", `${Math.round(o.volumen * 100)}%`, () => { o.volumen = Math.max(0, +(o.volumen - 0.1).toFixed(1)); }, () => { o.volumen = Math.min(1, +(o.volumen + 0.1).toFixed(1)); });
  const velocidades = [0.5, 1, 2], nombresVel = ["Lenta", "Normal", "Rápida"];
  const iv = Math.max(0, velocidades.indexOf(o.texto));
  fila(1, "Velocidad del texto", nombresVel[iv], () => { o.texto = velocidades[Math.max(0, iv - 1)]; }, () => { o.texto = velocidades[Math.min(2, iv + 1)]; });
  fila(2, "Temblor de pantalla", o.temblor ? "Sí" : "No", () => { o.temblor = !o.temblor; }, () => { o.temblor = !o.temblor; });
  // Dorso: solo los desbloqueados
  const libres = Object.keys(DORSOS).filter((k) => !DORSOS[k].logro || stats.logros[DORSOS[k].logro]);
  const id = Math.max(0, libres.indexOf(o.dorso));
  fila(3, "Dorso de las cartas", DORSOS[libres[id]].nombre, () => { o.dorso = libres[(id - 1 + libres.length) % libres.length]; }, () => { o.dorso = libres[(id + 1) % libres.length]; });
  const cambiarDispositivo = () => { o.dispositivo = movil() ? "pc" : "movil"; };
  fila(4, "Dispositivo", movil() ? "Móvil" : "Ordenador", cambiarDispositivo, cambiarDispositivo);
  // Muestra del dorso elegido y cuantos llevas
  const ym = h.y + 84 * s + 5 * paso;
  carta(null, W / 2 - 21 * s, ym - 20 * s, 42 * s, 60 * s, false);
  texto(`Dorsos desbloqueados: ${libres.length} / ${Object.keys(DORSOS).length} (se ganan con logros)`, W / 2, ym + 56 * s, 13 * s, "#5a4530", "center", false, h.ancho - 20 * s);
  boton("Listo", W / 2 - 70 * s, h.y + h.alto - 60 * s, 140 * s, 42 * s, () => { panel = null; });
}

// Creditos: el texto sube despacio, como en el cine
const CREDITOS = [
  ["EL ÚLTIMO TRAGO", 40], ["", 20],
  ["Un juego de Eloy Studios", 22], ["", 30],
  ["Idea, historia y diseño", 16], ["Eloy", 24], ["", 20],
  ["Programación", 16], ["Eloy y Claude", 24], ["", 20],
  ["Jeremías Cuervo", 16], ["como él mismo", 24], ["", 20],
  ["Pruebas", 16], ["Los amigos que se sentaron en la silla", 22], ["", 40],
  ["Gracias por jugar.", 26], ["", 20],
  ["...Vuelve pronto, forastero.", 20],
];
function dibujarCreditos() {
  ctx.fillStyle = "#050403"; ctx.fillRect(0, 0, W, H);
  let y = H + 20 * s - tiempoEscena * 45 * s;
  for (const [t, tam] of CREDITOS) {
    texto(t, W / 2, y, tam * s, tam >= 24 ? "#e8d3a0" : "#a08a60", "center", tam >= 24);
    y += tam * s * 1.6;
  }
  if (y < -20 * s) volverAlMenu();   // cuando ha subido todo, vuelve al menu
  texto(`${toca()} para volver al menú`, W - 20 * s, H - 20 * s, 12 * s, "#444", "right", false);
  zonas.push({ x: 0, y: 0, w: W, h: H, accion: volverAlMenu });
}

// Pagina de papel viejo con la historia del vaquero
function dibujarLeyenda() {
  const { x, y, ancho, alto } = hojaPapel("LA LEYENDA DE JEREMÍAS CUERVO");
  let yy = y + 80 * s;
  const tam = 17 * s;
  for (const parrafo of LEYENDA) {
    const n = textoLargo(parrafo, x + 30 * s, yy, ancho - 60 * s, tam, "#2b1d10");
    yy += n * tam * 1.3 + 14 * s;
  }
  texto(`${toca(true)} para cerrar`, W / 2, y + alto - 22 * s, 14 * s, "#6a5030", "center", false);
}

// Animacion de despertar: ojos que se abren, parpadeo y vista borrosa que se aclara
// Primero, en negro, aparece un texto letra a letra (como una maquina de escribir)
const TEXTO_INTRO = ["Polvo Seco, 1887.", "Te quedaste dormido en el saloon equivocado."];
const INTRO_TEXTO = 4;   // segundos que dura la parte del texto
let letrasIntro = 0;
function dibujarIntro() {
  if (tiempoEscena < INTRO_TEXTO) {
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    const alfa = Math.min(1, (INTRO_TEXTO - tiempoEscena) / 0.5);   // se apaga al final
    ctx.globalAlpha = alfa;
    let total = 0;
    const lineasIntro = historia ? [`Noche ${historia.noche + 1}`, NOCHES[historia.noche].titulo] : TEXTO_INTRO;
    lineasIntro.forEach((linea, i) => {
      const empieza = 0.3 + i * 1.3;   // la segunda linea empieza un poco despues
      const n = entre(Math.floor((tiempoEscena - empieza) * 22), 0, linea.length);
      total += n;
      texto(linea.slice(0, n), W / 2, H * 0.45 + i * 40 * s, (i === 0 ? 30 : 20) * s, i === 0 ? "#e8d3a0" : "#a08a60", "center", i === 0);
    });
    ctx.globalAlpha = 1;
    if (total > letrasIntro) sonido("tecla");   // clic de maquina de escribir
    letrasIntro = total;
    texto(`${toca()} para saltar`, W - 20 * s, H - 20 * s, 12 * s, "#444", "right", false);
    return;
  }
  const t = tiempoEscena - INTRO_TEXTO;
  let abierto;   // 0 = ojos cerrados, 1 = abiertos
  if (t < 1.4) abierto = 0;
  else if (t < 2.1) abierto = (t - 1.4) / 0.7 * 0.35;
  else if (t < 2.4) abierto = 0.35 - (t - 2.1) / 0.3 * 0.35;
  else if (t < 3.4) abierto = (t - 2.4) / 1.0;
  else abierto = 1;
  const borroso = Math.max(0, 12 * (1 - (t - 1.4) / 3));
  ctx.filter = borroso > 0.3 ? `blur(${borroso}px)` : "none";
  dibujarHabitacion();
  ctx.filter = "none";
  // Parpados
  const tapa = (H / 2) * (1 - abierto);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, tapa);
  ctx.fillRect(0, H - tapa, W, tapa);
  if (t < 1.4) texto("...", W / 2, H / 2, 30 * s, "#555");
  texto(`${toca()} para saltar`, W - 20 * s, H - 20 * s, 12 * s, "#444", "right", false);
}

function dibujarFin() {
  ctx.fillStyle = finTipo === "escape" ? "#fff6d8" : "#000"; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = Math.min(1, tiempoEscena / 1.5);
  const ancho = Math.min(W * 0.88, 820 * s), y0 = H * (vertical ? 0.28 : 0.35);
  // Frases largas: textoLargo las parte en lineas si no caben (en el movil, seguro)
  const parrafo = (t, y, tam, color) => textoLargo(t, W / 2, y, ancho, tam, color, "center") * tam * 1.3 + 8 * s;
  let y = y0;
  if (finTipo === "muerte") {
    texto("FIN", W / 2, y, 80 * s, "#a01515"); y += 70 * s;
    y += parrafo("Te dio la oportunidad de irte. No la aprovechaste.", y, 20 * s, "#888");
    y += parrafo("Igual que aquel forastero de 1887. Ahora la silla es tuya.", y, 18 * s, "#666");
  } else if (finTipo === "escape") {
    texto("HAS ESCAPADO", W / 2, y, (vertical ? 44 : 60) * s, "#5a3a10"); y += 60 * s;
    y += parrafo("Subes las escaleras del sótano. Arriba, El Último Trago está vacío y cubierto de polvo.", y, 20 * s, "#7a6040");
    y += parrafo("En la barra hay una paja mordisqueada. Todavía está húmeda.", y, 18 * s, "#8a7050");
  } else {
    texto("HAS PERDIDO", W / 2, y, (vertical ? 44 : 60) * s, "#a01515"); y += 60 * s;
    y += parrafo("Cierras los ojos... y vuelves a despertar en la misma silla.", y, 20 * s, "#888");
  }
  ctx.globalAlpha = 1;
  if (tiempoEscena > 1.5) filaBotones([
    { t: "Volver al menú", w: 220 * s, accion: volverAlMenu },
    { t: "Ver créditos", w: 220 * s, accion: () => cambiarEscena("creditos") },
  ], Math.max(H * 0.6, y + 30 * s), 50 * s, 20 * s);
}

// Final malo: el vaquero coge el arma, la carga, te apunta y... ¡BANG!
function dibujarMuerte() {
  const t = tiempoEscena;
  if (t < M.disparo) {
    // La camara se acerca poco a poco al vaquero mientras apunta
    const zoom = 1 + 0.3 * suave((t - M.gira) / (M.disparo - M.gira));
    const fx = W / 2, fy = mesaY() - 100 * s;
    ctx.save();
    ctx.translate(fx, fy); ctx.scale(zoom, zoom); ctx.translate(-fx, -fy);
    dibujarHabitacion();
    ctx.restore();
    return;
  }
  if (t < M.disparo + 0.15) {   // fogonazo y la pantalla tiembla
    ctx.save();
    ctx.translate((Math.random() - 0.5) * 30 * s, (Math.random() - 0.5) * 30 * s);
    ctx.fillStyle = "#fff"; ctx.fillRect(-50, -50, W + 100, H + 100);
    texto("¡BANG!", W / 2, H / 2, 90 * s, "#000");
    ctx.restore();
    return;
  }
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
}

// Final bueno: la puerta se abre, la luz lo inunda todo y sales
function dibujarSalida() {
  const t = tiempoEscena;
  const puerta = posPuerta(), px = puerta.px + puerta.pw / 2, py = puerta.py + puerta.ph / 2;   // centro de la puerta
  const zoom = 1 + 3 * suave((t - 1.6) / 2);              // la camara va hacia la puerta
  ctx.save();
  ctx.translate(px, py); ctx.scale(zoom, zoom); ctx.translate(-px, -py);
  dibujarHabitacion();
  ctx.restore();
  ctx.fillStyle = `rgba(255, 246, 216, ${entre((t - 2.2) / 1.6, 0, 1)})`;   // todo se vuelve luz
  ctx.fillRect(0, 0, W, H);
}

// Botones pequenos con dibujo (sonido, pantalla completa, menu, reglas).
// En ordenador van abajo a la derecha; en vertical, arriba (abajo estan tus cartas).
function dibujarIconos() {
  const tam = (vertical ? 38 : 34) * s, hueco = 8 * s;
  const lista = [];
  const enPartida = escena === "mesa" && partida && !verReglas;
  if (vertical && enPartida) lista.push(["reglas", () => { verReglas = true; }]);
  if (escena === "mesa" && !verSalir) lista.push(["menu", () => { verSalir = true; }]);   // en el movil no hay tecla Esc
  if (document.fullscreenEnabled) lista.push(["pantalla", cambiarPantallaCompleta]);    // el iPhone no deja: ni se ensena
  lista.push(["sonido", () => { silencio = !silencio; }]);
  const total = lista.length * tam + (lista.length - 1) * hueco;
  let x, y;
  if (!vertical) { x = W - total - 10 * s; y = H - tam - 10 * s; }
  else if (enPartida) { x = W / 2 - total / 2; y = 50 * s; }
  else { x = W - total - 10 * s; y = 10 * s; }
  for (const [tipo, accion] of lista) {
    if (tipo === "sonido") dibujarBotonSonido(x, y, tam);
    if (tipo === "pantalla") dibujarBotonPantallaCompleta(x, y, tam);
    if (tipo === "menu" || tipo === "reglas") {
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath(); ctx.roundRect(x, y, tam, tam, 6 * s); ctx.fill();
      if (tipo === "reglas") texto("?", x + tam / 2, y + tam / 2 + 1, tam * 0.6, "#fff");
      else { ctx.fillStyle = "#fff"; for (let i = -1; i <= 1; i++) ctx.fillRect(x + tam * 0.25, y + tam / 2 + i * tam * 0.2 - tam * 0.04, tam * 0.5, tam * 0.08); }   // tres rayas = menu
    }
    zonas.push({ x, y, w: tam, h: tam, accion, siempre: tipo === "sonido" || tipo === "pantalla" });
    x += tam + hueco;
  }
}

function dibujarBotonSonido(x, y, tam) {
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath(); ctx.roundRect(x, y, tam, tam, 6 * s); ctx.fill();
  // Altavoz dibujado: cajita, cono y ondas (o una raya si esta en silencio)
  const ax = x + tam * 0.3, ay = y + tam / 2, u = tam / 10;
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.moveTo(ax - u * 1.5, ay - u); ctx.lineTo(ax, ay - u); ctx.lineTo(ax + u * 2, ay - u * 2.5); ctx.lineTo(ax + u * 2, ay + u * 2.5); ctx.lineTo(ax, ay + u); ctx.lineTo(ax - u * 1.5, ay + u); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5 * s;
  if (silencio) { ctx.beginPath(); ctx.moveTo(ax + u * 3.2, ay - u * 1.5); ctx.lineTo(ax + u * 6, ay + u * 1.5); ctx.moveTo(ax + u * 6, ay - u * 1.5); ctx.lineTo(ax + u * 3.2, ay + u * 1.5); ctx.stroke(); }
  else for (const r of [u * 2.2, u * 3.6]) { ctx.beginPath(); ctx.arc(ax + u * 2, ay, r, -0.7, 0.7); ctx.stroke(); }
}

// Pantalla completa: el navegador solo deja activarla despues de un clic o una tecla
function cambiarPantallaCompleta() {
  try {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen();
  } catch (e) {}
}

function dibujarBotonPantallaCompleta(x, y, tam) {
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath(); ctx.roundRect(x, y, tam, tam, 6 * s); ctx.fill();
  // Icono: cuatro esquinas. Hacia fuera = agrandar; hacia dentro = salir
  const dentro = !!document.fullscreenElement;
  const m = 9 * s, l = 6 * s;
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * s;
  for (const [ex, ey] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const px = x + tam / 2 + ex * m, py = y + tam / 2 + ey * m;
    const dx = dentro ? ex * l : -ex * l, dy = dentro ? ey * l : -ey * l;
    ctx.beginPath(); ctx.moveTo(px + dx, py); ctx.lineTo(px, py); ctx.lineTo(px, py + dy); ctx.stroke();
  }
}

// ALERTA de logro: un cartel dorado con medalla baja por arriba, suena una fanfarria y se queda unos segundos
const DUR_AVISO = 4.5;
function dibujarAvisoLogro() {
  const a = avisosLogro[0];
  if (a.t === null) { a.t = tiempoTotal; sonido("logro"); }   // empieza a salir ahora
  const t = tiempoTotal - a.t;
  if (t > DUR_AVISO) { avisosLogro.shift(); return; }
  // Baja con un pequeno rebote y al final se va hacia arriba
  const entra = t < 0.35 ? suave(t / 0.35) * 1.08 : t < 0.5 ? 1.08 - 0.08 * ((t - 0.35) / 0.15) : 1;
  const k = Math.min(entra, (DUR_AVISO - t) / 0.4);
  const ancho = Math.min(480 * s, W - 16 * s), alto = (a.extra ? 104 : 86) * s;
  const x = W / 2 - ancho / 2, y = -alto + (alto + 16 * s) * k;
  // Brillo dorado alrededor que late
  ctx.save();
  ctx.shadowColor = "#ffcc33"; ctx.shadowBlur = (14 + Math.sin(t * 8) * 6) * s;
  ctx.fillStyle = "rgba(24,16,6,0.97)";
  ctx.beginPath(); ctx.roundRect(x, y, ancho, alto, 10 * s); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#e0b040"; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.roundRect(x, y, ancho, alto, 10 * s); ctx.stroke();
  // Medalla: circulo dorado con una estrella y una cinta roja
  const mx = x + 46 * s, my = y + alto / 2, r = 26 * s;
  ctx.fillStyle = "#a01c1c";
  ctx.beginPath(); ctx.moveTo(mx - 12 * s, my - r - 8 * s); ctx.lineTo(mx + 12 * s, my - r - 8 * s); ctx.lineTo(mx + 6 * s, my); ctx.lineTo(mx - 6 * s, my); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e0b040"; ctx.beginPath(); ctx.arc(mx, my + 4 * s, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff0b8";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.35 : r * 0.75;
    ctx.lineTo(mx + Math.cos(ang) * rr, my + 4 * s + Math.sin(ang) * rr);
  }
  ctx.closePath(); ctx.fill();
  // Textos
  const tx = x + 88 * s, maxT = ancho - 100 * s;
  texto("¡LOGRO CONSEGUIDO!", tx, y + 20 * s, 13 * s, "#e0b040", "left", true, maxT);
  texto(a.nombre, tx, y + 42 * s, 21 * s, "#fff4d0", "left", true, maxT);
  texto(a.desc, tx, y + 64 * s, 13 * s, "#d8cfb8", "left", false, maxT);
  if (a.extra) texto(a.extra, tx, y + 86 * s, 13 * s, "#ffd36b", "left", false, maxT);
}

// Primera pantalla: ¿donde juegas? (asi el juego se adapta: botones tactiles, textos, pantalla completa...)
function dibujarDispositivo() {
  ctx.fillStyle = "#050403"; ctx.fillRect(0, 0, W, H);
  const pareceMovil = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;   // ¿pantalla tactil?
  texto("EL ÚLTIMO TRAGO", W / 2, H * 0.22, (vertical ? 34 : 48) * s, "#e8d3a0");
  texto("¿Dónde juegas?", W / 2, H * 0.36, 26 * s, "#f3e3c0");
  const elegir = (d) => {
    stats.opciones.dispositivo = d; guardarStats();
    if (d === "movil") {   // en movil intentamos pantalla completa (en Android funciona; en iPhone no se puede)
      try { document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
    }
    introMenuHecha = false;
    cambiarEscena("menu");
  };
  const bw = Math.min(380 * s, W - 30 * s), bh = 70 * s;
  const y0 = H * 0.44;
  const opciones = [["Ordenador", "Ratón y teclado", "pc"], ["Móvil o tablet", "Pantalla táctil", "movil"]];
  opciones.forEach(([nombre, sub, d], i) => {
    const recomendado = (d === "movil") === pareceMovil;
    boton(nombre + (recomendado ? "  (recomendado)" : ""), W / 2 - bw / 2, y0 + i * (bh + 16 * s), bw, bh, () => elegir(d), true, sub);
  });
  texto("Puedes cambiarlo después en Opciones.", W / 2, y0 + 2 * (bh + 16 * s) + 20 * s, 14 * s, "#8a7a60", "center", false);
}

// Movil tumbado y muy bajito: no cabe nada. Pedimos que lo pongan de pie.
function dibujarGiraElMovil() {
  zonas = [];
  ctx.fillStyle = "#050403"; ctx.fillRect(0, 0, W, H);
  // Dibujo de un movil girando
  const cx = W / 2, cy = H * 0.4, k = Math.min(1, (tiempoTotal % 2) / 1.2);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-Math.PI / 2 * (1 - suave(k)));
  ctx.strokeStyle = "#e8d3a0"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-22, -40, 44, 80, 8); ctx.stroke();
  ctx.restore();
  ctx.font = "bold 20px Georgia, serif"; ctx.fillStyle = "#e8d3a0"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("Pon el móvil de pie", cx, H * 0.72);
  ctx.font = "14px Georgia, serif"; ctx.fillStyle = "#a08a60";
  ctx.fillText("El juego está pensado para jugarse en vertical.", cx, H * 0.72 + 28);
}

function dibujar() {
  ctx.setTransform(pixeles, 0, 0, pixeles, 0, 0);   // dibujamos en pixeles de pantalla; el lienzo tiene mas (nitidez)
  zonas = [];
  if (escena === "dispositivo") { dibujarDispositivo(); return; }
  if (movil() && W > H && H < 500) { dibujarGiraElMovil(); return; }
  if (escena === "menu") dibujarMenu();
  else if (escena === "intro") dibujarIntro();
  else if (escena === "muerte") dibujarMuerte();
  else if (escena === "salida") dibujarSalida();
  else if (escena === "fin") dibujarFin();
  else if (escena === "creditos") dibujarCreditos();
  else if (escena === "noche") dibujarPantallaNoche();
  else if (escena === "mesa") {
    // Temblor de pantalla durante 0.4 s cuando alguien pierde una vida
    const tGolpe = golpe ? tiempoTotal - golpe.t : 99;
    ctx.save();
    if (tGolpe < 0.4 && stats.opciones.temblor) { const f = (1 - tGolpe / 0.4) * 12 * s; ctx.translate((Math.random() - 0.5) * f, (Math.random() - 0.5) * f); }
    ayuda = null;
    dibujarHabitacion();
    if (partida) dibujarPartida();
    else if (decidiendoPuerta && !dialogo) dibujarDecisionPuerta();
    else if (eligiendo && !dialogo) dibujarEleccion();
    ctx.restore();
    if (tGolpe < 0.5 && golpe.quien === "j") { ctx.fillStyle = `rgba(160, 0, 0, ${0.35 * (1 - tGolpe / 0.5)})`; ctx.fillRect(0, 0, W, H); }   // destello rojo
    dibujarCartelMesa();
    if (consejo && !dialogo) dibujarConsejo();
    if (ayuda && !dialogo) dibujarAyuda(ayuda);
    if (dialogo) dibujarDialogo();
    if (verSalir) dibujarPreguntaSalir();
  }
  // Fundido desde negro al entrar en el menu y en los finales
  if ((escena === "menu" || escena === "fin") && tiempoEscena < 0.6 && finTipo !== "escape") {
    ctx.fillStyle = `rgba(0,0,0,${1 - tiempoEscena / 0.6})`; ctx.fillRect(0, 0, W, H);
  }
  if (escena !== "muerte" && !(escena === "menu" && !introMenuHecha)) dibujarIconos();
  if (avisosLogro.length) dibujarAvisoLogro();
  // Manita al pasar por encima de algo clicable
  const sobreAlgo = zonas.some((z) => z.w < W && raton.x > z.x && raton.x < z.x + z.w && raton.y > z.y && raton.y < z.y + z.h);
  canvas.style.cursor = sobreAlgo ? "pointer" : "default";
}


// Cartel en la mesa (nombre del juego al empezar, ULTIMA VIDA...): franjas de cine y el cartel en el centro
function dibujarCartelMesa() {
  if (!cartelMesa) return;
  const c = tiempoTotal - cartelMesa.t;
  if (c < -0.4) return;                         // todavia no toca
  if (c > 3.1) { cartelMesa = null; return; }   // ya se fue
  const barras = entre((c + 0.4) / 0.4, 0, 1) * (1 - entre((c - 2.7) / 0.4, 0, 1));
  ctx.fillStyle = `rgba(0,0,0,${0.35 * barras})`; ctx.fillRect(0, 0, W, H);
  const hb = H * 0.09 * barras;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, hb); ctx.fillRect(0, H - hb, W, hb);
  if (c >= 0) dibujarCartelJefe(c, cartelMesa, vertical ? H * 0.42 : H * 0.45);
}

// Consejo de la primera vez: una tira de papel arriba con una bombilla. Se cierra sola o tocandola.
function dibujarConsejo() {
  const c = tiempoTotal - consejo.t;
  const a = entre(c / 0.3, 0, 1) * (1 - entre((c - 7.4) / 0.6, 0, 1));
  const w = Math.min(W * 0.92, 470 * s), tam = (vertical ? 13.5 : 15) * s;
  ctx.font = `${tam}px Georgia`;
  const lineas = Math.ceil(ctx.measureText(consejo.texto).width / (w - 70 * s)) + 0.2;
  const h = Math.max(46 * s, lineas * tam * 1.3 + 22 * s);
  const x = W / 2 - w / 2, y = (vertical ? 86 : 72) * s - (1 - a) * 20 * s;   // debajo del boton de reglas
  ctx.save();
  ctx.globalAlpha = a;
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 12 * s;
  ctx.fillStyle = "#e8d3a0"; ctx.fillRect(x, y, w, h);
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#6b4a25"; ctx.lineWidth = 2 * s; ctx.strokeRect(x, y, w, h);
  // Bombilla: "¡idea!"
  const bx = x + 26 * s, by = y + h / 2 - 3 * s;
  ctx.fillStyle = "#f2c94c"; ctx.beginPath(); ctx.arc(bx, by, 9 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6b4a25"; ctx.fillRect(bx - 4 * s, by + 8 * s, 8 * s, 6 * s);
  textoLargo(consejo.texto, x + 48 * s, y + 13 * s + tam * 0.4, w - 62 * s, tam, "#2b1d10");
  ctx.restore();
  zonas.push({ x, y, w, h, accion: () => { consejo = null; } });
}
