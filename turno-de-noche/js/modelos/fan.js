'use strict';
// El fan: modelo y rutas por el mapa
// ================================================================ EL FAN (Noche 1)
function makeFan(shirtCol = 0xc4b2ff) {
  const g = new THREE.Group();
  const skin = M(0xe7b597,{roughness:.45}), shirt = M(shirtCol,{roughness:.9}), pants = M(0x262a3d), shoe = M(0x111111), hairM = M(0x1a1410);
  const lens = new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xffffff, emissiveIntensity:1.6, transparent:true, opacity:.85});
  const add = (geo, mat, x,y,z, rx=0,ry=0,rz=0, parent=g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); m.castShadow = true; parent.add(m); return m; };
  const legs = [];
  for (const s of [-1,1]) { const p = new THREE.Group(); p.position.set(0.2*s,0.78,0); g.add(p);
    add(new THREE.CylinderGeometry(0.15,0.13,0.75,12), pants, 0,-0.38,0, 0,0,0, p); add(new THREE.BoxGeometry(0.22,0.1,0.34), shoe, 0,-0.73,0.06, 0,0,0, p); legs.push(p); }
  const belly = add(new THREE.SphereGeometry(0.58,24,18), shirt, 0,1.15,0.02); belly.scale.set(1.05,1.08,0.95);
  add(new THREE.CylinderGeometry(0.5,0.42,0.3,20), pants, 0,0.7,0.0);
  const logo = new THREE.Mesh(new THREE.CircleGeometry(0.2,24), new THREE.MeshBasicMaterial({map:canvasTex(128,128,(c)=>{c.fillStyle='#fff';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.fillStyle='#7a4cff';c.font='bold 40px Segoe UI';c.textAlign='center';c.fillText('LUMI',64,58);c.font='40px Segoe UI';c.fillText('♥',64,100);})}));
  logo.position.set(0,1.28,0.565); g.add(logo);
  const arms = [];
  for (const s of [-1,1]) { const p = new THREE.Group(); p.position.set(0.55*s,1.45,0); g.add(p);
    add(new THREE.CylinderGeometry(0.12,0.1,0.75,10), skin, 0,-0.35,0, 0,0,0, p);
    add(new THREE.SphereGeometry(0.11,10,8), skin, 0,-0.74,0, 0,0,0, p);
    p.rotation.z = 0.35*s; arms.push(p); }
  add(new THREE.CylinderGeometry(0.025,0.025,0.45,8), new THREE.MeshBasicMaterial({color:0x66e0ff}), 0,-0.85,0.12, 0.9,0,0, arms[1]);
  const head = new THREE.Group(); head.position.y = 1.98; g.add(head);
  add(new THREE.CylinderGeometry(0.17,0.2,0.18,12), skin, 0,1.76,0);
  add(new THREE.SphereGeometry(0.29,24,18), M(0xe9b899,{roughness:.25}), 0,0,0, 0,0,0, head);
  add(new THREE.SphereGeometry(0.12,12,10), skin, 0,-0.16,0.17, 0,0,0, head);
  add(new THREE.TorusGeometry(0.27,0.045,8,20,Math.PI*1.1), hairM, 0,-0.04,-0.02, Math.PI/2,0,Math.PI*0.95, head);
  add(new THREE.SphereGeometry(0.06,10,8), hairM, 0,-0.02,-0.3, 0,0,0, head);
  add(new THREE.ConeGeometry(0.05,0.22,8), hairM, 0,-0.15,-0.33, Math.PI+0.3,0,0, head);
  add(new THREE.TorusGeometry(0.04,0.012,6,12), M(0xff3399), 0,-0.04,-0.31, 0,0,0, head);
  const frame = M(0x0a0a0a,{metalness:.6,roughness:.3});
  for (const s of [-1,1]) {
    add(new THREE.TorusGeometry(0.075,0.014,8,20), frame, 0.105*s,0.03,0.26, 0,0,0, head);
    add(new THREE.CircleGeometry(0.068,20), lens, 0.105*s,0.03,0.262, 0,0,0, head);
    add(new THREE.BoxGeometry(0.12,0.015,0.015), frame, 0.24*s,0.04,0.16, 0,0.9*s,0, head);
  }
  add(new THREE.BoxGeometry(0.06,0.014,0.014), frame, 0,0.04,0.272, 0,0,0, head);
  add(new THREE.SphereGeometry(0.045,10,8), skin, 0,-0.05,0.29, 0,0,0, head);
  add(new THREE.TorusGeometry(0.075,0.014,6,16,Math.PI), M(0x300808), 0,-0.12,0.255, 0,0,Math.PI, head);
  return {group:g, arms, legs, head, lens};
}
const fan = makeFan(); scene.add(fan.group);
// Nodos estilo "cámaras" y puntos de ruta para perseguir
const NODES = [
  {pos:[1.8,0,-25],  look:[0,-29]},   // delante del escenario, mirando a Lumi
  {pos:[-6,0,-19.5], look:[-3,-14]},  // backstage
  {pos:[0,0,-12],    look:[0,2]},     // pasillo
  {pos:[0,0,-3.85],  look:[0,2]},     // puerta de la oficina
];
// puntos de ruta: siempre por huecos (pasillo entre sillas, hueco del backstage, puertas)
const WP = [
  [1.8,-25],[-6,-19.5],[0,-16],[0,-12],[0,-7.1],[-1.8,-7.1],[-3.9,-7.2],[0,-3.85],[0,-1],[-4.5,-15.2],[1.8,-17.3],
];
const EDGES = [[0,10],[10,2],[1,9],[9,2],[2,3],[3,4],[4,5],[5,6],[4,7],[7,8]];
// el punto de ruta más cercano al que se puede ir en línea recta
function wpFor(x, z) {
  let best = -1, bd = 1e9, any = 0, ad = 1e9;
  WP.forEach((w,i) => { const d = Math.hypot(w[0]-x, w[1]-z);
    if (d < ad) { ad = d; any = i; }
    if (d < bd && clearLine(x, z, w[0], w[1], 0.28)) { bd = d; best = i; } });
  return best >= 0 ? best : any;
}
function pathTo(a, b) {
  const prev = {[a]:-1}, q = [a];
  while (q.length) { const n = q.shift(); if (n === b) break;
    for (const [u,v] of EDGES) { if (G.door && ((u===7&&v===8)||(u===8&&v===7))) continue;
      const m = u===n ? v : v===n ? u : null; if (m !== null && !(m in prev)) { prev[m] = n; q.push(m); } } }
  if (!(b in prev)) return null;
  const p = []; for (let n = b; n !== -1; n = prev[n]) p.unshift(n); return p;
}
function placeFan(n) {
  const N = NODES[n]; fan.group.position.set(...N.pos);
  fan.group.lookAt(N.look[0], 0, N.look[1]);
}
placeFan(0);
if (!CFG.fan) fan.group.visible = false; // esta noche no sale

