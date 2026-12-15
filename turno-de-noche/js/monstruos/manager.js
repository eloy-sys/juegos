'use strict';
// El Mánager y los interruptores (noche 3)
// ---------- El Mánager e interruptores (noche 3)
function makeManager() {
  const g = new THREE.Group();
  const suit = M(0x1b1d26,{roughness:.6}), shirt = M(0xe8e8e8), tie = M(0x8a0f1f), face = new THREE.MeshStandardMaterial({color:0xf2efe8, roughness:.2});
  const add = (geo,mat,x,y,z,rx=0,ry=0,rz=0,p=g) => { const m = new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); m.castShadow = true; p.add(m); return m; };
  const legs = [], arms = [];
  for (const s of [-1,1]) { const p = new THREE.Group(); p.position.set(0.12*s,0.95,0); g.add(p);
    add(new THREE.CylinderGeometry(0.08,0.07,0.95,10), suit, 0,-0.47,0, 0,0,0, p); add(new THREE.BoxGeometry(0.12,0.06,0.28), M(0x050505), 0,-0.93,0.06, 0,0,0, p); legs.push(p); }
  add(new THREE.BoxGeometry(0.52,0.78,0.28), suit, 0,1.35,0);
  add(new THREE.BoxGeometry(0.14,0.5,0.01), shirt, 0,1.47,0.141);
  add(new THREE.BoxGeometry(0.06,0.42,0.012), tie, 0,1.42,0.15);
  for (const s of [-1,1]) { const p = new THREE.Group(); p.position.set(0.32*s,1.7,0); g.add(p);
    add(new THREE.CylinderGeometry(0.06,0.05,0.9,8), suit, 0,-0.45,0, 0,0,0, p); add(new THREE.SphereGeometry(0.06,8,6), face, 0,-0.92,0, 0,0,0, p); p.rotation.z = 0.08*s; arms.push(p); }
  add(new THREE.CylinderGeometry(0.06,0.07,0.14,10), face, 0,1.8,0);
  const head = new THREE.Group(); head.position.y = 2.0; g.add(head);
  const h = add(new THREE.SphereGeometry(0.15,20,16), face, 0,0,0, 0,0,0, head); h.scale.set(1,1.25,1);
  return {group:g, legs, arms, head};
}
const mgr = makeManager(); scene.add(mgr.group); mgr.group.visible = !!CFG.manager; mgr.group.position.set(-6, 0, -19.5);
function makeSwitch(x, y, z, ry, label) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  box(0.36,0.5,0.1, M(0x2c2f36,{metalness:.5}), 0,0,0, g);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.035,10,8), new THREE.MeshBasicMaterial({color:0x33ff66})); led.position.set(0,0.13,0.06); g.add(led);
  const lever = box(0.06,0.16,0.06, M(0xbbbbbb,{metalness:.8}), 0,-0.06,0.08, g);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.12), new THREE.MeshBasicMaterial({map:signTex(label,'#ffcc00','#000',192,48,20)})); tag.position.set(0,0.36,0.051); g.add(tag);
  return {led, lever};
}
box(0.7,1.4,0.6, M(0x18181e,{metalness:.4}), 7.3,0.7,-25.5);            // armario de altavoces del escenario
OBST.push({x1:6.95, x2:7.65, z1:-25.8, z2:-25.2});
const SW = {
  speaker:{label:'Altavoces', sx:6.3, sz:-25.5, off:false, ...makeSwitch(6.94,1.1,-25.5,-Math.PI/2,'ALTAVOCES')},
  cams:   {label:'Cámaras',   sx:-5.0, sz:-9.4, off:false, ...makeSwitch(-5.0,1.4,-9.9,0,'CÁMARAS')},
  light:  {label:'Luces del pasillo', sx:0.6, sz:-9.5, off:false, ...makeSwitch(1.19,1.4,-9.5,-Math.PI/2,'LUCES')},
};
const MGR = CFG.manager ? {lvl:CFG.manager, wait:rand(14,20), tgt:null, last:null, meter:0, said:false, face:new THREE.Vector3(0,0,1), stepT:0, moving:false} : null;
const MGR_PTS = [['speaker',6.3,-24.9],['cams',-5.0,-8.9],['light',0.55,-9.5],[null,-6,-19.5],[null,0,-12],[null,1.8,-20.5],[null,-3.5,-6.5]];
function mgrUpdate(dt) {
  const mp = mgr.group.position, out = !inOffice(), d = Math.hypot(P.x - mp.x, P.z - mp.z);
  tv1.set(P.x - mp.x, 0, P.z - mp.z).normalize();
  const sees = out && d < 10 && tv1.dot(MGR.face) > 0.55 && clearLine(mp.x, mp.z, P.x, P.z);
  if (sees) { MGR.meter += dt * (0.6 + MGR.lvl*0.03) * (d < 4 ? 1.8 : 1); if (!MGR.said) { MGR.said = true; say('mgr_seen'); } }
  else { MGR.meter = Math.max(0, MGR.meter - dt*0.6); if (MGR.meter === 0) MGR.said = false; }
  if (MGR.meter >= 1 || (out && d < 1.3)) return jumpscare('«Estás despedido.»', mgr, 2.0);
  MGR.moving = false;
  if (sees) { MGR.face.copy(tv1); mgr.group.lookAt(P.x, 0, P.z); return; }   // se para a mirarte
  if (MGR.wait > 0) { MGR.wait -= dt; return; }
  if (!MGR.tgt) { const opts = MGR_PTS.filter(p => p !== MGR.last); MGR.tgt = opts[Math.floor(Math.random()*opts.length)]; }
  const [sw, tx, tz] = MGR.tgt;
  const r = navStep(mp, tx, tz, (1.25 + MGR.lvl*0.03) * (musicOn() ? 1 : 1.25), dt);
  if (r === 'arrived' || !r) {
    MGR.last = MGR.tgt; MGR.tgt = null; MGR.wait = Math.max(1, rand(2.5, 4.5) - MGR.lvl*0.05);
    if (sw && !SW[sw].off && Math.random() < 0.55 + MGR.lvl*0.02) { SW[sw].off = true; SFX.flip(); say(sw === 'speaker' ? 'mgr_speaker' : 'mgr_off'); }
  } else {
    MGR.moving = true; MGR.face.set(r.dx, 0, r.dz).normalize(); mgr.group.lookAt(mp.x + r.dx, 0, mp.z + r.dz);
    MGR.stepT -= dt; if (MGR.stepT <= 0) { MGR.stepT = 0.55; SFX.step(Math.max(0.03, 0.5 - d/20)); }
  }
}

