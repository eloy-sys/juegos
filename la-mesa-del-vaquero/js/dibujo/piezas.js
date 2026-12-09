// ---------- PIEZAS DE DIBUJO (se usan en todas partes) ----------
// Texto, botones, cartas, moneda, fichas, calavera...
function texto(t, x, y, tam, color, alin = "center", negrita = true, maxAncho = null) {
  tam *= stats.opciones.letra || 1;   // opcion "texto grande"
  const rv = rivalActual();
  if (rv) t = rivalTexto(t, rv);      // con otro rival, "el vaquero" pasa a ser su nombre
  ctx.font = `${negrita ? "bold " : ""}${tam}px Georgia, serif`;
  ctx.fillStyle = color;
  ctx.textAlign = alin;
  ctx.textBaseline = "middle";
  // Espacio que hay hasta el borde de la pantalla: si la frase no cabe, se estrecha un poco (asi nunca se sale)
  let hueco = alin === "center" ? 2 * Math.min(x, W - x) - 8 : alin === "left" ? W - x - 4 : x - 4;
  if (maxAncho) hueco = Math.min(hueco, maxAncho);
  if (hueco > 30) ctx.fillText(t, x, y, hueco); else ctx.fillText(t, x, y);
}

// Texto que salta de linea si no cabe
function textoLargo(t, x, y, ancho, tam, color, alin = "left") {
  const k = stats.opciones.letra || 1;   // texto grande: se mide con el tamano real (texto() ya lo agranda al dibujar)
  ctx.font = `${tam * k}px Georgia, serif`;
  const palabras = t.split(" ");
  let linea = "", lineas = [];
  for (const p of palabras) {
    const prueba = linea ? linea + " " + p : p;
    if (ctx.measureText(prueba).width > ancho && linea) { lineas.push(linea); linea = p; } else linea = prueba;
  }
  lineas.push(linea);
  lineas.forEach((l, i) => texto(l, x, y + i * tam * k * 1.3, tam, color, alin, false));
  return lineas.length * k;   // "lineas" que ocupa (con texto grande, cada una cuenta un poco mas)
}

// Boton clicable: se dibuja y se apunta en "zonas" para el clic
function boton(t, x, y, w, h, accion, activo = true, sub = null) {
  const encima = activo && raton.x > x && raton.x < x + w && raton.y > y && raton.y < y + h;
  ctx.fillStyle = !activo ? "rgba(60,50,40,0.6)" : encima ? "#8a5a2b" : "#5c3b1e";
  ctx.strokeStyle = activo ? "#d9b26a" : "#665";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8 * s); ctx.fill(); ctx.stroke();
  if (sub) {   // boton con dos lineas: titulo y explicacion pequena
    texto(t, x + w / 2, y + h * 0.36, 17 * s, activo ? "#f3e3c0" : "#888", "center", true, w - 12 * s);
    texto(sub, x + w / 2, y + h * 0.7, 13 * s, activo ? "#d9c49a" : "#777", "center", false, w - 12 * s);
  } else texto(t, x + w / 2, y + h / 2 + 1, 17 * s, activo ? "#f3e3c0" : "#888", "center", true, w - 10 * s);
  if (activo) zonas.push({ x, y, w, h, accion });
}

// Pone varios botones en fila, centrados. Si no caben a lo ancho (movil), salta a la fila de abajo.
// lista: [{ t, w, accion, activo }]. Devuelve cuantas filas ha usado.
function filaBotones(lista, y, h, hueco = 10 * s) {
  const maxAncho = W - 16 * s;
  const filas = [[]];
  let ancho = 0;
  for (const b of lista) {
    const fila = filas[filas.length - 1];
    if (fila.length && ancho + hueco + b.w > maxAncho) { filas.push([b]); ancho = b.w; }
    else { fila.push(b); ancho += (fila.length > 1 ? hueco : 0) + b.w; }
  }
  filas.forEach((fila, i) => {
    const total = fila.reduce((a, b) => a + b.w, 0) + hueco * (fila.length - 1);
    let x = W / 2 - total / 2;
    for (const b of fila) { boton(b.t, x, y + i * (h + hueco), b.w, h, b.accion, b.activo !== false); x += b.w + hueco; }
  });
  return filas.length;
}

// Puntos de donde salen volando las cartas
function puntoOrigen(o) {
  const yT = mesaY();
  if (o === "mazo") return { x: W * 0.24, y: yT + 60 * s };
  if (o === "manoJ") return { x: W / 2, y: H + 40 * s };
  if (o === "manoV") return { x: W / 2, y: yT };
  if (o === "centro") return { x: W / 2, y: yT + 62 * s };
  return null;
}

// Una carta. "boca" = true si se ve la cara.
// "anim" (opcional) = { t: cuando empezo, o: de donde viene, girar: si se da la vuelta }
function carta(c, x, y, w, h, boca = true, accion = null, resaltar = false, anim = null) {
  if (!anim && c && typeof c === "object" && c._t !== undefined) anim = { t: c._t, o: c._o };
  let k = 1, escalaX = 1;
  if (anim) {
    k = entre((tiempoTotal - anim.t) / DUR_CARTA, 0, 1);
    if (tiempoTotal < anim.t) return;          // todavia no ha salido
    const o = puntoOrigen(anim.o);
    if (o && k < 1) {                           // volando desde su origen
      const e = suave(k);
      x = mezcla(o.x - w / 2, x, e);
      y = mezcla(o.y - h / 2, y, e);
    }
    if (anim.girar && k < 1) {                  // dandose la vuelta: se estrecha y se ensancha
      escalaX = Math.abs(1 - 2 * k);
      boca = k > 0.5;
    }
  }
  const tb = temblorCartas();   // a una vida, con Jeremias loco o tras un golpe: las cartas tiemblan (ambiente.js)
  if (tb) { x += (Math.random() - 0.5) * tb; y += (Math.random() - 0.5) * tb; }
  const clicable = accion && k >= 1;
  const encima = clicable && raton.x > x && raton.x < x + w && raton.y > y && raton.y < y + h;
  // Ayuda: si el raton esta encima de una carta especial boca arriba, apunta que explicar
  const pa = puntoAyuda();
  if (boca && c && k >= 1 && pa.x > x && pa.x < x + w && pa.y > y && pa.y < y + h) {
    const t = textoAyuda(c);
    if (t) ayuda = t;
  }
  if (encima) y -= 10 * s;   // se levanta un poco al pasar el raton
  ctx.save();
  ctx.translate(x + w / 2, 0); ctx.scale(Math.max(0.02, escalaX), 1); ctx.translate(-(x + w / 2), 0);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 8 * s;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6 * s);
  if (!boca) {
    // Dorso: color elegido en Opciones, con marco y un rombo en el centro
    const d = DORSOS[stats.opciones.dorso] || DORSOS.rojo;
    ctx.fillStyle = d.fondo; ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = d.adorno; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x + w * 0.12, y + h * 0.09, w * 0.76, h * 0.82, 4 * s);
    ctx.globalAlpha = 0.6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + h * 0.3); ctx.lineTo(x + w * 0.7, y + h / 2); ctx.lineTo(x + w / 2, y + h * 0.7); ctx.lineTo(x + w * 0.3, y + h / 2); ctx.closePath();
    ctx.globalAlpha = 0.45; ctx.fillStyle = d.adorno; ctx.fill();
    ctx.globalAlpha = 1;
    if (c && c._lupa) {   // la lupa de la tienda: deja ver la carta a traves del dorso
      ctx.fillStyle = "rgba(255,240,200,0.95)"; ctx.font = `bold ${Math.min(20 * s, w * 0.4)}px Georgia, serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(nombreCorto(c), x + w / 2, y + h / 2);
    }
  } else {
    const fondo = c === "calavera" ? "#1c1a18" : c.tipo === "sombra" ? "#1d2238" : c.tipo === "polvo" ? "#c9ab78" : "#f2ead6";
    ctx.fillStyle = fondo; ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = resaltar || encima ? "#ffd36b" : "#8b7355"; ctx.lineWidth = resaltar || encima ? 3 : 2; ctx.stroke();
    dibujarCara(c, x, y, w, h);
  }
  ctx.restore();
  if (clicable) zonas.push({ x, y, w, h, accion });
}

// Donde van los simbolos del palo en el centro de cada numero (como en una baraja de verdad).
// Cada punto es [x, y] de 0 a 1 dentro de la zona central de la carta.
const PIPAS = {
  1: [[0.5, 0.5]],
  2: [[0.5, 0], [0.5, 1]],
  3: [[0.5, 0], [0.5, 0.5], [0.5, 1]],
  4: [[0, 0], [1, 0], [0, 1], [1, 1]],
  5: [[0, 0], [1, 0], [0.5, 0.5], [0, 1], [1, 1]],
  6: [[0, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [1, 1]],
  7: [[0, 0], [1, 0], [0.5, 0.25], [0, 0.5], [1, 0.5], [0, 1], [1, 1]],
  8: [[0, 0], [1, 0], [0.5, 0.25], [0, 0.5], [1, 0.5], [0.5, 0.75], [0, 1], [1, 1]],
  9: [[0, 0], [1, 0], [0, 0.33], [1, 0.33], [0.5, 0.5], [0, 0.67], [1, 0.67], [0, 1], [1, 1]],
  10: [[0, 0], [1, 0], [0.5, 0.17], [0, 0.33], [1, 0.33], [0, 0.67], [1, 0.67], [0.5, 0.83], [0, 1], [1, 1]],
};

// La cara de una carta: numeros con sus palos, figuras con corona, y las especiales dibujadas
function dibujarCara(c, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  if (c === "calavera") {
    dibujarCalavera(cx, cy - h * 0.06, w * 0.3, "#e8e2d4", "#1c1a18");
    texto("CALAVERA", cx, y + h * 0.84, w * 0.13, "#c9c0b0");
    return;
  }
  if (c === "limpia") {   // herradura de la suerte
    ctx.strokeStyle = "#2f5d34"; ctx.lineWidth = w * 0.1; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(cx, cy - h * 0.06, w * 0.22, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
    ctx.lineCap = "butt";
    texto("LIMPIA", cx, y + h * 0.84, w * 0.15, "#2f5d34");
    return;
  }
  if (c.tipo === "sombra") {   // luna menguante
    ctx.fillStyle = "#d8dcf0"; ctx.beginPath(); ctx.arc(cx, cy - h * 0.06, w * 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1d2238"; ctx.beginPath(); ctx.arc(cx + w * 0.1, cy - h * 0.1, w * 0.22, 0, Math.PI * 2); ctx.fill();
    texto("SOMBRA", cx, y + h * 0.84, w * 0.14, "#d8dcf0");
    return;
  }
  if (c.tipo === "comodin") {  // el comodin: una estrella de sheriff dorada
    ctx.fillStyle = "#c9a24a"; ctx.strokeStyle = "#7a5a1a"; ctx.lineWidth = Math.max(1, w * 0.03);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 0.11 : 0.26) * w;
      ctx.lineTo(cx + Math.cos(a) * r, cy - h * 0.06 + Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (w >= 40) texto("COMODÍN", cx, y + h * 0.84, w * 0.14, "#7a5a1a");
    return;
  }
  if (c.tipo === "polvo") {    // remolino de polvo
    ctx.strokeStyle = "#6a4a20"; ctx.lineWidth = Math.max(1, w * 0.035);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy - h * 0.06, w * (0.08 + i * 0.08), i, i + Math.PI * 1.3); ctx.stroke(); }
    texto("POLVO", cx, y + h * 0.84, w * 0.15, "#4a3010");
    return;
  }
  const color = colorPalo(c.palo);
  const r = rango(c);
  // Esquinas: rango y palo pequenos (la de abajo, del reves, como en las cartas de verdad)
  const esquina = (gx, gy) => {
    texto(r, gx, gy, w * 0.19, color);
    texto(c.palo, gx, gy + w * 0.18, w * 0.15, color);
  };
  esquina(x + w * 0.14, y + h * 0.1);
  ctx.save(); ctx.translate(x + w, y + h); ctx.rotate(Math.PI); esquina(w * 0.14, h * 0.1); ctx.restore();

  if (c.tipo === "num") {
    if (w < 40) { texto(c.palo, cx, cy, w * 0.4, color); return; }   // carta muy pequena: solo un palo grande
    const pos = PIPAS[c.valor];
    const zx = x + w * 0.32, zy = y + h * 0.22, zw = w * 0.36, zh = h * 0.56;
    const tam = c.valor === 1 ? w * 0.5 : w * 0.2;
    for (const [px, py] of pos) texto(c.palo, zx + px * zw, zy + py * zh, tam, color);
    return;
  }
  // Figuras (J, Q, K): marco, letra grande con corona y lo que hacen
  ctx.strokeStyle = color; ctx.lineWidth = 1.5;
  ctx.strokeRect(x + w * 0.24, y + h * 0.2, w * 0.52, h * 0.6);
  // Corona: tres picos
  const ky = y + h * 0.33, kw = w * 0.2;
  ctx.fillStyle = "#c9a24a";
  ctx.beginPath();
  ctx.moveTo(cx - kw, ky + kw * 0.5); ctx.lineTo(cx - kw, ky - kw * 0.2); ctx.lineTo(cx - kw * 0.5, ky + kw * 0.15);
  ctx.lineTo(cx, ky - kw * 0.45); ctx.lineTo(cx + kw * 0.5, ky + kw * 0.15); ctx.lineTo(cx + kw, ky - kw * 0.2); ctx.lineTo(cx + kw, ky + kw * 0.5);
  ctx.closePath(); ctx.fill();
  texto(r, cx, y + h * 0.53, w * 0.3, color);
  const efecto = { pasa: "PASA", menos3: "−3", espejo: "ESPEJO" }[c.tipo];
  if (efecto) texto(efecto, cx, y + h * 0.71, w * 0.12, color);
}

// Que hace cada carta especial (se ensena al pasar el raton por encima)
function textoAyuda(c) {
  if (c === "calavera") return "Calavera: quien la roba pierde una vida.";
  if (c === "limpia") return "Limpia: quien la roba cobra 1 ficha del rival.";
  if (c.tipo === "comodin") return "Comodín: vale siempre como la carta de la mesa.";
  return {
    pasa: "J (Jota): pasa. No suma nada al total.",
    menos3: "Q (Reina): resta 3 al total.",
    espejo: "K (Rey): espejo. El rival tiene que jugar 2 cartas seguidas.",
    sombra: "Sombra: solo le gana al 10. Pierde contra todo lo demás.",
    polvo: "Polvo: anula la ronda. Nadie gana ni pierde.",
  }[c.tipo] || null;
}

// Cartelito de ayuda junto al raton
function dibujarAyuda(t) {
  ctx.font = `${15 * s}px Georgia, serif`;
  const w = Math.min(W - 12, ctx.measureText(t).width + 20 * s), h = 30 * s;
  const pa = puntoAyuda();
  const x = Math.max(6, Math.min(pa.x + 14 * s, W - w - 6)), y = Math.max(6, pa.y - h - 10 * s);
  ctx.fillStyle = "rgba(20, 12, 6, 0.95)"; ctx.strokeStyle = "#d9b26a"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6 * s); ctx.fill(); ctx.stroke();
  texto(t, x + 10 * s, y + h / 2, 15 * s, "#f3e3c0", "left", false);
}

// Pregunta al pulsar Esc en la mesa
function dibujarPreguntaSalir() {
  ctx.fillStyle = "rgba(0,0,0,0.75)"; ctx.fillRect(0, 0, W, H);
  texto("¿Volver al menú?", W / 2, H * 0.4, 30 * s, "#e8d3a0");
  texto("Perderás la partida que estás jugando.", W / 2, H * 0.4 + 36 * s, 16 * s, "#a08a60", "center", false);
  const bw = 160 * s, bh = 46 * s, y = H * 0.4 + 70 * s;
  boton("Sí, salir", W / 2 - bw - 10 * s, y, bw, bh, volverAlMenu);
  boton("No, seguir", W / 2 + 10 * s, y, bw, bh, () => { verSalir = false; });
  zonas.slice(-2).forEach((z) => { z.salir = true; });   // solo estos dos botones funcionan ahora
}

// Calavera dibujada con formas (craneo, ojos, nariz y dientes)
function dibujarCalavera(x, y, r, hueso, oscuro) {
  ctx.fillStyle = hueso;
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.85, Math.PI * 2.15); ctx.fill();          // craneo
  ctx.beginPath(); ctx.roundRect(x - r * 0.6, y + r * 0.3, r * 1.2, r * 0.75, r * 0.2); ctx.fill();   // mandibula
  ctx.fillStyle = oscuro;
  ctx.beginPath(); ctx.ellipse(x - r * 0.4, y + r * 0.05, r * 0.27, r * 0.32, 0.2, 0, Math.PI * 2); ctx.fill();   // ojos
  ctx.beginPath(); ctx.ellipse(x + r * 0.4, y + r * 0.05, r * 0.27, r * 0.32, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, y + r * 0.3); ctx.lineTo(x - r * 0.12, y + r * 0.52); ctx.lineTo(x + r * 0.12, y + r * 0.52); ctx.closePath(); ctx.fill();   // nariz
  ctx.strokeStyle = oscuro; ctx.lineWidth = Math.max(1, r * 0.08);
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * r * 0.22, y + r * 0.72); ctx.lineTo(x + i * r * 0.22, y + r * 1.02); ctx.stroke(); }   // dientes
}

// La moneda que decide quien empieza: gira en el aire y cae
function dibujarMoneda(m) {
  const t = entre((tiempoTotal - m.t) / DUR_MONEDA, 0, 1);
  // Vueltas totales: un numero entero de medias vueltas para que caiga en el lado correcto
  const vueltas = 10 * Math.PI + (m.gana === "j" ? 0 : Math.PI);
  const angulo = vueltas * suave(t);
  const ancho = Math.abs(Math.cos(angulo));
  const cara = Math.cos(angulo) >= 0;   // cara = tu lado; cruz = el sombrero del vaquero
  const yT = mesaY();
  const x = W / 2, y = yT + 70 * s - Math.sin(t * Math.PI) * 190 * s;   // sube y baja
  const R = 34 * s;
  ctx.save();
  ctx.translate(x, y); ctx.scale(Math.max(0.04, ancho), 1);
  ctx.fillStyle = "#8a6a1e"; ctx.beginPath(); ctx.arc(0, 2 * s, R, 0, Math.PI * 2); ctx.fill();   // canto
  ctx.fillStyle = "#e0b84a"; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#a07a20"; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, Math.PI * 2); ctx.stroke();
  if (cara) texto("TÚ", 0, 1 * s, R * 0.7, "#6a4a10");
  else {   // sombrero vaquero en miniatura
    ctx.fillStyle = "#6a4a10";
    ctx.beginPath(); ctx.ellipse(0, R * 0.2, R * 0.6, R * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-R * 0.3, -R * 0.35, R * 0.6, R * 0.55, R * 0.12); ctx.fill();
  }
  ctx.restore();
  if (t >= 1) texto(m.gana === "j" ? "¡Empiezas tú!" : "Empieza el vaquero", W / 2, yT + 125 * s, 20 * s, "#ffd36b");
  else texto("La moneda decide quién empieza...", W / 2, yT + 125 * s, 18 * s, "#f3e3c0");
}

// Montoncito de fichas
function dibujarFichas(n, x, y, r) {
  for (let i = 0; i < n; i++) {
    const yy = y - i * r * 0.42;
    ctx.fillStyle = "#3a0d0d";
    ctx.beginPath(); ctx.ellipse(x, yy + r * 0.18, r, r * 0.38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 ? "#e8e0d0" : "#a82424";
    ctx.beginPath(); ctx.ellipse(x, yy, r, r * 0.38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 1; ctx.stroke();
  }
}

