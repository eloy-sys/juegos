// ---------- ANIMACIONES DEL VAQUERO (beber, colocarse el sombrero, barajar) ----------
let animVaquero = null;   // { tipo, t, dur }
let relojAnim = 12;       // segundos hasta la proxima manía
function empezarAnim(tipo) {
  if (escena !== "mesa") return;
  const dur = { beber: 2.6, sombrero: 1.4, barajar: 1.3, golpe: 1.0, dedos: 1.8, barbilla: 2.4, pipa: 2.2 }[tipo];
  animVaquero = { tipo, t: tiempoTotal, dur };
  if (tipo === "beber") despues(1.2, () => sonido("trago"));
  if (tipo === "golpe") despues(0.48, impactoMesa);                                          // ¡PUM! en la mesa (gestos.js)
  if (tipo === "dedos") for (let i = 0; i < 7; i++) despues(0.12 + i * 0.22, () => sonido("dedo"));   // tamborilea
  if (tipo === "pipa") despues(1.5, () => { humoGrande = tiempoTotal; });                     // calada: nube de humo
  if (tipo === "barajar") for (let i = 0; i < 6; i++) despues(0.25 + i * 0.13, () => sonido("carta"));
}
// Donde estan sus manos (y la botella y el sombrero) en este momento
function posManos(cx, yT) {
  const reposoI = { x: cx - 85 * s, y: yT + 6 * s }, reposoD = { x: cx + 85 * s, y: yT + 6 * s };
  const r = { i: reposoI, d: reposoD, botella: null, inclina: 0, sombrero: 0, barajar: null };
  const a = animVaquero;
  if (!a || escena !== "mesa") return r;
  const k = (tiempoTotal - a.t) / a.dur;
  if (k < 0 || k > 1) return r;
  const hy = yT - 165 * s;   // altura de la cabeza
  const ir = (A, B, f) => ({ x: mezcla(A.x, B.x, suave(f)), y: mezcla(A.y, B.y, suave(f)) });
  const tramo = (k0, k1) => entre((k - k0) / (k1 - k0), 0, 1);   // 0..1 dentro de un trozo de la animacion
  if (a.tipo === "beber") {
    const botella = { x: cx + 118 * s, y: yT - 2 * s }, boca = { x: cx + 16 * s, y: hy + 10 * s };
    if (k < 0.2) r.d = ir(reposoD, botella, tramo(0, 0.2));
    else if (k < 0.45) r.d = ir(botella, boca, tramo(0.2, 0.45));
    else if (k < 0.65) r.d = boca;
    else if (k < 0.85) r.d = ir(boca, botella, tramo(0.65, 0.85));
    else r.d = ir(botella, reposoD, tramo(0.85, 1));
    if (k >= 0.2 && k < 0.85) { r.botella = r.d; r.inclina = -2.0 * Math.min(tramo(0.3, 0.45), 1 - tramo(0.65, 0.78)); }
  }
  if (a.tipo === "sombrero") {
    const ala = { x: cx + 42 * s, y: hy - 24 * s };
    r.d = k < 0.35 ? ir(reposoD, ala, tramo(0, 0.35)) : k < 0.7 ? ala : ir(ala, reposoD, tramo(0.7, 1));
    r.sombrero = k >= 0.35 && k < 0.7 ? Math.sin(tramo(0.35, 0.7) * Math.PI) * 7 * s : 0;
  }
  if (a.tipo === "golpe") {   // levanta la mano y la deja caer de golpe
    const alto = { x: cx + 70 * s, y: yT - 80 * s }, mesa = { x: cx + 72 * s, y: yT + 4 * s };
    if (k < 0.4) r.d = ir(reposoD, alto, tramo(0, 0.4));
    else if (k < 0.48) { const f = tramo(0.4, 0.48); r.d = { x: mezcla(alto.x, mesa.x, f), y: mezcla(alto.y, mesa.y, f * f) }; }
    else if (k < 0.75) r.d = mesa;
    else r.d = ir(mesa, reposoD, tramo(0.75, 1));
  }
  if (a.tipo === "dedos") r.d = { x: reposoD.x - 10 * s, y: reposoD.y - Math.abs(Math.sin(k * Math.PI * 7)) * 6 * s };   // tamborilea
  if (a.tipo === "barbilla") {   // se rasca la barbilla, pensando
    const barb = { x: cx - 8 * s, y: hy + 26 * s };
    r.i = k < 0.2 ? ir(reposoI, barb, tramo(0, 0.2)) : k < 0.8 ? { x: barb.x + Math.sin(k * 40) * 2 * s, y: barb.y } : ir(barb, reposoI, tramo(0.8, 1));
  }
  if (a.tipo === "pipa") {       // coge la pipa y le da una calada
    const pip = { x: cx + 30 * s, y: hy + 20 * s };
    r.d = k < 0.25 ? ir(reposoD, pip, tramo(0, 0.25)) : k < 0.75 ? pip : ir(pip, reposoD, tramo(0.75, 1));
  }
  if (a.tipo === "barajar") {
    const f = k < 0.15 ? tramo(0, 0.15) : k > 0.85 ? 1 - tramo(0.85, 1) : 1;
    r.i = ir(reposoI, { x: cx - 30 * s, y: yT - 22 * s }, f);
    r.d = ir(reposoD, { x: cx + 30 * s, y: yT - 22 * s }, f);
    r.barajar = k;
  }
  return r;
}

// Donde esta la mano derecha del vaquero en la escena final
function manoDerechaFinal(cx, yT) {
  const t = tiempoEscena;
  const reposo = { x: cx + 85 * s, y: yT + 6 * s };
  const debajo = { x: cx + 100 * s, y: yT + 60 * s };     // debajo de la mesa (la tapa la mesa)
  const pecho = { x: cx + 45 * s, y: yT - 75 * s };
  const apuntar = { x: cx + 8 * s, y: yT - 95 * s };
  const ir = (a, b, k) => ({ x: mezcla(a.x, b.x, suave(k)), y: mezcla(a.y, b.y, suave(k)) });
  if (t < M.agacha) return reposo;
  if (t < M.sube) return ir(reposo, debajo, (t - M.agacha) / (M.sube - M.agacha));
  if (t < M.carga) return ir(debajo, pecho, (t - M.sube) / (M.carga - M.sube));
  if (t < M.gira) return pecho;
  if (t < M.apunta) return ir(pecho, apuntar, (t - M.gira) / (M.apunta - M.gira));
  return apuntar;
}

// El vaquero. En la presentacion del menu: primero la silla de espaldas, luego gira (se estrecha y se ensancha).
function dibujarVaquero() {
  const pres = presentacion();
  if (!pres || pres.ancho >= 1 && !pres.espalda) { dibujarVaqueroDeFrente(pres); return; }
  const cx = W / 2;
  ctx.save();
  ctx.translate(cx + pres.balanceo, 0); ctx.scale(Math.max(0.02, pres.ancho), 1); ctx.translate(-cx, 0);
  if (pres.espalda) dibujarSillaDeEspaldas(cx);
  else dibujarVaqueroDeFrente(pres);
  ctx.restore();
}

// La silla vista por detras: tapa al vaquero. Solo asoma la copa de su sombrero... y el humo de su pipa.
function dibujarSillaDeEspaldas(cx) {
  const yT = mesaY();
  const by = yT - 187 * s;   // donde estaria el ala del sombrero
  // Copa del sombrero asomando por encima del respaldo
  ctx.fillStyle = ropaActual().copa;
  ctx.beginPath();
  ctx.moveTo(cx - 27 * s, by); ctx.lineTo(cx - 25 * s, by - 38 * s);
  ctx.quadraticCurveTo(cx - 12 * s, by - 46 * s, cx, by - 36 * s);
  ctx.quadraticCurveTo(cx + 12 * s, by - 46 * s, cx + 25 * s, by - 38 * s);
  ctx.lineTo(cx + 27 * s, by); ctx.closePath(); ctx.fill();
  dibujarHumo(cx + 58 * s, yT - 176 * s);   // el humo de la pipa asoma por un lado
  // Respaldo grande de madera, de espaldas (mas ancho y mas cerca que de frente)
  ctx.fillStyle = "#2c1b0d";
  ctx.beginPath(); ctx.roundRect(cx - 64 * s, yT - 205 * s, 128 * s, 215 * s, [24 * s, 24 * s, 0, 0]); ctx.fill();
  ctx.strokeStyle = "#160d06"; ctx.lineWidth = 3 * s;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 24 * s, yT - 196 * s); ctx.lineTo(cx + i * 24 * s, yT + 8 * s); ctx.stroke(); }
  ctx.strokeStyle = "#3d2614"; ctx.lineWidth = 6 * s;   // travesano
  ctx.beginPath(); ctx.moveTo(cx - 60 * s, yT - 120 * s); ctx.lineTo(cx + 60 * s, yT - 120 * s); ctx.stroke();
  ctx.fillStyle = "#3a2412";
  ctx.beginPath(); ctx.arc(cx - 57 * s, yT - 200 * s, 8 * s, 0, Math.PI * 2); ctx.arc(cx + 57 * s, yT - 200 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
}

// La pipa: 0 = en la boca, 1 = en la mano, apoyada en la mesa. Cuando habla, se la saca de la boca.
let pipaFuera = 0, pipaUltimaVez = 0;
function dibujarVaqueroDeFrente(pres) {
  const ropa = ropaActual();   // colores de su ropa (el Baul) o del rival de esta noche
  const h = humor();
  const loco = h === "loco", enfadado = h === "enfadado", suplica = h === "suplica";
  const tiembla = (loco ? (Math.random() - 0.5) * 4 * s : suplica ? (Math.random() - 0.5) * 1.5 * s : 0) + temblorRival();   // el forastero de la Noche 6 tiembla de miedo
  const cx = W / 2 + tiembla;
  // Respira (fuerte si esta nervioso), bota si se rie y da un respingo si se sorprende
  const sust = gestoActual() === "sorpresa" ? Math.max(0, 1 - (tiempoTotal - gesto.t) / 0.5) : 0;
  const yT = mesaY() + respiracion() - (gestoActual() === "risa" ? Math.abs(Math.sin(tiempoTotal * 22)) * 3 * s : 0) - sust * 9 * s;
  const hueso = "#d9d2c3";
  const hablando = vozHablando() || (dialogo && dialogo.letras < dialogo.frases[dialogo.i].length);

  // Silla de respaldo alto, con tablones (si se levanta, la silla se queda: la dibuja otrolado.js)
  if (!sinSillaRival) dibujarSillaVacia(cx);

  const encorvado = suplica ? 10 * s : dormido ? 9 * s : 0;   // un poco encorvado cuando suplica (o cuando se duerme)
  const hombro = { x: cx, y: yT - 120 * s + encorvado };
  const m = posManos(cx, yT);   // donde estan sus manos ahora (se mueven al beber, barajar...)
  let manoD = escena === "muerte" ? manoDerechaFinal(cx, yT) : m.d;
  // Cuando habla (o va a hablar) se saca la pipa: la mano sube a la boca, coge la pipa y la baja a la mesa
  const conPipa = ropa.paja !== false && escena !== "muerte";
  const charla = conPipa && (vozHablando() || !!dialogo);
  const dtPipa = entre(tiempoTotal - pipaUltimaVez, 0, 0.1); pipaUltimaVez = tiempoTotal;
  pipaFuera = entre(pipaFuera + (charla ? 1 : -1) * dtPipa / 0.9, 0, 1);
  const reposoD = { x: cx + 85 * s, y: yT + 6 * s };
  const manoLibre = Math.abs(manoD.x - reposoD.x) < 0.5 && Math.abs(manoD.y - reposoD.y) < 0.5;   // no esta bebiendo, barajando...
  const bocaPipa = { x: cx + 16 * s, y: yT - 165 * s + 14 * s };
  if (conPipa && manoLibre && pipaFuera > 0) {
    const f = pipaFuera < 0.5 ? suave(pipaFuera / 0.5) : suave((pipaFuera - 0.5) / 0.5);
    const A = pipaFuera < 0.5 ? reposoD : bocaPipa, B = pipaFuera < 0.5 ? bocaPipa : reposoD;
    manoD = { x: mezcla(A.x, B.x, f), y: mezcla(A.y, B.y, f) };
  }
  const manoI = m.i;
  const codoI = { x: mezcla(hombro.x, manoI.x, 0.5) - 25 * s, y: mezcla(hombro.y, manoI.y, 0.5) + 10 * s };
  const codoD = { x: mezcla(hombro.x, manoD.x, 0.5) + 25 * s, y: mezcla(hombro.y, manoD.y, 0.5) + 10 * s };

  // Abrigo largo: un trapecio oscuro con solapas, encima del cuerpo de palo
  ctx.fillStyle = ropa.abrigo;
  ctx.beginPath();
  ctx.moveTo(cx - 26 * s, hombro.y - 6 * s); ctx.lineTo(cx + 26 * s, hombro.y - 6 * s);
  ctx.lineTo(cx + 44 * s, yT + 12 * s); ctx.lineTo(cx - 44 * s, yT + 12 * s); ctx.closePath(); ctx.fill();
  // Camisa clara que asoma entre las solapas, y botones
  ctx.fillStyle = "#6d5a44";
  ctx.beginPath(); ctx.moveTo(cx - 10 * s, hombro.y - 6 * s); ctx.lineTo(cx + 10 * s, hombro.y - 6 * s); ctx.lineTo(cx, hombro.y + 45 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b08d4a";
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx + 14 * s, hombro.y + (55 + i * 22) * s, 2.2 * s, 0, Math.PI * 2); ctx.fill(); }

  // Brazos (mangas del abrigo): el izquierdo siempre en la mesa; el derecho coge el arma en la escena final
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = ropa.abrigo; ctx.lineWidth = 11 * s;
  ctx.beginPath();
  ctx.moveTo(hombro.x - 18 * s, hombro.y); ctx.lineTo(codoI.x, codoI.y); ctx.lineTo(manoI.x, manoI.y - 4 * s);
  ctx.moveTo(hombro.x + 18 * s, hombro.y); ctx.lineTo(codoD.x, codoD.y); ctx.lineTo(manoD.x, manoD.y + (escena === "muerte" ? 0 : -4 * s));
  ctx.stroke();
  // Los huesos del stickman se ven por dentro, finitos
  ctx.strokeStyle = hueso; ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.moveTo(hombro.x - 18 * s, hombro.y); ctx.lineTo(codoI.x, codoI.y); ctx.lineTo(manoI.x, manoI.y);
  ctx.moveTo(hombro.x + 18 * s, hombro.y); ctx.lineTo(codoD.x, codoD.y); ctx.lineTo(manoD.x, manoD.y);
  ctx.stroke();

  // Panuelo rojo al cuello
  const hy = yT - 165 * s + encorvado;
  dibujarPeloRival(ropa, cx, hy);   // melena (solo Clementine)
  ctx.fillStyle = ropa.panuelo;
  ctx.beginPath(); ctx.moveTo(cx - 20 * s, hy + 24 * s); ctx.lineTo(cx + 20 * s, hy + 24 * s); ctx.lineTo(cx + 4 * s, hy + 50 * s); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, hy + 26 * s, 21 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();

  // Cabeza
  ctx.strokeStyle = hueso; ctx.lineWidth = 4 * s;
  ctx.fillStyle = "#14100c";
  ctx.beginPath(); ctx.arc(cx, hy, 28 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Sombra del ala del sombrero sobre la parte de arriba de la cara: los ojos brillan dentro
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, hy, 26 * s, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = "rgba(0,0,0,0.75)"; ctx.fillRect(cx - 30 * s, hy - 30 * s, 60 * s, 26 * s);
  ctx.restore();
  // Cicatriz encima del ojo izquierdo (recuerdo de la noche de 1887)
  ctx.strokeStyle = ropa.cicatriz === false ? "rgba(0,0,0,0)" : "#8a7d68"; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.moveTo(cx - 17 * s, hy - 14 * s); ctx.lineTo(cx - 5 * s, hy + 6 * s);
  ctx.moveTo(cx - 14 * s, hy - 6 * s); ctx.lineTo(cx - 9 * s, hy - 8 * s); ctx.moveTo(cx - 11 * s, hy + 1 * s); ctx.lineTo(cx - 6 * s, hy - 1 * s); ctx.stroke();

  // Parpadea cada pocos segundos (menos cuando esta loco: ya no parpadea)
  const parpadeo = !loco && parpadeando();
  ctx.shadowColor = enfadado ? "#ff2020" : ropa.ojos || "#ffe9b0"; ctx.shadowBlur = 8 * s;   // brillo de los ojos

  // Ojos (si esta poniendo una cara especial, la dibuja vivo.js y se salta la normal)
  const gst = gestoActual();
  if (gst) dibujarGesto(gst, cx, hy, hueso);
  else if (parpadeo || forasteroDormido() || (dormido && !rivalActual())) {   // forasteroDormido: Noche 6, todavia no ha despertado
    ctx.strokeStyle = "#e8e0c8"; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(cx - 14 * s, hy - 3 * s); ctx.lineTo(cx - 6 * s, hy - 3 * s); ctx.moveTo(cx + 6 * s, hy - 3 * s); ctx.lineTo(cx + 14 * s, hy - 3 * s); ctx.stroke();
  } else if (loco) {
    ctx.fillStyle = "#f5f5dc";
    ctx.beginPath(); ctx.arc(cx - 10 * s, hy - 3 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 11 * s, hy - 2 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(cx - 10 * s + (Math.random() - 0.5) * 4 * s, hy - 3 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill();
  } else {
    const ojo = mirarA(cx, hy);   // te sigue con la mirada (gestos.js)
    const mira = miradaRival() + ojo.x;   // al despertar, el forastero mira a los lados
    ctx.fillStyle = enfadado ? "#ff3b3b" : "#e8e0c8";
    ctx.beginPath(); ctx.arc(cx - 10 * s + mira, hy - 3 * s + ojo.y, 3 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 10 * s + mira, hy - 3 * s + ojo.y, 3 * s, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3 * s;
    if (enfadado) {   // cejas enfadadas (hacia abajo en el centro)
      ctx.beginPath(); ctx.moveTo(cx - 17 * s, hy - 13 * s); ctx.lineTo(cx - 5 * s, hy - 8 * s);
      ctx.moveTo(cx + 17 * s, hy - 13 * s); ctx.lineTo(cx + 5 * s, hy - 8 * s); ctx.stroke();
    }
    if (suplica) {    // cejas tristes (hacia arriba en el centro) y una lagrima
      ctx.beginPath(); ctx.moveTo(cx - 17 * s, hy - 8 * s); ctx.lineTo(cx - 5 * s, hy - 13 * s);
      ctx.moveTo(cx + 17 * s, hy - 8 * s); ctx.lineTo(cx + 5 * s, hy - 13 * s); ctx.stroke();
      const caida = (tiempoTotal * 12) % 14;
      ctx.fillStyle = "#8fc7ff"; ctx.beginPath(); ctx.arc(cx - 11 * s, hy + (2 + caida) * s, 2 * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.shadowBlur = 0;
  // Tic del Duelo al Sol: "nervioso" (va de farol o tiene malas cartas) o "confiado" (carta buena)
  const tic = ticVaquero();
  if (tic === "nervioso") {   // gota de sudor que cae por la frente
    const caida = (tiempoTotal * 10) % 16;
    ctx.fillStyle = "#9fd0ff";
    ctx.beginPath(); ctx.arc(cx + 20 * s, hy - 12 * s + caida * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
  }
  if (ropa.barba) dibujarBarba(ropa.barba, cx, hy);   // Josiah, el padre (modos.js)
  // Boca (se abre y se cierra cuando habla)
  ctx.lineWidth = 2.5 * s; ctx.strokeStyle = hueso; ctx.beginPath();
  if (gst && !hablando) { }   // la boca ya la ha dibujado el gesto
  else if (hablando) {
    // Con voz: la boca se abre segun lo fuerte que habla. Sin voz: abre y cierra mientras sale el texto.
    const abre = vozHablando() ? (1.2 + nivelVoz() * 8) * s : (2 + Math.abs(Math.sin(tiempoTotal * 18)) * 5) * s;
    ctx.ellipse(cx - 1 * s, hy + 12 * s, 6 * s, abre, 0, 0, Math.PI * 2);
  }
  else if (tic === "confiado" && !loco) ctx.arc(cx, hy + 6 * s, 9 * s, Math.PI * 0.2, Math.PI * 0.8);   // sonrisita
  else if (loco) { ctx.moveTo(cx - 14 * s, hy + 10 * s); for (let i = 1; i <= 6; i++) ctx.lineTo(cx - 14 * s + i * 4.6 * s, hy + (i % 2 ? 15 : 10) * s); }
  else if (enfadado || suplica) ctx.arc(cx, hy + 18 * s, 8 * s, Math.PI * 1.15, Math.PI * 1.85);
  else { ctx.moveTo(cx - 8 * s, hy + 12 * s); ctx.lineTo(cx + 6 * s, hy + 12 * s); }
  ctx.stroke();
  // La pipa en la boca (antes era una paja). Se mueve un poco; nervioso, muy rapido y echa mas humo
  const mordida = Math.sin(tiempoTotal * (loco ? 9 : tic === "nervioso" ? 16 : 2.5)) * 2 * s;
  if (conPipa) {
    if (pipaFuera < 0.5 || !manoLibre) dibujarPipa(cx, hy, mordida);
    else {   // la pipa va en la mano (se mueve con ella)
      ctx.save(); ctx.translate(manoD.x - bocaPipa.x - 10 * s, manoD.y - bocaPipa.y - 16 * s * suave((pipaFuera - 0.5) / 0.5));   // un poco por encima del borde de la mesa, para que se vea
      dibujarPipa(cx, hy, 0);
      ctx.restore();
    }
  }
  if (!rivalActual()) dibujarZetas(cx, hy);   // dormido: Z z Z

  // Sombrero vaquero: copa con la parte de arriba hundida y ala que sube por los lados
  const by = hy - 22 * s - m.sombrero - sust * 7 * s;   // altura del ala (sube cuando se lo coloca... o del susto)
  ctx.fillStyle = ropa.copa;
  ctx.beginPath();          // copa
  ctx.moveTo(cx - 27 * s, by);
  ctx.lineTo(cx - 25 * s, by - 38 * s);
  ctx.quadraticCurveTo(cx - 12 * s, by - 46 * s, cx, by - 36 * s);    // el hundido del centro
  ctx.quadraticCurveTo(cx + 12 * s, by - 46 * s, cx + 25 * s, by - 38 * s);
  ctx.lineTo(cx + 27 * s, by); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1a110a";                                           // cinta
  ctx.beginPath(); ctx.moveTo(cx - 27 * s, by - 3 * s); ctx.lineTo(cx + 27 * s, by - 3 * s); ctx.lineTo(cx + 26 * s, by - 11 * s); ctx.lineTo(cx - 26 * s, by - 11 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c9a24a";                                           // balas en la cinta
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.roundRect(cx + i * 9 * s - 1.5 * s, by - 10 * s, 3 * s, 6 * s, 1.5 * s); ctx.fill(); }
  ctx.fillStyle = ropa.ala;                                            // ala, curvada hacia arriba en las puntas
  ctx.beginPath();
  ctx.moveTo(cx - 60 * s, by - 12 * s);
  ctx.quadraticCurveTo(cx - 45 * s, by + 4 * s, cx, by + 4 * s);
  ctx.quadraticCurveTo(cx + 45 * s, by + 4 * s, cx + 60 * s, by - 12 * s);
  ctx.quadraticCurveTo(cx + 40 * s, by - 4 * s, cx, by - 4 * s);
  ctx.quadraticCurveTo(cx - 40 * s, by - 4 * s, cx - 60 * s, by - 12 * s);
  ctx.fill();
  ctx.lineCap = "butt"; ctx.lineJoin = "miter";
  // Adorno comprado en el Baul: pluma o flor en la cinta, estrella en el pecho
  if (ropa.adorno && ropa.adorno !== "nada") dibujarAdorno(ropa.adorno, cx + (ropa.adorno === "flor" ? -16 * s : 18 * s), by, ropa.adorno === "estrella" ? { x: cx - 20 * s, y: hombro.y + 34 * s } : null);

  // El arma en la escena final
  if (escena === "muerte" && tiempoEscena >= M.sube) dibujarArmaEscena(manoD.x, manoD.y);
  if (!pres) zonasTocarVaquero(cx, hy, by);   // si le tocas el sombrero o la cara, reacciona (gestos.js)

  // Bocadillo con lo que dice
  if (bocadillo && !dialogo) {
    // Parte la frase en lineas para que quepa (los secretos son largos)
    const tam = 16 * s, maxAncho = Math.min(320 * s, W * 0.42);
    ctx.font = `italic ${tam}px Georgia, serif`;
    const lineas = [];
    let linea = "";
    for (const palabra of bocadillo.texto.split(" ")) {
      const prueba = linea ? linea + " " + palabra : palabra;
      if (ctx.measureText(prueba).width > maxAncho && linea) { lineas.push(linea); linea = palabra; } else linea = prueba;
    }
    lineas.push(linea);
    const ancho = Math.max(...lineas.map((l) => ctx.measureText(l).width)) + 24 * s;
    const alto = lineas.length * tam * 1.3 + 14 * s;
    const bx = Math.min(cx + 60 * s, W - ancho - 10), by = Math.max(8 * s, hy - 70 * s - alto);
    ctx.fillStyle = "rgba(240, 228, 200, 0.94)";
    ctx.beginPath(); ctx.roundRect(bx, by, ancho, alto, 10 * s); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx + 14 * s, by + alto); ctx.lineTo(bx + 4 * s, by + alto + 14 * s); ctx.lineTo(bx + 30 * s, by + alto); ctx.fill();   // piquito
    ctx.fillStyle = "#2b1d10"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    lineas.forEach((l, i) => ctx.fillText(l, bx + 12 * s, by + 7 * s + tam * 0.65 + i * tam * 1.3));
  }
}

// El arma en la escena final: primero de lado (la coge y la carga), luego gira y te apunta de frente
function dibujarArmaEscena(x, y) {
  const t = tiempoEscena;
  const giro = entre((t - M.gira) / (M.apunta - M.gira), 0, 1);   // 0 = de lado, 1 = de frente
  if (giro < 1) {
    // Carga: la corredera de la escopeta va atras y adelante / el martillo de la pistola
    const kc = entre((t - M.carga) / 0.5, 0, 1);
    const bombeo = Math.sin(kc * Math.PI);
    dibujarArmaLado(x, y, 1 - giro, bombeo);
  }
  if (giro > 0) {
    const cerca = giro * 0.6 + entre((t - M.apunta) / (M.disparo - M.apunta), 0, 1) * 0.4;
    dibujarArmaFrente(x, y, cerca);
  }
}

function dibujarArmaLado(x, y, ancho, bombeo) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(Math.max(0.02, ancho), 1);
  if (armaFinal === "escopeta") {
    ctx.fillStyle = "#5a3a22"; ctx.beginPath(); ctx.moveTo(0, -5 * s); ctx.lineTo(40 * s, -2 * s); ctx.lineTo(44 * s, 12 * s); ctx.lineTo(4 * s, 6 * s); ctx.closePath(); ctx.fill(); // culata
    ctx.fillStyle = "#444"; ctx.fillRect(-95 * s, -6 * s, 98 * s, 5 * s);       // canon de arriba
    ctx.fillStyle = "#3a3a3a"; ctx.fillRect(-90 * s, -1 * s, 92 * s, 4 * s);   // canon de abajo
    ctx.fillStyle = "#6b4a2e"; ctx.fillRect((-62 + bombeo * 14) * s, -2 * s, 24 * s, 8 * s);  // corredera
  } else {
    ctx.fillStyle = "#444"; ctx.fillRect(-38 * s, -6 * s, 44 * s, 9 * s);       // canon
    ctx.fillStyle = "#5a3a22"; ctx.fillRect(-2 * s, -2 * s, 10 * s, 18 * s);   // empunadura
    ctx.fillStyle = "#333"; ctx.fillRect((2 + bombeo * 5) * s, -11 * s, 5 * s, 6 * s);  // martillo
  }
  ctx.restore();
  if (bombeo > 0.3) texto("¡clac!", x - 30 * s, y - 30 * s, 16 * s, "#e8d3a0");
}

// El arma vista de frente: los agujeros del canon te apuntan
function dibujarArmaFrente(x, y, avance) {
  const temblor = tiempoEscena > M.apunta ? (Math.random() - 0.5) * 6 * s : 0;
  const R = (6 + 24 * avance) * s;
  x += temblor; y += temblor;
  ctx.fillStyle = "#3a3a3a";
  if (armaFinal === "escopeta") {
    ctx.beginPath(); ctx.roundRect(x - R * 2.3, y - R * 1.3, R * 4.6, R * 2.6, R * 0.5); ctx.fill();
    for (const lado of [-1, 1]) {
      ctx.fillStyle = "#555"; ctx.beginPath(); ctx.arc(x + lado * R * 1.1, y, R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(x + lado * R * 1.1, y, R * 0.65, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = "#5a3a22"; ctx.fillRect(x - R * 0.6, y, R * 1.2, R * 2.6);   // empunadura
    ctx.fillStyle = "#555"; ctx.beginPath(); ctx.arc(x, y, R * 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(x, y, R * 0.6, 0, Math.PI * 2); ctx.fill();
  }
}

