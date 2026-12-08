// ---------- ESCENA FINAL: el vaquero coge el arma ----------
// Momentos clave (en segundos desde que empieza la escena)
const M = { agacha: 1.0, sube: 1.8, carga: 2.8, gira: 3.5, apunta: 4.3, disparo: 5.1, fin: 6.6 };

function actualizarMuerte() {
  const t = tiempoEscena;
  if (t >= M.carga && !sonidosMuerte.clac) { sonidosMuerte.clac = true; sonido("clac"); }
  if (t >= M.disparo && !sonidosMuerte.bang) { sonidosMuerte.bang = true; sonido("bang"); }
  if (t >= M.fin) { finTipo = "muerte"; cambiarEscena("fin"); }
}

