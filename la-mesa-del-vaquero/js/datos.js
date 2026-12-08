// =====================================================================
//  EL ÚLTIMO TRAGO (antes "La Mesa del Vaquero") — Eloy Studios — v0.12
//  Juego de cartas contra un vaquero stickman. Se juega con raton o tocando la pantalla.
//  Cada fotograma: actualizar() y dibujar(). "escena" dice en que parte estamos.
//  El codigo esta repartido en varios archivos: mira index.html para ver cual es cual.
// =====================================================================

// ---------- CONFIGURACION ----------
const FICHAS_INICIALES = 4;
const APUESTA_MAX = 3;
const VELOCIDAD_TEXTO = 40;   // letras por segundo en los dialogos
const PAUSA_VAQUERO = 1.1;    // segundos que "piensa" el vaquero antes de jugar
const DURACION_INTRO = 8.5;   // segundos de la intro: 4 de texto + 4.5 de despertar
const DUR_CARTA = 0.35;       // segundos que tarda una carta en volar a su sitio
const DUR_MONEDA = 2.2;       // segundos que la moneda esta en el aire
const LIMITE = 21;            // en El Veintiuno, quien pase de este numero pierde

// Dificultades. "error" = probabilidad de que el vaquero haga una jugada al azar
const DIFICULTADES = {
  facil:     { nombre: "Fácil",     desc: "El vaquero se despista. Él empieza con 2 vidas.", error: 0.45, vidasJ: 3, vidasV: 2 },
  normal:    { nombre: "Normal",    desc: "Un duelo justo. 3 vidas cada uno.",               error: 0.15, vidasJ: 3, vidasV: 3 },
  pesadilla: { nombre: "Pesadilla", desc: "No falla nunca. Tú solo tienes 2 vidas.",         error: 0,    vidasJ: 2, vidasV: 3 },
};

// Palos de la baraja de poker
const PALOS = ["♠", "♥", "♦", "♣"];
const esRojo = (palo) => palo === "♥" || palo === "♦";
// Color de cada palo. Con la opcion "4 colores": ♦ azul y ♣ verde (mas facil de distinguir)
const colorPalo = (palo) => {
  if (stats.opciones.palos === "colores") return { "♠": "#1b1712", "♥": "#b3191c", "♦": "#1f55b5", "♣": "#2a7a35" }[palo];
  return esRojo(palo) ? "#b3191c" : "#1b1712";
};

// Todo lo que dice el vaquero
const FRASES = {
  inicio: [
    "...",
    "Por fin despiertas, forastero.",
    "Me llamo Jeremías Cuervo. Bienvenido al sótano de El Último Trago.",
    "No busques la salida. Esa puerta solo se abre para quien me gana.",
    "Aquí se juega a las cartas. Vidas y fichas. Sin trampas.",
    "Bueno... sin trampas tuyas.",
    "¿A qué quieres jugar?",
  ],
  derrota1: ["Vaya, vaya...", "Enhorabuena, forastero. Me has ganado limpiamente.", "Pero una partida no abre esa puerta. ¿Otra?"],
  derrota2: ["¡¿Otra vez?!", "Nadie le gana dos veces al viejo de la paja. NADIE.", "Siéntate. Esta vez no habrá suerte que te salve.", "Elige."],
  derrota3: [
    "No... no puede ser.",
    "Tres veces. Nadie me había ganado tres veces desde aquella noche de 1887.",
    "La puerta... está abierta. Puedes irte.",
    "Pero... por favor. Una más. Solo una. La revancha.",
    "Te lo suplico, forastero.",
  ],
  dejarIr: ["...", "Vete.", "Pero volverás. Todos vuelven."],
  revancha: ["Je... je, je.", "Sabía que te quedarías.", "Las cartas están susurrando tu nombre. ¿Las oyes?", "¿A qué jugamos esta vez?"],
  derrota4: ["...", "No.", "Cuatro veces.", "Te di la oportunidad de irte, forastero.", "Nadie sale de esta habitación."],
  vaqueroGana: ["La casa siempre gana, forastero.", "Duerme. Mañana jugaremos otra vez.", "Y pasado. Y al otro..."],
  locuras: [
    "Las fichas me miran cuando no juego.",
    "Llevo aquí trescientos años... ¿o eran tres días?",
    "¿Por qué parpadea la lámpara cuando mientes?",
    "Mi sombrero tiene hambre.",
    "Shhh. La puerta está escuchando.",
    "Cuenta las cartas. Siempre falta una.",
    "Antes tú te sentabas en esta silla.",
    "Je, je... je.",
    "¿Tú también oyes los pasos?",
    "Aquí abajo siempre es 1887.",
    "El último forastero también eligió la revancha.",
    "Cada ficha de esta mesa fue de alguien.",
  ],
  ganaMano: ["Je.", "Esa era mía.", "Otra vez será, forastero.", "La casa gana."],
  // Secretos: cada vez que el vaquero te gana una mano, cuenta el siguiente (en orden)
  secretos: [
    "¿Sabes por qué nadie me gana? Porque los que me ganaban... ya no están.",
    "Mi hermano Elías me ganó una vez. Una sola. Al día siguiente su caballo volvió solo.",
    "Mi familia también jugaba conmigo. Me ganaron demasiadas partidas... Ahora la casa está muy tranquila.",
    "Mi padre me enseñó a jugar. «Nunca pierdas, Jeremías», decía. Fue la última partida que perdió él.",
    "Mi mujer, Clementine, hacía trampas. Yo lo sabía. Las cartas me lo contaron.",
    "El Último Trago era de mi familia. Ahora es mío. Solo mío.",
    "Esta cicatriz me la hizo el forastero de 1887. Te pareces mucho a él, ¿sabes?",
    "Antes de ti se sentaron en esa silla ciento doce forasteros. Los conté todos.",
    "Las fichas rojas... cada una lleva el nombre de alguien que se sentó donde tú.",
    "No estoy muerto, forastero. Solo estoy esperando.",
    "Algún día alguien me ganará cuatro veces y saldrá de aquí vivo. Hoy no.",
  ],
  pierdeMano: {
    normal: ["Suerte de principiante.", "Hm. Bien jugado.", "No te acostumbres."],
    enfadado: ["Grrr...", "No me mires así.", "Tienes algo en la manga..."],
  },
};

const JUEGOS = {
  veintiuno: { nombre: "El Veintiuno",    desc: "Echad cartas por turnos. Quien pase de 21 pierde." },
  duelo:   { nombre: "Duelo al Sol",      desc: "Carta boca abajo, apuesta y revela. Gana la más alta." },
  maldita: { nombre: "La Baraja Maldita", desc: "Roba cartas sin sacar la calavera." },
  mentiroso: { nombre: "El Mentiroso",    desc: "Di qué carta tienes... o miente." },
  poker:   { nombre: "Póker de 3",        desc: "Tres cartas, un cambio y una apuesta." },
  dados:   { nombre: "Dados del Cuervo",  desc: "Tira y suma... hasta que salga la calavera." },
  memoria: { nombre: "Memoria Maldita",   desc: "Encuentra parejas. No levantes las dos calaveras." },
};
// Los juegos del saloon (poker, dados y memoria) se desbloquean al ganarle una partida
const JUEGOS_NUEVOS = ["poker", "dados", "memoria"];
const juegoBloqueado = (clave) => (clave === "mentiroso" && !mentirosoDesbloqueado()) || (JUEGOS_NUEVOS.includes(clave) && stats.ganadas < 1);
// El Mentiroso solo aparece cuando has visto los 3 finales
const mentirosoDesbloqueado = () => Object.keys(stats.finales).length >= 3;

// La historia del vaquero (se lee desde el menu)
const LEYENDA = [
  "Polvo Seco, 1887.",
  "En el sótano del saloon El Último Trago se jugaba la partida más cara del Oeste. Jeremías Cuervo, al que llamaban el Viejo de la Paja, nunca perdía. Unos decían que hacía trampas. Él decía que las cartas le hablaban.",
  "Una noche llegó un forastero sin nombre y le ganó tres veces seguidas. Jeremías le suplicó la revancha. El forastero aceptó... y volvió a ganar. Lo que pasó después nadie lo sabe. Esa noche se oyó un disparo, y la puerta del sótano no se volvió a abrir.",
  "El saloon lleva más de cien años vacío. Pero hay quien dice que, si te quedas dormido en Polvo Seco, despiertas en una silla de madera, frente a una mesa verde. Y que al otro lado, un vaquero mordisquea una paja y te pregunta a qué quieres jugar.",
];

const REGLAS = {
  comun: "Las vidas dependen de la dificultad. Cada uno empieza con 4 fichas: si te quedas sin fichas, pierdes una vida. Al empezar, una moneda decide quién empieza; después os vais turnando.",
  veintiuno: [
    "Apostáis de 1 a 3 fichas.",
    "Cada uno tiene 3 cartas. Por turnos, echáis una al centro y se suma al total. El As vale 1.",
    "Quien haga que el total pase de 21 pierde la mano y la apuesta.",
    "J (Jota): pasa, no suma nada.   Q (Reina): resta 3 al total.",
    "K (Rey): espejo, el rival tiene que jugar 2 cartas seguidas.",
  ],
  duelo: [
    "Tenéis 5 cartas del As (1) al 10.",
    "Quien abre elige una carta boca abajo y apuesta. El otro elige la suya, o se retira y pierde 1 ficha.",
    "Se revelan y gana la más alta.",
    "SOMBRA: solo le gana al 10; pierde contra todo lo demás.   POLVO: anula la ronda.",
    "Dicen que Jeremías tiene manías cuando las cosas le van mal... Mírale bien la cara.",
    "Si apuestas el máximo, el vaquero puede retirarse. ¡Tírate faroles!",
  ],
  maldita: [
    "Baraja de 8 cartas con 2 o 3 calaveras. Siempre sabes cuántas quedan.",
    "Por turnos, robáis una carta. Limpia: el rival te paga 1 ficha. Calavera: pierdes una vida.",
    "MIRAR: ves la carta de arriba (no gasta el turno).",
    "EMPUJÓN: el rival roba en tu lugar.",
    "Cada uno tiene 1 Mirar y 1 Empujón por baraja.",
    "Dicen que, cuando arriba hay una calavera, al vaquero se le nota...",
  ],
  mentiroso: [
    "Tenéis 5 cartas del As (1) al 10. Por turnos, uno declara y el otro decide.",
    "Declarar: pones una carta boca abajo y dices cuánto vale. Puedes decir la verdad... o mentir.",
    "Si el otro dice «Te creo», cobras 1 ficha (si dijiste del 1 al 5) o 2 (si dijiste del 6 al 10).",
    "Si dice «¡Mentira!», se da la vuelta a la carta: si mentiste, pagas 2. Si era verdad, paga 2 quien acusó.",
    "Jeremías recuerda tus mentiras. Y cuando él miente... a veces suda.",
  ],
  poker: [
    "Cada uno tiene 3 cartas. Puedes cambiar las que quieras UNA vez (tócalas y pulsa Cambiar).",
    "Quien abre apuesta de 1 a 3 fichas. El otro ve la apuesta o se retira (y pierde 1 ficha).",
    "Si se ve, se enseñan las cartas. De mejor a peor: Escalera de color, Trío, Escalera, Color, Pareja, Carta alta.",
    "Escalera: tres seguidas (como 4-5-6). Color: las tres del mismo palo. El As es la carta más alta.",
    "Con buena mano, a Jeremías se le escapa una sonrisa... o eso quiere que creas.",
  ],
  dados: [
    "En tu turno tiras el dado y vas sumando en el BOTE. Puedes tirar las veces que quieras.",
    "PLANTARSE: guardas el bote en tus puntos y pasa el turno.",
    "Si sale la CALAVERA (el 1), pierdes el bote de ese turno y pasa el turno.",
    "El primero que llega a 12 puntos gana la mano y cobra 2 fichas.",
  ],
  memoria: [
    "12 cartas boca abajo: 5 parejas y 2 calaveras. Por turnos, levantáis dos cartas.",
    "Si son pareja, el otro te paga 1 ficha y vuelves a levantar.",
    "Si no, se dan la vuelta y le toca al otro. ¡Acuérdate de dónde estaban!",
    "Si levantas LAS DOS calaveras en el mismo turno, pierdes una vida.",
    "Jeremías tiene buena memoria... en Pesadilla, casi perfecta.",
  ],
  // (las explicaciones del vaquero la primera vez que juegas a cada juego estan en EXPLICACION, mas abajo)
  // Cosas que valen para todos los juegos
  extras: [
    "TIENDA (a la izquierda): Lupa, Whisky y Vela. Cada una se usa una vez por partida, cuando te toca decidir.",
    "TODO O NADA (Veintiuno, Duelo y Póker): una vez por partida puedes jugarte una vida en vez de fichas.",
    "En Pesadilla, Jeremías hace trampas. Si ves brillar una carta en su manga, ¡pulsa sobre él!",
  ],
};


// La primera vez que juegas a cada juego, Jeremias te lo explica con sus palabras (asi no hace falta leer las reglas).
// Despues ya no lo repite. Las reglas completas siguen en el boton "?".
const EXPLICACION = {
  veintiuno: [
    "El Veintiuno. Escucha bien, que no lo repito.",
    "Echamos cartas por turnos y se van sumando. Quien pase de 21... pierde lo apostado.",
    "Las figuras son traicioneras: la J no suma, la Q resta 3 y la K te obliga a echar dos cartas seguidas.",
    "Pasa el dedo o el ratón por una carta rara y sabrás qué hace. Empecemos.",
  ],
  duelo: [
    "Duelo al Sol. Como en la calle principal a mediodía.",
    "Quien abre elige una carta boca abajo y apuesta. El otro elige la suya... o se retira y paga 1 ficha.",
    "Se dan la vuelta y gana la más alta. La SOMBRA solo vence al 10. El POLVO anula la ronda.",
    "Y no me mires tanto a la cara, forastero. No te va a servir de nada. ...O sí.",
  ],
  maldita: [
    "La Baraja Maldita. Ocho cartas. Dos o tres calaveras.",
    "Robamos por turnos. Carta limpia: el otro te paga una ficha. Calavera: pierdes una vida.",
    "Tienes un MIRAR para ver la carta de arriba y un EMPUJÓN para que la robe yo. Úsalos bien.",
  ],
  mentiroso: [
    "El Mentiroso. Mi juego favorito.",
    "Pones una carta boca abajo y dices cuánto vale. Puedes decir la verdad... o mentir.",
    "Si te creo, cobras. Si digo «¡Mentira!» y era mentira, pagas 2. Si era verdad, pago yo.",
    "Y te aviso: me acuerdo de todas tus mentiras.",
  ],
  poker: [
    "Póker de tres cartas. Lo jugaban los buscadores de oro cuando no tenían tiempo para más.",
    "Toca las cartas que no te gusten y cámbialas. Solo una vez.",
    "Luego se apuesta, y quien no se fíe se retira. Pareja, color, escalera, trío... ya lo verás.",
  ],
  dados: [
    "Los Dados del Cuervo. Tiras, y lo que sale se suma a tu bote.",
    "Puedes seguir tirando o plantarte y guardarlo. Pero si sale la calavera... adiós bote.",
    "El primero que llegue a 12, cobra. Es un juego de saber cuándo parar, forastero. Como la vida.",
  ],
  memoria: [
    "Memoria Maldita. Doce cartas boca abajo. Cinco parejas... y dos calaveras.",
    "Levantas dos. Si son pareja, cobras y repites. Si no, me toca a mí.",
    "Y si levantas las dos calaveras a la vez, pierdes una vida. Yo no olvido dónde están. ¿Y tú?",
  ],
};
// Consejos que salen UNA sola vez, la primera vez que pasa algo (como un tutorial que no molesta)
const CONSEJOS = {
  tienda: "La TIENDA de la izquierda: Lupa, Whisky y Vela. Cada cosa se usa una vez por partida.",
  todo: "TODO O NADA: una vez por partida puedes jugarte una vida en vez de fichas. Arriesgado...",
  vida: "Has perdido una vida. Te quedas sin fichas = pierdes una vida. Sin vidas = se acabó.",
};
