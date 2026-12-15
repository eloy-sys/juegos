'use strict';
// Tecla E, avisos en pantalla y monstruos en cada fotograma
// ---------- Qué hay para usar cerca (tecla E)
function nearestUse() {
  const list = [];
  const addU = (x, z, label, ok, act, r = 1.5) => { const d = Math.hypot(P.x - x, P.z - z); if (d < r) list.push({d, label, ok, act}); };
  addU(INTERACT.cables.x, INTERACT.cables.z, G.cableOut ? 'Reconectar cables' : 'Cables OK', G.cableOut, () => { G.fixing = null; openCables(); });
  addU(INTERACT.fuse.x, INTERACT.fuse.z, G.blackout ? 'Arreglar fusibles' : 'Fusibles OK', G.blackout && !G.noPower, () => { G.fixing = null; startQte(); });
  if (CFG.manager) for (const k in SW) { const s = SW[k]; addU(s.sx, s.sz, s.off ? `Encender ${s.label.toLowerCase()}` : `${s.label}: encendido`, s.off, () => { s.off = false; SFX.flip(); SFX.good(); }); }
  REPAIRS.forEach((r, i) => addU(r.x, -26.4, r.done ? `${r.label}: arreglado` : `Arreglar ${r.label.toLowerCase()}`, !r.done, () => { G.fixing = i; if (r.kind === 'cables') openCables(); else startQte(); }));
  ITEMS.forEach(it => { if (it.mesh) addU(it.p[0], it.p[2], 'Recoger objeto', true, () => collectItem(it), 1.3); });
  list.sort((a, b) => a.d - b.d); return list[0] || null;
}

// ---------- Avisos en pantalla de los monstruos nuevos
function extraAlerts(al) {
  if (CFG.manager) {
    if (SW.speaker.off) al.push(`ALTAVOCES APAGADOS — escenario (Lumi se apaga en ${Math.max(0, Math.ceil(35 - G.silentT))} s)`);
    if (SW.cams.off) al.push('CÁMARAS APAGADAS — interruptor en mantenimiento');
    if (SW.light.off) al.push('LUCES DEL PASILLO APAGADAS');
    if (MGR.meter > 0) al.push('👁 EL MÁNAGER TE ESTÁ VIENDO');
  }
  for (const a of ventAtk) if (a.stage === 3 && !G.vent) al.push(a.kind === 'foto' ? '¡EN LA REJILLA! — apúntale con la linterna (F)' : '¡UN FAN EN EL CONDUCTO! — ciérralo (Q)');
  if (IDOL && IDOL.active) al.push(`UNA VOZ EXTRAÑA — búscala en las cámaras y córtala con X (${Math.ceil(IDOL.t)} s)`);
  if (EXE && EXE.phase === 'hunt') al.push('NO ESTÁ EN NINGUNA CÁMARA... NO TE MUEVAS');
  if (EXE && EXE.phase === 'shown' && EXE.spot === 4 && !G.door) al.push('¡ESTÁ EN TU PUERTA! — CIERRA');
  if (CFG.final) al.push(`Escenario: ${REPAIRS.filter(r => r.done).length}/3 arreglado`);
}

// ---------- Todo lo que se mueve cada frame (además del fan)
function enemiesUpdate(dt) {
  if (ventAtk.length) ventUpdate(dt);
  if (G.state === 'play' && LURK) lurkUpdate(dt);
  if (G.state === 'play' && MGR) mgrUpdate(dt);
  if (G.state === 'play' && IDOL) idolUpdate(dt);
  if (G.state === 'play' && EXE) exeUpdate(dt);
  if (G.state !== 'play') return;
  if (CFG.manager) { if (SW.speaker.off) { G.silentT += dt; if (G.silentT > 35) return gameOver('Lumi se quedó sin música demasiado tiempo... y se apagó.'); } else G.silentT = 0; }
  if (blindT > 0) blindT -= dt;
  $('blind').style.opacity = blindT > 0 ? Math.min(1, blindT / 2.5) : 0;
}

