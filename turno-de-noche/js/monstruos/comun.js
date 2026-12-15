'use strict';
// Cosas comunes de los monstruos (sonidos, caminar por el mapa)
// ================================================================ MONSTRUOS DE LAS NOCHES 2-7
const tv1 = new THREE.Vector3(), tv2 = new THREE.Vector3();
SFX.shutter = vol => { if (!AC) return; const t = AC.currentTime; noise(t, 0.04, vol, 'highpass', 4000); noise(t+0.07, 0.05, vol*0.8, 'bandpass', 2500); tone(2400, t+0.07, 0.03, 'square', vol*0.15, sfx); };
SFX.whisper = vol => { if (!AC) return; const t = AC.currentTime; noise(t, 1.4, vol, 'bandpass', 3000, sfx, 4); noise(t+0.3, 1.0, vol*0.7, 'bandpass', 1800, sfx, 5); };
SFX.flashBoom = () => { if (!AC) return; const t = AC.currentTime; noise(t, 0.6, 0.9, 'highpass', 1500); tone(3000, t, 0.4, 'sine', 0.3, sfx); };
SFX.flip = () => { if (!AC) return; const t = AC.currentTime; noise(t, 0.05, 0.4, 'bandpass', 1200); tone(90, t, 0.12, 'square', 0.1, sfx); };

// Ir andando hasta un punto por las rutas, sin atravesar nada (lo usan el mánager y otros)
function navStep(pos, tx, tz, speed, dt) {
  const r = 0.28; let gx, gz;
  if (clearLine(pos.x, pos.z, tx, tz, r)) { gx = tx; gz = tz; }
  else {
    const a = wpFor(pos.x, pos.z), b = wpFor(tx, tz), path = pathTo(a, b); if (!path) return null;
    let t = path[0]; for (const n of path) { if (clearLine(pos.x, pos.z, WP[n][0], WP[n][1], r)) t = n; else break; }
    if (t === b && Math.hypot(pos.x-WP[b][0], pos.z-WP[b][1]) < 0.3) { gx = tx; gz = tz; } else { gx = WP[t][0]; gz = WP[t][1]; }
  }
  const dx = gx - pos.x, dz = gz - pos.z, d = Math.hypot(dx, dz);
  if (gx === tx && gz === tz && d < 0.15) return 'arrived';
  const sp = Math.min(speed*dt, d), mx = dx/(d||1)*sp, mz = dz/(d||1)*sp, free = !walkable(pos.x, pos.z);
  if (free || walkable(pos.x + mx, pos.z)) pos.x += mx;
  if (free || walkable(pos.x, pos.z + mz)) pos.z += mz;
  return {dx, dz};
}

