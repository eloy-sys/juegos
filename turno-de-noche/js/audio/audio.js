'use strict';
// Arranque del sonido, ambiente y canciones mp3
// ================================================================ AUDIO
let AC, master, synthGain, sfx, breathGain;
let noiseBuf;
const songs = []; let songIdx = 0, musicVol = 0;
function initAudio() {
  AC = new (window.AudioContext || window.webkitAudioContext)();
  master = AC.createGain(); master.gain.value = MUTE ? 0 : 0.9; master.connect(AC.destination);
  synthGain = AC.createGain(); synthGain.gain.value = 0; synthGain.connect(master);
  sfx = AC.createGain(); sfx.connect(master);
  noiseBuf = AC.createBuffer(1, AC.sampleRate*2, AC.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
  const amb = AC.createBufferSource(); amb.buffer = noiseBuf; amb.loop = true;
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 280;
  const ag = AC.createGain(); ag.gain.value = 0.07; amb.connect(lp).connect(ag).connect(master); amb.start();
  const hum = AC.createOscillator(); hum.frequency.value = 50; const hg = AC.createGain(); hg.gain.value = 0.012; hum.connect(hg).connect(master); hum.start();
  const br = AC.createBufferSource(); br.buffer = noiseBuf; br.loop = true;
  const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 1.5;
  breathGain = AC.createGain(); breathGain.gain.value = 0; br.connect(bp).connect(breathGain).connect(master); br.start();
  startSynth(); loadSongs();
}
function loadSongs() {
  for (let i=1;i<=8;i++) {
    const a = new Audio(`canciones/cancion${i}.mp3`); a.preload = 'auto'; a.volume = 0; a.dataset.n = i;
    if (CFG.exe) { a.preservesPitch = false; a.defaultPlaybackRate = a.playbackRate = 0.78; } // Lumi.exe: canciones lentas y graves
    a.addEventListener('canplaythrough', () => { if (!songs.includes(a)) { songs.push(a); songs.sort((x,y)=>x.dataset.n-y.dataset.n); } }, {once:true});
    a.addEventListener('ended', () => { a.currentTime = 0; songIdx = (songIdx+1) % songs.length; });
    a.load();
  }
}
const mtof = m => 440*Math.pow(2,(m-69)/12);
