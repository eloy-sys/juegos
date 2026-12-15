'use strict';
// Cómo piensa y se mueve el fan
// ================================================================ FAN IA
function moveFan(n, silent) {
  const f = G.fan; const prev = f.node; f.mode = 'node'; f.node = n; placeFan(n);
  if (!silent && AC) SFX.steps([0.05,0.12,0.4,0.85][n]);
  if (n === 3) { f.doorT = DOOR_WAIT; f.blockT = 0; if (inOffice()) { say('door'); setTimeout(()=>{ if (G.fan.node===3 && G.fan.mode==='node' && G.state==='play') say('fan_door'); }, 4500); } }
  if (n === 2 && prev < 2 && !G.saidNear) { G.saidNear = true; say('near'); }
  if (n === 0 && prev > 0 && Math.random() < 0.4) setTimeout(()=>say('fan_stage'), 2000);
}
function startChase() {
  const f = G.fan; if (f.mode === 'chase') return;
  f.mode = 'chase'; f.chaseT = 0; SFX.sting(); say('chase'); setTimeout(()=>{ if (G.fan.mode==='chase') say('fan_chase'); }, 2500);
}
function fanUpdate(dt) {
  const f = G.fan, fp = fan.group.position;
  const dist = Math.hypot(fp.x-P.x, fp.z-P.z);
  const preg = region(P.x, P.z);
  // solo te pilla si no hay pared, mueble ni persiana entre los dos
  if (dist < 1.1 && clearLine(fp.x, fp.z, P.x, P.z)) return jumpscare(preg === 'office' ? null : 'Te pilló fuera de la oficina...');
  if (f.mode === 'chase') {
    f.chaseT += dt;
    if (f.chaseT > CHASE_MAX) { say('fan_leave'); moveFan(1); return; }
    // elige el siguiente punto de la ruta más lejano al que pueda ir en línea recta
    const follow = path => { let t = path[0]; for (const n of path) { if (clearLine(fp.x, fp.z, WP[n][0], WP[n][1], 0.28)) t = n; else break; } return t; };
    let tx, tz;
    if (clearLine(fp.x, fp.z, P.x, P.z, 0.28)) { tx = P.x; tz = P.z; }  // te ve: va directo
    else {
      const a = wpFor(fp.x, fp.z), b = wpFor(P.x, P.z), path = pathTo(a, b);
      if (!path) { // persiana cerrada: se queda en la puerta
        if (Math.hypot(fp.x-WP[7][0], fp.z-WP[7][1]) < 0.4) { moveFan(3, true); return; }
        const p2 = pathTo(a, 7) || [7]; const t = follow(p2); tx = WP[t][0]; tz = WP[t][1];
      } else {
        const t = follow(path);
        if (t === b && Math.hypot(fp.x-WP[b][0], fp.z-WP[b][1]) < 0.3) { tx = P.x; tz = P.z; }
        else { tx = WP[t][0]; tz = WP[t][1]; }
      }
    }
    const dx = tx - fp.x, dz = tz - fp.z, d = Math.hypot(dx, dz) || 1;
    const sp = FAN_SPEED * dt, mx = dx/d * Math.min(sp, d), mz = dz/d * Math.min(sp, d);
    // se mueve con colisiones, igual que tú (no atraviesa paredes ni muebles)
    const free = !walkable(fp.x, fp.z);
    if (free || walkable(fp.x + mx, fp.z)) fp.x += mx;
    if (free || walkable(fp.x, fp.z + mz)) fp.z += mz;
    fan.group.lookAt(fp.x + dx, 0, fp.z + dz);
    f.stepT -= dt; if (f.stepT <= 0) { f.stepT = 0.42; SFX.step(Math.max(0.05, 1 - dist/14)); }
    return;
  }
  // modo nodos (estilo cámaras)
  if (preg !== 'office' && f.node >= 2) { startChase(); return; }
  if (preg === 'stage' && dist < 7) { startChase(); return; }
  if (f.node === 3) {
    if (G.door) { f.blockT += dt; if (f.blockT > 5.5) { say('fan_leave'); moveFan(1); } }
    else if (G.panel !== 'rhythm') { f.doorT -= dt * (miniOn() ? 0.55 : 1); if (f.doorT <= 0) { f.mode = 'chase'; f.chaseT = 0; } }
    return;
  }
  f.tick -= dt; if (f.tick > 0) return; f.tick = rand(4.5,6);
  const m = musicOn(), outside = preg !== 'office';
  let p = FAN_MOVE * (m ? 0.4 : 1.8); if (G.noPower) p = 0.9; if (outside) p *= 1.3;
  if (Math.random() < p) moveFan(f.node + 1);
  else if (m && f.node > 0 && Math.random() < 0.2) moveFan(f.node - 1);
}

