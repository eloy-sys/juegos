'use strict';
// El Último Concierto: arreglos del escenario (noche 7)
// ---------- El Último Concierto (noche 7): arreglar el escenario
const REPAIRS = CFG.final ? [{x:-4.5, label:'Focos', kind:'qte'}, {x:0, label:'Proyector', kind:'qte'}, {x:4.5, label:'Altavoces', kind:'cables'}].map(r => ({...r, done:false})) : [];
REPAIRS.forEach(r => {
  box(0.5,0.3,0.3, M(0x333338,{metalness:.6}), r.x, 0.95, -27.25);
  r.led = new THREE.Mesh(new THREE.SphereGeometry(0.05,10,8), new THREE.MeshBasicMaterial({color:0xff2233})); r.led.position.set(r.x, 1.0, -27.09); scene.add(r.led);
  plane(0.6,0.14, new THREE.MeshBasicMaterial({map:signTex(r.label.toUpperCase(),'#ffcc00','#000',192,48,20)}), r.x, 1.3, -27.09);
});
function repairDone() {
  const r = REPAIRS[G.fixing]; G.fixing = null; if (!r) return;
  r.done = true; r.led.material.color.setHex(0x33ff66);
  say(REPAIRS.every(x => x.done) ? 'final_ready' : 'repair_ok');
}

