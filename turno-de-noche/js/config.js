'use strict';
// Ajustes generales, noches, monstruos de cada noche y guardado
const $ = id => document.getElementById(id);
const rand = (a,b) => a + Math.random()*(b-a);
const HOUR = 45;
const MUTE = location.hash === '#silencio'; // modo pruebas sin sonido
// ================================================================ NOCHES Y GUARDADO
const QS = new URLSearchParams(location.search);
const SAVE_KEY = 'lumi_turno_save';
const SAVE = (() => { const d = {unlocked:1, beaten:[], items:[], ending:false};
  try { return Object.assign(d, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch(e) { return d; } })();
function saveGame() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch(e) {} }
const CUSTOM = (QS.has('todo') || SAVE.beaten.includes(5)) ? QS.get('custom') : null;
const NIGHT = CUSTOM ? 5 : Math.max(1, Math.min(QS.has('todo') ? 7 : SAVE.unlocked, parseInt(QS.get('noche')) || SAVE.unlocked || 1)); // no se puede saltar a una noche bloqueada
// monstruos de cada noche (nivel 0-20, como la noche personalizada)
const NIGHT_CFG = {
  1:{fan:5}, 2:{foto:6}, 3:{manager:6}, 4:{idol:6, fan:3}, 5:{fan:7, club:7}, 6:{exe:8},
  7:{fan:5, foto:5, manager:4, idol:5, final:1},
};
const MONSTERS = [['fan','El Fan'],['foto','La Fotógrafa'],['manager','El Mánager'],['idol','La Antigua Idol'],['club','Club de Fans'],['exe','Lumi.exe']];
const CFG = Object.assign({fan:0, foto:0, manager:0, idol:0, club:0, exe:0, final:0},
  CUSTOM ? Object.fromEntries(MONSTERS.map(([k],i) => [k, Math.max(0, Math.min(20, parseInt(CUSTOM.split('.')[i]) || 0))])) : NIGHT_CFG[NIGHT]);
const NIGHT_INFO = {
  1:['El Fan', 'Un fan obsesionado con Lumi recorre los pasillos. Ciérrale la persiana o canta con Lumi para echarlo. Si se suelta un cable o salta un fusible, corre a mantenimiento... y vuelve rápido.'],
  2:['La Fotógrafa', 'Una paparazzi se arrastra por los conductos. Escucha el clic de su cámara y, cuando llegue a la rejilla de tu oficina, apúntale con la linterna. Si te hace dos fotos, se acabó.'],
  3:['El Mánager', 'Un trajeado sin cara recorre la agencia apagando altavoces, cámaras y luces. Sal a encenderlos... sin que te vea fuera de la oficina. Sin música, Lumi se apaga.'],
  4:['La Antigua Idol', 'Sora, la idol olvidada, canta por los altavoces y tapa la voz de Lumi. Búscala en las cámaras y corta ese altavoz. Y el fan ha vuelto.'],
  5:['El Club de Fans', 'Tres fans a la vez: uno por el pasillo, otro por los conductos y otro escondido en mantenimiento. La persiana y el conducto no se pueden cerrar a la vez.'],
  6:['Lumi.exe', 'Algo le pasa a Lumi. Ya no te protege: te busca. Si no está en ninguna cámara... no te muevas.'],
  7:['El Último Concierto', 'Vuelven todos y la persiana está rota. Arregla los focos, los altavoces y el proyector del escenario, y canta con Lumi a las 6 AM.'],
};
// Dificultad: sale del nivel de cada monstruo (la noche 1 tiene el fan a nivel 5)
const DN = NIGHT - 1, FL = CFG.fan - 5;
const FAN_SPEED  = Math.max(1.6, 2.1 + 0.07*FL);  // m/s persiguiendo (tú andas a 3 y corres a 5)
const CHASE_MAX  = Math.max(8, 13 + 0.5*FL);      // segundos que aguanta persiguiéndote
const FAN_MOVE   = Math.max(0.08, 0.2 + 0.025*FL);// probabilidad base de avanzar cada ~5 s
const DOOR_WAIT  = Math.max(5, 11 - 0.35*FL);     // segundos en la puerta antes de entrar
const cableWait  = () => rand(34, 50) - 2.5*DN;   // cada cuánto se suelta un cable

