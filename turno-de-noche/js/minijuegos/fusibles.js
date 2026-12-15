'use strict';
// Minijuego: fusibles (secuencia de flechas)
// ================================================================ FUSIBLES
let qte = null;
const ARROWS = {ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓'};
function startQte() {
  // noche 1: 5 flechas · cada noche una más (noche 7: 11)
  const len = 4 + NIGHT, ks = Object.keys(ARROWS);
  qte = {seq:Array.from({length:len},()=>ks[Math.floor(Math.random()*4)]), i:0, t:+(len*1.1 + 0.5).toFixed(1)};
  G.panel = 'qte'; $('qtepanel').style.display = 'block'; renderQte();
}
function renderQte() { $('qtekeys').innerHTML = qte.seq.map((k,j)=>`<span class="${j<qte.i?'ok':''}">${ARROWS[k]}</span>`).join(''); }
function qteKey(k) {
  if (!ARROWS[k]) return;
  if (k === qte.seq[qte.i]) { qte.i++; SFX.click(); renderQte(); if (qte.i >= qte.seq.length) { SFX.good(); closePanel(); if (G.fixing !== null) repairDone(); else { G.blackout = false; SFX.chime(); say('fuse_ok'); } } }
  else { qte.t -= 1; SFX.spark(); flash(0.2,'#ff0'); // fallar quita 1 s, pero no te hace empezar de cero
    const sp = $('qtekeys').children[qte.i]; if (sp) { sp.style.background = '#8f2a2a'; setTimeout(()=>{ if (sp) sp.style.background = ''; }, 200); } }
}


