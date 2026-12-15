'use strict';
// El escenario y el público
// ================================================================ ESCENARIO
const stWall = M(0x2a2238);
box(18,0.1,18, M(0xffffff,{map:tileTex([6,6])}), 0,-0.05,-23);
box(18,0.1,18, M(0x110e18), 0,6.05,-23);
box(18,6,0.1, stWall, 0,3,-32);
box(0.1,6,18, stWall, -9,3,-23);
box(0.1,6,18, stWall, 9,3,-23);
box(7.8,6,0.1, stWall, -5.1,3,-14);
box(7.8,6,0.1, stWall, 5.1,3,-14);
box(2.4,3,0.1, stWall, 0,4.5,-14);
box(12,0.8,5, M(0x15121e,{roughness:.4,metalness:.3}), 0,0.4,-29.5);
const edge = new THREE.Mesh(new THREE.BoxGeometry(12,0.05,0.05), new THREE.MeshBasicMaterial({color:0xb79cff})); edge.position.set(0,0.8,-27); scene.add(edge);
for (const x of [-5.2,5.2]) { box(1,2.2,0.8, M(0x0c0c10), x,1.9,-29.5);
  const cone = new THREE.Mesh(new THREE.CircleGeometry(0.3,20), M(0x222228)); cone.position.set(x,2.2,-29.09); scene.add(cone); }
const curtain = M(0x3a0f3f,{roughness:.9});
for (let i=0;i<14;i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.45,5.2,10,1,true,0,Math.PI), curtain); c.position.set(-6+i*0.9,3.4,-31.8); c.rotation.y = Math.PI; scene.add(c); }
for (let i=0;i<10;i++){ const ls = new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.3,6), new THREE.MeshBasicMaterial({color: i%2?0xb79cff:0x66e0ff}));
  ls.position.set(rand(-6,6),0.03,rand(-25,-17)); ls.rotation.z = Math.PI/2; ls.rotation.y = rand(0,6); scene.add(ls); }
for (let r=0;r<3;r++) for (let i=0;i<6;i++) { if (r===0 && i===4) continue;
  const ch = new THREE.Group(); box(0.5,0.06,0.5, M(0x40283f), 0,0.45,0, ch); box(0.5,0.5,0.06, M(0x40283f), 0,0.72,0.22, ch);
  ch.position.set(-4.5+i*1.8, 0, -19-r*2.2); scene.add(ch); }
box(0.1,3.2,5, stWall, -3.3,1.6,-18.6);
box(1,0.8,0.8, M(0x5a4530), -7.5,0.4,-20.5); box(0.8,0.6,0.8, M(0x5a4530), -7.4,1.1,-20.4); box(1.2,1,0.7, M(0x4a3a28), -8.1,0.5,-17.2);
plane(1.2,1.6, M(0x8899aa,{metalness:.9,roughness:.1}), -8.93,1.6,-19, Math.PI/2);
const backLamp = new THREE.PointLight(0xffaa66, 14, 10, 1.2); backLamp.position.set(-6,2.8,-19); scene.add(backLamp);
const spot = new THREE.SpotLight(0xd8c4ff, 60, 20, 0.45, 0.6, 1.4); spot.position.set(0,5.8,-23); spot.castShadow = true; spot.shadow.mapSize.set(512,512); scene.add(spot);
const spotTarget = new THREE.Object3D(); spotTarget.position.set(0,1,-28.6); scene.add(spotTarget); spot.target = spotTarget;
const stageFill = new THREE.PointLight(0x9a7cff, 30, 30, 1.0); stageFill.position.set(0,4.5,-21); scene.add(stageFill);
const stagePink = {intensity:0}, stageCyan = {intensity:0}; // quitadas para ir más fluido

