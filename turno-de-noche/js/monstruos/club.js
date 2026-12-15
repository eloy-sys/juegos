'use strict';
// El fan que espera en mantenimiento (noche 5)
// ---------- Club de fans: el que espera en mantenimiento (noche 5)
const fanC = makeFan(0xff9ac8); scene.add(fanC.group); fanC.group.visible = false;
fanC.group.position.set(-5.85, 0, -9.35); fanC.group.lookAt(-3, 0, -6);
const LURK = CFG.club ? {lvl:CFG.club, there:false, t:rand(16,24), seen:0, warned:false} : null;
function lurkUpdate(dt) {
  const inMaint = region(P.x, P.z) === 'maint';
  LURK.t -= dt;
  if (LURK.t <= 0 && !inMaint) {
    LURK.there = !LURK.there; LURK.warned = false; fanC.group.visible = LURK.there;
    LURK.t = LURK.there ? rand(10, 16) + LURK.lvl*0.3 : Math.max(6, rand(16, 26) - LURK.lvl*0.4);
  }
  if (LURK.there && inMaint) {
    const d = Math.hypot(P.x - fanC.group.position.x, P.z - fanC.group.position.z);
    LURK.seen += dt; if (LURK.seen > 1.2 || d < 2.5) return jumpscare('Te estaba esperando en mantenimiento...', fanC, 2.0);
  } else LURK.seen = 0;
  if (LURK.there && !LURK.warned && (G.cableOut || G.blackout)) { LURK.warned = true; say('club_maint'); }
}

