// =====================================================================
//  EL TAMBOR (juego secreto, v0.19)
//  Un revolver con varias balas: unas de verdad y otras de fogueo (no hacen nada).
//  Al empezar cada ronda, Jeremias ensena cuantas hay de cada y gira el tambor.
//  En tu turno apuntas: a Jeremias o a ti.
//   - Si aciertas a Jeremias con una de verdad, pierde una vida. Si era de fogueo, le toca a el.
//   - Si te apuntas a ti y era de fogueo, ¡vuelves a tirar! Si era de verdad, pierdes una vida.
//  Objetos (cada ronda os dan 2 a cada uno):
//   - Lupa: ves si la siguiente bala es de verdad o de fogueo.
//   - Whisky: recuperas una vida.
//   - Moneda: sacas la siguiente bala sin disparar (y ves cual era).
//  Sin sangre: un fogonazo y la pantalla a negro, como el resto del juego.
// =====================================================================
const OBJETOS_TAMBOR = {
  lupa:   { nombre: "Lupa",   desc: "Mira si la siguiente bala es de verdad." },
  whisky: { nombre: "Whisky", desc: "Recuperas una vida." },
  moneda: { nombre: "Moneda", desc: "Sacas la siguiente bala sin disparar." },
};
function manoTambor() {
  const p = partida;
  const total = 2 + Math.floor(Math.random() * 5);                 // de 2 a 6 balas
  const reales = 1 + Math.floor(Math.random() * (total - 1));      // al menos una de cada
  p.balas = barajar([...Array(reales).fill(true), ...Array(total - reales).fill(false)]);
  p.quedan = { reales, fogueo: total - reales };
  p.vista = { j: null, v: null };   // lo que cada uno sabe de la siguiente bala (lupa)
  if (!p.obj) p.obj = { j: [], v: [] };
  for (const q of ["j", "v"]) for (let i = 0; i < 2; i++) if (p.obj[q].length < 4) p.obj[q].push(azar(Object.keys(OBJETOS_TAMBOR)));
  p.apunta = null; p.disparo = null;
  p.turno = p.empieza; p.empieza = otro(p.empieza);
  avisar(`Jeremías carga ${reales} de verdad y ${total - reales} de fogueo... y gira el tambor.`);
  sonido("carta");
  despues(1.4, turnoTambor);
}
function turnoTambor() {
  const p = partida;
  if (!enJuego()) return;
  if (!p.balas.length) { p.fase = "recarga"; despues(1.2, manoTambor); return; }
  if (p.turno === "j") p.fase = "tuTurno";
  else { p.fase = "suTurno"; despues(PAUSA_VAQUERO + 0.6, vaqueroTambor); }
}
function usarObjetoTambor(quien, obj) {
  const p = partida;
  const i = p.obj[quien].indexOf(obj);
  if (i < 0 || !p.balas.length) return;
  p.obj[quien].splice(i, 1);
  const nombre = quien === "j" ? "Usas" : "Jeremías usa";
  if (obj === "lupa") {
    p.vista[quien] = p.balas[0];
    avisar(quien === "j" ? `La lupa: la siguiente es ${p.balas[0] ? "¡DE VERDAD!" : "de fogueo"}.` : "Jeremías mira el tambor con la lupa... y sonríe.");
  }
  if (obj === "whisky") {
    p.vidas[quien] = Math.min(p.vidasMax[quien], p.vidas[quien] + 1);
    sonido("trago");
    avisar(`${nombre} el whisky: +1 vida.`);
  }
  if (obj === "moneda") {
    const b = p.balas.shift();
    if (b) p.quedan.reales--; else p.quedan.fogueo--;
    p.vista = { j: null, v: null };
    sonido("moneda");
    avisar(`${nombre} la moneda: sale una bala ${b ? "DE VERDAD" : "de fogueo"} sin disparar.`);
    if (!p.balas.length) { p.fase = "recarga"; despues(1.4, manoTambor); }
  }
}
// quien dispara, y a quien apunta
function dispararTambor(quien, a) {
  const p = partida;
  if (!enJuego() || !p.balas.length) return;
  const real = p.balas.shift();
  if (real) p.quedan.reales--; else p.quedan.fogueo--;
  p.vista = { j: null, v: null };
  p.fase = "disparo";
  p.apunta = a;
  p.disparo = { t: tiempoTotal + 0.9, real, a };
  sonido("clac");
  despues(0.9, () => {
    if (!enJuego()) return;
    if (real) {
      sonido("bang"); vibrar(300);
      golpeMesa = tiempoTotal; polvoTecho = tiempoTotal;
      perderVida(a, a === "j" ? "¡BANG! Era de verdad. Pierdes una vida." : "¡BANG! Era de verdad. Jeremías pierde una vida.");
      if (a === "v") ponerGesto("furia");
    } else {
      sonido("boton");
      avisar(a === quien ? (quien === "j" ? "Clic. De fogueo... ¡vuelves a tirar!" : "Clic. De fogueo. Jeremías vuelve a tirar.") : "Clic. De fogueo.");
      if (a === "j" && quien === "v") ponerGesto("risa");
    }
    if (!enJuego()) return;
    // De fogueo contra ti mismo: repites. Si no, le toca al otro.
    if (!(a === quien && !real)) p.turno = otro(quien);
    despues(1.4, () => { if (!enJuego()) return; p.apunta = null; turnoTambor(); });
  });
}
// Lo que piensa Jeremias
function vaqueroTambor() {
  const p = partida;
  if (!enJuego() || p.fase !== "suTurno") return;
  const tiene = (o) => p.obj.v.includes(o);
  if (tiene("whisky") && p.vidas.v < p.vidasMax.v) { usarObjetoTambor("v", "whisky"); despues(1.2, vaqueroTambor); return; }
  if (p.vista.v === null && tiene("lupa") && p.balas.length > 1) { usarObjetoTambor("v", "lupa"); despues(1.4, vaqueroTambor); return; }
  const prob = p.vista.v !== null ? (p.vista.v ? 1 : 0) : p.quedan.reales / p.balas.length;
  if (p.vista.v === null && tiene("moneda") && prob > 0.4 && prob < 0.6) { usarObjetoTambor("v", "moneda"); despues(1.4, () => { if (p.fase === "suTurno") vaqueroTambor(); }); return; }
  let a = prob >= 0.5 ? "j" : "v";
  if (seDespista()) a = azar(["j", "v"]);
  comentar(a === "j" ? azar(["Esta es para ti.", "Je. Mírame a los ojos.", "Que la suerte decida."]) : azar(["Yo primero.", "No tengo miedo. Ya no.", "Veamos..."]));
  despues(0.8, () => dispararTambor("v", a));
}
// ---------- DIBUJO ----------
function dibujarRevolver(x, y, ang, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
  ctx.fillStyle = "#5a3a22"; ctx.beginPath(); ctx.moveTo(-34 * s, 4 * s); ctx.lineTo(-14 * s, 2 * s); ctx.lineTo(-10 * s, 26 * s); ctx.lineTo(-30 * s, 28 * s); ctx.closePath(); ctx.fill();   // culata
  ctx.fillStyle = "#4a4a4a"; ctx.fillRect(-16 * s, -8 * s, 70 * s, 9 * s);                                       // canon
  ctx.fillStyle = "#5c5c5c"; ctx.beginPath(); ctx.arc(-2 * s, -2 * s, 13 * s, 0, Math.PI * 2); ctx.fill();         // tambor
  ctx.fillStyle = "#222";
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + tiempoTotal * 0.2; ctx.beginPath(); ctx.arc(-2 * s + Math.cos(a) * 8 * s, -2 * s + Math.sin(a) * 8 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = "#333"; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.arc(-14 * s, 8 * s, 6 * s, 0, Math.PI); ctx.stroke();   // gatillo
  ctx.restore();
}
function dibujarMesaTambor(g) {
  const p = partida;
  // El revolver en el centro: apunta a quien le toca recibir (hacia arriba = Jeremias, hacia abajo = tu)
  const ang = p.apunta === "v" ? -Math.PI / 2 : p.apunta === "j" ? Math.PI / 2 : 0;
  dibujarRevolver(W / 2 - 14 * s, g.centroY + 10 * s, ang, 1.4);
  if (p.disparo && p.disparo.real) {   // fogonazo
    const d = tiempoTotal - p.disparo.t;
    if (d > 0 && d < 0.25) { ctx.fillStyle = `rgba(255, 245, 220, ${0.8 * (1 - d / 0.25)})`; ctx.fillRect(0, 0, W, H); }
    if (d >= 0.25 && d < 0.75) { ctx.fillStyle = `rgba(0, 0, 0, ${0.9 * (1 - (d - 0.25) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
  }
  // Balas que quedan (las rojas son de verdad, las grises de fogueo)
  if (p.quedan) {
    const n = p.quedan.reales + p.quedan.fogueo, x0 = W / 2 - (n * 18 * s) / 2;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i < p.quedan.reales ? "#c0392b" : "#8a8a8a";
      ctx.beginPath(); ctx.roundRect(x0 + i * 18 * s, g.yT + 22 * s, 9 * s, 20 * s, 4 * s); ctx.fill();
    }
    texto(`Quedan ${p.quedan.reales} de verdad y ${p.quedan.fogueo} de fogueo`, W / 2, g.yT + 58 * s, 14 * s, "#f3e3c0");
  }
  texto(`Objetos de Jeremías: ${p.obj && p.obj.v.length ? p.obj.v.map((o) => OBJETOS_TAMBOR[o].nombre).join(", ") : "ninguno"}`, W / 2, g.centroY + 74 * s, 13 * s, "#aaa");
  if (p.vista && p.vista.j !== null) texto(`La lupa dice: la siguiente es ${p.vista.j ? "DE VERDAD" : "de fogueo"}`, W / 2, g.filaBotonesY - 40 * s, 16 * s, p.vista.j ? "#ff6b4a" : "#9fd0ff");
  const miTurno = p.fase === "tuTurno";
  const bw = (vertical ? 190 : 230) * s;
  filaBotones([
    { t: "Apuntar a Jeremías", w: bw, accion: () => dispararTambor("j", "v"), activo: miTurno },
    { t: "Apuntarte a ti", w: bw, accion: () => dispararTambor("j", "j"), activo: miTurno },
  ], g.filaBotonesY, 46 * s, 12 * s);
  if (p.obj && p.obj.j.length) filaBotones(p.obj.j.map((o) => ({ t: OBJETOS_TAMBOR[o].nombre, w: 110 * s, accion: () => usarObjetoTambor("j", o), activo: miTurno })), g.filaBotonesY + 58 * s, 36 * s, 10 * s);
  texto(miTurno ? "Tu turno: si te apuntas a ti y es de fogueo, vuelves a tirar" : p.fase === "suTurno" ? "Jeremías piensa..." : "", W / 2, H - 22 * s, 15 * s, miTurno ? "#ffd36b" : "#aaa", "center", false, W * 0.94);
}
