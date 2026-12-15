'use strict';
// Las llamadas de teléfono de cada noche
// ---------- Llamadas al empezar cada noche
const CALLS = {
  1:['¿Hola? ¿Se oye? Bienvenido a tu primer turno en la agencia.', 'Soy el vigilante de antes. Te dejo unos consejos, ¿vale?', 'Lumi, el holograma, canta toda la noche. Mientras canta, lo que anda por los pasillos va... más lento.', 'Si se suelta un cable o salta un fusible, corre a mantenimiento. Y vuelve rápido.', 'Ojo con la energía: las dos Lumis gastan cantando. Si vas justo, calla a la pequeña con la L... pero distraerá menos.', 'Ah, y si alguien llama a tu puerta... no abras. Buena suerte.'],
  2:['¡Sobreviviste! Sabía que podías.', 'Hoy viene alguien nuevo: una fotógrafa. Se mete por los conductos.', 'Escucha el clic de su cámara. Cuando esté en la rejilla, apúntale con la linterna. Tecla F.', 'También puedes cerrar el conducto con la Q... pero gasta energía.', 'Si te hace dos fotos... bueno. No dejes que te haga dos fotos.'],
  3:['Noche tres. Hoy viene el mánager. Recortes, dice.', 'Va apagando cosas: los altavoces, las cámaras, las luces del pasillo.', 'Tendrás que salir a encenderlas. Pero que no te vea fuera de la oficina.', 'Si Lumi se queda sin música mucho rato... se apaga. Del todo.', 'No le mires a la cara. Bueno, no tiene. Pero ya me entiendes.'],
  4:['Hoy es raro. Hay alguien más cantando en el edificio.', 'Se llamaba Sora. Era la idol de aquí, antes de Lumi.', 'Cuando canta, tapa la voz de Lumi y el fan deja de ir lento.', 'Búscala en las cámaras y corta ese altavoz con la X. Rápido.', 'Y el de las gafas ha vuelto. Ya lo conoces.'],
  5:['Malas noticias. El fan ha traído a sus amigos.', 'Uno viene por el pasillo, otro por los conductos, y otro se esconde en mantenimiento.', 'La persiana y el conducto no se pueden cerrar a la vez. Elige bien.', 'Antes de ir a reparar algo, mira la cámara 4. Si está ahí... espera.', 'Si sales de esta, te invito a un café. Lo prometo.'],
  6:['*ruido de estática*', '...¿me oyes? ...algo le pasa a Lumi...', '...está en todas partes... no... en ninguna parte...', '...si no la ves en ninguna cámara... NO TE MUEVAS...', '*la llamada se corta*'],
  7:['(Es Lumi, con la voz rota) ...¿vigilante? Soy yo. He vuelto.', 'Esta noche es mi último concierto. Pero el escenario está roto.', 'Arregla los focos, el proyector y los altavoces del escenario.', 'Han vuelto todos... y la persiana no funciona. Tendrás que cantar conmigo.', 'Si llegamos a las seis... cantaremos juntos. Por última vez.'],
};
let callTimer = null, callAudio = null;
function startCall() {
  const lines = CUSTOM ? null : CALLS[NIGHT];
  if (!lines) return afterCall();
  if (!MUTE) { callAudio = new Audio(`voces/llamada${NIGHT}.mp3`); callAudio.play().catch(()=>{}); }
  $('call').style.display = 'block'; G.inCall = true; let i = 0;
  const next = () => { if (!G.inCall) return; if (i >= lines.length) return endCall(); $('calltext').textContent = lines[i++]; callTimer = setTimeout(next, 4300); };
  next();
}
function endCall() {
  if (!G.inCall) return;
  G.inCall = false; clearTimeout(callTimer); if (callAudio) callAudio.pause(); $('call').style.display = 'none'; afterCall();
}
function afterCall() {
  if (CUSTOM) return;
  if (NIGHT === 1) { say('intro'); setTimeout(() => { if (G.state === 'play') say('intro2'); }, 5000); }
  else if (LINES['tip' + NIGHT]) say('tip' + NIGHT);
}

