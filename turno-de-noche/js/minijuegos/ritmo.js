'use strict';
// Minijuego: ritmo de pánico y concierto final
// ================================================================ RITMO DE PÁNICO
let rh = null;
function startRhythm(opts) {
  if (G.panel) return;
  const fin = !!(opts && opts.final); // el gran ritmo del concierto final (noche 7)
  if (!fin && (!CFG.fan || G.fan.mode !== 'node' || G.fan.node !== 3 || !inOffice())) { flash(0.1,'#88f'); return; }
  if (G.cams) toggleCams();
  const beat = 60/128, cnt = fin ? 16 : 8, gap = fin ? 1.0 : 1.25;
  // usa el reloj real, así va bien aunque el juego vaya a pocos FPS
  rh = {t:0, start:performance.now(), fin, cnt, need: fin ? 11 : Math.min(7, 4 + Math.ceil(NIGHT/2)),
        notes:Array.from({length:cnt},(_,i)=>({time:1.6+i*beat*gap, lane:Math.floor(Math.random()*4), hit:false, miss:false})), hits:0};
  G.panel = 'rhythm'; $('rhythmpanel').style.display = 'block';
  $('rhythmpanel').querySelector('h2').textContent = fin ? '¡EL ÚLTIMO CONCIERTO!' : '¡Ritmo de pánico!';
}
const LANEKEYS = ['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'], LANESYM = ['←','↓','↑','→'], LANECOL = ['#ff5ab0','#40d8ff','#7dff8a','#c49bff'];
function rhythmKey(k) {
  const lane = LANEKEYS.indexOf(k); if (lane < 0 || !rh) return;
  rh.t = (performance.now() - rh.start) / 1000;
  const n = rh.notes.find(n => !n.hit && !n.miss && n.lane === lane && Math.abs(n.time - rh.t) < 0.22);
  if (n) { n.hit = true; rh.hits++; SFX.hit(lane); } else SFX.bad();
}
function updateRhythm(dt) {
  rh.t = (performance.now() - rh.start) / 1000;
  for (const n of rh.notes) if (!n.hit && !n.miss && rh.t - n.time > 0.22) n.miss = true;
  const c = $('rhythmc'), g = c.getContext('2d'); g.clearRect(0,0,c.width,c.height);
  const hitY = 270, speed = 220;
  for (let l=0;l<4;l++) { const x = 45+l*90; g.strokeStyle='rgba(255,255,255,.08)'; g.lineWidth=1; g.beginPath(); g.moveTo(x,0); g.lineTo(x,c.height); g.stroke();
    g.strokeStyle = LANECOL[l]; g.lineWidth = 3; g.beginPath(); g.arc(x,hitY,24,0,7); g.stroke(); g.fillStyle='#fff'; g.font='bold 22px Segoe UI'; g.textAlign='center'; g.fillText(LANESYM[l],x,hitY+8); }
  for (const n of rh.notes) { if (n.hit) continue; const y = hitY - (n.time - rh.t)*speed; if (y < -30 || y > c.height+30) continue;
    const x = 45+n.lane*90; g.fillStyle = n.miss ? '#444' : LANECOL[n.lane]; g.beginPath(); g.arc(x,y,20,0,7); g.fill(); g.fillStyle='#000'; g.textAlign='center'; g.fillText(LANESYM[n.lane],x,y+8); }
  g.fillStyle='#fff'; g.font='16px Segoe UI'; g.textAlign='left'; g.fillText(`Aciertos: ${rh.hits}/${rh.cnt} (necesitas ${rh.need})`,10,20);
  if (rh.t > rh.notes[rh.cnt-1].time + 0.4) {
    closePanel();
    if (rh.fin) { const ok = rh.hits >= rh.need; rh = null; return finaleResult(ok); }
    if (rh.hits >= rh.need) { SFX.good(); say('rhythm_ok'); moveFan(0, true); }
    else { SFX.bad(); say('rhythm_bad'); G.fan.doorT = Math.min(G.fan.doorT, 3); }
    rh = null;
  }
}

