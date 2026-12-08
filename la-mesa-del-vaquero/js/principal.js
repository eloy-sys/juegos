// ---------- BUCLE PRINCIPAL ----------
let ultimoMomento = performance.now();
function bucle(ahora) {
  const dt = Math.min(0.05, (ahora - ultimoMomento) / 1000);
  ultimoMomento = ahora;
  actualizar(dt);
  dibujar();
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);

// Registrar el "service worker" (sirve para instalarlo como app y jugar sin internet).
// Solo funciona en una web de verdad (https o localhost), no abriendo el archivo con doble clic.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
