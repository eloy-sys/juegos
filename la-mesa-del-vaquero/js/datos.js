// =====================================================================
//  EL ÚLTIMO TRAGO (antes "La Mesa del Vaquero") — Eloy Studios — v0.21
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
  derrota2: ["¡¿Otra vez?!", "Nadie le gana dos veces al viejo de la pipa. NADIE.", "Siéntate. Esta vez no habrá suerte que te salve.", "Elige."],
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
  veintiuno: { nombre: "El Veintiuno",    desc: "Acércate a 21 sin pasarte. Como el de verdad." },
  duelo:   { nombre: "Duelo al Sol",      desc: "Carta boca abajo, apuesta y revela. Gana la más alta." },
  maldita: { nombre: "La Baraja Maldita", desc: "Roba cartas sin sacar la calavera." },
  mentiroso: { nombre: "El Mentiroso",    desc: "Echa cartas y di que son de la mesa... o miente." },
  poker:   { nombre: "Póker de 3",        desc: "Tres cartas, un cambio y una apuesta." },
  dados:   { nombre: "Dados del Cuervo",  desc: "Tira y suma... hasta que salga la calavera." },
  memoria: { nombre: "Memoria Maldita",   desc: "Encuentra parejas. No levantes las dos calaveras." },
  tambor:  { nombre: "El Tambor",         desc: "Un revólver, balas de verdad y de fogueo. El juego secreto." },   // no sale en la lista: se abre en el saloon
};
// Los juegos del saloon (poker, dados y memoria) se desbloquean al ganarle una partida
const JUEGOS_NUEVOS = ["poker", "dados", "memoria"];
const juegoBloqueado = (clave) => clave === "tambor" || (clave === "mentiroso" && !mentirosoDesbloqueado()) || (JUEGOS_NUEVOS.includes(clave) && stats.ganadas < 1);
// El Mentiroso solo aparece cuando has visto los 3 finales
const mentirosoDesbloqueado = () => Object.keys(stats.finales).length >= 3;

// La historia del vaquero (se lee desde el menu)
const LEYENDA = [
  "Polvo Seco, 1887.",
  "En el sótano del saloon El Último Trago se jugaba la partida más cara del Oeste. Jeremías Cuervo, al que llamaban el Viejo de la Pipa, nunca perdía. Unos decían que hacía trampas. Él decía que las cartas le hablaban.",
  "Una noche llegó un forastero sin nombre y le ganó tres veces seguidas. Jeremías le suplicó la revancha. El forastero aceptó... y volvió a ganar. Lo que pasó después nadie lo sabe. Esa noche se oyó un disparo, y la puerta del sótano no se volvió a abrir.",
  "El saloon lleva más de cien años vacío. Pero hay quien dice que, si te quedas dormido en Polvo Seco, despiertas en una silla de madera, frente a una mesa verde. Y que al otro lado, un vaquero fuma en pipa y te pregunta a qué quieres jugar.",
];

const REGLAS = {
  comun: "Las vidas dependen de la dificultad. Cada uno empieza con 4 fichas: si te quedas sin fichas, pierdes una vida. Al empezar, una moneda decide quién empieza; después os vais turnando.",
  veintiuno: [
    "Quien empieza apuesta de 1 a 3 fichas ANTES de ver las cartas. Cada uno recibe 2 cartas: la primera, ESCONDIDA (el otro no la ve).",
    "Las figuras (J, Q, K) valen 10. El As vale 11, o 1 si con 11 te pasas.",
    "Por turnos: PEDIR una carta o PLANTARSE. Pides las que quieras hasta que te plantes.",
    "Cuando los dos os plantáis, se enseñan: gana quien más se acerque a 21 sin pasarse. As + figura de mano = cobras 1 más.",
    "En Normal y Pesadilla, Jeremías saca cartas de la manga. Si ves un brillo en su manga, ¡tócale! (En Pesadilla casi no se ve.)",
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
    "Baraja de 26: 6 Ases, 6 Reyes, 6 Reinas, 6 Jotas y 2 comodines. 8 cartas cada uno. Se juega a UNA ronda, sin fichas y con 1 vida.",
    "En la mesa hay una carta (por ejemplo REYES). Por turnos echas de 1 a 3 cartas boca abajo y dices que son de la mesa... lo sean o no.",
    "El otro te cree (y le toca a él) o grita ¡MENTIROSO!: si mentiste, te llevas TODO el montón. Si era verdad, se lo lleva él.",
    "El COMODÍN vale siempre como la carta de la mesa. Después de cada «¡Mentiroso!» sale otra carta de mesa.",
    "El primero que se queda sin cartas gana la partida. Ojo: solo hay 8 cartas buenas. Jeremías las cuenta.",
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
    "Hay que llegar JUSTO a 12. Si te pasas, pierdes el bote (como en el 21).",
    "Si te falta 1, solo la calavera te salva: te lleva justo a 12. El que llega cobra 2 fichas.",
  ],
  memoria: [
    "12 cartas boca abajo: 5 parejas y 2 calaveras. Por turnos, levantáis dos cartas.",
    "Si son pareja, el otro te paga 1 ficha y vuelves a levantar.",
    "Si no, se dan la vuelta y le toca al otro. ¡Acuérdate de dónde estaban!",
    "Si levantas LAS DOS calaveras en el mismo turno, pierdes una vida.",
    "Jeremías tiene buena memoria... en Pesadilla, casi perfecta.",
  ],
  tambor: [
    "Un revólver con balas DE VERDAD y DE FOGUEO. Al cargar, Jeremías te las enseña un momento: luego tienes que acordarte (los casquillos sí se ven).",
    "En tu turno apuntas a Jeremías o a ti. De verdad = quien recibe pierde una vida. Si te apuntas a ti y es de fogueo, ¡vuelves a tirar!",
    "TRES TANDAS: 2 vidas sin objetos; 4 vidas y 2 objetos por carga; 5 vidas y 4 objetos por carga. En la tercera, a 2 vidas ya no hay cura. Pierdes una tanda = pierdes.",
    "Objetos: LUPA (ves la bala), WHISKY (+1 vida), SACUDIR (sale la bala sin disparar), LAZO (pierde su turno), PÓLVORA (quita 2), CARTA (te dice una bala que viene), TRUCO (cambia la bala), MANO LARGA (robas un objeto), ELIXIR (+2 o -1).",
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
    "Dos cartas cada uno, y la primera escondida. Pides o te plantas, por turnos. Quien más se acerque a 21 sin pasarse, gana.",
    "Las figuras valen 10 y el As, 11... o 1 si te conviene.",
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
    "Mira la carta de la mesa. Echas de una a tres cartas boca abajo y me dices que son de esas. Puedes mentir.",
    "Si grito «¡Mentiroso!» y mentías, te llevas todo el montón. Si decías la verdad, me lo llevo yo.",
    "El primero que se quede sin cartas, gana. Y te aviso: solo hay ocho cartas buenas. Yo las cuento todas.",
  ],
  poker: [
    "Póker de tres cartas. Lo jugaban los buscadores de oro cuando no tenían tiempo para más.",
    "Toca las cartas que no te gusten y cámbialas. Solo una vez.",
    "Luego se apuesta, y quien no se fíe se retira. Pareja, color, escalera, trío... ya lo verás.",
  ],
  dados: [
    "Los Dados del Cuervo. Tiras, y lo que sale se suma a tu bote.",
    "Puedes seguir tirando o plantarte y guardarlo. Pero si sale la calavera... adiós bote.",
    "Hay que llegar justo a 12. Ni uno más: si te pasas, adiós bote. Y si te falta uno... reza por la calavera.",
    "Es un juego de saber cuándo parar, forastero. Como la vida.",
  ],
  memoria: [
    "Memoria Maldita. Doce cartas boca abajo. Cinco parejas... y dos calaveras.",
    "Levantas dos. Si son pareja, cobras y repites. Si no, me toca a mí.",
    "Y si levantas las dos calaveras a la vez, pierdes una vida. Yo no olvido dónde están. ¿Y tú?",
  ],
  tambor: [
    "Lo has hecho todo, forastero. Te has ganado mi juego secreto: El Tambor.",
    "Cargo el revólver con balas de verdad y de fogueo. Te enseño cuántas hay de cada... y luego las mezclo.",
    "En tu turno, me apuntas a mí o te apuntas a ti. Si te apuntas y es de fogueo, vuelves a tirar.",
    "Tres tandas. Cada una con más vidas y más objetos. Si pierdes una sola, se acabó.",
    "Sin sangre, que esto es un juego. Pero duele igual.",
  ],
};
// Consejos que salen UNA sola vez, la primera vez que pasa algo (como un tutorial que no molesta)
const CONSEJOS = {
  tienda: "La TIENDA de la izquierda: Lupa, Whisky y Vela. Cada cosa se usa una vez por partida.",
  todo: "TODO O NADA: una vez por partida puedes jugarte una vida en vez de fichas. Arriesgado...",
  vida: "Has perdido una vida. Te quedas sin fichas = pierdes una vida. Sin vidas = se acabó.",
};
