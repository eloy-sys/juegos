'use strict';
// El bucle del juego: lo que pasa en cada fotograma
// ================================================================ BUCLE
const clock = new THREE.Clock();
const noiseCtx = $('noise').getContext('2d'), noiseImg = noiseCtx.createImageData(160,90);
const tmpV = new THREE.Vector3(), lookV = new THREE.Vector3();
let T = 0;
// si el ordenador va justo, baja la resolución sola hasta ir fluido
let fpsAcc = 0, fpsN = 0;
function adaptQuality(raw) {
  if (G.state !== 'play' || G.paused || document.hidden) { fpsAcc = fpsN = 0; return; }
  fpsAcc += raw; fpsN++;
  if (fpsAcc < 2) return;
  const fps = fpsN / fpsAcc; fpsAcc = fpsN = 0;
  if (fps < 45 && pixRatio > 0.6) { pixRatio = Math.max(0.6, pixRatio - 0.2); renderer.setPixelRatio(pixRatio); renderer.setSize(innerWidth, innerHeight); }
}
// el HUD solo se toca cuando cambia algo (tocar el HTML cada frame da tirones)
const hudCache = {};
function setH(id, html) { if (hudCache[id] !== html) { hudCache[id] = html; $(id).innerHTML = html; } }
function loop() {
  requestAnimationFrame(loop);
  const raw = clock.getDelta(); adaptQuality(raw);
  const dt = Math.min(raw, 0.05);
  if (G.paused) { renderer.render(scene, playerCam); return; }
  T += dt;
  if (G.state === 'play') update(dt);
  if (G.state === 'scare') updateScare(dt);
  if (G.state !== 'play' && hudCache.clk !== 0) { hudCache.clk = 0; $('clickto').style.display = 'none'; }
  if (G.state === 'play') hudCache.clk = 1;
  animate(dt);
  renderer.render(scene, (G.cams && G.state === 'play') ? secCams[G.cam].cam : playerCam);
  if (G.cams) drawNoise();
}
function movePlayer(dt) {
  if (G.panel || G.cams) return;
  // mirar también con las flechas
  const ty = (keys.ArrowLeft?1:0) - (keys.ArrowRight?1:0), tp = (keys.ArrowUp?1:0) - (keys.ArrowDown?1:0);
  if (ty) G.yaw += ty * 2.4 * dt;
  if (tp) G.pitch = Math.max(-1.3, Math.min(1.3, G.pitch + tp * 1.6 * dt));
  const f = (keys.KeyW?1:0) - (keys.KeyS?1:0), s = (keys.KeyD?1:0) - (keys.KeyA?1:0);
  if (!f && !s) return;
  const run = keys.ShiftLeft || keys.ShiftRight, sp = (run ? 5 : 3) * dt;
  const fx = -Math.sin(G.yaw), fz = -Math.cos(G.yaw), rx = Math.cos(G.yaw), rz = -Math.sin(G.yaw);
  let dx = fx*f + rx*s, dz = fz*f + rz*s; const l = Math.hypot(dx, dz); dx = dx/l*sp; dz = dz/l*sp;
  const ox = P.x, oz = P.z;
  if (walkable(P.x+dx, P.z)) P.x += dx;
  if (walkable(P.x, P.z+dz)) P.z += dz;
  if (P.x !== ox || P.z !== oz) G.moved = true;   // Lumi.exe se entera
  G.bob += dt * (run ? 13 : 9);
  G.stepT -= dt; if (G.stepT <= 0) { G.stepT = run ? 0.3 : 0.45; SFX.myStep(); }
}
function update(dt) {
  if (G.finale) { if (G.panel === 'rhythm') updateRhythm(dt); return; } // concierto final: todo se para
  G.time += dt;
  const h = Math.floor(G.time / HOUR);
  if (h !== G.hour) { G.hour = h; if (h >= 6) return win(); SFX.chime(); if (h===3) say('hour'); }
  G.moved = false;
  movePlayer(dt);
  if (G.cams && !inOffice()) toggleCams();
  let use = 1 + (G.cams?1:0) + (G.door?2:0) + (G.vent?2:0) + (G.torchOn && inOffice() ? 1 : 0) + (musicOn()?1:0) + (miniOn()?1:0);
  if (G.blackout) use = 1;
  if (!G.noPower) { G.power -= dt * use * DRAIN; if (G.power <= 0) { G.power = 0; G.noPower = true; G.door = false; G.vent = false; G.mini = false; SFX.power(); if (G.cams) toggleCams(); } }
  if (G.power < 20 && !G.warnedLow) { G.warnedLow = true; say('lowpower'); }
  if (!G.cableOut && !G.blackout && !G.noPower) { G.cableT -= dt; if (G.cableT <= 0) { G.cableOut = true; SFX.spark(); say('cable'); } }
  if (G.fuseT.length && G.time > G.fuseT[0] && !G.blackout && !G.noPower && !G.panel) {
    G.fuseT.shift(); G.blackout = true; SFX.power(); say('fuse'); if (G.door || G.vent) { G.door = false; G.vent = false; SFX.door(); }
  }
  if (G.panel === 'qte') { qte.t -= dt; $('qtetimer').textContent = `${qte.t.toFixed(1)} s`; if (qte.t <= 0) { closePanel(); SFX.bad(); flash(0.3,'#ff0'); } }
  if (G.panel === 'cables') { cableState.t -= dt; $('cabletimer').textContent = `${Math.max(0,cableState.t).toFixed(1)} s`;
    if (cableState.t <= 0) { SFX.spark(); G.power = Math.max(0, G.power-3); flash(0.3,'#ff0'); openCables(); } }
  if (G.panel === 'rhythm') updateRhythm(dt);
  if (CFG.fan) fanUpdate(dt);
  if (G.state === 'play') enemiesUpdate(dt);
  if (G.state !== 'play') return;
  // música
  const target = musicOn() ? 1 : 0; musicVol += (target - musicVol) * Math.min(1, dt*6);
  if (songs.length) {
    synthGain.gain.value = 0;
    songs.forEach((a,i) => { if (i === songIdx) { a.volume = MUTE ? 0 : Math.min(1, Math.max(0, musicVol)); if (a.paused) a.play().catch(()=>{}); } else if (!a.paused) a.pause(); });
  } else synthGain.gain.value = musicVol * 0.8;
  // respiración: el monstruo más cercano que esté por aquí
  let fd = 99;
  for (const [on, g] of [[CFG.fan, fan.group], [fanC.group.visible, fanC.group], [CFG.manager, mgr.group]])
    if (on) fd = Math.min(fd, Math.hypot(g.position.x-P.x, g.position.z-P.z));
  breathGain.gain.value = fd < 6 ? (0.06 + 0.05*Math.sin(T*2.2)) * (1 - fd/6) * 2 : 0;
  // HUD
  if (subTimer > 0) { subTimer -= dt; if (subTimer <= 0) $('sub').style.opacity = 0; }
  setH('clock', `${G.hour===0?12:G.hour} AM<small>${CUSTOM ? 'PERSONALIZADA' : 'NOCHE ' + NIGHT}</small>`);
  setH('vt', (CFG.foto || CFG.club) ? (G.vent ? 'Conducto: CERRADO' : 'Conducto: abierto') : '');
  setH('where', REGION_NAME[region(P.x,P.z)]);
  setH('pw', `Energía: ${Math.ceil(G.power)}%`); $('pw').style.color = G.power < 20 ? '#f66' : '#fff';
  setH('usage', [1,2,3,4,5,6].map(i=>`<span class="bar ${i<=use?'':'off'}" style="${i>3&&i<=use?'background:#f55':''}"></span>`).join(''));
  setH('mus', musicOn() ? (miniOn() ? '♪ Cantan: 2 Lumis' : '♪ Canta: 1 Lumi') : '✖ Música: OFF'); $('mus').style.color = musicOn() ? '#c9b0ff' : '#f66';
  setH('dr', G.door ? 'Persiana: CERRADA' : 'Persiana: abierta');
  const al = [];
  if (G.cableOut) al.push('CABLE SUELTO — ve a mantenimiento');
  if (G.blackout) al.push('APAGÓN — fusibles en mantenimiento');
  if (G.noPower) al.push('SIN ENERGÍA — aguanta hasta las 6');
  if (CFG.fan && G.fan.mode === 'chase') al.push(CFG.final ? '¡TE PERSIGUE! — ¡corre!' : '¡TE PERSIGUE! — corre a la oficina y cierra');
  else if (CFG.fan && G.fan.node === 3 && !G.door && inOffice()) al.push(CFG.final ? '¡EN LA PUERTA! — R para cantar' : '¡EN LA PUERTA! — ESPACIO o R');
  extraAlerts(al);
  setH('alerts', al.map(a=>`<div class="alert">${a}</div>`).join('<br>'));
  $('nosignal').style.display = (G.blackout || G.noPower || (CFG.manager && SW.cams.off)) ? 'flex' : 'none';
  // aviso de interacción
  let pr = '';
  if (!G.panel && !G.cams) {
    const u = nearestUse();
    if (u) pr = u.ok ? `<kbd>E</kbd> ${u.label}` : u.label;
    else if (inOffice() && P.z < -0.6 && P.x > 0) pr = '<kbd>TAB</kbd> Cámaras';
  }
  setH('prompt', pr); $('prompt').style.display = pr ? 'block' : 'none';
  $('cross').style.display = G.cams ? 'none' : 'block';
  $('clickto').style.display = (canLock && !locked && !G.paused && !G.panel && !G.cams && G.state === 'play') ? 'flex' : 'none';
}
function updateScare(dt) {
  G.scareT += dt;
  playerCam.getWorldDirection(lookV); lookV.y = 0; lookV.normalize();
  const d = Math.max(0.95, 2.6 - G.scareT*6);
  tmpV.copy(G.scareBase).addScaledVector(lookV, d); tmpV.y = G.scareBase.y - G.scareY;
  const so = G.scareObj; so.position.copy(tmpV); so.lookAt(G.scareBase.x, so.position.y, G.scareBase.z);
  if (G.scareArms) G.scareArms.forEach((a,i)=>a.rotation.x = -2.2 + Math.sin(T*30+i)*0.2);
  P.x = G.scareBase.x + (Math.random()-.5)*0.08; P.y = G.scareBase.y + (Math.random()-.5)*0.08;
  $('flash').style.background = '#f00'; $('flash').style.opacity = Math.random()*0.4;
  musicVol = 0; songs.forEach(a=>a.pause()); if (synthGain) synthGain.gain.value = 0; if (breathGain) breathGain.gain.value = 0;
  if (G.scareT > 1.5) { G.state = 'over'; $('flash').style.opacity = 0; $('over').style.display = 'flex'; }
}
function animate(dt) {
  const beat = T * BPM / 60;
  const on = EXE ? true : (musicOn() || G.state === 'title');   // Lumi.exe canta siempre (al revés)
  const onAll = on;
  for (const L of lumis) {
    const on = onAll && (!!EXE || L !== lumiMini || G.mini || G.state !== 'play'); // la pequeña calla si la apagas (L)
    const glitch = EXE ? (Math.random() < 0.12 ? 0.25 : 0.85) : !on ? (Math.random() < 0.15 ? 0.5 : 0.03) : (Math.random() < 0.01 ? 0.3 : 0.88);
    L.mats.forEach(m => { m.opacity = glitch; m.emissiveIntensity = (m.userData.base||0) * (on ? 1 + 0.35*Math.max(0,Math.cos(beat*Math.PI*2)) : 0.4); });
    if (L.mixer) L.mixer.update(on ? dt : 0);
    if (L.custom) { L.group.rotation.z = on ? 0.03*Math.sin(beat*Math.PI) : 0.08; continue; }
    if (on) {
      L.arms[0].rotation.z = -0.3 - 0.5*Math.abs(Math.sin(beat*Math.PI));
      L.arms[1].rotation.x = -1.2 + 0.15*Math.sin(beat*Math.PI*2); L.arms[1].rotation.z = 0.25;
      L.head.rotation.z = 0.12*Math.sin(beat*Math.PI); L.head.rotation.y = 0;
      if (L.tails) L.tails.forEach((tl,i) => { tl.rotation.z = (i ? 1 : -1) * 0.06 * Math.sin(beat*Math.PI + 0.6); tl.rotation.x = 0.04*Math.sin(beat*Math.PI*2); });
    } else { L.head.rotation.z = 0.5; L.head.rotation.y = 0.3*Math.sin(T*0.5); L.arms[0].rotation.z = -0.1; L.arms[1].rotation.x = 0; }
  }
  if (G.state !== 'scare' || G.scareObj !== lumiBig.group)
    lumiBig.group.position.y = (EXE ? EXE_SPOTS[EXE.spot][1] : 0.8) + (on ? 0.04*Math.abs(Math.sin(beat*Math.PI)) : 0);
  lumiMini.group.position.y = 0.98 + (on ? 0.01*Math.abs(Math.sin(beat*Math.PI)) : 0);
  beamBig.material.opacity = on ? 0.1 + 0.04*Math.sin(beat*Math.PI*2) : 0.01;
  beamMini.material.opacity = (on && (G.mini || G.state !== 'play')) ? 0.12 : 0.01;
  projRing.material.color.setHex(on ? 0xb79cff : 0x331111);
  holoGlow.intensity = on ? 1.6 : 0.1;
  stagePink.intensity = on ? 3 + 3*Math.max(0,Math.sin(beat*Math.PI)) : 0.3;
  stageCyan.intensity = on ? 3 + 3*Math.max(0,Math.cos(beat*Math.PI)) : 0.3;
  spot.intensity = on ? 60 : 8;
  edge.material.color.setHex(on ? 0xb79cff : 0x221a33);
  const dark = G.blackout || G.noPower;
  const near = G.fan.mode === 'chase' || G.fan.node >= 2;
  const flick = near && Math.random() < 0.08 ? 0.3 : 1;
  const emergencyOn = dark && G.state !== 'scare';
  officeLamp.color.setHex(emergencyOn ? 0xff1a1a : 0xffd9a8); // a oscuras, luz roja de emergencia
  officeLamp.intensity = G.state === 'scare' ? (Math.random()<.5?25:0) : dark ? 2.6 + Math.sin(T*3)*0.9 : 14 * flick;
  bulb.material.color.setHex(dark ? 0x551010 : 0xfff0d0);
  corrLamp.intensity = (dark || (CFG.manager && SW.light.off)) ? 0 : (near && Math.random()<0.12 ? 0.5 : 5);
  mLamp.intensity = dark ? 0.15 : (Math.random() < 0.03 ? 0.6 : 4);
  screenMat.emissiveIntensity = dark ? 0 : 0.6; screenGlow.intensity = dark ? 0 : 1.2;
  screenMat.emissive.setHex(G.cableOut ? 0xff2244 : 0x3d6bff);
  panelLed.material.color.setHex(G.cableOut ? (Math.sin(T*10)>0?0xff2233:0x330000) : 0x33ff66);
  fuseLed.material.color.setHex(G.blackout ? (Math.sin(T*10)>0?0xff2233:0x330000) : 0x33ff66);
  doorBtn.material.color.setHex(G.door ? 0x33ff66 : 0xff3333);
  const sy = G.door ? 1.2 : 3.75; shutter.position.y += (sy - shutter.position.y) * Math.min(1, dt*10);
  // linterna: fuera de la oficina, a oscuras, o cuando la enciendes con F
  torch.intensity = (G.state === 'play' && (G.torchOn || !inOffice() || dark)) ? 6 : 0;
  // conducto, interruptores y monstruos nuevos
  const vy = G.vent ? 2.35 : 3.3; ventCover.position.y += (vy - ventCover.position.y) * Math.min(1, dt*10);
  for (const k in SW) { const s = SW[k]; s.led.material.color.setHex(s.off ? (Math.sin(T*8)>0 ? 0xff2233 : 0x330000) : 0x33ff66); s.lever.rotation.x = s.off ? 0.9 : -0.3; }
  if (IDOL && IDOL.active) idolM.mats.forEach(m => m.opacity = Math.random() < 0.2 ? 0.15 : 0.75);
  if (MGR && G.state !== 'scare') { const w = MGR.moving ? Math.sin(T*7)*0.5 : 0; mgr.legs[0].rotation.x = w; mgr.legs[1].rotation.x = -w; mgr.arms[0].rotation.x = -w*0.6; mgr.arms[1].rotation.x = w*0.6; }
  photo.rec.visible = Math.sin(T*6) > 0;
  fanB.lens.emissiveIntensity = fanC.lens.emissiveIntensity = 1.2 + Math.random()*0.8;
  if (G.state !== 'scare') {
    const walking = G.fan.mode === 'chase';
    fan.legs[0].rotation.x = walking ? Math.sin(T*9)*0.6 : 0; fan.legs[1].rotation.x = walking ? -Math.sin(T*9)*0.6 : 0;
    fan.head.rotation.z = 0.12*Math.sin(T*1.3); fan.head.rotation.x = (G.fan.node===3 && !walking) ? 0.18 : 0;
    fan.arms[0].rotation.x = walking ? -1.4 : 0;
    fan.arms[1].rotation.x = walking ? -1.4 : (G.fan.node===0 ? -2.6 + 0.3*Math.sin(beat*Math.PI*2) : -0.4);
    fan.group.position.y = walking ? Math.abs(Math.sin(T*9))*0.06 : 0;
    fan.lens.emissiveIntensity = 1.2 + Math.random()*0.8;
  }
  // cámara del jugador
  if (G.state === 'play' || G.state === 'title') {
    if (G.state === 'title') { G.yaw = 0.35*Math.sin(T*0.2); }
    P.y = 1.6 + Math.sin(G.bob)*0.04;
    lookV.set(-Math.sin(G.yaw)*Math.cos(G.pitch), Math.sin(G.pitch), -Math.cos(G.yaw)*Math.cos(G.pitch)).add(P);
    playerCam.lookAt(lookV);
  }
}
function drawNoise() {
  const d = noiseImg.data; for (let i=0;i<d.length;i+=4) { const v = Math.random()*255; d[i]=d[i+1]=d[i+2]=v; d[i+3]=255; }
  noiseCtx.putImageData(noiseImg,0,0);
}
loop();

// ---- solo para mis pruebas en silencio (#silencio): no afecta al juego normal
if (MUTE) window.__t = { G, P, openCables, startQte, startRhythm, toggleDoor, walkable, clearLine, get cs(){ return cableState; }, get qte(){ return qte; }, get rh(){ return rh; },
  fan: () => fan.group.position, moveFan: n => moveFan(n, true), chase: () => startChase(), run: (s, dt=1/60) => { for (let i=0;i<s/dt && G.state==='play';i++) update(dt); } }; // solo para mis pruebas en silencio
if (MUTE) setTimeout(() => { Object.defineProperty(window.__t, 'photoHits', {get:()=>photoHits}); Object.assign(window.__t, { frames:(s,dt=1/60)=>{ for (let i=0;i<s/dt && G.state==='play';i++) { T+=dt; update(dt); animate(dt); } }, CFG, NIGHT, SAVE, ventAtk, LURK, MGR, IDOL, EXE, SW, REPAIRS, ITEMS, mgr, nearestUse, interact, toggleVent, cutSpeaker, setCam, toggleCams, win, repairDone, torchOnVent, musicOn, navStep, fanC, lumiBig, fakeLock: v => { locked = v; }, get cableN(){ return CABLE_N; }, cY, CLX, CRX, vcur }); }, 0);
