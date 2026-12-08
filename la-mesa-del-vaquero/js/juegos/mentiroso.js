// =====================================================================
//  JUEGO 4: EL MENTIROSO (se desbloquea al ver los 3 finales)
// =====================================================================
// Cada uno tiene 5 cartas (As a 10). Quien "declara" pone una carta boca abajo y dice cuanto vale.
// Puede decir la verdad... o mentir. El otro decide: "Te creo" o "¡Mentira!".
const cartaMentiroso = () => ({ tipo: "num", valor: 1 + Math.floor(Math.random() * 10), palo: azar(PALOS) });
const nombreValor = (n) => (n === 1 ? "un As" : `un ${n}`);
const premioMentiroso = (n) => (n >= 6 ? 2 : 1);   // decir un numero alto da mas fichas (y es mas sospechoso)

function manoMentiroso() {
  const p = partida;
  if (!p.manos || p.manos.j.length === 0 || p.manos.v.length === 0) {
    p.manos = { j: [], v: [] };
    for (let i = 0; i < 5; i++) {
      p.manos.j.push(marcar(cartaMentiroso(), "mazo", i * 0.15));
      p.manos.v.push(marcar(cartaMentiroso(), "mazo", i * 0.15 + 0.07));
    }
    sonido("carta");
  }
  if (!p.memoria) p.memoria = { vistas: 0, mentiras: 0 };   // lo que el vaquero recuerda de tus mentiras
  p.cartaDecl = null;
  p.valorDicho = null;
  p.tic = null;
  p.declara = p.empieza;
  p.empieza = otro(p.empieza);
  if (p.declara === "j") p.fase = "elegirCarta";
  else { p.fase = "vaqueroDeclara"; despues(PAUSA_VAQUERO, vaqueroDeclara); }
}

// Tu turno de declarar: primero eliges carta, luego dices un numero
function elegirMentiroso(idx) {
  if (!enJuego() || partida.fase !== "elegirCarta") return;
  const p = partida;
  p.cartaDecl = marcar(p.manos.j.splice(idx, 1)[0], "manoJ");
  sonido("carta");
  p.fase = "decir";
}
function decirMentiroso(n) {
  if (!enJuego() || partida.fase !== "decir") return;
  const p = partida;
  p.valorDicho = n;
  p.fase = "vaqueroPiensa";
  avisar(`Dices que es ${nombreValor(n)}. El vaquero te mira...`);
  despues(PAUSA_VAQUERO + 0.4, vaqueroResponde);
}

// El vaquero decide si te cree
function vaqueroResponde() {
  const p = partida;
  if (!enJuego() || p.fase !== "vaqueroPiensa") return;
  const n = p.valorDicho;
  let prob = n >= 8 ? 0.55 : n >= 6 ? 0.42 : 0.15;                         // los numeros altos huelen a mentira (y el 6 tambien: es la mentira tipica)
  if (p.memoria.vistas > 0) prob += 0.3 * (p.memoria.mentiras / p.memoria.vistas);   // si le has mentido antes, desconfia mas
  if (dificultad === "pesadilla") prob += 0.1;
  const acusa = seDespista() ? Math.random() < 0.5 : Math.random() < prob;
  if (acusa) { comentar(azar(["¡Mentira!", "Eso no te lo crees ni tú.", "Enséñamela."])); despues(0.8, () => destaparMentiroso("v")); }
  else { comentar(azar(["Te creo... por esta vez.", "Hm. Vale.", "Si tú lo dices."])); creerMentiroso(); }
}

// Le toca declarar al vaquero
function vaqueroDeclara() {
  const p = partida;
  if (!enJuego() || p.fase !== "vaqueroDeclara") return;
  const mano = p.manos.v;
  // Juega su carta mas alta, como un buen jugador (salvo si se despista)
  const idx = seDespista() ? Math.floor(Math.random() * mano.length) : mano.indexOf(mano.reduce((a, b) => (b.valor > a.valor ? b : a)));
  const c = mano[idx];
  let dice = c.valor;
  // Si su carta es mala, a veces miente diciendo un numero alto
  const ganasDeMentir = dificultad === "facil" ? 0.65 : 0.5;
  if (c.valor < 7 && Math.random() < ganasDeMentir) dice = 7 + Math.floor(Math.random() * 3);
  p.cartaDecl = marcar(mano.splice(idx, 1)[0], "manoV");
  p.valorDicho = dice;
  // TIC: cuando miente se pone nervioso (en Normal no siempre se le nota; en Pesadilla nunca)
  const miente = dice !== c.valor;
  const seLeNota = dificultad === "facil" ? 0.9 : dificultad === "normal" ? 0.7 : 0;
  p.tic = (miente && Math.random() < seLeNota) || (!miente && Math.random() < 0.08) ? "nervioso" : null;
  sonido("carta");
  comentar(`Es ${nombreValor(dice)}. Palabra de Cuervo.`);
  p.fase = "creer";
}

// "Te creo": quien declaro cobra, y la carta no se ensena
function creerMentiroso() {
  const p = partida;
  if (!enJuego()) return;
  p.fase = "fin";
  p.tic = null;
  const n = premioMentiroso(p.valorDicho);
  const quien = p.declara;
  perderFichas(otro(quien), n, quien === "j" ? `Te cree. Cobras ${n} ficha${n > 1 ? "s" : ""}.` : `Le crees. Le pagas ${n} ficha${n > 1 ? "s" : ""}.`);
  p.cartaDecl = null;
  siguienteMano();
}

// "¡Mentira!": se da la vuelta a la carta. Si mintio, paga el mentiroso; si no, paga quien acuso.
function destaparMentiroso(acusa) {
  const p = partida;
  if (!enJuego()) return;
  p.fase = "fin";
  p.tic = null;
  p.reveladoEn = tiempoTotal;
  sonido("carta");
  const declara = p.declara;
  const mintio = p.cartaDecl.valor !== p.valorDicho;
  if (declara === "j") { p.memoria.vistas++; if (mintio) p.memoria.mentiras++; }
  const real = `Era ${nombreValor(p.cartaDecl.valor)}`;
  if (mintio) {
    if (declara === "v") {
      stats.mentirasPilladas = (stats.mentirasPilladas || 0) + 1; guardarStats();
      if (stats.mentirasPilladas >= 3) conseguirLogro("mentiras");
    }
    pagarMano(declara, 2, `${real}: ${declara === "j" ? "¡te pilla mintiendo! Pagas 2." : "¡le pillas mintiendo! Te paga 2."}`);
    reaccionar(acusa);
  } else {
    pagarMano(acusa, 2, `${real}: ${acusa === "j" ? "decía la verdad. Pagas 2." : "¡decías la verdad! El vaquero te paga 2."}`);
    reaccionar(declara);
  }
  siguienteMano();
}

