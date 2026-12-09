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

// ---------- QUE NADA SE PIERDA ----------
// 1) Le pedimos al navegador que no borre nuestros datos aunque le falte espacio (sobre todo en movil y tablet)
let almacenPedido = false;
function pedirAlmacenFijo() {
  if (almacenPedido) return; almacenPedido = true;
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
}
addEventListener("pointerdown", pedirAlmacenFijo, { once: true });
// 2) Cada pocos segundos, si tu progreso ha cambiado, se guarda (por si algo se nos olvido guardar)
let ultimoGuardado = "", relojGuardado = 0;
function autoguardar(dt) {
  relojGuardado += dt;
  if (relojGuardado < 4 || trailer) return;
  relojGuardado = 0;
  try { const j = JSON.stringify(stats); if (j !== ultimoGuardado) { ultimoGuardado = j; guardarStats(); } } catch (e) {}
}
// 3) Al cerrar la pestana, cambiar de app o apagar la pantalla: se guarda todo en ese momento
function guardarAlSalir() { if (borrandoTodo) return; guardarStats(); guardarSecretos(); if (escena === "mesa") guardarPartida(); }
addEventListener("pagehide", guardarAlSalir);
document.addEventListener("visibilitychange", () => { if (document.hidden) guardarAlSalir(); });

// Borrar TODO lo de este dispositivo (Opciones → Borrar progreso). Las opciones (volumen, movil/ordenador...) se quedan.
let tocadoBorrarTodo = -99, borrandoTodo = false;
function borrarTodoElProgreso() {
  const opciones = stats.opciones;
  borrandoTodo = true;   // que nada vuelva a guardar lo viejo antes de recargar
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith("vaquero_")) localStorage.removeItem(k);
    localStorage.setItem("vaquero_stats", JSON.stringify({ opciones }));
  } catch (e) {}
  location.reload();   // empezar de cero, como el primer dia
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
