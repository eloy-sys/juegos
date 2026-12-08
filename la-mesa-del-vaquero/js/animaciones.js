// =====================================================================
//  ANIMACIONES PEQUENAS DE LA MESA
//  - Polvo flotando en la luz de la lampara (y la lampara se mueve con los golpes)
//  - El vaso de whisky que Jeremias te desliza por la mesa
//  - La carta que se le cae de la manga, a camara lenta, cuando le pillas
//  - Jeremias baraja entre mano y mano
// =====================================================================
let vasoWhisky = -99;    // cuando te sirvio el whisky
let cartaManga = -99;    // cuando le pillaste la trampa

// Motas de polvo dentro del cono de luz: cada una sube y baja despacio, como en las peliculas del Oeste
function dibujarPolvoLuz(lx, ly, luz) {
  const n = 22;
  for (let i = 0; i < n; i++) {
    // Cada mota tiene su "semilla" (i) para que se mueva distinta, sin guardar nada
    const a = (i * 0.618) % 1, b = (i * 0.377) % 1;
    const prof = 0.15 + ((tiempoTotal * (0.012 + b * 0.02) + a) % 1) * 0.6;   // cuanto ha bajado por el cono (0 arriba)
    const y = mezcla(ly, H * 0.9, prof);
    const ancho = mezcla(20 * s, W * 0.35, prof);
    const x = lx + (a - 0.5) * 2 * ancho + Math.sin(tiempoTotal * (0.5 + b) + i) * 12 * s;
    const brillo = (0.18 + 0.25 * Math.abs(Math.sin(tiempoTotal * (0.7 + a) + i))) * luz;
    ctx.fillStyle = `rgba(255, 235, 190, ${brillo})`;
    ctx.beginPath(); ctx.arc(x, y, (0.8 + b * 1.4) * s, 0, Math.PI * 2); ctx.fill();
  }
}
// Cuanto se balancea la lampara: un poco siempre, y mucho justo despues de un golpe en la mesa
function balanceoLampara() {
  const ultimo = Math.max(golpeMesa, golpe ? golpe.t : -99);
  const k = Math.max(0, 1 - (tiempoTotal - ultimo) / 1.6);
  return Math.sin(tiempoTotal * 1.2) * 0.12 + Math.sin((tiempoTotal - ultimo) * 7) * 0.3 * k;
}

// Se dibuja encima de la mesa, despues de las cartas
function dibujarAnimacionesMesa() {
  const yT = mesaY();
  // El vaso de whisky: sale de su lado y resbala hasta el tuyo
  const tv = tiempoTotal - vasoWhisky;
  if (tv >= 0 && tv < 3.2) {
    const k = suave(entre(tv / 0.9, 0, 1));
    const x = mezcla(W / 2 + 70 * s, W / 2 - (vertical ? 110 : 190) * s, k);
    const y = mezcla(yT + 14 * s, yT + (vertical ? 190 : 120) * s, k);
    const esc = mezcla(0.6, 1.1, k);
    ctx.globalAlpha = 1 - entre((tv - 2.6) / 0.6, 0, 1);
    dibujarVaso(x, y, esc, k < 1 ? Math.sin(tv * 30) * 0.05 : 0);
    ctx.globalAlpha = 1;
  }
  // La carta de la manga: cae dando vueltas, muy despacio, hasta la mesa
  const tm = tiempoTotal - cartaManga;
  if (tm >= 0 && tm < 2.6) {
    const lento = entre(tm / 1.8, 0, 1);   // camara lenta: 1,8 segundos para caer
    ctx.fillStyle = `rgba(0,0,0,${0.35 * Math.sin(Math.min(1, tm / 2.6) * Math.PI)})`; ctx.fillRect(0, 0, W, H);   // todo se oscurece un poco
    const x = mezcla(W / 2 + 80 * s, W / 2 + 40 * s, lento), y = mezcla(yT - 70 * s, yT + 40 * s, lento * lento);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(lento * Math.PI * 2.5);
    carta({ tipo: "num", valor: 1, palo: "♠" }, -18 * s, -26 * s, 36 * s, 52 * s, Math.floor(lento * 5) % 2 === 0);
    ctx.restore();
    if (tm > 0.3 && tm < 2.2) texto("¡PILLADO!", W / 2, yT - 100 * s, 30 * s, "#ffcf7a");
  }
}
// Vaso de whisky: cristal, liquido dorado que se mueve un poco
function dibujarVaso(x, y, esc, ola) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(esc, esc);
  ctx.fillStyle = "rgba(200, 220, 230, 0.35)";
  ctx.beginPath(); ctx.moveTo(-12 * s, -26 * s); ctx.lineTo(12 * s, -26 * s); ctx.lineTo(10 * s, 0); ctx.lineTo(-10 * s, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(205, 140, 40, 0.85)";
  ctx.beginPath(); ctx.moveTo(-11 * s, -12 * s + ola * 40 * s); ctx.lineTo(11 * s, -12 * s - ola * 40 * s); ctx.lineTo(10 * s, 0); ctx.lineTo(-10 * s, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1.5 * s;
  ctx.beginPath(); ctx.moveTo(-8 * s, -22 * s); ctx.lineTo(-7 * s, -4 * s); ctx.stroke();
  ctx.restore();
}

// Entre mano y mano, en los juegos de cartas, Jeremias baraja (lo hace justo antes de repartir)
const JUEGOS_CON_BARAJA = ["veintiuno", "duelo", "mentiroso", "poker"];
function barajarEntreManos() {
  const p = partida;
  if (p && JUEGOS_CON_BARAJA.includes(p.juego) && !p.terminada) despues(0.7, () => { if (!animVaquero) empezarAnim("barajar"); });
}
