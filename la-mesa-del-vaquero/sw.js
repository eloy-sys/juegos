// "Service worker": un ayudante que el navegador guarda aparte. Permite instalar el juego
// como app y jugar sin internet. Estrategia: primero intenta descargar lo nuevo de internet
// (asi siempre tienes la ultima version) y, si no hay conexion, usa la copia guardada.
const CACHE = "ultimo-trago";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((respuesta) => {
        const copia = respuesta.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));   // guarda la copia para cuando no haya internet
        return respuesta;
      })
      .catch(() => caches.match(e.request))
  );
});
