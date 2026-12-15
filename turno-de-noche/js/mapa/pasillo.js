'use strict';
// El pasillo
// ================================================================ PASILLO
const corrWall = M(0xffffff,{map:wallTex([2,1])});
box(2.4,0.1,11, M(0xffffff,{map:tileTex([1,5])}), 0,-0.05,-8.5);
box(2.4,0.1,11, M(0x1a1820), 0,3.05,-8.5);
box(0.1,3,3.4, corrWall, -1.25,1.5,-4.7);      // pared izq (hasta la puerta de mantenimiento)
box(0.1,3,6.2, corrWall, -1.25,1.5,-10.9);     // pared izq (después)
box(0.1,0.6,1.4, corrWall, -1.25,2.7,-7.1);    // dintel puerta mantenimiento
box(0.1,3,11, corrWall, 1.25,1.5,-8.5);
box(0.2,2.4,0.08, frameM, -1.25,1.2,-6.4); box(0.2,2.4,0.08, frameM, -1.25,1.2,-7.8);
const corrLamp = new THREE.PointLight(0xb8d0ff, 5, 9, 1.6); corrLamp.position.set(0,2.8,-9); scene.add(corrLamp);
box(0.5,0.05,0.15, new THREE.MeshBasicMaterial({color:0xddeeff}), 0,2.99,-9);
plane(1.0,0.22, new THREE.MeshBasicMaterial({map:signTex('MANTENIMIENTO →','#ffcc00','#111')}), -1.19,2.62,-5.6, Math.PI/2);
plane(0.7,1.0, M(0xffffff,{map:posterTex('LUMI','¡gracias fans!','#c6f0ff','#20307a')}), 1.19,1.6,-10.5, -Math.PI/2);
plane(0.8,0.2, new THREE.MeshBasicMaterial({map:signTex('SEGURIDAD','#123','#9cf')}), 0.0,2.62,-3.07, Math.PI);

