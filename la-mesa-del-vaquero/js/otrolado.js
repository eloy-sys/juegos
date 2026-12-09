// =====================================================================
//  NOCHE 6: EL OTRO LADO DE LA MESA
//  Ahora eres Jeremias. La camara da la vuelta a la mesa (180 grados) y ves
//  la otra pared del sotano: la puerta de la escalera, el espejo roto, la
//  estanteria... Enfrente, el forastero despierta asustado. Arriba se ve el
//  ala de TU sombrero y abajo tus guantes. Al final hay una pequena escena.
// =====================================================================
const DUR_GIRO = 1.6;        // segundos que tarda la camara en dar la vuelta a la mesa
let girando = false;          // mientras se dibuja la habitacion "de antes" del giro
let sinSillaRival = false;    // para dibujar al forastero levantado (sin su silla)

const otroLado = () => !!(modo && modo.tipo === "noche6" && (escena === "mesa" || escena === "finOtroLado"));
const giroCamara = () => entre((tiempoTotal - (modo.giroT || -99)) / DUR_GIRO, 0, 1);   // 0 = empieza, 1 = ya ha girado
// El forastero se despierta un poco despues del giro
const forasteroDormido = () => otroLado() && escena === "mesa" && tiempoTotal - (modo.giroT || -99) < DUR_GIRO + 1.3;
// Hacia donde mira el forastero al despertar (izquierda, derecha... y luego a ti)
function miradaRival() {
  if (!otroLado()) return 0;
  const t = tiempoTotal - (modo.giroT || -99) - DUR_GIRO - 1.3;
  if (t < 0 || t > 2.4) return 0;
  return Math.sin(t * 5) * 4 * s;
}
// Cuantas mas vidas pierde, mas le tiemblan las manos (y todo)
function temblorRival() {
  if (!otroLado() || !partida) return 0;
  const miedo = partida.vidasMax.v - partida.vidas.v;
  return (Math.random() - 0.5) * miedo * 1.4 * s;
}

// Donde estan las cosas de esta pared (la puerta, a la izquierda; el espejo, a la derecha)
function posEscalera() {
  const p = posPuerta();
  return { px: W - p.px - p.pw, py: p.py, pw: p.pw, ph: p.ph };
}
function posEspejo() {
  const c = posCartel();
  return { x: W - c.x - 84 * s, y: c.y - 6 * s, w: 84 * s, h: 112 * s };
}

// ---------- LA HABITACION VISTA DESDE LA SILLA DE JEREMIAS ----------
function dibujarOtroLado() {
  const k = escena === "mesa" ? giroCamara() : 1;
  if (k < 1) {
    // El giro: la imagen se estrecha (como una carta que se da la vuelta) y aparece el otro lado
    const cx = W / 2, ancho = Math.abs(Math.cos(k * Math.PI));
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(cx, 0); ctx.scale(Math.max(0.02, ancho), 1); ctx.translate(-cx, 0);
    if (k < 0.5) { girando = true; dibujarHabitacion(); girando = false; }   // lo de antes: la silla de Jeremias, vacia
    else paredOtroLado(1);
    ctx.restore();
    // Rayas de movimiento: la camara va rapido
    ctx.strokeStyle = `rgba(255, 230, 180, ${0.12 * Math.sin(k * Math.PI)})`; ctx.lineWidth = 2 * s;
    for (let i = 0; i < 14; i++) { const y = ((i * 97) % 100) / 100 * H; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + 6 * s); ctx.stroke(); }
    return;
  }
  paredOtroLado(1);
}

function paredOtroLado() {
  const fin = escena === "finOtroLado" ? modo.final : null;
  const tf = fin ? tiempoTotal - fin.t : 0;
  const conVela = partida && partida.vela;
  const luz = !conVela && Math.random() < 0.015 ? 0.4 : 1;
  const balanceo = balanceoLampara();   // se mueve mas despues de un golpe en la mesa (animaciones.js)
  const lx = W / 2 + Math.sin(balanceo) * 60 * s, ly = vertical ? mesaY() - 290 * s : H * 0.17;

  // Pared: mas oscura y fria que la de Jeremias (aqui casi nunca llega la luz)
  ctx.fillStyle = "#040305"; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(lx, ly + 150 * s, 10, lx, ly + 150 * s, Math.max(W, H) * 0.6);
  g.addColorStop(0, `rgba(200, 170, 120, ${0.42 * luz})`); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 2;
  for (let x = 35 * s; x < W; x += 70 * s) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H * 0.6); ctx.stroke(); }
  // Ladrillos sueltos donde se ha caido la madera
  ctx.fillStyle = "rgba(90, 40, 30, 0.25)";
  for (let i = 0; i < 6; i++) ctx.fillRect(W * 0.3 + (i % 3) * 22 * s, mesaY() - 250 * s + Math.floor(i / 3) * 12 * s, 20 * s, 10 * s);

  // La puerta de la escalera (sube al saloon). Al final, si pierdes, se abre para el forastero
  const e = posEscalera();
  const abre = fin && !fin.gana ? suave(entre((tf - 0.6) / 1.4, 0, 1)) : 0;
  if (abre > 0) {
    ctx.fillStyle = "#ffe8b8"; ctx.fillRect(e.px, e.py, e.pw, e.ph);
    const b = ctx.createRadialGradient(e.px + e.pw / 2, e.py + e.ph / 2, 10, e.px + e.pw / 2, e.py + e.ph / 2, 300 * s);
    b.addColorStop(0, `rgba(255, 230, 180, ${0.4 * abre})`); b.addColorStop(1, "rgba(255,230,180,0)");
    ctx.fillStyle = b; ctx.fillRect(0, 0, W, H);
  }
  ctx.fillStyle = `rgba(36, 24, 14, ${0.55 + 0.35 * luz})`; ctx.fillRect(e.px + e.pw * abre * 0.85, e.py, e.pw * (1 - abre * 0.85), e.ph);
  ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 3; ctx.strokeRect(e.px, e.py, e.pw, e.ph);
  // Luz calida que se escapa por debajo (arriba esta el saloon)
  const rendija = ctx.createLinearGradient(0, e.py + e.ph - 4 * s, 0, e.py + e.ph + 18 * s);
  rendija.addColorStop(0, "rgba(255, 200, 120, 0.55)"); rendija.addColorStop(1, "rgba(255, 200, 120, 0)");
  ctx.fillStyle = rendija; ctx.fillRect(e.px - 6 * s, e.py + e.ph - 4 * s, e.pw + 12 * s, 22 * s);
  if (abre < 0.5) { ctx.fillStyle = "#a8873e"; ctx.beginPath(); ctx.arc(e.px + e.pw * 0.18, e.py + e.ph * 0.55, 5 * s, 0, Math.PI * 2); ctx.fill(); }
  texto("ESCALERA", e.px + e.pw / 2, e.py + 18 * s, 10 * s, "rgba(200, 170, 120, 0.5)");

  // El espejo roto (en el espejo... estas tu, con el sombrero)
  const sp = posEspejo();
  dibujarEspejo(sp, luz, fin);
  // Estanteria con botellas viejas encima del espejo
  const ey = sp.y - 34 * s;
  ctx.fillStyle = "#3a2412"; ctx.fillRect(sp.x - 14 * s, ey, sp.w + 28 * s, 6 * s);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ["rgba(40,70,40,0.9)", "rgba(90,50,20,0.9)", "rgba(40,40,70,0.9)", "rgba(70,60,30,0.9)"][i];
    const bx = sp.x + i * 26 * s, alto = (18 + (i % 2) * 8) * s;
    ctx.fillRect(bx, ey - alto, 12 * s, alto); ctx.fillRect(bx + 4 * s, ey - alto - 7 * s, 4 * s, 7 * s);
  }

  // Cono de luz y lampara
  ctx.fillStyle = `rgba(255, 220, 150, ${0.06 * luz})`;
  ctx.beginPath(); ctx.moveTo(lx - 20 * s, ly); ctx.lineTo(lx + 20 * s, ly); ctx.lineTo(W * 0.85, H); ctx.lineTo(W * 0.15, H); ctx.closePath(); ctx.fill();
  dibujarPolvoLuz(lx, ly, luz);
  ctx.strokeStyle = "#222"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(lx, ly - 18 * s); ctx.stroke();
  ctx.fillStyle = "#2c2c2c";
  ctx.beginPath(); ctx.moveTo(lx - 30 * s, ly); ctx.lineTo(lx + 30 * s, ly); ctx.lineTo(lx + 10 * s, ly - 20 * s); ctx.lineTo(lx - 10 * s, ly - 20 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255, 230, 160, ${luz})`; ctx.beginPath(); ctx.arc(lx, ly + 3 * s, 7 * s, 0, Math.PI * 2); ctx.fill();

  // Cosas que se pueden tocar: aqui los pensamientos son TUYOS (eres Jeremias)
  if (escena === "mesa" && giroCamara() >= 1 && !dialogo && !verReglas && !verSalir) {
    const pensar = (x, y, w, h, frases) => zonas.push({ x, y, w, h, accion: () => avisar(`«${azar(frases)}»`) });
    pensar(e.px, e.py, e.pw, e.ph, [
      "La escalera sube al saloon. Llevas cien años sin subirla.",
      "Esa puerta ya no es tuya. Se abrirá para él, si te gana.",
      "Arriba suena un piano sin teclas. O eso te parece.",
      "Desde este lado, la puerta parece mucho más lejos.",
    ]);
    pensar(sp.x, sp.y, sp.w, sp.h, [
      "En el espejo hay un vaquero con sombrero. Tardas un segundo en saber que eres tú.",
      "El espejo se rompió en 1887. Nadie lo cambió.",
      "Tienes una pipa en la boca. No recuerdas habértela puesto.",
      "Tus ojos brillan en la oscuridad. Los de él no.",
    ]);
    pensar(lx - 30 * s, ly - 20 * s, 60 * s, 30 * s, [
      "La lámpara de Clementine. Desde aquí da menos luz.",
      "Si se apaga, él se queda a oscuras. Como tú aquella noche.",
    ]);
    // El forastero: si le tocas, se asusta
    const cx = W / 2, hy = mesaY() - 165 * s;
    zonas.push({ x: cx - 40 * s, y: hy - 60 * s, w: 80 * s, h: 110 * s, accion: () => {
      ponerGesto("sorpresa");
      comentar(azar(["¿Q-qué haces? No me toques.", "Por favor... solo quiero irme a casa.", "¿Tú también estabas así? ¿Asustado?", "No me mires con esos ojos."]));
    } });
  }

  // El forastero (se va por la puerta si te gana) y la mesa
  if (fin && !fin.gana) {
    dibujarSillaVacia(W / 2);
    const k = entre((tf - 1.4) / 2.6, 0, 1);
    if (k < 1) {
      ctx.save();
      const destino = e.px + e.pw / 2 - W / 2;
      ctx.globalAlpha = 1 - Math.max(0, k - 0.7) / 0.3;
      ctx.translate(destino * suave(k), -Math.min(1, k * 4) * 30 * s);
      sinSillaRival = true; dibujarVaquero(); sinSillaRival = false;
      ctx.restore();
    }
  } else if (!girando) dibujarVaquero();
  sinSillaRival = !!(fin && !fin.gana);   // si se ha ido, sus manos ya no estan en la mesa
  dibujarMesa(luz);
  sinSillaRival = false;

  // Al final, si ganas: te quitas el sombrero y lo dejas en la mesa
  const quitado = fin && fin.gana ? suave(entre((tf - 0.8) / 1.6, 0, 1)) : 0;
  if (quitado > 0) {
    const yT = mesaY();
    dibujarSombreroSuelto(W / 2 - 60 * s, mezcla(-40 * s, yT + 60 * s, quitado), mezcla(2.4, 1.4, quitado), ropaJeremias());
  }
  // Primer plano: el ala de tu sombrero (arriba) y tus guantes (abajo)
  if (quitado < 0.3) dibujarAlaPropia(1 - quitado / 0.3);
  dibujarGuantes(fin && fin.gana ? quitado : 0);
}

// Silla de respaldo alto, sin nadie
function dibujarSillaVacia(cx) {
  const yT = mesaY();
  ctx.fillStyle = "#24160b";
  ctx.beginPath(); ctx.roundRect(cx - 58 * s, yT - 200 * s, 116 * s, 200 * s, [22 * s, 22 * s, 0, 0]); ctx.fill();
  ctx.strokeStyle = "#140c06"; ctx.lineWidth = 3 * s;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 22 * s, yT - 192 * s); ctx.lineTo(cx + i * 22 * s, yT); ctx.stroke(); }
  ctx.fillStyle = "#3a2412";
  ctx.beginPath(); ctx.arc(cx - 52 * s, yT - 196 * s, 7 * s, 0, Math.PI * 2); ctx.arc(cx + 52 * s, yT - 196 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
}

// El espejo roto. Dentro: tu reflejo (un sombrero y dos ojos que brillan)
function dibujarEspejo(sp, luz, fin) {
  const { x, y, w, h } = sp;
  ctx.fillStyle = "#4a3016"; ctx.beginPath(); ctx.roundRect(x - 6 * s, y - 6 * s, w + 12 * s, h + 12 * s, 8 * s); ctx.fill();
  const cristal = ctx.createLinearGradient(x, y, x + w, y + h);
  cristal.addColorStop(0, `rgba(70, 85, 95, ${0.8 * luz})`); cristal.addColorStop(1, `rgba(25, 30, 38, ${0.9})`);
  ctx.fillStyle = cristal; ctx.beginPath(); ctx.roundRect(x, y, w, h, 5 * s); ctx.fill();
  // Reflejo: tu silueta con sombrero (si ya te lo has quitado, solo la cabeza)
  const cx = x + w * 0.55, cy = y + h * 0.55;
  const sinSombrero = fin && fin.gana && tiempoTotal - fin.t > 1.6;
  ctx.fillStyle = "rgba(8, 6, 4, 0.85)";
  ctx.beginPath(); ctx.arc(cx, cy, 13 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 20 * s, cy + 12 * s, 40 * s, h * 0.4);
  if (!sinSombrero) {
    ctx.fillRect(cx - 24 * s, cy - 14 * s, 48 * s, 5 * s);
    ctx.fillRect(cx - 12 * s, cy - 30 * s, 24 * s, 17 * s);
  }
  ctx.fillStyle = "rgba(255, 233, 176, 0.9)";
  ctx.beginPath(); ctx.arc(cx - 5 * s, cy - 1 * s, 1.6 * s, 0, Math.PI * 2); ctx.arc(cx + 5 * s, cy - 1 * s, 1.6 * s, 0, Math.PI * 2); ctx.fill();
  // Grietas
  ctx.strokeStyle = "rgba(220, 230, 240, 0.45)"; ctx.lineWidth = 1.2 * s;
  const gx = x + w * 0.3, gy = y + h * 0.3;
  ctx.beginPath();
  ctx.moveTo(gx, gy); ctx.lineTo(x + 4 * s, y + h * 0.1);
  ctx.moveTo(gx, gy); ctx.lineTo(x + w * 0.9, y + h * 0.22);
  ctx.moveTo(gx, gy); ctx.lineTo(x + w * 0.45, y + h * 0.95);
  ctx.moveTo(gx, gy); ctx.lineTo(x + 2 * s, y + h * 0.7);
  ctx.moveTo(gx, gy); ctx.lineTo(x + w * 0.75, y + h * 0.7);
  ctx.stroke();
}

// La ropa de Jeremias (la del Baul), aunque ahora haya un rival en la mesa
function ropaJeremias() {
  const som = cosaDe("sombrero");
  return { copa: som.copa, ala: som.ala };
}
// Un sombrero suelto (en la mesa): x, y = centro del ala
function dibujarSombreroSuelto(x, y, esc, ropa) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(esc, esc);
  ctx.fillStyle = ropa.copa;
  ctx.beginPath(); ctx.moveTo(-20 * s, 0); ctx.lineTo(-18 * s, -28 * s);
  ctx.quadraticCurveTo(-9 * s, -34 * s, 0, -26 * s); ctx.quadraticCurveTo(9 * s, -34 * s, 18 * s, -28 * s);
  ctx.lineTo(20 * s, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1a110a"; ctx.fillRect(-20 * s, -9 * s, 40 * s, 6 * s);
  ctx.fillStyle = ropa.ala;
  ctx.beginPath(); ctx.ellipse(0, 0, 44 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// El ala de tu sombrero, arriba del todo (como si miraras por debajo)
function dibujarAlaPropia(alfa) {
  const ropa = ropaJeremias();
  ctx.save();
  ctx.globalAlpha = 0.92 * alfa;
  ctx.fillStyle = ropa.ala;
  ctx.beginPath();
  ctx.moveTo(-20 * s, -10 * s); ctx.lineTo(W + 20 * s, -10 * s);
  ctx.lineTo(W + 20 * s, 40 * s);
  ctx.quadraticCurveTo(W / 2, (vertical ? 18 : 30) * s, -20 * s, 40 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(0, 0, W, 6 * s);
  ctx.restore();
}
// Tus manos con guantes negros, apoyadas en el borde de la mesa (al final, una coge el sombrero)
function dibujarGuantes(quitar) {
  const y = H - 18 * s;
  for (const lado of [-1, 1]) {
    let x = W / 2 + lado * Math.min(W * 0.44, 260 * s), yy = y;
    if (lado === -1 && quitar > 0 && quitar < 1) { x = mezcla(x, W / 2 - 60 * s, Math.sin(quitar * Math.PI)); yy = mezcla(y, mesaY() + 70 * s, Math.sin(quitar * Math.PI)); }
    ctx.fillStyle = "#151010";
    ctx.beginPath(); ctx.ellipse(x, yy, 26 * s, 16 * s, lado * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#231a1a";
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x - lado * 14 * s + lado * i * 9 * s, yy - 14 * s, 4.5 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill(); }
  }
}

// ---------- EL FINAL DE LA NOCHE 6 ----------
function empezarFinOtroLado(gana, res) {
  partida = null;
  modo.final = { gana, t: tiempoTotal, res };
  cambiarEscena("finOtroLado");
  if (!gana) despues(0.6, () => sonido("puerta"));
}
function dibujarFinOtroLado() {
  const f = modo.final, t = tiempoTotal - f.t;
  ayuda = null;
  dibujarOtroLado();
  const lineas = f.gana
    ? ["Te quitas el sombrero y lo dejas en la mesa.", "Él se queda. Tú también.", "Al menos, esta noche, nadie está solo."]
    : ["La puerta de la escalera se abre.", "El forastero sube sin mirar atrás.", "Tú te quedas. Esperando al siguiente."];
  ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, H * 0.62, W, H * 0.38);
  lineas.forEach((l, i) => {
    ctx.globalAlpha = entre((t - 1 - i * 1.3) / 0.6, 0, 1);
    texto(l, W / 2, H * 0.7 + i * 34 * s, 17 * s, i === 2 ? "#ffcf7a" : "#e8d3a0", "center", i === 2, W * 0.9);
  });
  ctx.globalAlpha = 1;
  // Fundido a negro al final
  if (t > 6) { ctx.fillStyle = `rgba(0,0,0,${entre((t - 6) / 0.8, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  zonas.push({ x: 0, y: 0, w: W, h: H, accion: () => { modo.final.t = Math.min(modo.final.t, tiempoTotal - 6.8); } });
}
function actualizarFinOtroLado() {
  if (escena === "finOtroLado" && tiempoTotal - modo.final.t > 6.9) mostrarResultado(modo.final.res);
}
