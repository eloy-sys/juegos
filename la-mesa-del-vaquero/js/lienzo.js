// ---------- LIENZO ----------
const canvas = document.getElementById("juego");
const ctx = canvas.getContext("2d");
let W, H, s;          // ancho, alto y escala (para que todo se vea bien en cualquier pantalla)
let vertical = false;  // ¿pantalla de pie (movil)? Entonces se usa el diseno en vertical
let pixeles = 1;       // pixeles reales por cada pixel de la pantalla (los moviles tienen 2 o 3: asi se ve nitido)
function ajustarTamano() {
  pixeles = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.round(W * pixeles);
  canvas.height = Math.round(H * pixeles);
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  vertical = H > W * 1.05;
  // El diseno de ordenador mide 1000 x 700; el vertical, 430 x 820. "s" agranda o encoge todo para que quepa.
  s = vertical ? Math.min(W / 430, H / 820) : Math.min(W / 1000, H / 700);
}
window.addEventListener("resize", ajustarTamano);
ajustarTamano();

// Donde esta el borde de la mesa (en vertical, mas arriba para dejar sitio a tus cartas y botones)
const mesaY = () => H * (vertical ? 0.44 : 0.56);
// Donde esta la puerta del fondo
function posPuerta() {
  const pw = 90 * s, ph = 210 * s;
  if (vertical) return { px: W - pw - 12 * s, py: mesaY() - 225 * s, pw, ph };
  return { px: W * 0.8, py: H * 0.2, pw, ph };
}
// Donde esta el cartel de SE BUSCA
const posCartel = () => (vertical ? { x: W * 0.04, y: mesaY() - 128 * s } : { x: W * 0.16, y: H * 0.13 });
// ¿Juegas en movil? (lo eliges al empezar)
const movil = () => stats.opciones.dispositivo === "movil";
const toca = (mayus) => (movil() ? (mayus ? "Toca" : "toca") : (mayus ? "Haz clic" : "clic"));

