'use strict';
// Sustos, ganar la noche y destellos
// ================================================================ JUMPSCARE / FIN
// who: el monstruo que te asusta · yOff: cuánto hay que bajarlo para que su cara quede a tu altura
function jumpscare(msg, who = fan, yOff = 2.0) {
  if (G.state !== 'play') return;
  G.state = 'scare'; G.scareT = 0; closePanel(); if (G.cams) toggleCams();
  $('hud').style.display = 'none'; $('blind').style.opacity = 0; endCall();
  $('over').querySelector('h1').textContent = 'TE PILLÓ';
  $('overmsg').textContent = msg || '...¿por qué paró la música?';
  G.scareObj = who.group; G.scareY = yOff; G.scareArms = who.arms;
  who.group.visible = true; who.group.scale.setScalar(who === idolM ? 1.15 : who === lumiBig ? 1.5 : 1);
  SFX.scare(); G.scareBase = P.clone();
  if (document.pointerLockElement) document.exitPointerLock();
}
function flash(op, col='#f00') { const f = $('flash'); f.style.background = col; f.style.opacity = op; setTimeout(()=>f.style.opacity=0, 120); }
function win() {
  // noche 7: a las 6 empieza el concierto final (si el escenario está arreglado)
  if (CFG.final) {
    if (!REPAIRS.every(r => r.done)) return gameOver('Llegaron las 6... pero el escenario seguía roto. No hubo concierto.');
    G.finale = true; closePanel(); if (G.cams) toggleCams(); say('final_start');
    setTimeout(() => { if (G.state === 'play') startRhythm({final:true}); }, 2500);
    return;
  }
  G.state = 'win'; closePanel(); if (G.cams) toggleCams(); $('hud').style.display = 'none'; endCall();
  if (document.pointerLockElement) document.exitPointerLock();
  if (!CUSTOM) { if (!SAVE.beaten.includes(NIGHT)) SAVE.beaten.push(NIGHT); SAVE.unlocked = Math.max(SAVE.unlocked, Math.min(7, NIGHT + 1)); saveGame(); }
  $('wintitle').textContent = CUSTOM ? '¡Sobreviviste a la noche personalizada!' : `¡Sobreviviste a la Noche ${NIGHT}!`;
  $('winquote').textContent = CUSTOM ? '"¡Eres una leyenda!" — Lumi' : `"${WIN_QUOTES[NIGHT]}" — Lumi`;
  $('nextbtn').style.display = (!CUSTOM && NIGHT < 7) ? '' : 'none';
  $('nextbtn').onclick = () => { location.search = '?noche=' + (NIGHT + 1) + (ALL ? '&todo' : ''); };
  SFX.chime(); setTimeout(()=>$('win').style.display = 'flex', 600);
}

