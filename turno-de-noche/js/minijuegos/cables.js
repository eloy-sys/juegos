'use strict';
// Minijuego: reconectar cables
// ================================================================ CABLES (arrastrar con el ratón)
// Cada cable suelto (izquierda) se arrastra hasta el enchufe de su color (derecha).
// Más noches = más cables: 4 en las noches 1-2, 5 en 3-4, 6 en 5-6, 7 en la 7.
let cableState = null;
const hex = c => '#'+c.toString(16).padStart(6,'0');
const CABLE_COLS = [0xff3355, 0x33ddff, 0xffdd33, 0x66ff66, 0xff8a1f, 0xd36bff, 0xf2f2f2];
const CABLE_N = Math.min(7, 4 + Math.floor((NIGHT-1)/2));
const CBW = 420, CBH = 300, CLX = 40, CRX = CBW - 40;
const cY = i => (i + 0.5) * CBH / CABLE_N;
function openCables() {
  G.panel = 'cables'; $('cablepanel').style.display = 'block';
  vcur.x = CBW/2; vcur.y = CBH/2; // el ratón sigue bloqueado: cursor virtual
  const order = [...Array(CABLE_N).keys()].sort(()=>Math.random()-.5); // order[enchufe] = color
  cableState = {order, done:new Array(CABLE_N).fill(false), drag:null, t:8 + CABLE_N*1.5};
  renderCables();
}
function renderCables() {
  const s = cableState; let svg = '';
  // fondo del panel: regletas
  svg += `<rect x="8" y="4" width="64" height="${CBH-8}" rx="10" fill="#1a1626" stroke="#3a3354"/>`;
  svg += `<rect x="${CBW-72}" y="4" width="64" height="${CBH-8}" rx="10" fill="#1a1626" stroke="#3a3354"/>`;
  // enchufes (derecha)
  for (let r=0;r<CABLE_N;r++) { const c = s.order[r], y = cY(r), col = hex(CABLE_COLS[c]);
    svg += `<circle cx="${CRX}" cy="${y}" r="17" fill="${s.done[c]?col:'#0b0912'}" stroke="${col}" stroke-width="6"/>`;
    if (!s.done[c]) svg += `<circle cx="${CRX}" cy="${y}" r="5" fill="#000"/>`; }
  // cables conectados
  for (let c=0;c<CABLE_N;c++) if (s.done[c]) { const y1 = cY(c), y2 = cY(s.order.indexOf(c));
    svg += `<path d="M${CLX} ${y1} C ${CBW/2} ${y1}, ${CBW/2} ${y2}, ${CRX} ${y2}" stroke="${hex(CABLE_COLS[c])}" stroke-width="9" fill="none" stroke-linecap="round"/>`; }
  // cable que estás arrastrando
  if (s.drag) { const y1 = cY(s.drag.i), col = hex(CABLE_COLS[s.drag.i]);
    svg += `<path d="M${CLX} ${y1} C ${(CLX+s.drag.x)/2+40} ${y1}, ${(CLX+s.drag.x)/2-40} ${s.drag.y}, ${s.drag.x} ${s.drag.y}" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    svg += `<circle cx="${s.drag.x}" cy="${s.drag.y}" r="13" fill="${col}" stroke="#fff" stroke-width="3"/>`; }
  // puntas de cable sueltas (izquierda)
  for (let c=0;c<CABLE_N;c++) { const y = cY(c), col = hex(CABLE_COLS[c]), held = s.drag && s.drag.i === c;
    svg += `<circle cx="${CLX}" cy="${y}" r="15" fill="${col}" stroke="${s.done[c]||held?'#222':'#fff'}" stroke-width="3" opacity="${s.done[c]?0.45:1}"/>`; }
  if (locked) svg += `<g transform="translate(${vcur.x} ${vcur.y})"><path d="M0 0 L0 20 L5 15 L9 24 L13 22 L9 13 L16 13 Z" fill="#fff" stroke="#000" stroke-width="1.5"/></g>`;
  $('cablesvg').innerHTML = svg;
}
function cablePos(e) { const b = $('cablesvg').getBoundingClientRect(); return {x:(e.clientX-b.left)*CBW/b.width, y:(e.clientY-b.top)*CBH/b.height}; }
// el ratón sigue bloqueado: en los cables se mueve un cursor virtual dentro del panel
const vcur = {x:CBW/2, y:CBH/2};
function cableDown(p) {
  if (G.panel !== 'cables' || !cableState) return false;
  for (let c=0;c<CABLE_N;c++) if (!cableState.done[c] && Math.hypot(p.x-CLX, p.y-cY(c)) < 30) {
    cableState.drag = {i:c, x:p.x, y:p.y}; $('cablebox').style.cursor = 'grabbing'; SFX.click(); renderCables(); return true; }
  return false;
}
function cableMove(p) { if (!cableState || !cableState.drag) return; cableState.drag.x = Math.max(0, Math.min(CBW, p.x)); cableState.drag.y = Math.max(0, Math.min(CBH, p.y)); }
function cableUp(p) {
  const s = cableState; if (!s || !s.drag) return;
  const i = s.drag.i; s.drag = null; $('cablebox').style.cursor = '';
  let r = -1; for (let k=0;k<CABLE_N;k++) if (Math.hypot(p.x-CRX, p.y-cY(k)) < 32) r = k;
  if (r >= 0 && s.order[r] === i) {
    s.done[i] = true; SFX.click(); renderCables();
    if (s.done.every(Boolean)) { SFX.good(); setTimeout(()=>{ closePanel(); if (G.fixing !== null) repairDone(); else { G.cableOut = false; G.cableT = cableWait(); say('cable_ok'); } }, 250); }
  } else { if (r >= 0) { SFX.spark(); s.t -= 1.5; flash(0.25,'#ff0'); } renderCables(); }
}
// sin bloqueo (por si el navegador no deja): ratón normal
$('cablesvg').addEventListener('pointerdown', e => { if (locked) return; if (cableDown(cablePos(e))) $('cablesvg').setPointerCapture(e.pointerId); });
$('cablesvg').addEventListener('pointermove', e => { if (locked) return; cableMove(cablePos(e)); renderCables(); });
$('cablesvg').addEventListener('pointerup', e => { if (locked) return; cableUp(cablePos(e)); });
// con bloqueo: cursor virtual
addEventListener('mousemove', e => {
  if (G.panel !== 'cables' || !locked) return;
  const b = $('cablesvg').getBoundingClientRect(), k = CBW / (b.width || CBW);
  vcur.x = Math.max(0, Math.min(CBW, vcur.x + e.movementX*k)); vcur.y = Math.max(0, Math.min(CBH, vcur.y + e.movementY*k));
  cableMove(vcur); renderCables();
});
addEventListener('mousedown', e => { if (G.panel === 'cables' && locked && e.button === 0) cableDown(vcur); });
addEventListener('mouseup', e => { if (G.panel === 'cables' && locked && e.button === 0) cableUp(vcur); });
function closePanel() { for (const p of ['cablepanel','qtepanel','rhythmpanel']) $(p).style.display = 'none'; G.panel = null; }

