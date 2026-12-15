'use strict';
// Lumi, el holograma (modelo hecho con código)
// ================================================================ LUMI (holograma)
function makeLumi(pal) { // pal: colores alternativos (la antigua idol)
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const mats = [];
  const holo = (c,e,ei) => { if (pal) { if (ei >= 2) { c = pal.eye; e = pal.eye; } else { c = pal.c; e = pal.e; ei *= 0.5; } } const m = new THREE.MeshStandardMaterial({color:c, emissive:e, emissiveIntensity:ei, transparent:true, opacity:.9, roughness:.35, side:THREE.DoubleSide}); m.userData.base = ei; mats.push(m); return m; };
  const hair = holo(0xfbf8ff,0xdcd0ff,.5), skin = holo(0xffe9e0,0xffc8d2,.3), dress = holo(0xf4efff,0xb49cff,.4),
        lav = holo(0xc9b2ff,0x9f7dff,.6), accent = holo(0xa070ff,0x8a4dff,1.2), eye = holo(0xd2a4ff,0xb36bff,2.2),
        dark = holo(0x2a1f4a,0x3a2a6a,.3), white = holo(0xffffff,0xffffff,2), blush = holo(0xffa8c8,0xff7aa8,.6);
  const add = (geo, mat, x,y,z, rx=0,ry=0,rz=0, parent=body) => { const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); parent.add(m); return m; };
  const grp = (x,y,z, parent=body) => { const p = new THREE.Group(); p.position.set(x,y,z); parent.add(p); return p; };
  // tubo que se va estrechando (coletas, mechones)
  const taperTube = (pts, r0, r1, mat, parent) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg = 20, rad = 10;
    const geo = new THREE.TubeGeometry(curve, seg, 1, rad, false), pos = geo.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) { const t = i/seg; curve.getPointAt(t, c); const r = r0 + (r1-r0)*t*t*0.6 + (r1-r0)*t*0.4;
      for (let j = 0; j <= rad; j++) { const k = i*(rad+1)+j; v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c); pos.setXYZ(k, v.x, v.y, v.z); } }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); parent.add(m); return m;
  };
  const star = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i/10*Math.PI*2 - Math.PI/2, r = i%2 ? 0.4 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a)*r, -Math.sin(a)*r); }
    return new THREE.ExtrudeGeometry(s, {depth:0.3, bevelEnabled:false}); })();
  const bow = (parent, x,y,z, sc, ry=0) => { const b = grp(x,y,z,parent); b.rotation.y = ry; b.scale.setScalar(sc);
    add(new THREE.ConeGeometry(0.05,0.09,4), accent, -0.05,0,0, 0,0,Math.PI/2, b); add(new THREE.ConeGeometry(0.05,0.09,4), accent, 0.05,0,0, 0,0,-Math.PI/2, b);
    add(new THREE.SphereGeometry(0.022,8,6), lav, 0,0,0.005, 0,0,0, b);
    add(new THREE.BoxGeometry(0.025,0.08,0.01), accent, -0.02,-0.05,0, 0,0,0.3, b); add(new THREE.BoxGeometry(0.025,0.08,0.01), accent, 0.02,-0.05,0, 0,0,-0.3, b); return b; };

  // piernas y botas altas
  for (const s of [-1,1]) {
    add(new THREE.CylinderGeometry(0.046,0.042,0.2,10), skin, 0.075*s,0.5,0);
    add(new THREE.CylinderGeometry(0.05,0.042,0.4,12), dress, 0.075*s,0.22,0);
    add(new THREE.TorusGeometry(0.05,0.008,6,14), accent, 0.075*s,0.42,0, Math.PI/2);
    add(new THREE.BoxGeometry(0.095,0.05,0.16), lav, 0.075*s,0.025,0.03);
  }
  // falda de tablas (con pliegues) y enagua
  const skirtGeo = new THREE.CylinderGeometry(0.12,0.31,0.3,32,1,true), sp = skirtGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), a = Math.atan2(z, x), k = 1 + 0.07*Math.sign(Math.sin(a*16)); if (sp.getY(i) < 0) { sp.setX(i, x*k); sp.setZ(i, z*k); } }
  skirtGeo.computeVertexNormals();
  add(skirtGeo, dress, 0,0.72,0);
  add(new THREE.CylinderGeometry(0.12,0.28,0.26,24,1,true), lav, 0,0.7,0);
  add(new THREE.TorusGeometry(0.315,0.012,6,32), accent, 0,0.575,0, Math.PI/2);
  // cuerpo, cinturón, lazo del pecho y cuello
  add(new THREE.CylinderGeometry(0.1,0.125,0.34,16), dress, 0,1.0,0);
  add(new THREE.CylinderGeometry(0.127,0.127,0.05,16), accent, 0,0.86,0);
  add(new THREE.BoxGeometry(0.03,0.26,0.01), lav, 0,1.0,0.115, -0.08,0,0);
  bow(body, 0,1.11,0.11, 0.9);
  add(new THREE.TorusGeometry(0.045,0.012,6,16), accent, 0,1.2,0, Math.PI/2);
  add(new THREE.CylinderGeometry(0.03,0.036,0.08,8), skin, 0,1.24,0);
  // brazos (sin mangas) y mangas sueltas con volantes
  const arms = [];
  for (const s of [-1,1]) {
    const p = grp(0.13*s,1.14,0);
    add(new THREE.SphereGeometry(0.04,10,8), skin, 0,0,0, 0,0,0, p);
    add(new THREE.CylinderGeometry(0.033,0.03,0.2,8), skin, 0,-0.1,0, 0,0,0, p);
    add(new THREE.CylinderGeometry(0.036,0.06,0.22,12,1,true), dress, 0,-0.28,0, 0,0,0, p);
    add(new THREE.TorusGeometry(0.06,0.009,6,14), accent, 0,-0.39,0, Math.PI/2, 0,0, p);
    add(new THREE.TorusGeometry(0.037,0.007,6,12), accent, 0,-0.17,0, Math.PI/2, 0,0, p);
    add(new THREE.SphereGeometry(0.032,8,8), skin, 0,-0.41,0, 0,0,0, p);
    p.rotation.z = 0.2*s; arms.push(p);
  }
  // cabeza
  const head = grp(0,1.38,0);
  const face = add(new THREE.SphereGeometry(0.16,28,20), skin, 0,0,0, 0,0,0, head); face.scale.set(1,0.98,0.95);
  // pelo: casquete, nuca larga, flequillo y mechones
  add(new THREE.SphereGeometry(0.174,28,20,0,Math.PI*2,0,Math.PI*0.55), hair, 0,0.012,-0.008, -0.22,0,0, head);
  const back = add(new THREE.SphereGeometry(0.17,20,16), hair, 0,-0.04,-0.06, 0,0,0, head); back.scale.set(1.04,1.05,0.9);
  taperTube([[0,-0.05,-0.13],[0,-0.3,-0.17],[0,-0.6,-0.15]], 0.12, 0.05, hair, head).scale.set(1.25,1,0.5);
  for (let i = -2; i <= 2; i++) add(new THREE.ConeGeometry(0.045,0.13,6), hair, i*0.052,0.07-Math.abs(i)*0.008,0.135-Math.abs(i)*0.012, 0.35+Math.PI,0,i*0.12, head);
  for (const s of [-1,1]) taperTube([[0.13*s,0.04,0.07],[0.15*s,-0.12,0.08],[0.13*s,-0.3,0.06]], 0.035, 0.012, hair, head);
  // coletas largas con lazos lilas (se balancean al cantar)
  const tails = [];
  for (const s of [-1,1]) {
    const t = grp(0.15*s,0.1,-0.05,head);
    taperTube([[0,0,0],[0.12*s,0.02,-0.03],[0.22*s,-0.15,-0.06],[0.25*s,-0.5,-0.06],[0.22*s,-0.85,-0.03],[0.17*s,-1.08,0]], 0.06, 0.018, hair, t);
    bow(t, 0.02*s,0.02,0.01, 0.9, s*0.6);
    tails.push(t);
  }
  // horquillas de estrella
  for (const [x,y,sc] of [[-0.12,0.12,0.035],[-0.07,0.15,0.025]]) { const st = add(star, accent, x,y,0.1, -0.4,0,0.2, head); st.scale.setScalar(sc); }
  // ojos grandes de anime
  for (const s of [-1,1]) {
    const w = add(new THREE.SphereGeometry(0.036,14,12), white, 0.06*s,-0.005,0.135, 0,0,0, head); w.scale.set(1,1.4,0.4); w.material = holo(0xfdfcff,0xffffff,0.5);
    const e = add(new THREE.SphereGeometry(0.03,14,12), eye, 0.06*s,-0.01,0.142, 0,0,0, head); e.scale.set(1,1.45,0.4);
    add(new THREE.SphereGeometry(0.012,8,8), dark, 0.06*s,-0.012,0.152, 0,0,0, head).scale.set(1,1.4,0.4);
    add(new THREE.SphereGeometry(0.009,6,6), white, 0.068*s,0.012,0.156, 0,0,0, head);
    add(new THREE.SphereGeometry(0.005,6,6), white, 0.052*s,-0.03,0.155, 0,0,0, head);
    add(new THREE.BoxGeometry(0.075,0.01,0.01), dark, 0.06*s,0.045,0.145, 0,0,-0.15*s, head);
    add(new THREE.SphereGeometry(0.022,8,6), blush, 0.1*s,-0.06,0.12, 0,0,0, head).scale.set(1.3,0.6,0.3);
  }
  add(new THREE.TorusGeometry(0.018,0.005,6,12,Math.PI), accent, 0,-0.08,0.148, 0,0,Math.PI, head);
  // auriculares con micrófono
  for (const s of [-1,1]) add(new THREE.CylinderGeometry(0.035,0.035,0.03,14), accent, 0.165*s,-0.01,0, 0,0,Math.PI/2, head);
  add(new THREE.TorusGeometry(0.175,0.008,6,24,Math.PI), lav, 0,-0.01,0, 0,0,0, head);
  add(new THREE.TorusGeometry(0.09,0.004,6,16,Math.PI*0.45), dark, 0.09,-0.06,0.06, Math.PI/2,0,-0.5, head);
  add(new THREE.SphereGeometry(0.012,8,6), accent, 0.035,-0.085,0.14, 0,0,0, head);
  return {group:g, body, mats, arms, head, tails, custom:false, mixer:null};
}
function makeBeam(r, h) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 32, 1, true),
    new THREE.MeshBasicMaterial({color:0xb79cff, transparent:true, opacity:.08, side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending}));
  m.rotation.x = Math.PI; return m;
}
const lumiBig = makeLumi(); lumiBig.group.scale.setScalar(1.5); lumiBig.group.position.set(0,0.8,-29); scene.add(lumiBig.group);
const beamBig = makeBeam(1.3,3.2); beamBig.position.set(0,2.4,-29); scene.add(beamBig);
const lumiMini = makeLumi(); lumiMini.group.scale.setScalar(0.34); lumiMini.group.position.set(1.15,0.98,-2.25); lumiMini.group.rotation.y = -0.35; scene.add(lumiMini.group);
const beamMini = makeBeam(0.2,0.6); beamMini.position.set(1.15,1.27,-2.25); scene.add(beamMini);
const lumis = [lumiBig, lumiMini];

// Modelo 3D propio (Tripo, etc.): modelos/lumi.glb — si existe sustituye al de bloques
function loadLumiModel() {
  const loader = new GLTFLoader();
  for (const L of lumis) {
    loader.load('modelos/lumi.glb', gltf => {
      const m = gltf.scene;
      const bb = new THREE.Box3().setFromObject(m), h = (bb.max.y - bb.min.y) || 1, s = 1.62 / h;
      m.scale.setScalar(s);
      m.position.set(-(bb.min.x+bb.max.x)/2*s, -bb.min.y*s, -(bb.min.z+bb.max.z)/2*s);
      const mats = [];
      m.traverse(o => { if (!o.isMesh) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(mt => {
        mt.transparent = true; mt.opacity = .9; mt.side = THREE.DoubleSide;
        if (mt.emissive) { mt.emissive.setHex(0x9a80ff); mt.userData.base = 0.25; mt.emissiveIntensity = 0.25; } else mt.userData.base = 0;
        mats.push(mt); }); });
      L.body.visible = false; L.group.add(m); L.mats = mats; L.custom = true;
      if (CFG.exe) tintExe(L);
      if (gltf.animations.length) { L.mixer = new THREE.AnimationMixer(m); L.mixer.clipAction(gltf.animations[0]).play(); }
    }, undefined, () => {});
  }
}
loadLumiModel();

