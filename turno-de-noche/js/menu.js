'use strict';
// El menú: noches, extras, noche personalizada y pantallas de fin
// ---------- Menú: elegir noche, extras y noche personalizada
const ALL = QS.has('todo'); // ?todo  → todo desbloqueado (para probar)
function buildTitle() {
  const sel = $('nightsel'); sel.innerHTML = '';
  for (let n = 1; n <= 7; n++) {
    const b = document.createElement('button'), open = ALL || n <= SAVE.unlocked;
    b.textContent = open ? n : '🔒'; b.disabled = !open; b.title = open ? NIGHT_INFO[n][0] : 'Supera la noche anterior';
    if (n === NIGHT && !CUSTOM) b.classList.add('on');
    b.onclick = () => { location.search = '?noche=' + n + (ALL ? '&todo' : ''); };
    sel.appendChild(b);
  }
  const info = CUSTOM ? ['Noche personalizada', MONSTERS.filter(([k]) => CFG[k]).map(([k, nm]) => `${nm} (${CFG[k]})`).join(' · ') || 'Sin monstruos... ¿seguro?'] : NIGHT_INFO[NIGHT];
  $('nightdesc').innerHTML = `<b>${CUSTOM ? '' : 'Noche ' + NIGHT + ' — '}${info[0]}.</b> ${info[1]}`;
  const k = [['<kbd>WASD</kbd> + <kbd>Ratón</kbd>', 'Moverte y mirar (también con las flechas) · <kbd>Shift</kbd> correr'],
             ['<kbd>E</kbd>', 'Usar: reparar, interruptores, recoger objetos'],
             ['<kbd>TAB</kbd> <kbd>1</kbd>-<kbd>5</kbd>', 'Cámaras (solo desde la oficina)'],
             ['<kbd>ESPACIO</kbd>', CFG.final ? 'Persiana (esta noche está rota)' : 'Persiana de la oficina (gasta energía)']];
  if (CFG.foto || CFG.club) k.push(['<kbd>Q</kbd>', 'Cerrar el conducto de ventilación (gasta energía)']);
  k.push(['<kbd>F</kbd>', 'Linterna']);
  k.push(['<kbd>L</kbd>', 'Lumi pequeña de la oficina: canta para distraer a los monstruos (gasta energía)']);
  if (CFG.idol) k.push(['<kbd>X</kbd>', 'Cortar el altavoz que estás viendo en la cámara']);
  if (CFG.fan) k.push(['<kbd>R</kbd>', 'Ritmo de pánico: cuando el fan esté en tu puerta, canta con Lumi para echarlo']);
  $('titlekeys').innerHTML = k.map(([a, b]) => `<span>${a}</span><span>${b}</span>`).join('');
  const customOpen = ALL || SAVE.beaten.includes(5);
  $('custombtn').disabled = !customOpen; if (!customOpen) { $('custombtn').textContent = '🔒 Noche personalizada'; $('custombtn').title = 'Supera la noche 5'; }
  const h = ['<kbd>WASD</kbd> moverse', '<kbd>E</kbd> usar', '<kbd>TAB</kbd> cámaras (clic = siguiente)', '<kbd>ESPACIO</kbd> persiana', '<kbd>L</kbd> Lumi pequeña', '<kbd>F</kbd> linterna'];
  if (CFG.foto || CFG.club) h.push('<kbd>Q</kbd> conducto'); if (CFG.idol) h.push('<kbd>X</kbd> cortar altavoz'); if (CFG.fan) h.push('<kbd>R</kbd> ritmo');
  $('hints').innerHTML = h.join(' · ');
}
$('extrasbtn').onclick = () => {
  $('extrascount').textContent = `Objetos encontrados: ${SAVE.items.length}/${ITEMS.length}`;
  $('extraslist').innerHTML = ITEMS.map(it => SAVE.items.includes(it.id) ? `<div><b>📼 ${it.t}</b><br>${it.x}</div>` : `<div>🔒 ??? <span style="color:#777">(aparece desde la noche ${it.n})</span></div>`).join('');
  $('extras').style.display = 'flex';
};
$('custombtn').onclick = () => {
  if ($('custombtn').disabled) return;
  $('customlist').innerHTML = MONSTERS.map(([k, nm]) => `<span>${nm}</span><input type="range" min="0" max="20" value="${CUSTOM ? CFG[k] : (k === 'fan' ? 10 : 0)}" data-k="${k}" oninput="this.nextElementSibling.textContent=this.value"><b>${CUSTOM ? CFG[k] : (k === 'fan' ? 10 : 0)}</b>`).join('');
  $('custom').style.display = 'flex';
};
$('customgo').onclick = () => {
  const v = MONSTERS.map(([k]) => document.querySelector(`#customlist input[data-k="${k}"]`).value);
  location.search = '?custom=' + v.join('.') + (ALL ? '&todo' : '');
};
buildTitle();
const WIN_QUOTES = {
  1:'¡Lo conseguiste! Mañana vuelves, ¿vale? Prometo cantar más fuerte...',
  2:'¡Nada de fotos sin permiso! Gracias por protegerme ♪',
  3:'Mientras tú estés aquí, nadie me va a apagar.',
  4:'Esa voz... me daba pena. Creo que ella también quería cantar.',
  5:'¡Tres a la vez! Eres el mejor vigilante del mundo.',
  6:'...¿qué ha pasado? Me duele la cabeza... ¿te he hecho daño?',
};
function gameOver(msg, title = 'FIN DEL TURNO') {
  if (G.state !== 'play') return;
  G.state = 'over'; closePanel(); if (G.cams) toggleCams(); $('hud').style.display = 'none';
  if (document.pointerLockElement) document.exitPointerLock();
  musicVol = 0; songs.forEach(a => a.pause()); if (synthGain) synthGain.gain.value = 0; if (breathGain) breathGain.gain.value = 0;
  $('over').querySelector('h1').textContent = title; $('overmsg').textContent = msg; $('over').style.display = 'flex';
}
function finaleResult(ok) {
  if (!ok) { G.state = 'play'; return gameOver('El concierto se vino abajo... Lumi necesitaba tu voz.'); }
  G.state = 'win'; $('hud').style.display = 'none';
  if (document.pointerLockElement) document.exitPointerLock();
  if (!SAVE.beaten.includes(7)) SAVE.beaten.push(7); SAVE.ending = true; saveGame();
  SFX.chime(); setTimeout(() => $('ending').style.display = 'flex', 800);
}

