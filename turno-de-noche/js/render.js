'use strict';
// El motor 3D: escena, cámara del jugador y cámaras de seguridad
// ================================================================ RENDER
const renderer = new THREE.WebGLRenderer({canvas:$('c'), antialias:true, powerPreference:'high-performance'});
let pixRatio = Math.min(devicePixelRatio, 1.5); renderer.setPixelRatio(pixRatio);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030208);
scene.fog = new THREE.Fog(0x030208, 16, 60);

const playerCam = new THREE.PerspectiveCamera(72, innerWidth/innerHeight, 0.05, 100);
const START = new THREE.Vector3(0, 1.6, 1.3);
playerCam.position.copy(START);
scene.add(playerCam);
// linterna
const torch = new THREE.SpotLight(0xfff2dd, 0, 14, 0.5, 0.5, 1.5);
playerCam.add(torch); torch.position.set(0.15,-0.1,0);
const torchT = new THREE.Object3D(); torchT.position.set(0,0,-3); playerCam.add(torchT); torch.target = torchT;

const secCams = [
  {name:'CAM 1 · ESCENARIO', pos:[6.8,3.8,-17.5], look:[0.5,1.2,-26]},
  {name:'CAM 2 · BACKSTAGE', pos:[-8.4,3.2,-14.6], look:[-5.5,0.9,-20]},
  {name:'CAM 3 · PASILLO',   pos:[0.95,2.65,-3.5], look:[0,1.0,-13]},
  {name:'CAM 4 · MANTENIMIENTO', pos:[-1.6,2.7,-4.8], look:[-5,0.8,-9]},
  {name:'CAM 5 · CONDUCTOS', pos:[40,0.78,0.3], look:[40,0.4,-10]},
].map(c => { const cam = new THREE.PerspectiveCamera(68, innerWidth/innerHeight, 0.05, 100);
  cam.position.set(...c.pos); cam.lookAt(...c.look); return {...c, cam}; });

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  for (const c of [playerCam, ...secCams.map(s=>s.cam)]) { c.aspect = innerWidth/innerHeight; c.updateProjectionMatrix(); }
});

