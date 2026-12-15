'use strict';
// La Antigua Idol, Sora (noche 4)
// ---------- La Antigua Idol (noche 4)
const idolM = makeLumi({c:0x9a9aa0, e:0x3a3a40, eye:0xffffff}); idolM.group.scale.setScalar(1.15); idolM.group.visible = false; scene.add(idolM.group);
const IDOL_SPOTS = [[-2.4,0.8,-28.4],[-6.8,0,-21.2],[0.4,0,-12.8],[-4.8,0,-8.6]];
const IDOL = CFG.idol ? {lvl:CFG.idol, active:false, cam:0, t:0, next:rand(20,28)} : null;
function idolUpdate(dt) {
  if (!IDOL.active) {
    IDOL.next -= dt; if (IDOL.next > 0) return;
    IDOL.active = true; IDOL.cam = Math.floor(Math.random()*4); IDOL.t = Math.max(7, 17 - IDOL.lvl*0.4);
    const s = IDOL_SPOTS[IDOL.cam], c = secCams[IDOL.cam].cam.position;
    idolM.group.position.set(...s); idolM.group.lookAt(c.x, s[1], c.z); idolM.group.visible = true; say('idol_start');
    return;
  }
  IDOL.t -= dt;
  if (IDOL.t <= 0) return jumpscare('Sora te robó el escenario...', idolM, 1.55);
}
function cutSpeaker() {
  if (!IDOL || !G.cams) return;
  if (!IDOL.active) { flash(0.1,'#88f'); return; }
  if (G.cam === IDOL.cam) { IDOL.active = false; IDOL.next = Math.max(10, rand(24, 34) - IDOL.lvl*0.5); idolM.group.visible = false; SFX.good(); say('idol_cut'); }
  else { G.power = Math.max(0, G.power - 4); IDOL.t -= 2; SFX.bad(); flash(0.2,'#f80'); }
}
$('cutbtn').style.display = CFG.idol ? '' : 'none';
$('cutbtn').onclick = () => cutSpeaker();

