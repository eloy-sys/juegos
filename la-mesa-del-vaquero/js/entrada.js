// ---------- ENTRADA (raton y teclado) ----------
canvas.addEventListener("mousemove", (e) => { raton = { x: e.clientX, y: e.clientY }; });
// En el movil no hay raton "encima" de nada: guardamos donde tocaste para ensenar la ayuda un momento
let toque = null;   // { x, y, t }
canvas.addEventListener("click", (e) => {
  procesarClic(e);
  if (movil()) {
    toque = { x: e.clientX, y: e.clientY, t: tiempoTotal };
    raton = { x: -9999, y: -9999 };   // si no, el ultimo boton tocado se quedaria "iluminado"
  }
});
// Punto que cuenta como "raton encima" para las ayudas: el raton en ordenador, el ultimo toque en movil
function puntoAyuda() {
  if (!movil()) return raton;
  if (toque && tiempoTotal - toque.t < 2.5) return toque;
  return { x: -9999, y: -9999 };
}
function procesarClic(e) {
  iniciarAudio();
  apuntarAccion();   // para saber si tardas en jugar (y despertar a Jeremias si se ha dormido)
  raton = { x: e.clientX, y: e.clientY };
  if (trailer) { pararTrailer(); return; }   // tocar durante el trailer lo para
  // Las zonas se miran primero (asi el boton de sonido funciona siempre)
  for (let i = zonas.length - 1; i >= 0; i--) {
    const z = zonas[i];
    if (z.siempre && raton.x > z.x && raton.x < z.x + z.w && raton.y > z.y && raton.y < z.y + z.h) { z.accion(); return; }
  }
  if (escena === "menu" && !introMenuHecha) { terminarPresentacion(); return; }   // saltar la presentacion
  if (escena === "intro") { terminarIntro(); return; }
  if (verSalir) {   // con la pregunta de salir abierta, solo valen sus dos botones
    for (let i = zonas.length - 1; i >= 0; i--) {
      const z = zonas[i];
      if (z.salir && raton.x > z.x && raton.x < z.x + z.w && raton.y > z.y && raton.y < z.y + z.h) { sonido("boton"); z.accion(); return; }
    }
    return;
  }
  if (dialogo) { avanzarDialogo(); return; }
  for (let i = zonas.length - 1; i >= 0; i--) {
    const z = zonas[i];
    if (raton.x > z.x && raton.x < z.x + z.w && raton.y > z.y && raton.y < z.y + z.h) { sonido("boton"); z.accion(); return; }
  }
}
window.addEventListener("keydown", (e) => {
  iniciarAudio();
  apuntarAccion();
  if (e.key === "m" || e.key === "M") { silencio = !silencio; if (silencio) callarVoces(); return; }
  if (e.key === "f" || e.key === "F") { cambiarPantallaCompleta(); return; }
  if (e.key === "Escape") {   // Esc en la mesa: pregunta si quieres volver al menu (Esc otra vez = no)
    if (escena === "mesa") verSalir = !verSalir;
    else if (escena === "menu") panel = null;
    return;
  }
  if (e.key !== " " && e.key !== "Enter") return;
  e.preventDefault();
  if (escena === "intro") terminarIntro();
  else if (dialogo) avanzarDialogo();
  else if (escena === "menu" && !introMenuHecha) terminarPresentacion();
  else if (escena === "menu" && !panel) panel = "dificultad";   // JUGAR: primero eliges dificultad
});

function avanzarDialogo() {
  const d = dialogo;
  const frase = d.frases[d.i];
  // Sin voz: el primer clic termina de escribir la frase. Con voz: el clic salta directamente a la siguiente.
  if (d.letras < frase.length && !fraseConVoz()) { d.letras = frase.length; return; }
  callarVoces();
  d.i++;
  d.letras = 0;
  if (d.i >= d.frases.length) {
    dialogo = null;
    if (d.alTerminar) d.alTerminar();
  }
}

