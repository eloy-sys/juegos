'use strict';
// La sala de mantenimiento (cables y fusibles)
// ================================================================ SALA DE MANTENIMIENTO
const mWall = M(0xffffff,{map:wallTex([2,1],'#3f4a44','#2f3833')});
box(5.25,0.1,5.5, M(0xffffff,{map:tileTex([3,3])}), -3.875,-0.05,-7.25);
box(5.25,0.1,5.5, M(0x15181a), -3.875,3.05,-7.25);
box(0.1,3,5.5, mWall, -6.5,1.5,-7.25);
box(5.25,3,0.1, mWall, -3.875,1.5,-10);
box(5.25,3,0.1, mWall, -3.875,1.5,-4.5);
// tuberías
for (const z of [-9.7,-9.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,5.2,8), M(0x6a5a4a,{metalness:.6})); p.rotation.z = Math.PI/2; p.position.set(-3.875,2.75,z); scene.add(p); }
// estanterías y cajas
box(0.5,2,1.6, M(0x30363a,{metalness:.5}), -6.2,1,-5.4);
box(0.4,0.3,0.4, M(0x7a5a3a), -6.2,2.15,-5.2); box(0.35,0.25,0.35, M(0x5a7a5a), -6.2,1.15,-5.8);
box(1.6,0.9,0.7, M(0x4a3a2a), -2.4,0.45,-4.9);
box(0.25,0.35,0.25, M(0xd04040), -2.0,1.08,-4.9);
// caja de fusibles (pared oeste)
box(0.12,0.75,0.55, M(0x5a5f66,{metalness:.6,roughness:.4}), -6.43,1.4,-7.4);
const fuseLed = new THREE.Mesh(new THREE.SphereGeometry(0.035,10,8), new THREE.MeshBasicMaterial({color:0x33ff66})); fuseLed.position.set(-6.36,1.7,-7.2); scene.add(fuseLed);
plane(0.6,0.15, new THREE.MeshBasicMaterial({map:signTex('FUSIBLES','#ffcc00','#000',128,32,18)}), -6.43,1.95,-7.4, Math.PI/2);
// panel de cables (pared norte)
box(1.3,1.0,0.08, M(0x2c3038,{metalness:.5}), -3.4,1.45,-9.94);
const cableColors = [0xff3355, 0x33ddff, 0xffdd33, 0x66ff66];
cableColors.forEach((col,i)=>{
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.06,12), M(col,{emissive:col,emissiveIntensity:.4}));
  s.rotation.x = Math.PI/2; s.position.set(-3.85+i*0.3,1.6,-9.88); scene.add(s);
});
const panelLed = new THREE.Mesh(new THREE.SphereGeometry(0.04,12,8), new THREE.MeshBasicMaterial({color:0x33ff66})); panelLed.position.set(-3.4,1.15,-9.88); scene.add(panelLed);
plane(0.8,0.18, new THREE.MeshBasicMaterial({map:signTex('PANEL DE AUDIO','#123','#9cf',128,32,16)}), -3.4,2.1,-9.94);
const mLamp = new THREE.PointLight(0xffe08a, 4, 8, 1.5); mLamp.position.set(-3.9,2.7,-7.2); scene.add(mLamp);
box(0.08,0.15,0.08, new THREE.MeshBasicMaterial({color:0xffe9b0}), -3.9,2.9,-7.2);
const INTERACT = { fuse:{x:-5.7,z:-7.4,label:'Arreglar fusibles'}, cables:{x:-3.4,z:-9.1,label:'Reconectar cables'} };

