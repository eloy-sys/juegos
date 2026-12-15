'use strict';
// Lumi.exe (noche 6)
// ---------- Lumi.exe (noche 6)
const EXE_SPOTS = [[0,0.8,-29],[-6.6,0,-20.8],[0,0,-11.5],[-4.6,0,-8.0],[0,0,-3.95]];
const EXE = CFG.exe ? {lvl:CFG.exe, phase:'shown', spot:0, t:rand(22,26), grace:0} : null;
function tintExe(L) { L.mats.forEach(m => { if (!m.emissive) return; const eye = (m.userData.base||0) >= 2; m.emissive.setHex(eye ? 0xff0022 : 0xff2a50); if (eye) m.color.setHex(0xff3040); }); }
if (EXE) lumis.forEach(tintExe);
function placeExe() { const s = EXE_SPOTS[EXE.spot]; lumiBig.group.position.set(s[0], s[1], s[2]); lumiBig.group.lookAt(0, s[1], 0); beamBig.visible = EXE.spot === 0; }
function exeUpdate(dt) {
  const g = lumiBig.group;
  if (EXE.phase === 'shown') {
    EXE.t -= dt; if (EXE.t > 0) return;
    if (EXE.spot === 4) {
      if (!G.door && inOffice()) return jumpscare('Lumi entró en la oficina...', lumiBig, 2.0);
      EXE.spot = Math.floor(Math.random()*4); placeExe(); EXE.t = rand(6, 10); return;
    }
    EXE.phase = 'hunt'; EXE.t = rand(3.5, 5.5) + EXE.lvl*0.06; EXE.grace = 0.7; g.visible = false; beamBig.visible = false; SFX.whisper(0.3);
    return;
  }
  // no está en ninguna cámara: si te mueves, te encuentra
  EXE.grace -= dt;
  if (EXE.grace <= 0 && G.moved) return jumpscare('Te moviste...', lumiBig, 2.0);
  EXE.t -= dt;
  if (EXE.t <= 0) {
    EXE.phase = 'shown'; g.visible = true;
    EXE.spot = Math.random() < 0.12 + EXE.lvl*0.015 ? 4 : Math.floor(Math.random()*4);
    placeExe();
    EXE.t = EXE.spot === 4 ? Math.max(3, 5 - EXE.lvl*0.08) : Math.max(4, rand(8, 13) - EXE.lvl*0.15);
    if (EXE.spot === 4) say('exe_door');
  }
}

