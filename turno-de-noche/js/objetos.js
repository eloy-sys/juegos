'use strict';
// Los 10 objetos escondidos
// ---------- Objetos coleccionables (se guardan aunque cierres el juego)
const ITEMS = [
  {n:1, p:[-2.65,1.37,-1.0], t:'Cinta 1 — Audición', x:'«Proyecto LUMI, prueba 01. La voz es perfecta... pero a veces canta canciones que nadie le ha enseñado.»'},
  {n:1, p:[0.9,0.06,-13.9],  t:'Nota del vigilante', x:'«Si el de las gafas llega a la puerta, no le mires a los ojos. Cierra y cuenta hasta cinco.» — R.'},
  {n:2, p:[1.0,0.93,-1.95],  t:'Foto rota', x:'Una foto del primer concierto de Lumi. Alguien ha rayado la cara de todo el público... menos la de un fan con gafas.'},
  {n:2, p:[-6.1,0.06,-9.6],  t:'Entrada de concierto', x:'«Lumi 1st Live». Fila 1, asiento 5. Mira las sillas del escenario: ese asiento es el único que falta.'},
  {n:3, p:[-3.0,0.95,-4.9],  t:'Informe del mánager', x:'«Recortes: apagar los altavoces por la noche. El holograma no necesita cantar si nadie la escucha.»'},
  {n:3, p:[-7.6,0.06,-18.6], t:'Cinta 2 — Sora', x:'«Me llamo Sora. Antes cantaba aquí. Cuando llegó el holograma, apagaron mi micrófono... para siempre.»'},
  {n:4, p:[8.3,0.06,-14.8],  t:'Carta de fan', x:'«Querida Lumi: vengo todas las noches. Algún día me dejarán entrar. Algún día cantarás SOLO para mí.»'},
  {n:5, p:[4.5,0.52,-23.4],  t:'Pase VIP', x:'Pase del Club de Fans Oficial. Socios: 3. Estado: «expulsados de por vida».'},
  {n:6, p:[-8.3,0.06,-26.3], t:'Cinta 3 — Error', x:'«...lumi.exe ha dejado de responder... reiniciando... reiniciando... ¿p o r  q u é  m e  a p a g á i s?»'},
  {n:7, p:[-0.95,0.06,-3.5], t:'Última nota', x:'«Si estás leyendo esto, has llegado más lejos que yo. Haz que Lumi termine su concierto. Se lo debemos.» — R.'},
];
ITEMS.forEach((it, i) => {
  it.id = i;
  if (SAVE.items.includes(i) || (!CUSTOM && NIGHT < it.n)) return;
  const g = new THREE.Group(); g.position.set(...it.p); scene.add(g);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.16,0.03,0.1), M(0x222222)));
  const lab = new THREE.Mesh(new THREE.BoxGeometry(0.1,0.032,0.05), new THREE.MeshBasicMaterial({color:0xff9ad0})); g.add(lab);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.13,10,8), new THREE.MeshBasicMaterial({color:0xffd27a, transparent:true, opacity:0.2, depthWrite:false})));
  it.mesh = g;
});
let noteTimer = null;
function showNote(title, text, secs = 7) {
  $('notetitle').textContent = title; $('notetext').textContent = text; $('note').style.display = 'block';
  clearTimeout(noteTimer); noteTimer = setTimeout(() => $('note').style.display = 'none', secs*1000);
}
function collectItem(it) {
  scene.remove(it.mesh); it.mesh = null;
  if (!SAVE.items.includes(it.id)) { SAVE.items.push(it.id); saveGame(); }
  SFX.good(); showNote(`📼 ${it.t} (${SAVE.items.length}/${ITEMS.length})`, it.x, 8);
}

