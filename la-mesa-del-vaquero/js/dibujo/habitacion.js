// ---------- LA HABITACION ----------
function aperturaPuerta() {
  if (escena === "salida") return mezcla(0.15, 1, suave(tiempoEscena / 1.6));
  if (escena === "mesa" && decidiendoPuerta) return 0.15;
  return 0;
}

function dibujarHabitacion() {
  if (otroLado() && !girando) { dibujarOtroLado(); return; }   // Noche 6: la mesa vista desde la silla de Jeremias (otrolado.js)
  const loco = humor() === "loco";
  // Parpadeo de la lampara
  const conVela = escena === "mesa" && partida && partida.vela;   // con la vela, la luz no tiembla
  const probParpadeo = conVela ? 0 : escena === "muerte" ? 0.18 : loco ? 0.06 : madrugada() ? 0.035 : 0.012;   // de madrugada, mas
  const luz = Math.random() < probParpadeo ? 0.35 : 1;
  const balanceo = balanceoLampara();   // se mueve mas despues de un golpe en la mesa (animaciones.js)
  const lx = W / 2 + Math.sin(balanceo) * 60 * s, ly = vertical ? mesaY() - 290 * s : H * 0.17;

  // Fondo oscuro con luz alrededor de la lampara
  ctx.fillStyle = "#050403"; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(lx, ly + 150 * s, 10, lx, ly + 150 * s, Math.max(W, H) * 0.6);
  const [lr, lg, lb] = luzSala();   // la sala comprada en el Baul cambia el color de la luz
  g.addColorStop(0, `rgba(${lr}, ${lg}, ${lb}, ${0.55 * luz})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  dibujarSalaExtra(luz);

  // Tablones de la pared
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 70 * s) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H * 0.6); ctx.stroke(); }

  const cartel = posCartel();
  dibujarCartel(cartel.x, cartel.y, luz);
  dibujarReloj(luz);    // reloj de pared con la hora del juego (ambiente.js)
  dibujarEspejoPared(luz);   // el espejo de las cosas raras

  // La puerta al fondo a la derecha (se abre al final bueno)
  const pos = posPuerta();
  const { py, pw, ph } = pos;
  const llaman = suceso && suceso.tipo === "llaman" && tiempoTotal - suceso.t < 1.3;
  const px = pos.px + (llaman ? (Math.random() - 0.5) * 5 * s : 0);   // cuando llaman, la puerta tiembla
  const abierta = aperturaPuerta();
  if (abierta > 0) {
    ctx.fillStyle = "#fff6d8"; ctx.fillRect(px, py, pw, ph);           // luz de fuera
    const brillo = ctx.createRadialGradient(px + pw / 2, py + ph / 2, 10, px + pw / 2, py + ph / 2, 260 * s * (0.5 + abierta));
    brillo.addColorStop(0, `rgba(255, 240, 200, ${0.35 * abierta + 0.1})`); brillo.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = brillo; ctx.fillRect(0, 0, W, H);
  }
  // La hoja de la puerta: cuanto mas abierta, mas estrecha (gira hacia dentro)
  ctx.fillStyle = `rgba(40, 26, 14, ${0.5 + 0.4 * luz})`; ctx.fillRect(px, py, pw * (1 - abierta * 0.85), ph);
  ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 3; ctx.strokeRect(px, py, pw, ph);
  if (abierta < 0.5) { ctx.fillStyle = "#a8873e"; ctx.beginPath(); ctx.arc(px + pw * (1 - abierta * 0.85) * 0.82, py + ph * 0.55, 5 * s, 0, Math.PI * 2); ctx.fill(); }

  // Cono de luz
  ctx.fillStyle = `rgba(255, 220, 150, ${0.07 * luz})`;
  ctx.beginPath(); ctx.moveTo(lx - 20 * s, ly); ctx.lineTo(lx + 20 * s, ly);
  ctx.lineTo(W * 0.85, H); ctx.lineTo(W * 0.15, H); ctx.closePath(); ctx.fill();
  dibujarPolvoLuz(lx, ly, luz);   // motas de polvo flotando en la luz

  // Lampara
  ctx.strokeStyle = "#222"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(lx, ly - 18 * s); ctx.stroke();
  ctx.fillStyle = "#2c2c2c";
  ctx.beginPath(); ctx.moveTo(lx - 30 * s, ly); ctx.lineTo(lx + 30 * s, ly); ctx.lineTo(lx + 10 * s, ly - 20 * s); ctx.lineTo(lx - 10 * s, ly - 20 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255, 230, 160, ${luz})`;
  ctx.beginPath(); ctx.arc(lx, ly + 3 * s, 7 * s, 0, Math.PI * 2); ctx.fill();

  // Cosas de la habitacion en las que se puede hacer clic (el vaquero comenta algo)
  if (escena === "mesa" && !dialogo && !verReglas && !verSalir) {
    // Al tocar un objeto se apunta; si tocas los 3, logro "Curioso"
    const objeto = (id, x, y, w, h, frases) => zonas.push({ x, y, w, h, accion: () => {
      comentar(azar(frases));
      stats.clics[id] = true; guardarStats();
      if (stats.clics.cartel && stats.clics.lampara && stats.clics.puerta) conseguirLogro("curioso");
    } });
    objeto("cartel", cartel.x, cartel.y, 90 * s, 120 * s, [
      "Ese cartel... Ese hombre ya no existe.",
      "Quinientos dólares. Nadie vino a cobrarlos.",
      "No mires el cartel. Mira tus cartas.",
    ]);
    objeto("lampara", lx - 30 * s, ly - 20 * s, 60 * s, 30 * s, [
      "No toques la lámpara. Es lo único que dejó Clementine.",
      "Cuando se apague del todo, se acabó la partida. Para siempre.",
      "Lleva parpadeando desde 1887.",
    ]);
    if (abierta === 0) objeto("puerta", px, py, pw, ph, [
      "Cerrada. Ya te lo dije.",
      "Esa puerta solo se abre para quien me gana. Tres veces.",
      "¿Oyes eso? Al otro lado tampoco hay nadie.",
    ]);
  }

  dibujarObjetoEscondido();
  if (girando) dibujarSillaVacia(W / 2);   // Noche 6, antes del giro: la silla de Jeremias esta vacia (ahora te sientas tu enfrente)
  else dibujarVaquero();
  dibujarMesa(luz);
  dibujarRata();                  // Bartolo cruza la mesa (ambiente.js)
  dibujarOscuridadPesadilla();    // en Pesadilla, todo mas oscuro
}

// Cartel viejo de "SE BUSCA" clavado en la pared (pista de la historia)
function dibujarCartel(x, y, luz) {
  const w = 90 * s, h = 120 * s;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.05); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.globalAlpha = 0.55 + 0.3 * luz;
  ctx.fillStyle = "#b89a68"; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "rgba(60,35,10,0.35)"; ctx.fillRect(x + w * 0.7, y + h * 0.8, w * 0.3, h * 0.2);   // esquina manchada
  texto("SE BUSCA", x + w / 2, y + 14 * s, 13 * s, "#3a2410");
  // Retrato: cara redonda, sombrero y pipa
  // En el modo historia, noche a noche, la cara de Jeremias se va convirtiendo en la tuya
  const cx = x + w / 2, cy = y + 50 * s;
  const k = progresoCartel();
  ctx.save(); ctx.globalAlpha *= 1 - k;
  ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 1.5 * s;
  ctx.beginPath(); ctx.arc(cx, cy, 13 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 22 * s, cy - 10 * s); ctx.lineTo(cx + 22 * s, cy - 10 * s); ctx.moveTo(cx - 11 * s, cy - 10 * s); ctx.lineTo(cx - 10 * s, cy - 24 * s); ctx.lineTo(cx + 10 * s, cy - 24 * s); ctx.lineTo(cx + 11 * s, cy - 10 * s);
  ctx.moveTo(cx + 3 * s, cy + 6 * s); ctx.lineTo(cx + 18 * s, cy + 2 * s); ctx.stroke();
  ctx.restore();
  if (k > 0) { ctx.save(); ctx.globalAlpha *= k; caraPersonaje(personajeId(), cx, cy, 12 * s, "#3a2410"); ctx.restore(); }
  texto(k < 0.3 ? "J. CUERVO" : k < 0.7 ? "J. C·····" : PERSONAJES[personajeId()].cartel, cx, y + 80 * s, 11 * s, "#3a2410", "center", true, w - 8 * s);
  texto("VIVO O MUERTO", cx, y + 95 * s, 8 * s, "#3a2410");
  texto(k < 0.7 ? "$500 · 1887" : "$500 · HOY", cx, y + 108 * s, 9 * s, "#5a1a10");
  ctx.fillStyle = "#555"; ctx.beginPath(); ctx.arc(cx, y + 4 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill();   // clavo
  ctx.restore();
}

function dibujarMesa(luz) {
  const yT = mesaY();
  // Borde de madera y tapete verde (en perspectiva: mas ancha cerca de ti)
  ctx.fillStyle = "#3b2414";
  ctx.beginPath(); ctx.moveTo(W * 0.16, yT - 8 * s); ctx.lineTo(W * 0.84, yT - 8 * s); ctx.lineTo(W * 1.08, H); ctx.lineTo(-W * 0.08, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = colorTapete(luz);
  ctx.beginPath(); ctx.moveTo(W * 0.19, yT); ctx.lineTo(W * 0.81, yT); ctx.lineTo(W * 1.03, H); ctx.lineTo(-W * 0.03, H); ctx.closePath(); ctx.fill();

  const cx = W / 2;
  const m = posManos(cx, yT);
  // La botella de whisky: en la mesa, o en su mano si esta bebiendo
  if (escena !== "muerte") {
    if (m.botella) dibujarBotella(m.botella.x, m.botella.y, m.inclina);
    else dibujarBotella(cx + 118 * s, yT - 2 * s, 0);
  }
  // Baraja entre sus manos cuando baraja: una carta salta de un monton al otro
  if (m.barajar !== null && m.barajar > 0.15 && m.barajar < 0.85) {
    const w = 26 * s, h = 38 * s, f = (tiempoTotal * 6) % 1;
    carta(null, cx - 34 * s, yT - 52 * s, w, h, false);
    carta(null, cx + 8 * s, yT - 52 * s, w, h, false);
    carta(null, mezcla(cx - 34 * s, cx + 8 * s, f), yT - 52 * s - Math.sin(f * Math.PI) * 22 * s, w, h, false);
  }
  // Manos del vaquero (la derecha desaparece en la escena final: ha ido a por el arma)
  if (girando || sinSillaRival) return;
  const pres = presentacion();
  if (pres && (pres.espalda || pres.ancho < 0.9)) return;   // de espaldas o girando: no tiene las manos en la mesa
  ctx.fillStyle = "#d9d2c3";
  ctx.beginPath(); ctx.arc(m.i.x, m.i.y, 7 * s, 0, Math.PI * 2); ctx.fill();
  if (escena !== "muerte" || tiempoEscena < M.agacha) { ctx.beginPath(); ctx.arc(m.d.x, m.d.y, 7 * s, 0, Math.PI * 2); ctx.fill(); }
}

// Botella de cristal verde. (x, y) = el cuello, por donde la coge. "ang" = cuanto la inclina para beber
function dibujarBotella(x, y, ang) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = "rgba(38, 70, 40, 0.92)";
  ctx.fillRect(-3 * s, -12 * s, 6 * s, 18 * s);                                     // cuello
  ctx.beginPath(); ctx.roundRect(-9 * s, 4 * s, 18 * s, 34 * s, 4 * s); ctx.fill();  // cuerpo
  ctx.fillStyle = "#c9b48a"; ctx.fillRect(-9 * s, 16 * s, 18 * s, 11 * s);          // etiqueta
  ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(-6 * s, 6 * s, 3 * s, 28 * s);   // brillo del cristal
  ctx.restore();
}

