'use strict';
// Los instrumentos y cómo se toca cada parte de la canción
// ---------------- instrumentos (todo sintetizado)
const env = (g, t, vol, att, dur) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t+att); g.gain.exponentialRampToValueAtTime(0.0001, t+dur); };
const INS = {
  kick(t, v = 0.75) { const o = tone(160, t, 0.28, 'sine', v, synthGain); o.frequency.exponentialRampToValueAtTime(42, t+0.14); },
  clap(t, v = 0.45) { for (let i = 0; i < 3; i++) noise(t + i*0.011, 0.14, v, 'bandpass', 1400, synthGain, 1.2); },
  hat(t, open, v = 0.22) { noise(t, open ? 0.16 : 0.04, v, 'highpass', 7500, synthGain); },
  // tic-tac de reloj
  tick(t, hi, v = 0.11) { tone(hi ? 2900 : 2100, t, 0.03, 'sine', v, synthGain); noise(t, 0.015, v*0.6, 'highpass', 6000, synthGain); },
  // caja de música: campanita con eco
  box(t, m, len = 2, v = 0.11, creepy = false) {
    const f = mtof(m), d = Math.min(2.2, 0.5 + len*STEP*2);
    for (const [mul, vol, typ] of [[1, v*1.1, 'triangle'], [2, v*0.45, 'sine'], [3.98, v*0.25, 'sine']]) {
      const o = AC.createOscillator(), g = AC.createGain(); o.type = typ; o.frequency.value = f*mul*(creepy && mul === 1 ? 1.012 : 1);
      env(g, t, vol, 0.002, d / (mul > 2 ? 3 : 1)); o.connect(g); g.connect(synthGain); g.connect(echo); o.start(t); o.stop(t + d + 0.05);
    }
  },
  // voz "vocaloid": dos osciladores por formantes, con subida de tono al empezar y vibrato
  voice(t, m, len, idx, v = 0.3) {
    const f = mtof(m), dur = Math.max(0.12, len*STEP*0.95), vow = [[750,1250],[320,2700],[480,2100],[650,1100],[350,2400]][idx % 5];
    const out = AC.createGain(); env(out, t, v, 0.02, dur + 0.12); out.gain.setValueAtTime(v*0.9, t + Math.max(0.03, dur - 0.04));
    const mix = AC.createGain(); mix.gain.value = 1;
    // un solo vibrato para los dos osciladores (más ligero)
    let lg = null; if (dur > 0.25) { const lfo = AC.createOscillator(); lg = AC.createGain(); lfo.frequency.value = 6.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f*0.012, t + 0.25); lfo.connect(lg); lfo.start(t); lfo.stop(t + dur + 0.2); }
    for (const [typ, det, vol] of [['sawtooth', 4, 0.6], ['triangle', -5, 0.8]]) {
      const o = AC.createOscillator(), og = AC.createGain(); o.type = typ; o.detune.value = det; og.gain.value = vol;
      o.frequency.setValueAtTime(f*0.94, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);  // pequeño "scoop" de idol
      if (lg) lg.connect(o.frequency);
      o.connect(og).connect(mix); o.start(t); o.stop(t + dur + 0.2);
    }
    for (const [fq, q, g] of [[vow[0], 6, 1.3], [vow[1], 9, 0.9], [3300, 3, 0.7]]) { const bp = AC.createBiquadFilter(), bg = AC.createGain(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = q; bg.gain.value = g; mix.connect(bp).connect(bg).connect(out); }
    out.connect(synthGain); const s = AC.createGain(); s.gain.value = 0.35; out.connect(s).connect(echo);
  },
  // arpegio chiptune (onda de pulso)
  arp(t, m, v = 0.035, dur = 0.08) { const o = AC.createOscillator(), g = AC.createGain(); o.setPeriodicWave(pulseWave); o.frequency.value = mtof(m); env(g, t, v, 0.002, dur); o.connect(g).connect(synthGain); o.start(t); o.stop(t + dur + 0.03); },
  // tartamudeo "glitch": la misma nota muy rápido cayendo de tono
  glitch(t, m) { for (let i = 0; i < 6; i++) INS.arp(t + i*STEP/3, m + 12 - i*2, 0.05, 0.035); noise(t, 0.08, 0.06, 'bandpass', 5000, synthGain, 6); },
  // bajo con "wobble": diente de sierra por un filtro que se abre y se cierra
  bass(t, m, dur, wob, v = 0.22) {
    const o = AC.createOscillator(), o2 = AC.createOscillator(), lp = AC.createBiquadFilter(), g = AC.createGain();
    o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = mtof(m); o2.frequency.value = mtof(m - 12);
    lp.type = 'lowpass'; lp.Q.value = 5; lp.frequency.value = wob ? 420 : 900;
    const og = AC.createGain(); og.gain.value = 0.3; o2.connect(og).connect(lp); o.connect(lp);
    if (wob) { const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.type = 'sine'; lfo.frequency.value = BPM/60*wob; lg.gain.value = 650; lfo.connect(lg).connect(lp.frequency); lfo.start(t); lfo.stop(t + dur + 0.05); }
    else lp.frequency.exponentialRampToValueAtTime(220, t + dur);
    env(g, t, v, 0.006, dur); lp.connect(g).connect(synthGain); o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  },
  // colchón siniestro
  pad(t, ch, dur, v = 0.035) { for (const m of ch) for (const det of [-9, 9]) { const o = AC.createOscillator(), lp = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = mtof(m + 12); o.detune.value = det; lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur*0.4); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(lp).connect(g).connect(synthGain); o.start(t); o.stop(t + dur + 0.05); } },
  // subida de ruido antes del estribillo
  riser(t, dur) { const s = AC.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(7000, t + dur);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.12, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.02); s.connect(f).connect(g).connect(synthGain); s.start(t); s.stop(t + dur + 0.05); },
  // supersierra brillante para el estribillo
  saw(t, ch, dur, v = 0.016) {
    const hp = AC.createBiquadFilter(), lp = AC.createBiquadFilter(), g = AC.createGain(); hp.type = 'highpass'; hp.frequency.value = 500; lp.type = 'lowpass'; lp.frequency.value = 6500;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.gain.setValueAtTime(v, t + dur*0.8); g.gain.linearRampToValueAtTime(0, t + dur);
    hp.connect(lp).connect(g); g.connect(synthGain); g.connect(echo);
    for (const m of ch.slice(0, 3)) for (const det of [-12, 12]) { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m + 24); o.detune.value = det; o.connect(hp); o.start(t); o.stop(t + dur + 0.05); }
  },
};
let voiceIdx = 0;
function schedStep(s, t) {
  const bar = Math.floor(s/16), st = s % 16, B = SONG[bar], ch = B.ch, last = B.i === B.n - 1;
  // la voz de la antigua idol: la melodía de Lumi, triste y desafinada, por encima de todo
  if (IDOL && IDOL.active && G.state === 'play') { const vb = VOICE_BARS[(bar + 3) % VOICE_BARS.length][st]; if (vb) { tone(mtof(vb.m - 5), t, vb.len*STEP + 0.3, 'sine', 0.06, sfx, 0.05); tone(mtof(vb.m - 5)*1.013, t, vb.len*STEP + 0.3, 'triangle', 0.03, sfx, 0.05); } }
  if (synthGain.gain.value < 0.01) return;
  if (EXE) { // Lumi.exe: la canción al revés, grave y rota
    const vb = VOICE_BARS[VOICE_BARS.length - 1 - (bar % VOICE_BARS.length)][15 - st];
    if (st % 8 === 0) INS.kick(t, 0.4);
    if (st % 4 === 2) INS.tick(t, false, 0.07);
    if (st === 0) INS.bass(t, ch[0] - 12, STEP*16, 0.5, 0.13);
    if (vb) INS.voice(t, vb.m - 12, vb.len, voiceIdx++, 0.15);
    if (Math.random() < 0.05) INS.glitch(t, ch[0] + 12);
    return;
  }
  const sec = B.sec;
  if (sec === 'intro') {
    if (st === 0) INS.pad(t, ch, STEP*16, 0.025);
    if (st % 4 === 0) INS.tick(t, st % 8 === 0);
    if (last && st === 0) INS.riser(t, STEP*16);
  } else if (sec === 'verse') {
    if (st % 4 === 0) INS.kick(t);
    if (st === 4 || st === 12) INS.clap(t);
    if (st % 2 === 1) INS.tick(t, st % 4 === 1, 0.12);
    if ([0,3,6,8,11,14].includes(st)) INS.bass(t, ch[0] - 12, STEP*1.6, 0);
    INS.arp(t, ch[[0,1,2,1][st % 4]] + 24, 0.08);
    if (st % 2 === 0) INS.hat(t, false, 0.22);
    if (B.i % 2 === 1 && st === 14) INS.box(t, ch[2] + 24, 2, 0.06);
  } else if (sec === 'pre') {
    if (st % 4 === 0) INS.kick(t);
    if (st === 4 || st === 12 || (last && st >= 8 && st % 2 === 0)) INS.clap(t, last ? 0.25 + st*0.016 : 0.45);
    INS.tick(t, st % 2 === 0, 0.06);
    if (st === 0) INS.bass(t, ch[0] - 12, STEP*16, 1, 0.2);
    if (st % 2 === 0) INS.arp(t, ch[(st/2) % ch.length] + 24, 0.08);
    if (st % 2 === 1) INS.hat(t, false, 0.22);
    if (last && st === 0) INS.riser(t, STEP*16);
  } else if (sec === 'chorus') {
    if (st % 4 === 0) INS.kick(t, 0.8);
    if (st === 0) INS.saw(t, ch, STEP*16);
    if (st === 4 || st === 12) INS.clap(t, 0.5);
    if (st % 4 === 2) INS.hat(t, true);
    else INS.hat(t, false);
    if (st % 2 === 0) INS.bass(t, ch[0] - (st % 4 === 0 ? 12 : 0), STEP*2, 2, 0.3);
    INS.arp(t, ch[[0,1,2,1,2,0,1,2][st % 8]] + 24, 0.09);
    if (B.i % 2 === 1 && st === 14) INS.glitch(t, ch[0] + 24);
    if (st === 0 && B.i % 4 === 0) INS.box(t, ch[0] + 24, 4, 0.07);
  } else if (sec === 'brk') {
    if (st === 0) { INS.kick(t, 0.5); INS.pad(t, ch, STEP*16, 0.03); INS.bass(t, ch[0] - 12, STEP*16, 0.5, 0.26); }
    if (st % 4 === 0) INS.tick(t, st % 8 === 0, 0.09);
    if (st === 10 || (st === 14 && B.i % 2)) INS.glitch(t, ch[0] + 12 + (st === 14 ? 7 : 0));
    if (last && st === 8) INS.riser(t, STEP*8);
  }
  // melodías
  if (B.voice) { const v = B.voice[st]; if (v) { INS.voice(t, v.m, v.len, voiceIdx++, sec === 'chorus' ? 0.23 : 0.2); if (sec === 'chorus') INS.box(t, v.m + 12, v.len, 0.05); } }
  if (B.box) { const b = B.box[st]; if (b) INS.box(t, b.m, b.len, sec === 'intro' ? 0.1 : 0.15, sec === 'brk'); }
}
