'use strict';
// La canción de Lumi: notas, acordes y estructura
// ---------------------------------------------------------------- LA CANCIÓN DE LUMI (spooky kawaii, 150 BPM)
// Mi menor: cuqui pero un poco siniestra. Caja de música, voz de vocaloid sintetizada, arpegios chiptune,
// bajo que hace "wobble" y percusión de reloj (tic-tac).
const BPM = 150, STEP = 60/BPM/4;
const NOTE = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 12*(+m[3]+1) + {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]] + (m[2] ? 1 : 0); };
const CH = {Em:[52,55,59], C:[48,52,55], G:[55,59,62], D:[50,54,57], Am:[45,48,52], B7:[47,51,54,57], Bm:[47,50,54]};
// una línea de 16 pasos: nota, "." la alarga, "-" silencio
function line(str, tr = 0) {
  const tk = str.trim().split(/\s+/), out = Array(16).fill(null);
  tk.forEach((x, i) => { if (x === '.' || x === '-') return; let len = 1; while (tk[i+len] === '.') len++; out[i] = {m: NOTE(x) + tr, len}; });
  return out;
}
const SEC = {
  intro: { ch:['Em','C','Am','B7'], box:[
    'E5 - G5 - B5 - E6 - D6 - B5 - G5 - B5 -',
    'C6 - G5 - E5 - G5 - C6 - D6 - E6 . . .',
    'A5 - C6 - E6 - C6 - A5 - B5 - C6 - E6 -',
    'D#6 . . . B5 . . . F#5 . . . D#5 . . .'].map(s => line(s)) },
  verse: { ch:['Em','Em','C','C','G','D','Am','B7'], voice:[
    'B4 . E5 . G5 . F#5 E5 . . B4 . E5 . F#5 G5',
    'A5 . G5 . F#5 . E5 . . . - - B4 C5 D5 E5',
    'G5 . G5 . E5 . C5 . D5 E5 . . G5 . E5 .',
    'D5 . C5 . B4 . . . - - - - E5 F#5 G5 A5',
    'B5 . A5 . G5 . D5 . G5 . A5 . B5 . D6 .',
    'C6 . B5 . A5 . F#5 . . . D5 . F#5 . A5 .',
    'C6 . B5 A5 . . E5 . A5 . B5 . C6 . . .',
    'B5 . . . A5 . G5 . F#5 . . . D#5 . . .'].map(s => line(s)) },
  pre: { ch:['Am','Am','C','B7'], voice:[
    'E5 - E5 - E5 - F#5 G5 - G5 - F#5 E5 - - -',
    'A5 - A5 - A5 - B5 C6 - C6 - B5 A5 - - -',
    'G5 . E5 . G5 . E5 . C6 . B5 . A5 . G5 .',
    'F#5 . . . D#5 . . . B4 . . . - - - -'].map(s => line(s)) },
  chorus: { ch:['C','D','Bm','Em','C','D','B7','Em'], voice:[
    'E6 . D6 . E6 . G6 . E6 . D6 . C6 . . .',
    'D6 . C6 . D6 . F#6 . A6 . F#6 . D6 . . .',
    'B5 . D6 . F#6 . . . D6 . F#6 . B5 . A5 .',
    'B5 . . . G5 . E5 . - - E6 . D6 . B5 .',
    'E6 . D6 . E6 . G6 . E6 . D6 . C6 . . .',
    'D6 . C6 . D6 . E6 . F#6 . G6 . A6 . . .',
    'B6 . A6 . F#6 . D#6 . F#6 . A6 . B6 . . .',
    'G6 . F#6 . E6 . . . . . . . - - - -'].map(s => line(s, -12)) },
  brk: { ch:['Em','Em','C','B7'], box:[
    'E6 - D#6 - E6 - B5 - C6 - B5 - G5 - - -',
    'E6 - D#6 - E6 - G6 - F#6 - D#6 - B5 - - -',
    'C6 - B5 - G5 - E5 - G5 - B5 - C6 - E6 -',
    'D#6 . . . F#6 . . . B6 . . . - - - -'].map(s => line(s)) },
};
const ORDER = ['intro','verse','pre','chorus','brk','verse','pre','chorus','chorus'];
const SONG = []; ORDER.forEach(k => SEC[k].ch.forEach((c, i) => SONG.push({sec:k, ch:CH[c], i, n:SEC[k].ch.length, voice:SEC[k].voice && SEC[k].voice[i], box:SEC[k].box && SEC[k].box[i]})));
const LOOP_AT = SEC.intro.ch.length * 16;   // al acabar vuelve a la estrofa (sin intro)
const SONG_STEPS = SONG.length * 16;
// melodías planas para la antigua idol y Lumi.exe (todas las notas de la voz)
const VOICE_BARS = SONG.filter(b => b.voice).map(b => b.voice);

let nextT = 0, step = 0, echo, pulseWave;
function startSynth() {
  // eco para que la caja de música y la voz brillen
  echo = AC.createDelay(1); echo.delayTime.value = STEP*3;
  const fb = AC.createGain(), elp = AC.createBiquadFilter(); fb.gain.value = 0.3; elp.type = 'lowpass'; elp.frequency.value = 3200;
  const eo = AC.createGain(); eo.gain.value = 0.45; echo.connect(elp); elp.connect(fb).connect(echo); elp.connect(eo).connect(synthGain);
  // compresor final: junta todo y lo hace sonar más fuerte y "pegado"
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.16;
  const makeup = AC.createGain(); makeup.gain.value = 1.55;
  const limit = AC.createDynamicsCompressor(); limit.threshold.value = -4; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.001; limit.release.value = 0.08; // limitador: nunca satura
  synthGain.disconnect(); synthGain.connect(comp).connect(makeup).connect(limit).connect(master);
  // onda de pulso (sonido de consola antigua)
  const n = 32, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) re[k] = 2*Math.sin(k*Math.PI*0.25)/(k*Math.PI);
  pulseWave = AC.createPeriodicWave(re, im);
  nextT = AC.currentTime + 0.1;
  setInterval(() => { while (nextT < AC.currentTime + 0.15) { schedStep(step, nextT); nextT += STEP; step = step + 1 >= SONG_STEPS ? LOOP_AT : step + 1; } }, 25);
}
function tone(freq, t, dur, type, vol, dest, attack=0.005) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t+attack); g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  o.connect(g).connect(dest); o.start(t); o.stop(t+dur+0.05); return o;
}
function noise(t, dur, vol, type, freq, dest=sfx, q=1) {
  const s = AC.createBufferSource(); s.buffer = noiseBuf; const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = AC.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  s.connect(f).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t+dur+0.05);
}
