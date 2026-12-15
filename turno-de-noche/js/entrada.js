'use strict';
// Ratón (atrapado en el centro), teclado y cámaras
// ================================================================ INPUT
// Ratón como en cualquier FPS: el cursor se esconde y se queda bloqueado (punto en el centro).
// Solo se suelta en los minijuegos que necesitan el ratón (cables) y en las pantallas de menú.
const keys = {};
let locked = false;
const canvas = $('c');
const canLock = 'requestPointerLock' in canvas;
// el ratón se queda SIEMPRE atrapado mientras juegas (también en los cables, con un cursor virtual)
const mouseFree = () => false;
let lockWait = null;
function lock() {
  if (!canLock || locked) return Promise.resolve(locked || !canLock);
  return new Promise(res => {
    let done = false; const fin = ok => { if (done) return; done = true; lockWait = null; res(ok); };
    lockWait = fin; setTimeout(() => fin(locked), 600);
    try { const r = canvas.requestPointerLock(); if (r && r.then) r.then(() => fin(true), () => fin(false)); } catch(e) { fin(false); }
  });
}
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
  if (lockWait) lockWait(locked);
  if (locked && G.paused) unpause();
  if (!locked && G.state === 'play' && !G.paused) gate(false);
});
document.addEventListener('pointerlockerror', () => { if (lockWait) lockWait(false); });
// Como en cualquier FPS: si el ratón no está atrapado en el centro, el juego espera.
// gate(true) = aún no ha empezado ("haz clic para jugar") · gate(false) = pausa (ESC, Alt+Tab...)
function gate(first) {
  G.paused = true;
  $('pause').querySelector('h1').textContent = first ? 'HAZ CLIC PARA JUGAR' : 'PAUSA';
  $('pausehint').textContent = first ? 'El ratón se queda fijo en el centro de la pantalla mientras juegas. Pulsa ESC para soltarlo.' : 'Haz clic para seguir';
  $('pause').style.display = 'flex';
}
function unpause() { G.paused = false; $('pause').style.display = 'none'; clock.getDelta(); }
// clic en cualquier parte de la pantalla de pausa = atrapar el ratón y seguir
$('pause').addEventListener('click', () => tryResume());
function tryResume() {
  if (!canLock) return unpause();
  lock().then(ok => { if (ok || locked) unpause(); else $('pausehint').textContent = 'El navegador tarda un segundo en dejar atrapar el ratón. Espera un momento y vuelve a hacer clic.'; });
}
addEventListener('mousedown', e => {
  if (G.state !== 'play' || G.paused) return;
  if (!locked) { lock(); return; }
  if (G.cams && !G.panel && e.button === 0) setCam((G.cam + 1) % secCams.length);   // en las cámaras: clic = siguiente
  if (G.cams && !G.panel && e.button === 2) setCam((G.cam + secCams.length - 1) % secCams.length);
});
addEventListener('contextmenu', e => { if (G.state === 'play') e.preventDefault(); });
// La cámara gira con el ratón SOLO si está atrapado (si el navegador no sabe atraparlo, gira igual)
addEventListener('mousemove', e => {
  if (G.state !== 'play' || G.paused || G.cams || G.panel === 'cables') return;
  if (canLock && !locked) return;
  const mx = Math.max(-120, Math.min(120, e.movementX || 0)), my = Math.max(-120, Math.min(120, e.movementY || 0)); // evita saltos raros
  G.yaw -= mx * 0.0022; G.pitch = Math.max(-1.3, Math.min(1.3, G.pitch - my * 0.0022));
});
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
$('startbtn').onclick = () => {
  $('title').style.display = 'none'; $('hud').style.display = 'block';
  initAudio(); G.state = 'play';
  // si el navegador no deja atrapar el ratón a la primera, el turno espera a que hagas clic
  lock().then(ok => { if (!ok && canLock && !locked && !MUTE) gate(true); });
  const callWhenReady = () => { if (G.paused) return setTimeout(callWhenReady, 300); startCall(); }; // la llamada empieza cuando ya estás jugando
  setTimeout(callWhenReady, 1200);
};
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('keydown', e => {
  if (['Tab','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)) e.preventDefault();
  keys[e.code] = true;
  if (G.state !== 'play' || G.paused) return;
  if (!locked && canLock && e.code !== 'Escape') lock();
  const k = e.key.toLowerCase();
  // en los minijuegos de flechas, WASD también vale; mantener pulsada una tecla no cuenta
  const arrow = {ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight',ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyW:'ArrowUp',KeyS:'ArrowDown'}[e.code];
  if (G.panel === 'rhythm') { if (arrow && !e.repeat) rhythmKey(arrow); return; }
  if (G.panel === 'qte') { if (arrow && !e.repeat) qteKey(arrow); return; }
  if (G.panel === 'cables') return; // los cables se hacen con el ratón
  if (e.code === 'Enter' && G.inCall) endCall();
  else if (k === 'tab') toggleCams();
  else if (G.cams && ['1','2','3','4','5'].includes(k)) setCam(+k-1);
  else if (G.cams && k === 'x') cutSpeaker();
  else if (e.code === 'Space') toggleDoor();
  else if (k === 'e') interact();
  else if (k === 'r') startRhythm();
  else if (k === 'q') toggleVent();
  else if (k === 'l') toggleMini();
  else if (k === 'f' && !G.cams) { G.torchOn = !G.torchOn; SFX.click(); }
});
document.querySelectorAll('#cambtns button').forEach(b => b.onclick = () => setCam(+b.dataset.cam));

function toggleCams() {
  if (!G.cams && !inOffice()) { flash(0.1,'#88f'); return; }
  G.cams = !G.cams; SFX.static(); $('camui').style.display = G.cams ? 'block' : 'none'; setCam(G.cam);
}
function setCam(i) {
  G.cam = i; SFX.static();
  document.querySelectorAll('#cambtns button').forEach((b,j)=>b.classList.toggle('on', j===i));
  $('camname').textContent = secCams[i].name;
}
function toggleDoor() {
  if (G.noPower || !inOffice()) return;
  if (CFG.final) { flash(0.15,'#f80'); SFX.bad(); if (!G.saidBroken) { G.saidBroken = true; say('door_broken'); } return; } // noche 7: rota
  if (!G.door && P.z < -2.4 && Math.abs(P.x) < 0.9) return; // no aplastarte
  G.door = !G.door; SFX.door();
  if (G.door && G.vent) { G.vent = false; say('one_only'); } // persiana y conducto: solo uno a la vez
  // si cierras justo cuando él está en el marco, la persiana lo echa al pasillo
  const fp = fan.group.position;
  if (G.door && fp.z > -3.45 && fp.z < -2.55 && Math.abs(fp.x) < 1) fp.z = -3.6;
}
function nearPoint(p) { return Math.hypot(P.x-p.x, P.z-p.z) < 1.5; }
function interact() {
  if (G.cams || G.panel) return;
  const u = nearestUse(); if (!u) return;
  if (u.ok) u.act(); else flash(0.08,'#8f8');
}

