// =====================================================================
//  AMBIENTE DE LA HABITACION (v0.19)
//  - Reloj de pared con la hora DEL JUEGO (no la de verdad): aqui abajo siempre es casi medianoche.
//  - Un espejo en el que a veces aparecen cosas raras. Si las tocas a tiempo, las apuntas (logro).
//  - Sucesos nuevos: Bartolo (la rata), la lampara que se apaga un segundo y una tormenta.
//  - Polvo que cae del techo con los golpes y los truenos.
//  - En Pesadilla la habitacion esta mas oscura.
// =====================================================================

// ---------- RELOJ DE PARED ----------
let relojJuego = 23 * 60 + 38;   // minutos desde medianoche (la hora del juego)
let relojMirar = 40;             // segundos hasta que Jeremias vuelva a mirar el reloj
function posReloj() {
  if (vertical) return { x: W - 57 * s, y: mesaY() - 252 * s, r: 17 * s };
  return { x: W * 0.34, y: H * 0.13, r: 25 * s };
}
function dibujarReloj(luz) {
  const { x, y, r } = posReloj();
  ctx.save();
  ctx.globalAlpha = 0.6 + 0.35 * luz;
  // Pendulo (solo cabe en el ordenador)
  if (!vertical) {
    const ang = Math.sin(tiempoTotal * Math.PI) * 0.35;
    const px = x + Math.sin(ang) * 46 * s, py = y + r + Math.cos(ang) * 46 * s;
    ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(x, y + r); ctx.lineTo(px, py); ctx.stroke();
    ctx.fillStyle = "#b08a40"; ctx.beginPath(); ctx.arc(px, py, 6 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#3b2414"; ctx.beginPath(); ctx.arc(x, y, r + 5 * s, 0, Math.PI * 2); ctx.fill();   // marco de madera
  ctx.fillStyle = "#d8c8a0"; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();          // esfera
  ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 1.5 * s;
  for (let i = 0; i < 12; i++) {   // las 12 marcas
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78); ctx.lineTo(x + Math.sin(a) * r * 0.92, y - Math.cos(a) * r * 0.92); ctx.stroke();
  }
  const min = ((relojJuego % 1440) + 1440) % 1440;
  const aH = ((min / 60) % 12) / 12 * Math.PI * 2, aM = (min % 60) / 60 * Math.PI * 2;
  ctx.lineCap = "round";
  ctx.lineWidth = 2.6 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(aH) * r * 0.5, y - Math.cos(aH) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(aM) * r * 0.78, y - Math.cos(aM) * r * 0.78); ctx.stroke();
  ctx.restore();
  if (escena === "mesa" && !dialogo && !verReglas && !verSalir)
    zonas.push({ x: x - r, y: y - r, w: r * 2, h: r * 2, accion: () => comentar(azar(["Aquí abajo el reloj va a su aire.", "Siempre es casi medianoche. Siempre.", "Ese reloj lo paró Clementine. Luego volvió a andar solo.", `Son las ${horaTexto()}. Más o menos.`])) });
}
function horaTexto() {
  const min = ((Math.round(relojJuego) % 1440) + 1440) % 1440;
  return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
}

// ---------- EL ESPEJO ----------
const RAREZAS = [
  { id: "sombra", nombre: "una sombra detrás de ti", dice: "¿Has visto a alguien detrás de ti? ...Yo no veo a nadie." },
  { id: "ojos",   nombre: "unos ojos rojos",         dice: "Esos ojos no son míos. Los míos son amarillos." },
  { id: "mano",   nombre: "una mano en el cristal",  dice: "Alguien ha tocado el espejo por dentro. Otra vez." },
  { id: "numero", nombre: "un 112 en el vaho",       dice: "Ciento doce. Siempre ciento doce." },
  { id: "flor",   nombre: "una flor roja",           dice: "...Clementine." },
];
let rareza = null;          // { r (la rareza), t }
let relojRareza = 25;
const DUR_RAREZA = 6;
function posEspejoPared() {
  if (vertical) return { x: W / 2 + 71 * s, y: mesaY() - 240 * s, w: 34 * s, h: 48 * s };
  return { x: W * 0.66, y: H * 0.1, w: 46 * s, h: 64 * s };
}
const rarezasVistas = () => Object.keys(stats.espejo || {}).length;
function dibujarEspejoPared(luz) {
  const { x, y, w, h } = posEspejoPared();
  const cx = x + w / 2, cy = y + h / 2;
  ctx.save();
  ctx.fillStyle = "#4a3218"; ctx.beginPath(); ctx.ellipse(cx, cy, w / 2 + 4 * s, h / 2 + 4 * s, 0, 0, Math.PI * 2); ctx.fill();   // marco
  ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.clip();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, `rgba(70, 80, 90, ${0.55 + 0.3 * luz})`); g.addColorStop(1, "rgba(15, 18, 22, 0.95)");
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  // Lo raro que aparece (sale y se va despacio)
  if (rareza) {
    const t = tiempoTotal - rareza.t;
    const a = entre(t / 1, 0, 1) * entre((DUR_RAREZA - t) / 1, 0, 1);
    ctx.globalAlpha = a;
    dibujarRareza(rareza.r.id, cx, cy, w / 46);
    ctx.globalAlpha = 1;
  }
  // Brillo del cristal y la grieta (esta roto desde 1887)
  ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(x + w * 0.25, y + h * 0.2); ctx.lineTo(x + w * 0.45, y + h * 0.05); ctx.stroke();
  ctx.strokeStyle = "rgba(220,220,220,0.35)"; ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(x + w * 0.7, y); ctx.lineTo(x + w * 0.55, y + h * 0.4); ctx.lineTo(x + w * 0.72, y + h * 0.6); ctx.lineTo(x + w * 0.6, y + h); ctx.stroke();
  ctx.restore();
  if (escena === "mesa" && !dialogo && !verReglas && !verSalir && !pregunta)
    zonas.push({ x: x - 4 * s, y: y - 4 * s, w: w + 8 * s, h: h + 8 * s, accion: tocarEspejo });
}
function dibujarRareza(id, cx, cy, k) {
  const u = s * k;
  if (id === "sombra") {
    ctx.fillStyle = "rgba(0,0,0,0.85)";
    ctx.beginPath(); ctx.arc(cx, cy - 6 * u, 8 * u, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy + 18 * u, 16 * u, 14 * u, 0, Math.PI, 0); ctx.fill();
  }
  if (id === "ojos") {
    ctx.fillStyle = "#ff2a2a"; ctx.shadowColor = "#ff0000"; ctx.shadowBlur = 8 * u;
    for (const dx of [-6, 6]) { ctx.beginPath(); ctx.arc(cx + dx * u, cy - 4 * u, 2.4 * u, 0, Math.PI * 2); ctx.fill(); }
    ctx.shadowBlur = 0;
  }
  if (id === "mano") {
    ctx.fillStyle = "rgba(235, 230, 220, 0.55)";
    ctx.beginPath(); ctx.ellipse(cx, cy + 6 * u, 8 * u, 10 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(235, 230, 220, 0.55)"; ctx.lineWidth = 3.2 * u; ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx - 6 * u + i * 4 * u, cy - 2 * u); ctx.lineTo(cx - 7 * u + i * 4.5 * u, cy - 15 * u); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx + 7 * u, cy + 6 * u); ctx.lineTo(cx + 14 * u, cy); ctx.stroke();
  }
  if (id === "numero") texto("112", cx, cy, 16 * u, "rgba(235, 235, 240, 0.8)");
  if (id === "flor") {
    ctx.fillStyle = "#c0182a";
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 5 * u, cy + Math.sin(a) * 5 * u, 4.5 * u, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#f0c040"; ctx.beginPath(); ctx.arc(cx, cy, 3 * u, 0, Math.PI * 2); ctx.fill();
  }
}
function tocarEspejo() {
  if (!rareza) { comentar(azar(["Solo te ves a ti. ...¿Seguro?", "No mires mucho ese espejo, forastero.", "Ese espejo está roto desde 1887."])); return; }
  const r = rareza.r;
  rareza = null;
  if (!stats.espejo) stats.espejo = {};
  const nueva = !stats.espejo[r.id];
  stats.espejo[r.id] = true; guardarStats();
  sonido("hallazgo");
  avisar(nueva ? `En el espejo: ${r.nombre} (${rarezasVistas()}/${RAREZAS.length})` : `Otra vez ${r.nombre}...`);
  comentar(r.dice);
  if (rarezasVistas() >= RAREZAS.length) { conseguirLogro("espejo"); ganarCromo("espejo", false); }
}

// ---------- SUCESOS NUEVOS ----------
let tormenta = null;    // { t, rayos: [segundos], hechos }
function empezarSucesoNuevo(tipo) {
  if (tipo === "rata") {
    sonido("chillido");
    suceso.desde = Math.random() < 0.5 ? -1 : 1;   // de que lado sale
    despues(1.6, () => comentar(azar(["Hola, Bartolo.", "No te asustes. Es Bartolo. Vive aquí desde antes que yo.", "¡Bartolo! Deja al forastero en paz."])));
  }
  if (tipo === "lampara") { sonido("apagon"); despues(1.2, () => { if (Math.random() < 0.5) comentar("..."); }); }
  if (tipo === "tormenta") {
    const rayos = [2, 8 + Math.random() * 3, 15 + Math.random() * 3, 21 + Math.random() * 2];
    tormenta = { t: tiempoTotal, rayos, hechos: 0, lluvia: 0 };
    despues(4, () => comentar(azar(["Llueve en Polvo Seco. No llovía desde 1887.", "Escucha la lluvia. Arriba alguien abre las ventanas.", "Con tormenta, las cartas se mojan... de miedo."])));
  }
}
// La rata cruza la mesa por el fondo, corriendo
function dibujarRata() {
  if (!suceso || suceso.tipo !== "rata" || escena !== "mesa") return;
  const k = (tiempoTotal - suceso.t) / suceso.dur;
  if (k < 0 || k > 1) return;
  const dir = suceso.desde === 1 ? -1 : 1;
  const x0 = dir === 1 ? W * 0.12 : W * 0.88;
  const x = x0 + dir * k * W * 0.76, y = mesaY() + 4 * s;
  dibujarRataEn(x, y, dir, 1);
  if (!dialogo) zonas.push({ x: x - 26 * s, y: y - 22 * s, w: 52 * s, h: 34 * s, accion: atraparRata });
}
// Bartolo, dibujado en (x, y). dir = hacia donde mira (1 derecha, -1 izquierda). k = tamano
function dibujarRataEn(x, y, dir, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * k, k);
  const pata = Math.sin(tiempoTotal * 40) * 2 * s;
  ctx.strokeStyle = "#6a6058"; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.moveTo(-12 * s, 0); ctx.quadraticCurveTo(-24 * s, -6 * s + pata, -32 * s, 2 * s); ctx.stroke();   // cola
  ctx.fillStyle = "#5e554d"; ctx.beginPath(); ctx.ellipse(0, -3 * s, 13 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();   // cuerpo
  ctx.beginPath(); ctx.ellipse(12 * s, -4 * s, 6 * s, 4 * s, 0.3, 0, Math.PI * 2); ctx.fill();                          // cabeza
  ctx.fillStyle = "#8a7d72"; ctx.beginPath(); ctx.arc(10 * s, -9 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill();            // oreja
  ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(15 * s, -5 * s, 1 * s, 0, Math.PI * 2); ctx.fill();                 // ojo
  ctx.strokeStyle = "#4a423a"; ctx.lineWidth = 1.4 * s;
  ctx.beginPath(); ctx.moveTo(-6 * s, 2 * s); ctx.lineTo(-7 * s + pata, 5 * s); ctx.moveTo(6 * s, 2 * s); ctx.lineTo(7 * s - pata, 5 * s); ctx.stroke();
  ctx.restore();
}
function atraparRata() {
  suceso = null;
  sonido("chillido");
  comentar("¡Has tocado a Bartolo! Le caes bien. Eso es raro.");
  conseguirLogro("rata");
  ganarCromo("bartolo", false);
}
// Polvo que cae del techo (golpes en la mesa, truenos)
function dibujarPolvoTecho() {
  const t = tiempoTotal - polvoTecho;
  if (t > 2.6 || t < 0) return;
  ctx.fillStyle = `rgba(200, 180, 140, ${0.55 * (1 - t / 2.6)})`;
  for (let i = 0; i < 34; i++) {
    const x = (((i * 137) % 100) / 100) * W;
    const y = (t * (60 + (i % 5) * 18) + ((i * 53) % 40)) * s;
    ctx.fillRect(x, y, 2 * s, 2 * s);
  }
}
// Encima de todo: la lampara apagada y los relampagos
function dibujarSucesosEncima() {
  if (suceso && suceso.tipo === "lampara") {
    const t = tiempoTotal - suceso.t;
    const osc = t < 1.1 ? 0.94 : Math.random() < 0.5 ? 0.6 : 0;   // al volver, parpadea
    ctx.fillStyle = `rgba(0,0,0,${osc})`; ctx.fillRect(0, 0, W, H);
  }
  if (tormenta) {
    const t = tiempoTotal - tormenta.t;
    for (const r of tormenta.rayos) {
      const d = t - r;
      if (d > 0 && d < 0.35) {   // relampago: dos destellos seguidos
        const a = d < 0.08 || (d > 0.16 && d < 0.24) ? 0.32 : 0;
        ctx.fillStyle = `rgba(230, 240, 255, ${a})`; ctx.fillRect(0, 0, W, H);
      }
    }
  }
}
// En Pesadilla, la habitacion esta mas oscura (sobre todo por los bordes)
function dibujarOscuridadPesadilla() {
  if (escena !== "mesa" || dificultad !== "pesadilla" || !partida || rivalActual()) return;
  const g = ctx.createRadialGradient(W / 2, mesaY() - 90 * s, 60 * s, W / 2, mesaY() - 90 * s, Math.max(W, H) * 0.7);
  g.addColorStop(0, "rgba(0,0,0,0.12)"); g.addColorStop(1, "rgba(0,0,0,0.7)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// Las cartas tiemblan cuando estas a una vida, cuando el se vuelve loco o despues de un golpe
function temblorCartas() {
  if (escena !== "mesa" || !partida || partida.terminada) return 0;
  if (tiempoTotal < temblorCartasHasta) return 2.5 * s;
  if (partida.vidas.j === 1 || humor() === "loco") return 0.9 * s;
  return 0;
}

// ---------- CADA FOTOGRAMA ----------
function actualizarAmbiente(dt) {
  if (escena !== "mesa") return;
  // El reloj del juego: un minuto cada 3 segundos. Cuando Jeremias se vuelve loco, va hacia atras.
  relojJuego += humor() === "loco" ? -dt * 2 : dt / 3;
  if (trailer) return;
  // Jeremias mira el reloj de vez en cuando
  if (!dialogo && partida) {
    relojMirar -= dt;
    if (relojMirar <= 0) {
      relojMirar = 35 + Math.random() * 35;
      mirandoReloj = tiempoTotal;
      if (Math.random() < 0.35) despues(0.8, () => comentar(azar(["Se hace tarde...", `Las ${horaTexto()}. Como siempre.`, "¿Tienes prisa? Yo no.", "El reloj dice que te quedan pocas manos. Je."])));
    }
  }
  // Cosas raras en el espejo
  if (rareza && tiempoTotal - rareza.t > DUR_RAREZA) rareza = null;
  if (!rareza && partida && !dialogo) {
    relojRareza -= dt;
    if (relojRareza <= 0) {
      relojRareza = 22 + Math.random() * 30;
      const faltan = RAREZAS.filter((r) => !(stats.espejo || {})[r.id]);
      rareza = { r: faltan.length && Math.random() < 0.75 ? azar(faltan) : azar(RAREZAS), t: tiempoTotal };
    }
  }
  // Tormenta: lluvia y truenos
  if (tormenta) {
    const t = tiempoTotal - tormenta.t;
    if (t > 26) { tormenta = null; return; }
    tormenta.lluvia -= dt;
    if (tormenta.lluvia <= 0) { sonido("lluvia"); tormenta.lluvia = 2.3; }
    while (tormenta.hechos < tormenta.rayos.length && t > tormenta.rayos[tormenta.hechos] + 1.1) {
      tormenta.hechos++;
      sonido("trueno"); polvoTecho = tiempoTotal; vibrar(120);
    }
  }
}
function reiniciarAmbiente() {
  relojJuego = historia ? 23 * 60 + historia.noche * 7 : 23 * 60 + 38;
  rareza = null; relojRareza = 20 + Math.random() * 15; tormenta = null; relojMirar = 30 + Math.random() * 20;
}
