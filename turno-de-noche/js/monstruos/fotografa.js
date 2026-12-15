'use strict';
// El conducto, la cámara 5 y la Fotógrafa (noche 2)
// ---------- Conducto de ventilación de la oficina + cámara 5
const VENT_POS = new THREE.Vector3(-2.94, 2.35, -0.3);
const ventTex = canvasTex(64,48,(g,w,h)=>{ g.fillStyle='#0c0c10'; g.fillRect(0,0,w,h); g.fillStyle='#5a5a66'; for (let y=3;y<h-2;y+=7) g.fillRect(3,y,w-6,3); g.strokeStyle='#888'; g.lineWidth=3; g.strokeRect(1,1,w-2,h-2); });
plane(0.8,0.55, M(0xffffff,{map:ventTex, metalness:.4, roughness:.6}), VENT_POS.x, VENT_POS.y, VENT_POS.z, Math.PI/2);
plane(0.6,0.14, new THREE.MeshBasicMaterial({map:signTex('CONDUCTO','#222','#ccc',128,32,16)}), -2.94, 1.98, -0.3, Math.PI/2);
const ventCover = box(0.05,0.6,0.86, M(0x6a6f78,{metalness:.7,roughness:.4}), -2.9, 3.3, -0.3);
const ventEyes = new THREE.Group(); ventEyes.visible = false; scene.add(ventEyes);
for (const z of [-0.39,-0.21]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.028,8,6), new THREE.MeshBasicMaterial({color:0xffffff})); e.position.set(-2.91, 2.37, z); ventEyes.add(e); }
const ductTex = canvasTex(64,64,(g,w,h)=>{ g.fillStyle='#3a3d44'; g.fillRect(0,0,w,h); g.fillStyle='#24262c'; for (let y=0;y<h;y+=16) g.fillRect(0,y,w,3);
  for (let i=0;i<120;i++){ g.fillStyle=`rgba(0,0,0,${Math.random()*.3})`; g.fillRect(Math.random()*w,Math.random()*h,2,2); } }, [2,6]);
const duct = new THREE.Mesh(new THREE.BoxGeometry(1.3,1.1,11), new THREE.MeshBasicMaterial({map:ductTex, side:THREE.BackSide, color:0xb0b4c8}));
duct.position.set(40,0.55,-5); scene.add(duct);
plane(0.9,0.7, new THREE.MeshBasicMaterial({color:0x1a2a44}), 40,0.5,-10.4);
const DUCT_Z = [-8.6, -4.6];
const ductLight = new THREE.PointLight(0xa8bcff, 4, 9, 1.5); ductLight.position.set(40, 1.0, -3.5); scene.add(ductLight); // luz tenue del conducto

// ---------- La Fotógrafa (noche 2)
function makePhoto() {
  const g = new THREE.Group();
  const coat = M(0x3a3f2a), skin = M(0xd9b49a), dark = M(0x151515), cap = M(0x7a1f2a);
  const add = (geo,mat,x,y,z,rx=0,ry=0,rz=0,p=g) => { const m = new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); m.castShadow = true; p.add(m); return m; };
  for (const s of [-1,1]) add(new THREE.CylinderGeometry(0.07,0.06,0.8,8), dark, 0.11*s,0.4,0);
  add(new THREE.CylinderGeometry(0.19,0.24,0.75,12), coat, 0,1.15,0);
  const head = new THREE.Group(); head.position.y = 1.64; g.add(head);
  add(new THREE.SphereGeometry(0.14,16,12), skin, 0,0,0, 0,0,0, head);
  add(new THREE.SphereGeometry(0.15,16,10,0,Math.PI*2,0,Math.PI*0.5), cap, 0,0.03,0, 0,0,0, head);
  add(new THREE.BoxGeometry(0.2,0.02,0.14), cap, 0,0.05,0.14, 0,0,0, head);
  for (const s of [-1,1]) add(new THREE.CylinderGeometry(0.05,0.045,0.42,8), coat, 0.17*s,1.32,0.14, -1.2,0,0.3*s);
  const cam = new THREE.Group(); cam.position.set(0,1.62,0.27); g.add(cam);
  add(new THREE.BoxGeometry(0.26,0.16,0.12), dark, 0,0,0, 0,0,0, cam);
  const lensM = new THREE.MeshStandardMaterial({color:0x111111, emissive:0x6688ff, emissiveIntensity:1.2});
  add(new THREE.CylinderGeometry(0.06,0.07,0.12,16), lensM, 0,0,0.1, Math.PI/2,0,0, cam);
  add(new THREE.BoxGeometry(0.08,0.05,0.04), new THREE.MeshBasicMaterial({color:0xffffee}), 0.08,0.11,0.03, 0,0,0, cam);
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.016,8,6), new THREE.MeshBasicMaterial({color:0xff2222})); rec.position.set(-0.1,0.05,0.07); cam.add(rec);
  return {group:g, head, rec};
}
const photo = makePhoto(); scene.add(photo.group); photo.group.visible = false;
const fanB = makeFan(0x7fd18a); scene.add(fanB.group); fanB.group.visible = false;   // fan del club que va por el conducto
const ventAtk = [];
if (CFG.foto) ventAtk.push({kind:'foto', lvl:CFG.foto, model:photo, scale:0.55, xo:-0.2});
if (CFG.club) ventAtk.push({kind:'club', lvl:CFG.club, model:fanB, scale:0.45, xo:0.22});
ventAtk.forEach(a => Object.assign(a, {stage:0, tick:rand(12,18), t:0, block:0, light:0, snd:3}));
let photoHits = 0, blindT = 0;
function placeVentAtk(a) {
  const g = a.model.group;
  if (a.stage === 1 || a.stage === 2) { g.visible = true; g.scale.setScalar(a.scale); g.position.set(40 + a.xo, 0, DUCT_Z[a.stage-1]); g.lookAt(40 + a.xo, 0, 5); }
  else g.visible = false;
}
function torchOnVent() {
  if (torch.intensity <= 0 || !inOffice()) return false;
  playerCam.getWorldDirection(tv1); tv2.copy(VENT_POS).sub(P); const d = tv2.length(); tv2.normalize();
  return d < 6.5 && tv1.dot(tv2) > 0.94;
}
function ventUpdate(dt) {
  let atVent = false;
  for (const a of ventAtk) {
    if (a.stage > 0) { a.snd -= dt; if (a.snd <= 0) { a.snd = rand(2.2, 3.8); const v = [0, 0.12, 0.3, 0.6][a.stage]; if (a.kind === 'foto') SFX.shutter(v); else SFX.step(v*0.7); } }
    if (a.stage < 3) {
      a.tick -= dt; if (a.tick > 0) continue;
      a.tick = Math.max(2.5, rand(5, 8) - a.lvl*0.12);
      const p = (0.18 + a.lvl*0.025) * (musicOn() ? 0.75 : 1.4) * (miniOn() ? 0.7 : 1);
      if (Math.random() < p) {
        a.stage++;
        if (a.stage === 3) { a.t = Math.max(3, 7.5 - a.lvl*0.12); a.block = 0; a.light = 0; say(a.kind === 'foto' ? 'foto_vent' : 'club_vent'); }
        else if (a.stage === 1 && a.kind === 'foto' && !G.saidFoto) { G.saidFoto = true; say('foto_near'); }
      } else if (a.stage > 0 && Math.random() < 0.12) a.stage--;
      placeVentAtk(a); continue;
    }
    atVent = true;
    if (G.vent) { a.block += dt; if (a.block > 4) { a.stage = 0; a.tick = rand(9, 14); placeVentAtk(a); say(a.kind === 'foto' ? 'foto_leave' : 'club_leave'); } continue; }
    if (a.kind === 'foto' && torchOnVent()) { a.light += dt; if (a.light > 1.1) { a.stage = 0; a.tick = rand(10, 15); placeVentAtk(a); SFX.good(); say('foto_leave'); } continue; }
    a.t -= dt * (miniOn() ? 0.65 : 1);   // la Lumi pequeña le distrae
    if (a.t <= 0) {
      if (a.kind === 'foto') { a.stage = 0; a.tick = rand(9, 13); placeVentAtk(a); blindT = 4; photoHits++; SFX.flashBoom(); say('foto_flash');
        if (photoHits >= 2) return jumpscare('La fotógrafa consiguió su exclusiva...', photo, 1.6); }
      else return jumpscare('Un fan salió del conducto...', fanB, 2.0);
    }
  }
  ventEyes.visible = atVent && Math.random() > 0.08;
}
function toggleVent() {
  if (G.noPower || !inOffice()) return;
  G.vent = !G.vent; SFX.door();
  if (G.vent && G.door) { G.door = false; say('one_only'); }
}

