// =====================================================================
//  GUARDAR LA PARTIDA EN CURSO
//  Cada dispositivo guarda en su navegador (localStorage) la partida que estas jugando.
//  Si cierras la pestana, recargas o el juego se actualiza, en el menu sale CONTINUAR.
//  Se guarda al empezar cada mano: si te vas a mitad de una mano, esa mano vuelve a empezar
//  (lo que iba a pasar "dentro de un rato" vive en la memoria y no se puede guardar).
// =====================================================================
const CLAVE_GUARDADO = "vaquero_partida";
let tocadoReiniciar = -99;   // cuando tocaste "Reiniciar" (hay que tocar dos veces, por si acaso)

function guardarPartida() {
  if (trailer || !partida || partida.terminada) return;
  try {
    localStorage.setItem(CLAVE_GUARDADO, JSON.stringify({ partida, dificultad, historia, modo, derrotasVaquero, revancha, fecha: Date.now() }));
  } catch (e) {}
}

function borrarPartidaGuardada() {
  if (trailer) return;   // el trailer no toca tu partida guardada
  try { localStorage.removeItem(CLAVE_GUARDADO); } catch (e) {}
}

// Devuelve la partida guardada (o null si no hay o esta rota)
function partidaGuardada() {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE_GUARDADO) || "null");
    return g && g.partida && JUEGOS[g.partida.juego] ? g : null;
  } catch (e) { return null; }
}

// Los "relojes" guardados (t, giroT...) eran de la sesion anterior: los ponemos a "hace mucho"
function pararRelojes(o) {
  if (!o || typeof o !== "object") return;
  for (const k of Object.keys(o)) {
    if (typeof o[k] === "number" && (k === "t" || /T$/.test(k))) o[k] = -99;
    else if (typeof o[k] === "object") pararRelojes(o[k]);
  }
}

function continuarPartida() {
  const g = partidaGuardada();
  if (!g) return;
  try {
    panel = null;
    empezarJuego();
    partida = g.partida;
    dificultad = g.dificultad || "normal";
    historia = g.historia || null;
    modo = g.modo || null;
    derrotasVaquero = g.derrotasVaquero || 0;
    revancha = !!g.revancha;
    pararRelojes(partida);
    pararRelojes(modo);
    partida.trampa = null;
    partida.tic = null;
    partida.fase = "moneda";            // mesa vacia (como al empezar) hasta que se reparte la mano de nuevo
    partida.moneda = { t: 1e9, gana: partida.empieza };   // ...pero sin volver a tirar la moneda
    cambiarEscena("mesa");
    const sub = historia ? `Noche ${historia.noche + 1}` : modo && modo.tipo === "noche6" ? "Noche 6" : `Dificultad: ${DIFICULTADES[dificultad].nombre}`;
    cartelMesa = { t: tiempoTotal + 0.3, arriba: "CONTINÚAS", nombre: JUEGOS[partida.juego].nombre.toUpperCase(), abajo: sub };
    despues(0.3, () => sonido("golpe"));
    despues(3, empezarMano);
  } catch (e) {
    borrarPartidaGuardada();   // si estaba rota, fuera
    volverAlMenu();
  }
}

// En el menu: CONTINUAR (grande) y Reiniciar (pequeno, hay que tocarlo dos veces)
function dibujarBotonesGuardado(x, y, ancho, alto) {
  const g = partidaGuardada();
  if (!g || trailer) return false;
  const sub = `${JUEGOS[g.partida.juego].nombre} · ♥ ${g.partida.vidas.j} vs ${g.partida.vidas.v}`;
  const anchoR = Math.min(120 * s, ancho * 0.38), hueco = 8 * s;
  boton("CONTINUAR", x, y, ancho - anchoR - hueco, alto, continuarPartida, true, sub);
  const seguro = tiempoTotal - tocadoReiniciar < 3;
  boton(seguro ? "¿Seguro?" : "Reiniciar", x + ancho - anchoR, y, anchoR, alto, () => {
    if (seguro) { borrarPartidaGuardada(); tocadoReiniciar = -99; }
    else tocadoReiniciar = tiempoTotal;
  });
  return true;
}
