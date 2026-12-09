// ---------- ESTADO ----------
let escena = "dispositivo"; // "dispositivo" (¿donde juegas?), "menu", "intro", "mesa", "muerte", "salida", "fin", "creditos"
let introMenuHecha = false; // ¿ya se ha visto la presentacion del menu (la silla que se gira)?
let cartelMesa = null;      // cartel que cae en la mesa (nombre del juego, ultima vida): { t, arriba, nombre, abajo }
let consejo = null;         // consejo de la primera vez: { texto, t }
let tiempoEscena = 0;       // segundos desde que empezo la escena
let tiempoTotal = 0;
let derrotasVaquero = 0;    // cuantas partidas le has ganado
let revancha = false;       // ¿aceptaste la revancha despues de la 3a victoria?
let decidiendoPuerta = false; // ¿estas eligiendo entre la puerta y la revancha?
let dialogo = null;         // { frases, i, letras, alTerminar }
let bocadillo = null;       // { texto, vida } comentario corto del vaquero
let aviso = null;           // { texto, vida } mensaje en la mesa
let partida = null;         // la partida en curso
let eligiendo = false;      // ¿el vaquero te esta preguntando a que jugar?
let juegoElegido = null;    // juego elegido, esperando a que elijas dificultad
let dificultad = "normal";
let verReglas = false;
// Cuantos secretos te ha contado el vaquero. Se guarda en el navegador para no repetirlos.
let secretosVistos = 0;
try { secretosVistos = Number(localStorage.getItem("vaquero_secretos")) || 0; } catch (e) {}
// Estadisticas: partidas ganadas/perdidas y que finales has visto. Tambien se guardan.
let stats = { ganadas: 0, perdidas: 0, finales: {}, logros: {}, mentirasPilladas: 0, clics: {}, opciones: {} };
try { Object.assign(stats, JSON.parse(localStorage.getItem("vaquero_stats") || "{}")); } catch (e) {}
// Opciones con sus valores por defecto (si no habia nada guardado)
stats.opciones = Object.assign({ volumen: 0.8, texto: 1, temblor: true, dorso: "rojo", dispositivo: null, musica: true, voces: true, letra: 1, palos: "clasicos" }, stats.opciones || {});
stats.logros = stats.logros || {}; stats.clics = stats.clics || {}; stats.finales = stats.finales || {};
function guardarStats() { if ((typeof trailer !== "undefined" && trailer) || (typeof borrandoTodo !== "undefined" && borrandoTodo)) return; try { localStorage.setItem("vaquero_stats", JSON.stringify(stats)); } catch (e) {} }

// Logros. Algunos desbloquean un dorso nuevo para las cartas.
const LOGROS = [
  { id: "victoria",  nombre: "Primera victoria",     desc: "Gánale una partida al vaquero.",                 dorso: "azul" },
  { id: "intocable", nombre: "Intocable",            desc: "Gana una partida sin perder ninguna vida.",      dorso: "negro" },
  { id: "pesadilla", nombre: "Pesadilla superada",   desc: "Gana una partida en Pesadilla.",                 dorso: "dorado" },
  { id: "trampa",    nombre: "Ojo de halcón",        desc: "Pilla al vaquero haciendo trampas." },
  { id: "mentiras",  nombre: "Detector de mentiras", desc: "Pilla 3 mentiras del vaquero en El Mentiroso." },
  { id: "todo",      nombre: "Todo o nada",          desc: "Gana una mano en la que te jugabas una vida." },
  { id: "secretos",  nombre: "Confesor",             desc: "Descubre los 11 secretos del vaquero." },
  { id: "finales",   nombre: "Forastero sin nombre", desc: "Descubre los 3 finales." },
  { id: "curioso",   nombre: "Curioso",              desc: "Toca el cartel, la lámpara y la puerta." },
  { id: "historia",  nombre: "La mesa es tuya",      desc: "Completa las cinco noches del modo historia." },
  { id: "sintienda", nombre: "Sin ayuda",            desc: "Gana una partida sin usar la tienda." },
  { id: "racha",     nombre: "En racha",             desc: "Gana 3 partidas seguidas." },
  { id: "cabezota",  nombre: "Cabezota",             desc: "Pierde 10 partidas. Y sigue volviendo." },
  { id: "charla",    nombre: "Buena conversación",   desc: "Responde 5 preguntas de Jeremías." },
  { id: "coleccionista", nombre: "Coleccionista",    desc: "Encuentra los 6 objetos escondidos." },
  { id: "horabruja", nombre: "Hora bruja",           desc: "Juega a las 3 de la madrugada." },
  { id: "compania",  nombre: "Compañía",             desc: "Descubre el final secreto." },
  { id: "trastienda", nombre: "La puerta de atrás",  desc: "Descubre el saloon de arriba." },
  { id: "superviviente", nombre: "Superviviente",   desc: "Aguanta 5 rondas en Supervivencia." },
  { id: "reto",      nombre: "Reto cumplido",        desc: "Supera un reto del día." },
  { id: "presumido", nombre: "Presumido",            desc: "Cómprale algo a Jeremías en el Baúl." },
  { id: "rico",      nombre: "Bolsillos llenos",     desc: "Junta 100 fichas en tu bolsa." },
  { id: "clementine", nombre: "La dama del saloon",  desc: "Gánale a Clementine al Póker." },
  { id: "otrolado",  nombre: "El otro lado",         desc: "Gana la Noche 6 con el sombrero puesto." },
  { id: "impaciente", nombre: "Paciencia de santo",  desc: "Haz que Jeremías se enfade por tardar en jugar." },
  { id: "dormilon",  nombre: "Nana del Oeste",       desc: "Tarda tanto en jugar que Jeremías se quede dormido." },
  { id: "manos",     nombre: "Manos largas",         desc: "Tócale el sombrero o la cara a Jeremías 10 veces." },
  { id: "cumple",    nombre: "Feliz cumpleaños",     desc: "Juega el día de tu cumpleaños (ponlo en Opciones)." },
  { id: "rata",      nombre: "Amigo de Bartolo",     desc: "Toca a la rata cuando cruce la mesa." },
  { id: "espejo",    nombre: "Al otro lado del espejo", desc: "Encuentra las 5 cosas raras del espejo." },
  { id: "cromos10",  nombre: "Media colección",      desc: "Consigue 10 cromos." },
  { id: "cromos",    nombre: "¡Los tengo todos!",    desc: "Consigue todos los cromos." },
  { id: "torneo",    nombre: "Campeón del Cuervo",   desc: "Gana el Torneo (4 juegos de 7)." },
  { id: "torneo7",   nombre: "Torneo perfecto",      desc: "Gana los 7 juegos del Torneo." },
  { id: "familia",   nombre: "Reunión familiar",     desc: "Gana a toda la familia Cuervo." },
  { id: "experto",   nombre: "Sin ayudas",           desc: "Gana una partida en modo experto." },
  { id: "historia2", nombre: "La familia descansa",  desc: "Completa la segunda parte de la historia." },
  { id: "encuesta",  nombre: "Opinión de forastero", desc: "Responde la encuesta del forastero." },
  { id: "ruleta",    nombre: "El último disparo",    desc: "Gánale a Jeremías en El Tambor." },
];
// Colores del dorso de las cartas: [fondo, adornos]
const DORSOS = {
  rojo:   { nombre: "Rojo",   fondo: "#6e1f1f", adorno: "#c9a24a", logro: null },
  azul:   { nombre: "Azul",   fondo: "#1f3a6e", adorno: "#c9d4ea", logro: "victoria" },
  negro:  { nombre: "Negro",  fondo: "#151515", adorno: "#b33030", logro: "intocable" },
  dorado: { nombre: "Dorado", fondo: "#8a6a1e", adorno: "#fff0b8", logro: "pesadilla" },
};
// Cola de cartelitos de "LOGRO" (si ganas dos a la vez, salen uno detras de otro)
let avisosLogro = [];
function conseguirLogro(id) {
  if (stats.logros[id]) return;   // ya lo tenias
  stats.logros[id] = true;
  guardarStats();
  const l = LOGROS.find((x) => x.id === id);
  avisosLogro.push({ nombre: l.nombre, desc: l.desc, extra: l.dorso ? `Nuevo dorso de cartas: ${DORSOS[l.dorso].nombre} (cámbialo en Opciones)` : "", t: null });
}
function guardarSecretos() { if ((typeof trailer !== "undefined" && trailer) || (typeof borrandoTodo !== "undefined" && borrandoTodo)) return; try { localStorage.setItem("vaquero_secretos", String(secretosVistos)); } catch (e) {} }
let panel = null;           // ventana abierta en el menu: "leyenda", "cromos", "logros", "opciones"... o null
let esperas = [];           // cosas que pasaran dentro de un rato: { t, fn }
let finTipo = "";           // "muerte", "perder" o "escape"
let armaFinal = "escopeta";
let sonidosMuerte = {};     // para que cada sonido de la escena final suene una sola vez
let relojLocura = 8;
let raton = { x: 0, y: 0 };
let zonas = [];             // zonas donde se puede hacer clic (se rellenan al dibujar)
let fichasVolando = [];     // fichas que viajan de un monton a otro: { t, de }
let golpe = null;           // cuando alguien pierde una vida: { t, quien } (temblor de pantalla)
let golpeMesa = -99;       // cuando alguien da un golpe en la mesa (la lampara se balancea)
let verSalir = false;       // ¿esta abierta la pregunta "¿Volver al menu?"
let ayuda = null;           // texto de ayuda de la carta que tiene el raton encima

