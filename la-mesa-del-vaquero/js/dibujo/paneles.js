// ---------- PANELES DEL MENU (hojas de papel) ----------
// Dificultad, leyenda, diario, logros, opciones y records.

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


// Paginas: si algo no cabe en una hoja, se reparte en paginas con botones "<" y ">"
let paginaPanel = 0;
function botonesPagina(h, total) {
  if (total <= 1) return;
  paginaPanel = entre(paginaPanel, 0, total - 1);
  const y = h.y + h.alto - 46 * s;
  boton("<", W / 2 - 90 * s, y - 18 * s, 42 * s, 34 * s, () => { paginaPanel--; }, paginaPanel > 0);
  texto(`${paginaPanel + 1} / ${total}`, W / 2, y - 1 * s, 15 * s, "#3a2410");
  boton(">", W / 2 + 48 * s, y - 18 * s, 42 * s, 34 * s, () => { paginaPanel++; }, paginaPanel < total - 1);
}

// Diario: dos pestanas, los secretos que te ha contado y los objetos que has encontrado
let pestanaDiario = "secretos";
function dibujarDiario() {
  const h = hojaPapel("DIARIO");
  const pest = (t, clave, x) => boton(t, x, h.y + 52 * s, 150 * s, 32 * s, () => { pestanaDiario = clave; }, pestanaDiario !== clave);
  pest(`Secretos ${secretosVistos}/${FRASES.secretos.length}`, "secretos", W / 2 - 156 * s);
  pest(`Objetos ${objetosEncontrados()}/${OBJETOS.length}`, "objetos", W / 2 + 6 * s);
  let yy = h.y + 108 * s;
  const tam = (vertical ? 13 : 14) * s;
  if (pestanaDiario === "secretos") {
    FRASES.secretos.forEach((sec, i) => {
      const t = i < secretosVistos ? `${i + 1}. «${sec}»` : `${i + 1}. ???`;
      const n = textoLargo(t, h.x + 22 * s, yy, h.ancho - 44 * s, tam, i < secretosVistos ? "#2b1d10" : "#8a7050");
      yy += n * tam * 1.3 + 5 * s;
    });
    texto("Cuando el vaquero te gana una mano, te cuenta un secreto", W / 2, h.y + h.alto - 18 * s, 13 * s, "#6a5030", "center", false, h.ancho - 20 * s);
  } else {
    OBJETOS.forEach((o) => {
      const tiene = (stats.objetos || {})[o.id];
      if (tiene) dibujarObjeto(o.id, h.x + 38 * s, yy + 8 * s, 1.1);
      texto(tiene ? o.nombre : "???", h.x + 66 * s, yy, 16 * s, tiene ? "#2b1d10" : "#8a7050", "left", true, h.ancho - 90 * s);
      const n = tiene ? textoLargo(o.desc, h.x + 66 * s, yy + 20 * s, h.ancho - 90 * s, 13 * s, "#4a3520") : 0;
      yy += 30 * s + n * 13 * s * 1.3;
    });
    texto("A veces aparecen cosas en la habitación. Fíjate bien y tócalas.", W / 2, h.y + h.alto - 18 * s, 13 * s, "#6a5030", "center", false, h.ancho - 20 * s);
  }
}

// Logros: conseguidos (con marca) y por conseguir, repartidos en paginas
function dibujarLogros() {
  const h = hojaPapel("LOGROS");
  const paso = 46 * s;
  const porPagina = Math.max(4, Math.floor((h.alto - 150 * s) / paso));
  const paginas = Math.ceil(LOGROS.length / porPagina);
  const conseguidos = LOGROS.filter((l) => stats.logros[l.id]).length;
  texto(`${conseguidos} de ${LOGROS.length} conseguidos`, W / 2, h.y + 58 * s, 13 * s, "#5a4530", "center", false);
  LOGROS.slice(paginaPanel * porPagina, (paginaPanel + 1) * porPagina).forEach((l, i) => {
    const yy = h.y + 92 * s + i * paso;
    const ok = !!stats.logros[l.id];
    ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 2 * s;
    ctx.strokeRect(h.x + 20 * s, yy - 11 * s, 22 * s, 22 * s);
    if (ok) { ctx.strokeStyle = "#2f5d34"; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(h.x + 24 * s, yy); ctx.lineTo(h.x + 30 * s, yy + 7 * s); ctx.lineTo(h.x + 40 * s, yy - 9 * s); ctx.stroke(); }
    texto(l.nombre, h.x + 54 * s, yy - 7 * s, 16 * s, ok ? "#2b1d10" : "#7a6545", "left", true, h.ancho - 66 * s);
    texto(l.desc + (l.dorso ? `  (premio: dorso ${DORSOS[l.dorso].nombre.toLowerCase()})` : ""), h.x + 54 * s, yy + 11 * s, 12.5 * s, "#5a4530", "left", false, h.ancho - 66 * s);
  });
  botonesPagina(h, paginas);
  texto(`${toca(true)} fuera para cerrar`, W / 2, h.y + h.alto - 14 * s, 12 * s, "#6a5030", "center", false);
}

// Opciones: cada fila tiene el nombre a la izquierda y "<  valor  >" a la derecha
function dibujarOpciones() {
  const h = hojaPapel("OPCIONES", false);
  const o = stats.opciones;
  const paso = Math.min(52 * s, (h.alto - 160 * s) / 9);
  const fila = (i, etiqueta, valor, menos, mas) => {
    const yy = h.y + 76 * s + i * paso;
    const derecha = h.x + h.ancho - 20 * s;
    texto(etiqueta, h.x + 22 * s, yy, (vertical ? 15 : 17) * s, "#2b1d10", "left", true, h.ancho - 240 * s);
    boton("<", derecha - 190 * s, yy - 16 * s, 42 * s, 32 * s, () => { menos(); guardarStats(); });
    texto(valor, derecha - 95 * s, yy, 15 * s, "#3a2410", "center", true, 96 * s);
    boton(">", derecha - 42 * s, yy - 16 * s, 42 * s, 32 * s, () => { mas(); guardarStats(); });
    return yy;
  };
  const siNo = (clave) => [o[clave] ? "Sí" : "No", () => { o[clave] = !o[clave]; }, () => { o[clave] = !o[clave]; }];
  fila(0, "Volumen", `${Math.round(o.volumen * 100)}%`, () => { o.volumen = Math.max(0, +(o.volumen - 0.1).toFixed(1)); }, () => { o.volumen = Math.min(1, +(o.volumen + 0.1).toFixed(1)); });
  fila(1, "Música", ...siNo("musica"));
  const VOCES_OP = [true, "grabadas", false], nombresVoces = ["Todas", "Solo grabadas", "No"];
  const ivz = Math.max(0, VOCES_OP.indexOf(o.voces));
  const cambiarVoces = (d) => () => { o.voces = VOCES_OP[(ivz + d + 3) % 3]; callarVoces(); };
  fila(2, "Voces", nombresVoces[ivz], cambiarVoces(-1), cambiarVoces(1));
  const velocidades = [0.5, 1, 2], nombresVel = ["Lenta", "Normal", "Rápida"];
  const iv = Math.max(0, velocidades.indexOf(o.texto));
  fila(3, "Velocidad del texto", nombresVel[iv], () => { o.texto = velocidades[Math.max(0, iv - 1)]; }, () => { o.texto = velocidades[Math.min(2, iv + 1)]; });
  const cambiarLetra = () => { o.letra = o.letra > 1 ? 1 : 1.15; };
  fila(4, "Texto grande", o.letra > 1 ? "Sí" : "No", cambiarLetra, cambiarLetra);
  const cambiarPalos = () => { o.palos = o.palos === "colores" ? "clasicos" : "colores"; };
  fila(5, "Palos de 4 colores", o.palos === "colores" ? "Sí" : "No", cambiarPalos, cambiarPalos);
  fila(6, "Temblor de pantalla", ...siNo("temblor"));
  // Dorso: solo los desbloqueados, con una cartita de muestra al lado
  const libres = Object.keys(DORSOS).filter((k) => !DORSOS[k].logro || stats.logros[DORSOS[k].logro]);
  const id = Math.max(0, libres.indexOf(o.dorso));
  const yd = fila(7, `Dorso (${libres.length}/${Object.keys(DORSOS).length})`, DORSOS[libres[id]].nombre, () => { o.dorso = libres[(id - 1 + libres.length) % libres.length]; }, () => { o.dorso = libres[(id + 1) % libres.length]; });
  carta(null, h.x + h.ancho - 250 * s, yd - 18 * s, 25 * s, 36 * s, false);
  const cambiarDispositivo = () => { o.dispositivo = movil() ? "pc" : "movil"; };
  fila(8, "Dispositivo", movil() ? "Móvil" : "Ordenador", cambiarDispositivo, cambiarDispositivo);
  boton("Listo", W / 2 - 70 * s, h.y + h.alto - 56 * s, 140 * s, 40 * s, () => { panel = null; });
}

// Records: tus numeros, por juego y en total
function dibujarRecords() {
  const h = hojaPapel("RÉCORDS");
  const tam = (vertical ? 14 : 15) * s;
  let yy = h.y + 70 * s;
  const linea = (izq, der, negrita = false) => {
    texto(izq, h.x + 26 * s, yy, tam, "#2b1d10", "left", negrita, h.ancho * 0.55);
    texto(der, h.x + h.ancho - 26 * s, yy, tam, "#3a2410", "right", true, h.ancho * 0.4);
    yy += tam * 1.75;
  };
  const pct = (g, j) => (j ? Math.round((100 * g) / j) + "%" : "—");
  const total = stats.ganadas + stats.perdidas;
  linea("Partidas jugadas", `${total}`, true);
  linea("Ganadas · perdidas", `${stats.ganadas} · ${stats.perdidas} (${pct(stats.ganadas, total)})`);
  linea("Mejor racha de victorias", `${stats.mejorRacha || 0}  (ahora: ${stats.racha || 0})`);
  yy += 6 * s;
  texto("POR JUEGO", W / 2, yy, 13 * s, "#a01515"); yy += tam * 1.6;
  for (const k of Object.keys(JUEGOS)) {
    const j = (stats.porJuego || {})[k] || { jugadas: 0, ganadas: 0 };
    linea(JUEGOS[k].nombre, j.jugadas ? `${j.ganadas} de ${j.jugadas} (${pct(j.ganadas, j.jugadas)})` : "sin jugar");
  }
  yy += 6 * s;
  texto("DESCUBIERTO", W / 2, yy, 13 * s, "#a01515"); yy += tam * 1.6;
  linea("Noches de la historia", `${nochesHechas()} / ${NOCHES.length}`);
  linea("Finales", `${Object.keys(stats.finales).length} / 3${stats.finalSecreto ? " + secreto" : ""}`);
  linea("Secretos · objetos", `${secretosVistos}/${FRASES.secretos.length} · ${objetosEncontrados()}/${OBJETOS.length}`);
  linea("Noches en el sótano (visitas)", `${memoria().visitas}`);
  texto(`${toca(true)} para cerrar`, W / 2, h.y + h.alto - 16 * s, 12 * s, "#6a5030", "center", false);
}
