'use strict';
// Por dónde se puede andar, colisiones y línea de visión
// ================================================================ ZONAS CAMINABLES
const WALK = [
  {n:'office',  x1:-3, x2:3, z1:-3, z2:3},
  {n:'odoor',   x1:-0.8, x2:0.8, z1:-3.6, z2:-2.4},
  {n:'corr',    x1:-1.25, x2:1.25, z1:-14.6, z2:-3},
  {n:'mdoor',   x1:-1.9, x2:-0.6, z1:-7.8, z2:-6.4},
  {n:'maint',   x1:-6.5, x2:-1.25, z1:-10, z2:-4.5},
  {n:'stage',   x1:-9, x2:9, z1:-27, z2:-14},
];
// Muebles y objetos sólidos (no se pueden atravesar)
const OBST = [
  {x1:0.65, x2:2.85, z1:-2.7, z2:-1.7},    // escritorio
  {x1:1.35, x2:1.85, z1:-1.45, z2:-0.92},  // silla
  {x1:-2.95, x2:-2.45, z1:1.1, z2:2.1},    // taquilla
  {x1:-2.9, x2:-2.5, z1:-1.8, z2:-0.8},    // baldas
  {x1:-6.45, x2:-5.95, z1:-6.2, z2:-4.6},  // estantería mantenimiento
  {x1:-3.2, x2:-1.6, z1:-5.25, z2:-4.55},  // caja grande mantenimiento
  {x1:-3.35, x2:-3.25, z1:-21.1, z2:-16.1},// pared del backstage
  {x1:-8.0, x2:-7.0, z1:-20.9, z2:-20.1},  // cajas backstage
  {x1:-8.7, x2:-7.5, z1:-17.55, z2:-16.85},
];
for (let r=0;r<3;r++) for (let i=0;i<6;i++) { if (r===0 && i===4) continue; // sillas del público
  const cx = -4.5+i*1.8, cz = -19-r*2.2; OBST.push({x1:cx-0.3, x2:cx+0.3, z1:cz-0.3, z2:cz+0.3}); }
const R = 0.3;
function walkable(x, z, r = R) {
  for (const o of OBST) if (x > o.x1-r && x < o.x2+r && z > o.z1-r && z < o.z2+r) return false;
  for (const w of WALK) {
    if (w.n === 'odoor' && G.door) continue;
    if (x >= w.x1+r && x <= w.x2-r && z >= w.z1+r && z <= w.z2-r) return true;
  }
  return false;
}
// ¿Hay camino recto (sin paredes ni muebles) entre dos puntos?
function clearLine(x1, z1, x2, z2, r = 0.1) {
  // paso más corto que el grosor de las paredes, para no "saltárselas"
  const step = Math.min(0.15, Math.max(0.06, r)), d = Math.hypot(x2-x1, z2-z1), n = Math.max(1, Math.ceil(d / step));
  for (let i=1;i<n;i++) { const t = i/n; if (!walkable(x1+(x2-x1)*t, z1+(z2-z1)*t, r)) return false; }
  return true;
}
function region(x, z) {
  if (z > -2.95 && Math.abs(x) < 3) return 'office';
  if (x < -1.2 && z < -4.5 && z > -10) return 'maint';
  if (z < -14.2) return 'stage';
  return 'corr';
}
const REGION_NAME = {office:'Oficina', maint:'Sala de mantenimiento', corr:'Pasillo', stage:'Escenario'};

