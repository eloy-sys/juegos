'use strict';
// Efectos de sonido y frases (subtítulos y voces)
const SFX = {
  step(vol) { const t = AC.currentTime; noise(t, 0.18, vol, 'lowpass', 180); tone(55, t, 0.15, 'sine', vol*0.6, sfx); },
  steps(vol) { for (let i=0;i<3;i++) setTimeout(()=>SFX.step(vol), i*380); },
  myStep() { const t = AC.currentTime; noise(t, 0.08, 0.08, 'lowpass', 500); },
  door() { const t = AC.currentTime; noise(t, 0.5, 0.6, 'lowpass', 400); tone(70, t, 0.4, 'square', 0.15, sfx); tone(140, t+0.25, 0.3, 'sine', 0.3, sfx); },
  spark() { const t = AC.currentTime; for (let i=0;i<4;i++) noise(t+i*0.07+Math.random()*0.04, 0.06, 0.5, 'highpass', 3500); },
  click() { tone(1800, AC.currentTime, 0.04, 'square', 0.12, sfx); },
  good() { const t = AC.currentTime; [72,76,79,84].forEach((m,i)=>tone(mtof(m), t+i*0.06, 0.25, 'triangle', 0.18, sfx)); },
  bad() { tone(120, AC.currentTime, 0.25, 'sawtooth', 0.2, sfx); },
  static() { noise(AC.currentTime, 0.25, 0.3, 'bandpass', 2500, sfx, 0.5); },
  power() { const t = AC.currentTime; const o = tone(300, t, 1.2, 'sawtooth', 0.25, sfx); o.frequency.exponentialRampToValueAtTime(30, t+1.1); noise(t, 0.3, 0.6, 'lowpass', 900); },
  chime() { const t = AC.currentTime; [84,79,76].forEach((m,i)=>tone(mtof(m), t+i*0.25, 1.2, 'sine', 0.14, sfx)); },
  hit(lane) { tone(mtof([72,76,79,84][lane]), AC.currentTime, 0.18, 'triangle', 0.22, sfx); },
  sting() { const t = AC.currentTime; for (const f of [220,233,311]) tone(f, t, 1.4, 'sawtooth', 0.12, sfx, 0.02); noise(t, 0.6, 0.4, 'bandpass', 900); },
  scare() {
    const t = AC.currentTime; const ws = AC.createWaveShaper(); const c = new Float32Array(256);
    for (let i=0;i<256;i++){ const x=i/128-1; c[i]=Math.tanh(x*8); } ws.curve = c; const g = AC.createGain(); g.gain.value = 0.9; ws.connect(g).connect(master);
    for (const f of [90,133,207,311]) { const o = tone(f, t, 1.6, 'sawtooth', 0.35, ws, 0.01); o.frequency.linearRampToValueAtTime(f*0.6, t+1.5); }
    noise(t, 1.6, 1.2, 'bandpass', 1200, master, 0.3);
  },
};

const LINES = {
  intro:     ['lumi','¡Hola, vigilante! Soy Lumi ♪ Mientras yo cante, estarás a salvo... ¿vale?'],
  intro2:    ['lumi','Si se suelta un cable o se va la luz, ve a la sala de mantenimiento: sal al pasillo, puerta de la izquierda.'],
  cable:     ['lumi','¡Ay! ¡Se ha soltado un cable! ¡Ve a la sala de mantenimiento, rápido!'],
  cable_ok:  ['lumi','¡Ya puedo cantar otra vez! ♪ ¡Vuelve a la oficina!'],
  near:      ['lumi','Alguien viene por el pasillo... creo que es un fan... muy, muy fan.'],
  door:      ['lumi','¡Está en la puerta! ¡Cierra la persiana o canta conmigo!'],
  rhythm_ok: ['lumi','¡Lo has hecho genial! ¡Se ha ido corriendo!'],
  rhythm_bad:['lumi','¡No! ¡Cierra la persiana, YA!'],
  fuse:      ['lumi','¡Se ha ido la luz! Los fusibles están en la sala de mantenimiento... ¡corre!'],
  fuse_ok:   ['lumi','¡Luz otra vez! Buen trabajo ♪ Vuelve conmigo.'],
  lowpower:  ['lumi','La energía se acaba... tengo... frío...'],
  hour:      ['lumi','¡Una hora menos! Sigue así ♪'],
  chase:     ['lumi','¡TE HA VISTO! ¡Corre a la oficina y cierra la persiana!'],
  fan_door:  ['fan','Lumi-chaaan... déjame verla... solo un autógrafo...'],
  fan_leave: ['fan','Vale... volveré... con flores...'],
  fan_stage: ['fan','Hehehe... Lumi-chan me ha mirado... me ha mirado A MÍ...'],
  fan_chase: ['fan','Tú... tú no eres Lumi-chan... ¡APÁRTATE!'],
  // noches 2-7
  tip2:       ['lumi','Si oyes clics de cámara... mira la rejilla del conducto y enciende la linterna con la F.'],
  tip3:       ['lumi','Si me apagan los altavoces, ¡enciéndelos rápido! Sin música... me apago.'],
  tip4:       ['lumi','Alguien está usando mis altavoces... ¡búscala en las cámaras y córtala con la X!'],
  tip5:       ['lumi','¡Son tres! Persiana o conducto: solo puedes cerrar uno a la vez.'],
  tip6:       ['exe','n o   t e   m u e v a s'],
  tip7:       ['lumi','¡Arregla el escenario! Los focos, el proyector y los altavoces.'],
  foto_near:  ['lumi','Clic... clic... ¿has oído eso? Viene por los conductos...'],
  foto_vent:  ['lumi','¡Está en la rejilla! ¡Apúntale con la linterna!'],
  foto_leave: ['lumi','¡Se ha ido! Odia salir movida en las fotos.'],
  foto_flash: ['foto','¡Sonríe! ✨'],
  club_vent:  ['lumi','¡Hay un fan en el conducto! ¡Ciérralo con la Q!'],
  club_leave: ['fan','Jo... el conducto está cerrado...'],
  club_maint: ['lumi','Cuidado... hay alguien en mantenimiento. Mira la cámara 4 antes de ir.'],
  one_only:   ['lumi','¡Solo puedes cerrar una cosa a la vez: la persiana o el conducto!'],
  mgr_seen:   ['mgr','...'],
  mgr_off:    ['lumi','¡Ha apagado algo! Mira los avisos...'],
  mgr_speaker:['lumi','¡Me ha apagado los altavoces! ¡No me oyes! ¡Enciéndelos en el escenario!'],
  idol_start: ['sora','♪ ...esta canción... era mía... ♪'],
  idol_cut:   ['lumi','¡Ya no se oye! Gracias...'],
  exe_door:   ['exe','e s t o y   e n   t u   p u e r t a'],
  door_broken:['lumi','La persiana está rota... ¡si viene, tendrás que cantar conmigo!'],
  repair_ok:  ['lumi','¡Uno menos! ♪'],
  final_ready:['lumi','¡El escenario está listo! Ahora solo tenemos que llegar a las seis...'],
  final_start:['lumi','¡Son las seis! ¡Canta conmigo! ¡AHORA!'],
  mini_on:    ['lumi','¡Canto contigo! Así se distraen... pero gasto energía. ♪'],
  mini_off:   ['lumi','Vale... me callo para ahorrar energía. Pero ten cuidado.'],
};
const SPEAKERS = {lumi:'Lumi', fan:'¿¿??', foto:'¿Fotógrafa?', mgr:'Mánager', sora:'¿Sora?', exe:'L̷u̷m̷i̷.exe'};
let subTimer = 0;
function say(id) {
  const [who, text] = LINES[id]; const el = $('sub');
  el.className = who === 'lumi' ? '' : 'fan';
  el.innerHTML = `<b>${SPEAKERS[who]}:</b> ${text}`; el.style.opacity = 1; subTimer = 4.5;
  if (!MUTE) { const a = new Audio(`voces/${id}.mp3`); a.play().catch(()=>{}); }
}

