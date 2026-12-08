// =====================================================================
//  EL BAUL: tus fichas guardadas y lo que te compras con ellas
//  Al acabar cada partida (no en "a tu medida" ni en dos jugadores) ganas fichas para tu BOLSA:
//  si ganas, 3 + las fichas que te quedaban; si pierdes, 1 (por las molestias).
//  En el Baul las gastas en ropa para Jeremias, tapetes para la mesa y salas.
// =====================================================================
const CATALOGO = {
  sombrero: { nombre: "Sombrero", cosas: [
    { id: "marron", nombre: "Marrón de siempre", precio: 0,  copa: "#4a2f1a", ala: "#553620" },
    { id: "negro",  nombre: "Negro de duelo",    precio: 15, copa: "#1d1a18", ala: "#29241f" },
    { id: "gris",   nombre: "Gris ceniza",       precio: 15, copa: "#4f4b46", ala: "#5e5953" },
    { id: "blanco", nombre: "Blanco de sheriff", precio: 25, copa: "#cfc6b4", ala: "#ddd4c2" },
    { id: "rojo",   nombre: "Rojo de feria",     precio: 30, copa: "#5c1a14", ala: "#6e2219" },
  ] },
  panuelo: { nombre: "Pañuelo", cosas: [
    { id: "rojo",    nombre: "Rojo",     precio: 0,  color: "#7d1d1d" },
    { id: "azul",    nombre: "Azul",     precio: 10, color: "#1f3f6e" },
    { id: "verde",   nombre: "Verde",    precio: 10, color: "#2d5a2a" },
    { id: "morado",  nombre: "Morado",   precio: 15, color: "#4f2463" },
    { id: "amarillo", nombre: "Amarillo", precio: 15, color: "#a8841c" },
  ] },
  adorno: { nombre: "Adorno", cosas: [
    { id: "nada",     nombre: "Nada",                 precio: 0 },
    { id: "pluma",    nombre: "Pluma en el sombrero", precio: 20 },
    { id: "flor",     nombre: "La flor de Clementine", precio: 25 },
    { id: "estrella", nombre: "Estrella de sheriff",  precio: 35 },
  ] },
  mesa: { nombre: "Tapete", cosas: [
    { id: "verde",  nombre: "Verde de casino", precio: 0,  color: "#174026", oscuro: "#10291a" },
    { id: "rojo",   nombre: "Rojo burdeos",    precio: 20, color: "#4f1616", oscuro: "#350e0e" },
    { id: "azul",   nombre: "Azul de noche",   precio: 20, color: "#16304a", oscuro: "#0e2033" },
    { id: "negro",  nombre: "Negro",           precio: 25, color: "#1c1c1e", oscuro: "#111113" },
    { id: "morado", nombre: "Morado real",     precio: 30, color: "#36184a", oscuro: "#241032" },
  ] },
  sala: { nombre: "Sala", cosas: [
    { id: "sotano", nombre: "El sótano",       precio: 0,  luz: [120, 85, 45] },
    { id: "rojo",   nombre: "Papel rojo",      precio: 25, luz: [140, 60, 45], pared: "rgba(110, 15, 15, 0.22)" },
    { id: "azul",   nombre: "Noche azul",      precio: 25, luz: [70, 90, 130], pared: "rgba(10, 25, 60, 0.25)" },
    { id: "luna",   nombre: "Ventana con luna", precio: 40, luz: [120, 85, 45], ventana: true },
  ] },
};

// Lo que lleva puesto Jeremias (y la mesa y la sala)
function aspecto() {
  stats.aspecto = Object.assign({ sombrero: "marron", panuelo: "rojo", adorno: "nada", mesa: "verde", sala: "sotano" }, stats.aspecto || {});
  return stats.aspecto;
}
const cosaDe = (tipo) => CATALOGO[tipo].cosas.find((c) => c.id === aspecto()[tipo]) || CATALOGO[tipo].cosas[0];
const tieneCosa = (tipo, id) => CATALOGO[tipo].cosas.find((c) => c.id === id).precio === 0 || !!(stats.compras || {})[tipo + ":" + id];

// Colores con los que se dibuja al rival. Normalmente Jeremias con su ropa; algunos modos ponen otro personaje.
function ropaActual() {
  if (typeof rivalActual === "function" && rivalActual()) return rivalActual().ropa;
  const som = cosaDe("sombrero");
  return { copa: som.copa, ala: som.ala, panuelo: cosaDe("panuelo").color, abrigo: "#2b1f17", adorno: cosaDe("adorno").id, paja: true };
}

// ---------- LA BOLSA ----------
let avisoBolsa = null;   // { n, t }: "+5 fichas" que sube en el menu
function ganarBolsa(n) {
  stats.bolsa = (stats.bolsa || 0) + n;
  stats.bolsaTotal = (stats.bolsaTotal || 0) + n;
  guardarStats();
  avisoBolsa = { n, t: tiempoTotal };
  if (stats.bolsa >= 100) conseguirLogro("rico");
}
// Al acabar una partida que cuenta: lo que ganas para la bolsa
function premioBolsa(gano) {
  if (!partida) return;
  const n = gano ? 3 + Math.max(0, partida.fichas.j) : 1;
  ganarBolsa(n);
}

// ---------- PANEL DEL BAUL (en el menu) ----------
let pestanaBaul = "sombrero";
function dibujarBaul() {
  const h = hojaPapel("EL BAÚL");
  texto(`Tu bolsa: ${stats.bolsa || 0} fichas`, W / 2, h.y + 52 * s, 15 * s, "#7a5a10");
  // Pestanas
  const pest = Object.keys(CATALOGO).map((k) => ({ t: CATALOGO[k].nombre, w: (vertical ? 96 : 112) * s, accion: () => { pestanaBaul = k; }, activo: pestanaBaul !== k }));
  const nFilas = filaBotones(pest, h.y + 70 * s, 30 * s, 6 * s);
  // Lista de cosas de la pestana
  const tipo = pestanaBaul, puesto = aspecto()[tipo];
  const alto = (vertical ? 50 : 46) * s;
  let y = h.y + 70 * s + nFilas * 36 * s + 10 * s;
  for (const c of CATALOGO[tipo].cosas) {
    const tiene = tieneCosa(tipo, c.id), usando = puesto === c.id;
    ctx.fillStyle = usando ? "rgba(217, 178, 106, 0.35)" : "rgba(0, 0, 0, 0.06)";
    ctx.beginPath(); ctx.roundRect(h.x + 14 * s, y, h.ancho - 28 * s, alto, 6 * s); ctx.fill();
    muestraBaul(tipo, c, h.x + 36 * s, y + alto / 2);
    texto(c.nombre, h.x + 62 * s, y + alto / 2, (vertical ? 14 : 16) * s, "#2b1d10", "left", true, h.ancho - 230 * s);
    const bx = h.x + h.ancho - 150 * s, by = y + 7 * s, bw = 130 * s, bh = alto - 14 * s;
    if (usando) texto("Puesto", bx + bw / 2, y + alto / 2, 14 * s, "#2f5d34");
    else if (tiene) boton("Ponérselo", bx, by, bw, bh, () => { aspecto()[tipo] = c.id; guardarStats(); });
    else boton(`Comprar (${c.precio})`, bx, by, bw, bh, () => comprarBaul(tipo, c), (stats.bolsa || 0) >= c.precio);
    y += alto + 6 * s;
  }
  textoLargo("Ganas fichas para la bolsa al terminar cada partida: 3 + las que te queden si ganas, 1 si pierdes.", W / 2, h.y + h.alto - (vertical ? 70 : 46) * s, h.ancho - 40 * s, 12.5 * s, "#5a4530", "center");
  texto(`${toca(true)} fuera para cerrar`, W / 2, h.y + h.alto - 14 * s, 12 * s, "#6a5030", "center", false);
}
function comprarBaul(tipo, c) {
  if ((stats.bolsa || 0) < c.precio) return;
  stats.bolsa -= c.precio;
  if (!stats.compras) stats.compras = {};
  stats.compras[tipo + ":" + c.id] = true;
  aspecto()[tipo] = c.id;   // te lo pones nada mas comprarlo
  guardarStats();
  sonido("moneda");
  conseguirLogro("presumido");
}
// Muestra pequena de cada cosa (un circulo de color, o el dibujo del adorno)
function muestraBaul(tipo, c, x, y) {
  const color = c.copa || c.color || (c.luz ? `rgb(${c.luz.join(",")})` : null);
  if (tipo === "adorno") { if (c.id !== "nada") dibujarAdorno(c.id, x, y + 6 * s, null, 0.8); return; }
  ctx.fillStyle = color || "#888";
  ctx.beginPath(); ctx.arc(x, y, 12 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 1.5 * s; ctx.stroke();
  if (c.ventana) { ctx.fillStyle = "#f3ecd0"; ctx.beginPath(); ctx.arc(x + 3 * s, y - 2 * s, 5 * s, 0, Math.PI * 2); ctx.fill(); }
}

// ---------- DIBUJOS DE LA ROPA Y LA SALA ----------
// Adornos: "x, by" es el centro de la cinta del sombrero (para la pluma y la flor); "pecho" donde va la estrella
function dibujarAdorno(id, x, by, pecho, k = 1) {
  const e = s * k;
  if (id === "pluma") {
    ctx.save(); ctx.translate(x + (pecho ? 20 * e : 0), by - 8 * e); ctx.rotate(-0.5);
    ctx.fillStyle = "#e9e2cf";
    ctx.beginPath(); ctx.ellipse(0, -16 * e, 5 * e, 18 * e, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a7a60"; ctx.lineWidth = 1.2 * e; ctx.beginPath(); ctx.moveTo(0, 2 * e); ctx.lineTo(0, -32 * e); ctx.stroke();
    ctx.restore();
  }
  if (id === "flor") {
    const fx = x - (pecho ? 18 * e : 0), fy = by - 7 * e;
    ctx.fillStyle = "#c0392b";
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 4.5 * e, fy + Math.sin(a) * 4.5 * e, 3.6 * e, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#f1c40f"; ctx.beginPath(); ctx.arc(fx, fy, 2.6 * e, 0, Math.PI * 2); ctx.fill();
  }
  if (id === "estrella") {
    const sx = pecho ? pecho.x : x, sy = pecho ? pecho.y : by - 6 * e;
    ctx.fillStyle = "#d9b44a";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = (i % 2 ? 4 : 10) * e; ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a6a1a"; ctx.beginPath(); ctx.arc(sx, sy, 2.4 * e, 0, Math.PI * 2); ctx.fill();
  }
}
// La luz de la sala (color del brillo de la lampara)
const luzSala = () => cosaDe("sala").luz;
// Cosas de la sala que se dibujan encima de la pared: papel pintado y ventana con luna
function dibujarSalaExtra(luz) {
  const sala = cosaDe("sala");
  if (sala.pared) { ctx.fillStyle = sala.pared; ctx.fillRect(0, 0, W, mesaY()); }
  if (sala.ventana) {
    const vw = 70 * s, vh = 84 * s, vx = vertical ? W * 0.06 : W * 0.04, vy = vertical ? mesaY() - 330 * s : H * 0.3;
    ctx.fillStyle = "#0d1626"; ctx.fillRect(vx, vy, vw, vh);
    const brillo = ctx.createRadialGradient(vx + vw * 0.6, vy + vh * 0.35, 2, vx + vw * 0.6, vy + vh * 0.35, vw * 0.6);
    brillo.addColorStop(0, `rgba(230, 230, 200, ${0.5 * luz})`); brillo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = brillo; ctx.fillRect(vx, vy, vw, vh);
    ctx.fillStyle = "#f3ecd0"; ctx.beginPath(); ctx.arc(vx + vw * 0.6, vy + vh * 0.35, 11 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0d1626"; ctx.beginPath(); ctx.arc(vx + vw * 0.6 + 5 * s, vy + vh * 0.35 - 3 * s, 10 * s, 0, Math.PI * 2); ctx.fill();   // luna menguante
    ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 5 * s; ctx.strokeRect(vx, vy, vw, vh);
    ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(vx + vw / 2, vy); ctx.lineTo(vx + vw / 2, vy + vh); ctx.moveTo(vx, vy + vh / 2); ctx.lineTo(vx + vw, vy + vh / 2); ctx.stroke();
  }
}
// Colores del tapete
const colorTapete = (luz) => { const m = cosaDe("mesa"); return luz < 1 ? m.oscuro : m.color; };
// "+5 fichas para tu bolsa": sube y se desvanece abajo a la izquierda
function dibujarAvisoBolsa() {
  if (!avisoBolsa) return;
  const k = (tiempoTotal - avisoBolsa.t) / 3.5;
  if (k > 1) { avisoBolsa = null; return; }
  ctx.globalAlpha = Math.min(1, (1 - k) * 2.5);
  dibujarFichas(1, 30 * s, H - 200 * s - k * 30 * s, 12 * s);
  texto(`+${avisoBolsa.n} para tu bolsa`, 50 * s, H - 204 * s - k * 30 * s, 15 * s, "#ffd36b", "left");
  ctx.globalAlpha = 1;
}
