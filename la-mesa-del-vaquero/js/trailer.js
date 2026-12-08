// =====================================================================
//  TRÁILER
//  Un "vídeo" que se juega solo: el juego va cambiando de plano (como en una
//  pelicula) y un "jugador fantasma" pulsa botones al azar para que se vea vivo.
//  Se puede grabar a un archivo de video (.webm) con el boton "Grabar tráiler".
//  Mientras dura, NO se guarda nada: tus partidas, logros y fichas no cambian.
// =====================================================================
let trailer = null;   // { plano, t, toque, copia, grabadora } o null si no esta en marcha

// Cada plano: cuanto dura y que prepara. Los rotulos son pantallas negras con texto.
const PLANOS = [
  { dur: 3.2, rotulo: ["ELOY STUDIOS", "presenta"] },
  { dur: 4.2, montar: () => { historia = null; cambiarEscena("intro"); } },   // «Polvo Seco, 1887...»
  { dur: 7.6, montar: () => { introMenuHecha = false; stats.presentacionVista = false; cambiarEscena("menu"); } },   // el cartel de jefe
  { dur: 2.8, rotulo: ["Cada noche, un juego.", "Si pierdes, no hay mañana."] },
  { dur: 8.5, montar: () => mesaTrailer("veintiuno") },
  { dur: 3.4, montar: () => mesaTrailer("duelo") },
  { dur: 3.4, montar: () => mesaTrailer("maldita") },
  { dur: 3.4, montar: () => mesaTrailer("mentiroso") },
  { dur: 3.4, montar: () => mesaTrailer("poker") },
  { dur: 3.4, montar: () => mesaTrailer("dados") },
  { dur: 3.4, montar: () => mesaTrailer("memoria") },
  { dur: 2.8, rotulo: ["Él nunca pierde.", "...pero no siempre juega limpio."] },
  { dur: 4.4, montar: () => mesaTrailer("poker", "clementine",
      { arriba: "LA DAMA DEL SALOON", nombre: "CLEMENTINE CUERVO", abajo: "«la de la carta en la manga»" }) },
  { dur: 5.5, montar: () => { cambiarEscena("trastienda"); } },   // las escaleras del saloon de arriba
  { dur: 6.5, final: true },
];

// Prepara la mesa con un juego (y, si toca, otro rival enfrente)
function mesaTrailer(juego, rival = null, cartel = null) {
  empezarJuego();
  if (rival) modo = { tipo: "trailer", rival };
  cambiarEscena("mesa");
  empezarPartida(juego, "normal", cartel ? { sinTienda: true, cartel } : { sinTienda: true });
}

function empezarTrailer(grabar = false) {
  iniciarAudio();
  // Copia de tus datos: al terminar se ponen tal cual estaban
  trailer = { plano: -1, t: 0, toque: 1.5, copia: JSON.stringify(stats), secretos: secretosVistos, panelAntes: panel, grabadora: null };
  panel = null;
  if (grabar) empezarGrabacion();
  siguientePlano();
}

function siguientePlano() {
  trailer.plano++;
  trailer.t = 0;
  const pl = PLANOS[trailer.plano];
  if (!pl) { pararTrailer(); return; }
  partida = null; dialogo = null; bocadillo = null; cartelMesa = null; modo = null;   // se recoge el plano anterior
  if (pl.montar) pl.montar();
  else cambiarEscena("trailer");   // rotulo o final: pantalla negra
  if (pl.final) sonido("golpe");
}

function pararTrailer() {
  if (!trailer) return;
  const t = trailer;
  trailer = null;
  // Todo como estaba antes del trailer
  stats = JSON.parse(t.copia);
  secretosVistos = t.secretos;
  avisosLogro.length = 0;
  modo = null;
  introMenuHecha = true;
  volverAlMenu();
  if (t.grabadora && t.grabadora.state !== "inactive") t.grabadora.stop();   // al parar, se descarga el video
}

// Se llama cada fotograma desde actualizar()
function actualizarTrailer(dt) {
  const tr = trailer;
  tr.t += dt;
  // Nada de ventanas que tapen la escena
  avisosLogro.length = 0; consejo = null; verReglas = false; verSalir = false; pregunta = null; objetoVisto = null;
  if (tr.t >= PLANOS[tr.plano].dur) { siguientePlano(); return; }
  // El "jugador fantasma": cuando le toca, pulsa un boton cualquiera de la partida
  tr.toque -= dt;
  if (tr.toque > 0) return;
  if (dialogo) { avanzarDialogo(); tr.toque = 1.1; return; }
  if (escena !== "mesa" || !partida || !enJuego() || cartelMesa) return;
  const botones = zonas.filter((z) => !z.siempre && !z.salir && z.w < W * 0.8 && z.h < H * 0.6);
  if (!botones.length) return;
  sonido("boton");
  azar(botones).accion();
  tr.toque = 0.9 + Math.random() * 0.6;
}

// Se dibuja encima de todo
function dibujarTrailer() {
  const tr = trailer, pl = PLANOS[tr.plano];
  if (!pl) return;
  if (pl.rotulo) {
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    pl.rotulo.forEach((linea, i) => {
      ctx.globalAlpha = entre((tr.t - 0.2 - i * 0.7) / 0.6, 0, 1);
      texto(linea, W / 2, H * 0.45 + i * 44 * s, (i === 0 ? (vertical ? 26 : 34) : (vertical ? 17 : 21)) * s, i === 0 ? "#e8d3a0" : "#a08a60", "center", i === 0);
    });
    ctx.globalAlpha = 1;
  } else if (pl.final) dibujarFinalTrailer(tr.t);
  else if (escena === "mesa") texto("EL ÚLTIMO TRAGO", W - 14 * s, H - 16 * s, 13 * s, "rgba(232, 211, 160, 0.55)", "right");   // la "mosca" de la tele
  // Fundido a negro al entrar y al salir de cada plano
  const f = Math.max(1 - tr.t / 0.35, 1 - (pl.dur - tr.t) / 0.35, 0);
  if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, f)})`; ctx.fillRect(0, 0, W, H); }
}

function dibujarFinalTrailer(t) {
  ctx.fillStyle = "#050302"; ctx.fillRect(0, 0, W, H);
  // Una luz calida que se enciende detras del titulo
  const luz = ctx.createRadialGradient(W / 2, H * 0.42, 5 * s, W / 2, H * 0.42, Math.max(W, H) * 0.5);
  luz.addColorStop(0, `rgba(255, 190, 110, ${0.22 * entre(t / 1.5, 0, 1)})`); luz.addColorStop(1, "rgba(255, 190, 110, 0)");
  ctx.fillStyle = luz; ctx.fillRect(0, 0, W, H);
  // El titulo cae de golpe (como el cartel del jefe) y luego van saliendo las lineas
  const caida = suave(entre(t / 0.35, 0, 1));
  const tam = (vertical ? 40 : 64) * s * (1.6 - 0.6 * caida);
  ctx.globalAlpha = caida;
  texto("EL ÚLTIMO TRAGO", W / 2, H * 0.4, tam, "#e8d3a0");
  ctx.globalAlpha = 1;
  const lineas = [
    ["Siete juegos. Cinco noches. Un vaquero.", "#c8b080", 1.0],
    ["Juega gratis en el navegador o en el móvil", "#a08a60", 2.0],
    ["eloy-sys.github.io/juegos", "#ffcf7a", 2.6],
  ];
  lineas.forEach(([l, color, desde], i) => {
    ctx.globalAlpha = entre((t - desde) / 0.6, 0, 1);
    texto(l, W / 2, H * 0.4 + (vertical ? 60 : 80) * s + i * 36 * s, (i === 2 ? 20 : 17) * s, color, "center", i === 2);
  });
  ctx.globalAlpha = 1;
}

// ---------- GRABAR A VIDEO ----------
// El navegador "filma" el lienzo (captureStream) y el sonido (que sale de audio.maestro)
// y al terminar descarga un archivo .webm que se puede subir a YouTube, TikTok...
const puedeGrabar = () => !!(window.MediaRecorder && canvas.captureStream);
function empezarGrabacion() {
  if (!puedeGrabar()) return;
  const flujo = canvas.captureStream(30);   // 30 fotos por segundo
  if (audio) {
    const salida = audio.createMediaStreamDestination();
    audio.maestro.connect(salida);
    salida.stream.getAudioTracks().forEach((pista) => flujo.addTrack(pista));
  }
  const tipos = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
  const tipo = tipos.find((x) => MediaRecorder.isTypeSupported(x)) || "";
  const trozos = [];
  const g = new MediaRecorder(flujo, tipo ? { mimeType: tipo, videoBitsPerSecond: 6000000 } : {});
  g.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); };
  g.onstop = () => {
    const archivo = new Blob(trozos, { type: g.mimeType || "video/webm" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(archivo);
    a.download = "el-ultimo-trago-trailer." + ((g.mimeType || "").includes("mp4") ? "mp4" : "webm");
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  g.start(1000);
  trailer.grabadora = g;
}

// Cualquier tecla tambien lo para
window.addEventListener("keydown", () => { if (trailer) pararTrailer(); });
