// =====================================================================
//  EL TAMBOR (juego secreto; v0.21: tres tandas y nueve objetos)
//  Un revolver con varias balas: unas de verdad y otras de fogueo (no hacen nada).
//  - Al cargar, Jeremias ENSENA las balas un momento (cuantas de cada) y luego las mete y gira el tambor.
//    Despues ya no se ve cuantas quedan de cada: tienes que acordarte (los casquillos que salen si se ven).
//  - En tu turno apuntas: a Jeremias o a ti.
//      De verdad: quien recibe pierde una vida. De fogueo contra ti: ¡vuelves a tirar!
//      Cualquier otra cosa: le toca al otro.
//  - Tres TANDAS: 2 vidas sin objetos, 4 vidas con 2 objetos por carga, 5 vidas con 4 objetos por carga.
//    En la tercera, con 2 vidas o menos ya no hay cura que valga.
//    Si pierdes UNA tanda, pierdes la partida. Para ganar, hay que ganar las tres.
//  Sin sangre: un fogonazo y la pantalla a negro, como el resto del juego.
// =====================================================================
const TANDAS = [
  { vidas: 2, objetos: 0 },
  { vidas: 4, objetos: 2 },
  { vidas: 5, objetos: 4 },
];
const MAX_OBJETOS = 8;
const OBJETOS_TAMBOR = {
  lupa:    { nombre: "Lupa",       desc: "Miras la bala que toca ahora." },
  whisky:  { nombre: "Whisky",     desc: "Recuperas una vida." },
  sacudir: { nombre: "Sacudir",    desc: "Sacudes el revólver: sale la bala de ahora sin disparar." },
  lazo:    { nombre: "Lazo",       desc: "Atas al otro: pierde su próximo turno." },
  polvora: { nombre: "Pólvora",    desc: "El próximo disparo quita 2 vidas." },
  carta:   { nombre: "Carta",      desc: "Te dice cómo es UNA de las balas que vienen." },
  truco:   { nombre: "Truco",      desc: "Cambias la bala de ahora: de verdad ↔ de fogueo." },
  manolarga: { nombre: "Mano larga", desc: "Le robas un objeto al otro y lo usas ya." },
  elixir:  { nombre: "Elixir",     desc: "Medio a medio: +2 vidas o -1 vida." },
};
const quienNombre = (q) => (q === "j" ? "Tú" : "Jeremías");
const sinCura = (q) => partida.tanda === 3 && partida.vidas[q] <= 2;   // tercera tanda, a vida o muerte

// ---------- CARGAR EL REVOLVER ----------
function manoTambor() {
  const p = partida;
  if (!p.tanda) p.tanda = 1;
  if (!p.obj) p.obj = { j: [], v: [] };
  const total = 2 + Math.floor(Math.random() * 7);                  // de 2 a 8 balas
  const reales = Math.max(1, Math.min(total - 1, Math.round(total * (0.3 + Math.random() * 0.4))));
  p.balas = barajar([...Array(reales).fill(true), ...Array(total - reales).fill(false)]);
  p.quedan = { reales, fogueo: total - reales };          // lo que hay de verdad (el juego lo sabe)
  p.publico = { reales, fogueo: total - reales };         // lo que sabe todo el mundo (se ensena al cargar)
  p.gastadas = [];                                        // casquillos: las balas que ya han salido
  p.sacadas = 0;                                          // cuantas balas han salido en esta carga
  p.vista = { j: null, v: null };                         // lo que cada uno sabe de la bala de ahora
  p.futuro = { j: null, v: null };                        // la carta: { pos, valor }
  p.atado = { j: false, v: false };
  p.doble = false; p.robando = null;
  p.muestra = { t: tiempoTotal, reales, fogueo: total - reales };   // las balas en la mesa, a la vista
  const n = TANDAS[p.tanda - 1].objetos;
  let nuevos = 0;
  for (const q of ["j", "v"]) for (let i = 0; i < n; i++) if (p.obj[q].length < MAX_OBJETOS) { p.obj[q].push(azar(Object.keys(OBJETOS_TAMBOR))); if (q === "j") nuevos++; }
  p.apunta = null; p.disparo = null;
  p.turno = "j";   // cada carga empieza el forastero
  p.fase = "carga";
  avisar(`Jeremías enseña las balas: ${reales} de verdad y ${total - reales} de fogueo.${nuevos ? ` Te tocan ${nuevos} objetos.` : ""}`);
  sonido("carta");
  despues(2.6, () => { if (!enJuego()) return; sonido("clac"); avisar("...las mete en el tambor y lo gira."); });
  despues(3.8, turnoTambor);
}
function turnoTambor() {
  const p = partida;
  if (!enJuego() || p.fase === "tanda") return;
  if (!p.balas.length) { p.fase = "recarga"; despues(1.2, manoTambor); return; }
  if (p.turno === "j") p.fase = "tuTurno";
  else { p.fase = "suTurno"; despues(PAUSA_VAQUERO + 0.6, vaqueroTambor); }
}
// Sale la bala de ahora (disparada o sacudida). Todos ven el casquillo.
function sacarBala() {
  const p = partida;
  const b = p.balas.shift();
  if (b) p.quedan.reales--; else p.quedan.fogueo--;
  if (b) p.publico.reales = Math.max(0, p.publico.reales - 1); else p.publico.fogueo = Math.max(0, p.publico.fogueo - 1);
  p.gastadas.push(b);
  p.sacadas++;
  p.vista = { j: null, v: null };
  for (const q of ["j", "v"]) {   // si la carta hablaba de la que ahora toca, ya se sabe
    const f = p.futuro[q];
    if (f && f.pos === p.sacadas) { p.vista[q] = f.valor; p.futuro[q] = null; }
  }
  return b;
}
// Pasar el turno al otro... salvo que este atado
function pasarTurno(quien) {
  const p = partida, o = otro(quien);
  if (p.atado[o]) {
    p.atado[o] = false;
    p.turno = quien;
    avisar(o === "v" ? "Jeremías sigue atado con el lazo: pierde el turno. ¡Vuelves a tirar!" : "Sigues atado con el lazo: pierdes el turno.");
  } else p.turno = o;
}

// ---------- OBJETOS ----------
// Devuelve true si se ha podido usar
function usarObjetoTambor(quien, obj, robado = false) {
  const p = partida;
  if (!enJuego() || !p.balas.length) return false;
  if (!robado) {
    const i = p.obj[quien].indexOf(obj);
    if (i < 0) return false;
    if (!objetoSirve(quien, obj)) return false;
    p.obj[quien].splice(i, 1);
  }
  const yo = quien === "j", o = otro(quien);
  const usa = yo ? "Usas" : "Jeremías usa";
  sonido("boton");
  if (obj === "lupa") {
    p.vista[quien] = p.balas[0];
    avisar(yo ? `La lupa: la de ahora es ${p.balas[0] ? "¡DE VERDAD!" : "de fogueo"}.` : "Jeremías mira el tambor con la lupa... Hm.");
  }
  if (obj === "whisky") {
    if (sinCura(quien)) avisar(`${usa} el whisky... pero a estas alturas ya no cura nada.`);
    else { p.vidas[quien] = Math.min(p.vidasMax[quien], p.vidas[quien] + 1); sonido("trago"); avisar(`${usa} el whisky: +1 vida.`); }
  }
  if (obj === "sacudir") {
    const b = sacarBala();
    sonido("moneda");
    avisar(`${usa} Sacudir: sale una bala ${b ? "DE VERDAD" : "de fogueo"} sin disparar.`);
    if (!p.balas.length) { p.fase = "recarga"; despues(1.4, manoTambor); }
  }
  if (obj === "lazo") {
    p.atado[o] = true;
    avisar(yo ? "Le echas el lazo a Jeremías: pierde su próximo turno." : "Jeremías te echa el lazo: pierdes tu próximo turno.");
    if (!yo) ponerGesto("risa");
  }
  if (obj === "polvora") {
    p.doble = true;
    avisar(`${usa} pólvora negra: el próximo disparo quita 2 vidas.`);
  }
  if (obj === "carta") {
    if (p.balas.length < 2) { p.vista[quien] = p.balas[0]; avisar(yo ? `La carta: la de ahora es ${p.balas[0] ? "DE VERDAD" : "de fogueo"}.` : "Jeremías mira una carta... y la guarda."); }
    else {
      const k = 1 + Math.floor(Math.random() * (p.balas.length - 1));   // una de las que vienen (no la de ahora)
      p.futuro[quien] = { pos: p.sacadas + k, valor: p.balas[k] };
      avisar(yo ? `La carta: la ${k + 1}ª bala es ${p.balas[k] ? "DE VERDAD" : "de fogueo"}.` : "Jeremías mira una carta... y la guarda.");
    }
  }
  if (obj === "truco") {
    p.balas[0] = !p.balas[0];
    if (p.balas[0]) { p.quedan.reales++; p.quedan.fogueo--; } else { p.quedan.reales--; p.quedan.fogueo++; }
    if (p.vista[quien] !== null) p.vista[quien] = p.balas[0];
    p.vista[o] = null;
    avisar(yo ? `Truco: cambias la bala de ahora${p.vista.j !== null ? ` (ahora es ${p.balas[0] ? "DE VERDAD" : "de fogueo"})` : ""}.` : "Jeremías hace algo raro con el tambor...");
  }
  if (obj === "manolarga") {
    p.robando = quien;
    avisar(yo ? "Mano larga: elige qué objeto le robas a Jeremías." : "Jeremías alarga la mano hacia tus cosas...");
  }
  if (obj === "elixir") {
    if (Math.random() < 0.5) {
      if (sinCura(quien)) avisar(`${usa} el elixir... sabe a nada. A estas alturas no cura.`);
      else { p.vidas[quien] = Math.min(p.vidasMax[quien], p.vidas[quien] + 2); sonido("trago"); avisar(`${usa} el elixir: ¡+2 vidas!`); }
    } else herirTambor(quien, 1, `${usa} el elixir... era veneno. ${yo ? "Pierdes" : "Pierde"} una vida.`);
  }
  return true;
}
// ¿Tiene sentido usar ese objeto ahora? (si no, el boton sale apagado)
function objetoSirve(quien, obj) {
  const p = partida, o = otro(quien);
  if (obj === "lazo") return !p.atado[o];
  if (obj === "polvora") return !p.doble;
  if (obj === "manolarga") return p.obj[o].some((x) => x !== "manolarga");
  return true;
}
// Mano larga: roba un objeto del otro y lo usa en el momento
function robarObjeto(quien, obj) {
  const p = partida, o = otro(quien);
  const i = p.obj[o].indexOf(obj);
  if (i < 0 || obj === "manolarga" || !objetoSirve(quien, obj)) return;
  p.obj[o].splice(i, 1);
  p.robando = null;
  usarObjetoTambor(quien, obj, true);
}

// ---------- VIDAS Y TANDAS ----------
function herirTambor(a, d, texto) {
  const p = partida;
  p.vidas[a] = Math.max(0, p.vidas[a] - d);
  sonido("vida");
  golpe = { t: tiempoTotal, quien: a };
  avisar(texto);
  if (a === "j") vibrar(300);
  if (p.vidas[a] <= 0) { finTanda(otro(a)); return; }
  if (sinCura(a) && p.vidas[a] + d > 2) cartelMesa = { t: tiempoTotal + 1, arriba: quienNombre(a).toUpperCase(), nombre: "A VIDA O MUERTE", abajo: "Ya no hay whisky que cure" };
}
function finTanda(ganador) {
  const p = partida;
  esperas = [];
  if (ganador === "v") {   // pierdes una tanda: se acabo la partida
    p.vidas.j = 1;
    perderVida("j", "Te has quedado sin vidas. Se acabó.");
    return;
  }
  if (p.tanda >= TANDAS.length) {   // ganas la tercera: ¡ganas!
    p.vidas.v = 1;
    perderVida("v", "Jeremías se queda sin vidas. ¡Has ganado las tres tandas!");
    return;
  }
  // Siguiente tanda: mas vidas, objetos nuevos (los de antes se tiran)
  p.fase = "tanda";
  p.tanda++;
  const t = TANDAS[p.tanda - 1];
  p.vidas = { j: t.vidas, v: t.vidas }; p.vidasMax = { j: t.vidas, v: t.vidas };
  p.obj = { j: [], v: [] }; p.balas = []; p.gastadas = []; p.muestra = null;
  ponerGesto("furia");
  comentar(p.tanda === 2 ? "Hm. Eso solo era para calentar." : "Última tanda, forastero. Aquí ya no hay cura.");
  cartelMesa = { t: tiempoTotal + 0.6, arriba: "EL TAMBOR", nombre: `TANDA ${p.tanda}`, abajo: `${t.vidas} vidas · ${t.objetos} objetos por carga${p.tanda === 3 ? " · a 2 vidas, sin cura" : ""}` };
  despues(0.6, () => sonido("golpe"));
  despues(3.4, () => { if (enJuego()) manoTambor(); });
}

// ---------- DISPARAR ----------
// quien dispara, y a quien apunta
function dispararTambor(quien, a) {
  const p = partida;
  if (!enJuego() || !p.balas.length || p.robando) return;
  const dano = p.doble ? 2 : 1;
  p.doble = false;
  const real = sacarBala();
  p.fase = "disparo";
  p.apunta = a;
  p.disparo = { t: tiempoTotal + 0.9, real, a, dano };
  sonido("clac");
  despues(0.9, () => {
    if (!enJuego()) return;
    if (real) {
      sonido("bang");
      golpeMesa = tiempoTotal; polvoTecho = tiempoTotal;
      const quita = dano === 2 ? "DOS vidas" : "una vida";
      herirTambor(a, dano, a === "j" ? `¡BANG! Era de verdad. Pierdes ${quita}.` : `¡BANG! Era de verdad. Jeremías pierde ${quita}.`);
      if (a === "v") ponerGesto("furia");
      if (p.fase === "tanda" || !enJuego()) return;
    } else {
      sonido("boton");
      avisar(a === quien ? (quien === "j" ? "Clic. De fogueo... ¡vuelves a tirar!" : "Clic. De fogueo. Jeremías vuelve a tirar.") : "Clic. De fogueo.");
      if (a === "j" && quien === "v") ponerGesto("risa");
    }
    // De fogueo contra ti mismo: repites. Si no, le toca al otro.
    if (!(a === quien && !real)) pasarTurno(quien);
    despues(1.4, () => { if (!enJuego() || p.fase === "tanda") return; p.apunta = null; turnoTambor(); });
  });
}

// ---------- LO QUE PIENSA JEREMIAS ----------
function vaqueroTambor() {
  const p = partida;
  if (!enJuego() || p.fase !== "suTurno") return;
  const sigue = (t = 1.3) => despues(t, () => { if (enJuego() && p.fase === "suTurno") vaqueroTambor(); });
  const tiene = (o) => p.obj.v.includes(o) && objetoSirve("v", o);
  const usa = (o) => { usarObjetoTambor("v", o); sigue(); };
  // Mano larga: primero roba (y usa) lo que mas le conviene
  if (p.robando === "v") {
    const deseo = ["lupa", "whisky", "lazo", "polvora", "sacudir", "carta", "truco", "elixir"]
      .find((o) => p.obj.j.includes(o) && objetoSirve("v", o) && !(o === "whisky" && (p.vidas.v >= p.vidasMax.v || sinCura("v"))) && !(o === "lupa" && p.vista.v !== null));
    robarObjeto("v", deseo || p.obj.j.find((o) => o !== "manolarga"));
    sigue(); return;
  }
  const herido = p.vidas.v < p.vidasMax.v && !sinCura("v");
  if (tiene("whisky") && herido) return usa("whisky");
  if (tiene("elixir") && p.vidasMax.v - p.vidas.v >= 2 && p.vidas.v > 1 && !sinCura("v")) return usa("elixir");
  if (p.vista.v === null && p.balas.length > 1 && !tiene("lupa") && tiene("manolarga") && p.obj.j.includes("lupa")) return usa("manolarga");
  if (herido && !tiene("whisky") && tiene("manolarga") && p.obj.j.includes("whisky")) return usa("manolarga");
  if (p.vista.v === null && tiene("lupa")) return usa("lupa");
  if (p.vista.v === null && tiene("carta") && p.balas.length > 2 && Math.random() < 0.5) return usa("carta");
  // Lo que cree que es la bala de ahora
  const quedanPublico = p.publico.reales + p.publico.fogueo;
  let prob = p.vista.v !== null ? (p.vista.v ? 1 : 0) : quedanPublico ? p.publico.reales / quedanPublico : 0.5;
  if (p.balas.length === 1 && p.vista.v === null) prob = p.publico.reales > 0 ? 1 : 0;   // la ultima: se sabe por los casquillos
  if (prob === 0 && tiene("truco")) return usa("truco");   // de fogueo seguro: la convierte en buena... para el
  if (prob > 0.35 && prob < 0.65 && tiene("sacudir")) return usa("sacudir");
  if (prob >= 0.99 && tiene("polvora")) return usa("polvora");
  if (prob >= 0.5 && tiene("lazo") && p.balas.length > 1) return usa("lazo");
  let a = prob >= 0.5 ? "j" : "v";
  if (prob > 0.05 && prob < 0.95 && seDespista()) a = azar(["j", "v"]);
  comentar(a === "j" ? azar(["Esta es para ti.", "Je. Mírame a los ojos.", "Que la suerte decida.", "Quieto ahí."]) : azar(["Yo primero.", "No tengo miedo. Ya no.", "Veamos...", "Cien años... ¿qué es una bala más?"]));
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
function dibujarBala(x, y, real, k = 1) {
  ctx.fillStyle = real ? "#c0392b" : "#8a8a8a";
  ctx.beginPath(); ctx.roundRect(x, y, 9 * s * k, 20 * s * k, 4 * s * k); ctx.fill();
  ctx.fillStyle = "#c9a34a"; ctx.fillRect(x, y + 14 * s * k, 9 * s * k, 6 * s * k);   // culo de laton
}
function dibujarMesaTambor(g) {
  const p = partida;
  // El revolver en el centro: apunta a quien le toca recibir (hacia arriba = Jeremias, hacia abajo = tu)
  const ang = p.apunta === "v" ? -Math.PI / 2 : p.apunta === "j" ? Math.PI / 2 : 0;
  dibujarRevolver(W / 2 - 14 * s, g.centroY + 10 * s, ang, 1.4);
  if (p.disparo && p.disparo.real) {   // fogonazo y negro (sin sangre)
    const d = tiempoTotal - p.disparo.t;
    if (d > 0 && d < 0.25) { ctx.fillStyle = `rgba(255, 245, 220, ${0.8 * (1 - d / 0.25)})`; ctx.fillRect(0, 0, W, H); }
    if (d >= 0.25 && d < 0.75) { ctx.fillStyle = `rgba(0, 0, 0, ${0.9 * (1 - (d - 0.25) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
  }
  // Tanda
  if (p.tanda) texto(`TANDA ${p.tanda} de 3${sinCura("j") || sinCura("v") ? " · ¡A VIDA O MUERTE!" : ""}`, W / 2, g.yT + 14 * s, 14 * s, p.tanda === 3 ? "#ff8a6a" : "#d9b26a");
  // Al cargar: las balas a la vista (rojas de verdad, grises de fogueo). Luego solo se ve cuantas quedan.
  const mostrando = p.muestra && tiempoTotal - p.muestra.t < 3;
  if (mostrando) {
    const n = p.muestra.reales + p.muestra.fogueo, x0 = W / 2 - (n * 18 * s) / 2;
    for (let i = 0; i < n; i++) dibujarBala(x0 + i * 18 * s, g.yT + 26 * s, i < p.muestra.reales);
    texto(`${p.muestra.reales} de verdad · ${p.muestra.fogueo} de fogueo`, W / 2, g.yT + 62 * s, 15 * s, "#f3e3c0");
  } else if (p.balas && p.balas.length) {
    texto(`En el tambor: ${p.balas.length} ${p.balas.length === 1 ? "bala" : "balas"}${p.muestra ? ` (cargó ${p.muestra.reales} de verdad y ${p.muestra.fogueo} de fogueo)` : ""}`, W / 2, g.yT + 34 * s, 14 * s, "#f3e3c0", "center", false, W * 0.9);
  }
  // Casquillos: las que ya han salido (para que puedas contar)
  if (!mostrando && p.gastadas && p.gastadas.length) {
    const xc = W / 2 + 100 * s, yc = g.centroY + 14 * s;
    texto("Casquillos", xc + 30 * s, yc - 10 * s, 11 * s, "#aaa");
    p.gastadas.forEach((b, i) => dibujarBala(xc + (i % 6) * 12 * s, yc + Math.floor(i / 6) * 16 * s, b, 0.6));
  }
  // Lo que sabes tu
  const avisos = [];
  if (p.vista && p.vista.j !== null) avisos.push({ t: `La de ahora es ${p.vista.j ? "DE VERDAD" : "de fogueo"}`, c: p.vista.j ? "#ff6b4a" : "#9fd0ff" });
  if (p.futuro && p.futuro.j) avisos.push({ t: `La carta: la ${p.futuro.j.pos - p.sacadas + 1}ª es ${p.futuro.j.valor ? "DE VERDAD" : "de fogueo"}`, c: "#e8c46a" });
  if (p.doble) avisos.push({ t: "Pólvora: el próximo disparo quita 2 vidas", c: "#ffb050" });
  if (p.atado && p.atado.v) avisos.push({ t: "Jeremías está atado: pierde su próximo turno", c: "#d9b26a" });
  if (p.atado && p.atado.j) avisos.push({ t: "Estás atado: pierdes tu próximo turno", c: "#d9b26a" });
  avisos.forEach((a, i) => texto(a.t, W / 2, g.filaBotonesY - (24 + 20 * (avisos.length - 1 - i)) * s, 14 * s, a.c, "center", false, W * 0.94));

  const miTurno = p.fase === "tuTurno";
  const robo = miTurno && p.robando === "j";
  const bw = (vertical ? 170 : 230) * s;
  filaBotones([
    { t: "Apuntar a Jeremías", w: bw, accion: () => dispararTambor("j", "v"), activo: miTurno && !robo },
    { t: "Apuntarte a ti", w: bw, accion: () => dispararTambor("j", "j"), activo: miTurno && !robo },
  ], g.filaBotonesY, 46 * s, 12 * s);
  // Objetos: los tuyos (o los de Jeremias, si le estas robando con Mano larga)
  const lista = robo ? p.obj.v.filter((o) => o !== "manolarga") : (p.obj ? p.obj.j : []);
  const usar = (o) => (robo ? () => robarObjeto("j", o) : () => usarObjetoTambor("j", o));
  const activoObj = (o) => miTurno && objetoSirve("j", o);
  if (vertical) {
    if (lista.length) filaBotones(lista.map((o) => ({ t: (robo ? "Robar " : "") + OBJETOS_TAMBOR[o].nombre, w: 84 * s, accion: usar(o), activo: activoObj(o) })), g.filaBotonesY + 56 * s, 32 * s, 6 * s);
  } else {
    texto(robo ? "ROBAR A JEREMÍAS" : "TUS OBJETOS", 18 * s, 92 * s, 13 * s, robo ? "#ff8a6a" : "#d9b26a", "left");
    lista.forEach((o, i) => boton((robo ? "Robar: " : "") + OBJETOS_TAMBOR[o].nombre, 14 * s, 104 * s + i * 42 * s, 150 * s, 37 * s, usar(o), activoObj(o), OBJETOS_TAMBOR[o].desc));
  }
  // Objetos de Jeremias (a la derecha; en el movil, una linea)
  const suyos = p.obj ? p.obj.v : [];
  if (vertical) texto(`Jeremías: ${suyos.length ? suyos.map((o) => OBJETOS_TAMBOR[o].nombre).join(", ") : "sin objetos"}`, W / 2, g.centroY + 58 * s, 12 * s, "#aaa", "center", false, W * 0.94);
  else {
    texto("OBJETOS DE JEREMÍAS", W - 18 * s, 92 * s, 13 * s, "#aaa", "right");
    suyos.forEach((o, i) => texto(OBJETOS_TAMBOR[o].nombre, W - 18 * s, 116 * s + i * 22 * s, 14 * s, "#c8b89a", "right"));
  }
  // Ayuda: que hace el objeto que tienes debajo del raton (en el movil, abajo del todo)
  const msg = robo ? "Elige qué objeto le robas: lo usas al momento"
    : miTurno ? "Tu turno: si te apuntas a ti y es de fogueo, vuelves a tirar"
    : p.fase === "suTurno" ? "Jeremías piensa..." : p.fase === "tanda" ? "" : "";
  texto(msg, W / 2, H - 22 * s, 15 * s, miTurno ? "#ffd36b" : "#aaa", "center", false, W * 0.94);
}
