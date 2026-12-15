'use strict';
// Cómo va la partida: hora, energía, persiana...
// ================================================================ ESTADO
const G = {
  state:'title', time:0, hour:0, power:100, door:false, cams:false, cam:0,
  cableOut:false, blackout:false, noPower:false,
  yaw:0, pitch:-0.05, bob:0, stepT:0,
  fan:{mode:'node', node:0, tick:6, doorT:0, blockT:0, chaseT:0, stepT:0},
  cableT:cableWait()-8, fuseT:[rand(70,95), rand(160,190)],
  panel:null, warnedLow:false, scareT:0, saidNear:false, paused:false,
  vent:false, torchOn:false, moved:false, mini:true, silentT:0, fixing:null, finale:false, inCall:false,
};
// Lumi protege mientras canta: sin cables sueltos, con luz, con altavoces y sin que nadie le tape la voz
const musicOn = () => !G.cableOut && !G.blackout && !G.noPower && G.state === 'play' && !(CFG.manager && SW.speaker.off) && !(IDOL && IDOL.active);
// la Lumi pequeña de la oficina canta (y gasta) solo si la dejas encendida
const miniOn = () => G.mini && musicOn();
const DRAIN = 0.075 + 0.004*(NIGHT-1); // energía por barra y segundo: se gasta como en FNAF, más cada noche
function toggleMini() { if (G.noPower) return; G.mini = !G.mini; SFX.click(); say(G.mini ? 'mini_on' : 'mini_off'); }
const P = playerCam.position;
const inOffice = () => region(P.x, P.z) === 'office';

