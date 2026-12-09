// =====================================================================
//  ACTUALIZAR
// =====================================================================
function actualizar(dt) {
  tiempoTotal += dt;
  tiempoEscena += dt;
  if (trailer) actualizarTrailer(dt);
  actualizarFinOtroLado();              // Noche 6: la escena final (otrolado.js)   // el trailer cambia de plano y juega solo (trailer.js)

  if (escena === "intro" && tiempoEscena >= DURACION_INTRO) terminarIntro();
  if (escena === "muerte") actualizarMuerte();
  if (escena === "salida" && tiempoEscena >= 4) { finTipo = "escape"; cambiarEscena("fin"); }

  // Presentacion del menu: sonidos en su momento y, al acabar, aparece el menu
  if (escena === "menu" && !introMenuHecha) {
    const t = tiempoEscena, suena = (clave, momento, nombre) => { if (t >= momento && !sonidosPres[clave]) { sonidosPres[clave] = true; sonido(nombre); } };
    suena("c1", 1.2, "crujido"); suena("c2", 2.2, "crujido"); suena("giro", PRES.giro, "silla");
    suena("luz", PRES.frente, "crujido");
    suena("golpe", inicioCartel(), "golpe");                    // ¡PUM! cae el cartel con su nombre
    if (t >= finPresentacion()) terminarPresentacion();
  }

  if (dialogo) {
    const frase = dialogo.frases[dialogo.i];
    const antes = Math.floor(dialogo.letras);
    dialogo.letras = Math.min(frase.length, dialogo.letras + VELOCIDAD_TEXTO * stats.opciones.texto * dt);
    const conVoz = fraseConVoz();   // si habla en voz alta, sin el "tac tac" de las letras
    if (!conVoz && Math.floor(dialogo.letras) !== antes && Math.floor(dialogo.letras) % 3 === 0) sonido("letra");
  }
  actualizarVoces();   // la frase nueva del dialogo se dice en voz alta (voces.js)
  if (bocadillo && (bocadillo.vida -= dt) <= 0) bocadillo = null;
  if (aviso && (aviso.vida -= dt) <= 0) aviso = null;
  if (consejo && tiempoTotal - consejo.t > 8) consejo = null;
  // Consejos de la primera partida: la tienda al poco de empezar y, mas tarde, el todo o nada
  if (escena === "mesa" && enJuego() && !dialogo && !consejo && !cartelMesa && partida.fase !== "moneda") {
    const desde = tiempoTotal - partida.moneda.t;
    if (desde > 5 && !partida.sinTienda && !partida.dos) darConsejo("tienda");
    if (desde > 25 && (partida.juego === "veintiuno" || partida.juego === "duelo")) darConsejo("todo");
  }

  actualizarVivo(dt);   // musica, sucesos, madrugada, final secreto (vivo.js)
  autoguardar(dt);       // tu progreso se guarda solo cada pocos segundos (guardado.js)
  actualizarGestos(dt);  // impaciencia, sueno, chistes, respiracion (gestos.js)
  actualizarAmbiente(dt); // reloj de pared, espejo, tormenta (ambiente.js)

  // Cosas programadas para "dentro de un rato"
  const lista = esperas;
  esperas = [];
  for (const e of lista) {
    e.t -= dt;
    if (e.t <= 0) e.fn(); else esperas.push(e);
  }

  // Cuando esta loco, suelta comentarios raros mientras jugais
  if (escena === "mesa" && partida && !dialogo && humor() === "loco") {
    relojLocura -= dt;
    if (relojLocura <= 0) { comentar(azar(FRASES.locuras)); relojLocura = 7 + Math.random() * 6; }
  }

  // Sonido de ambiente en la habitacion: un reloj (tic-tac), viento y la madera que cruje
  if (escena === "mesa" || escena === "intro") {
    ambiente.reloj -= dt;
    if (ambiente.reloj <= 0) {
      ambiente.reloj = humor() === "loco" ? 0.5 : 1;   // cuando se vuelve loco, el reloj va el doble de rapido
      sonido(ambiente.tic ? "tic" : "tac"); ambiente.tic = !ambiente.tic;
    }
    ambiente.viento -= dt;
    if (ambiente.viento <= 0) { sonido(Math.random() < 0.6 ? "viento" : "crujido"); ambiente.viento = 7 + Math.random() * 9; }
  }

  // Musica de tension en la mesa: una nota grave de fondo y, si alguien esta a 1 vida, un corazon
  if (escena === "mesa" && partida && !partida.terminada) {
    ambiente.zumbido -= dt;
    if (ambiente.zumbido <= 0) { sonido("zumbido"); ambiente.zumbido = 4; }
    if (partida.vidas.j === 1 || partida.vidas.v === 1) {
      ambiente.latido -= dt;
      if (ambiente.latido <= 0) { sonido("latido"); ambiente.latido = partida.vidas.j === 1 ? 0.75 : 1.1; if (partida.vidas.j === 1) vibrar(40); }   // si eres tu, late mas rapido (y el movil lo nota)
    }
  }

  // Manías del vaquero: cada 10-18 segundos bebe un trago o se coloca el sombrero
  if (animVaquero && tiempoTotal - animVaquero.t > animVaquero.dur) animVaquero = null;
  if (escena === "mesa" && !dialogo && !animVaquero && !(partida && partida.trampa)) {
    relojAnim -= dt;
    if (relojAnim <= 0 && !dormido) {
      // Manías: bebe whisky, se coloca el sombrero, tamborilea, se rasca la barbilla, fuma... o golpea la mesa si esta enfadado
      const lista = ["beber", "beber", "sombrero", "dedos", "barbilla", "pipa", "pipa"];
      if (agitado()) lista.push("golpe", "dedos");
      empezarAnim(azar(lista)); relojAnim = 9 + Math.random() * 8;
    }
  }
}
const ambiente = { reloj: 1, tic: true, viento: 5, zumbido: 1, latido: 0 };

