'use strict';
// La oficina del vigilante
// ================================================================ OFICINA
const officeWall = M(0xffffff, {map: wallTex([2,1])});
box(6,0.1,6, M(0xffffff,{map:tileTex([4,4])}), 0,-0.05,0);
box(6,0.1,6, M(0x1d1b24), 0,3.05,0);
box(6,3,0.1, officeWall, 0,1.5,3);
box(0.1,3,6, officeWall, -3,1.5,0);
box(0.1,3,6, officeWall, 3,1.5,0);
box(2.2,3,0.1, officeWall, -1.9,1.5,-3);
box(2.2,3,0.1, officeWall, 1.9,1.5,-3);
box(1.6,0.6,0.1, officeWall, 0,2.7,-3);
const frameM = M(0x22202a,{metalness:.5,roughness:.5});
box(0.08,2.4,0.2, frameM, -0.82,1.2,-3); box(0.08,2.4,0.2, frameM, 0.82,1.2,-3); box(1.72,0.08,0.2, frameM, 0,2.42,-3);
const shutterTex = canvasTex(64,256,(g,w,h)=>{g.fillStyle='#55525e';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle='#3a3842';g.fillRect(0,y,w,3);g.fillStyle='#6d6a77';g.fillRect(0,y+3,w,2);}
  g.fillStyle='#c8a400';for(let y=200;y<256;y+=14){for(let x=-20;x<w;x+=24){g.beginPath();g.moveTo(x,y);g.lineTo(x+12,y);g.lineTo(x+20,y+12);g.lineTo(x+8,y+12);g.fill();}}});
const shutter = box(1.6,2.4,0.06, M(0xffffff,{map:shutterTex,metalness:.6,roughness:.5}), 0,3.75,-3.0);
// botón de la persiana
box(0.15,0.25,0.05, M(0x333333), 1.05,1.3,-2.93);
const doorBtn = new THREE.Mesh(new THREE.SphereGeometry(0.045,12,8), new THREE.MeshBasicMaterial({color:0xff3333})); doorBtn.position.set(1.05,1.3,-2.89); scene.add(doorBtn);
// escritorio
const wood = M(0x3b2c22,{roughness:.6});
box(2.2,0.08,1.0, wood, 1.75,0.85,-2.2);
for (const [x,z] of [[0.75,-1.8],[2.75,-1.8],[0.75,-2.6],[2.75,-2.6]]) box(0.06,0.85,0.06, wood, x,0.42,z);
box(0.7,0.45,0.05, M(0x111111), 2.25,1.2,-2.45);
const screenMat = new THREE.MeshStandardMaterial({color:0x000000, emissive:0x3d6bff, emissiveIntensity:.6});
const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.64,0.39), screenMat); scr.position.set(2.25,1.2,-2.42); scene.add(scr);
box(0.08,0.3,0.08, M(0x111111), 2.25,0.98,-2.45);
box(0.08,0.11,0.08, M(0xd04070), 2.75,0.945,-1.95);
box(0.35,0.01,0.25, M(0xe8e4d8), 1.55,0.895,-1.9).rotation.y = .3;
// silla
box(0.5,0.06,0.5, M(0x222233), 1.6,0.5,-1.2); box(0.5,0.6,0.06, M(0x222233), 1.6,0.85,-0.95); box(0.06,0.5,0.06, M(0x111111), 1.6,0.25,-1.2);
// proyector holográfico
const projBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.2,0.08,24), M(0x1a1a22,{metalness:.7,roughness:.3}));
projBase.position.set(1.15,0.93,-2.25); scene.add(projBase);
const projRing = new THREE.Mesh(new THREE.TorusGeometry(0.15,0.012,8,32), new THREE.MeshBasicMaterial({color:0xb79cff}));
projRing.rotation.x = Math.PI/2; projRing.position.set(1.15,0.975,-2.25); scene.add(projRing);
plane(0.9,1.26, M(0xffffff,{map:posterTex('LUMI','♪ LIVE TOUR ♪','#b79cff','#3b1a7a')}), 2.94,1.7,-0.4, -Math.PI/2);
plane(0.7,1.0, M(0xffffff,{map:posterTex('LUMI','1st single','#ffd1ec','#6b2a7a')}), -2.94,1.8,1.4, Math.PI/2);
plane(0.9,0.3, new THREE.MeshBasicMaterial({map:signTex('NO PARES LA MÚSICA','#200','#f44')}), -1.9,2.55,-2.94);
// estantería y taquilla
box(0.5,1.9,1.0, M(0x39404a,{metalness:.5,roughness:.5}), -2.7,0.95,1.6);
box(0.4,0.05,1.0, M(0x2a2a2a), -2.7,1.3,-1.3); box(0.4,0.05,1.0, M(0x2a2a2a), -2.7,1.8,-1.3);
box(0.3,0.25,0.3, M(0x7a5a3a), -2.7,1.45,-1.5); box(0.25,0.3,0.2, M(0x5a6a7a), -2.7,1.95,-1.1);

const officeLamp = new THREE.PointLight(0xffd9a8, 14, 12, 1.6); officeLamp.position.set(0,2.75,0.3);
scene.add(officeLamp); // sin sombras: las sombras de una luz puntual cuestan 6 renders por frame
const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.35,0.2,20,1,true), new THREE.MeshStandardMaterial({color:0x222222,side:THREE.DoubleSide}));
lampShade.position.set(0,2.9,0.3); scene.add(lampShade);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07,12,8), new THREE.MeshBasicMaterial({color:0xfff0d0})); bulb.position.set(0,2.82,0.3); scene.add(bulb);
// (luz de emergencia: ahora la hace la propia lámpara en rojo, una luz menos)
const screenGlow = new THREE.PointLight(0x5b7bff, 1.2, 3, 2); screenGlow.position.set(2.2,1.3,-2.0); scene.add(screenGlow);
const holoGlow = {intensity:0}; // quitada para ir más fluido
scene.add(new THREE.AmbientLight(0x6060a0, 0.12));

