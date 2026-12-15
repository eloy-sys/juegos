# LUMI: Turno de Noche — 7 noches

## Cómo jugar
- **WASD** moverse · **Shift** correr · **Ratón** mirar (haz clic en el juego para capturar el ratón; **ESC** pausa)
- **E** usar: cables y fusibles (sala de mantenimiento), interruptores, arreglos del escenario y objetos
- **TAB / 1-5** cámaras (solo desde la oficina) · **ESPACIO** persiana · **R** ritmo de pánico
- **Q** cerrar el conducto · **F** linterna · **X** cortar el altavoz que ves en la cámara · **L** callar/encender a la Lumi pequeña
- **Enter** saltar la llamada del principio
- En las cámaras: **clic** = siguiente cámara (clic derecho = anterior). El ratón se queda atrapado todo el rato; en los cables sale un cursor dentro del panel.

## ⚡ Energía (como en FNAF)
Se gasta siempre: luces (1 barra) + Lumi del escenario cantando (1) + Lumi pequeña de la oficina (1, la puedes callar con **L**). La persiana, el conducto, las cámaras y la linterna gastan más. La Lumi pequeña distrae a los monstruos de la puerta y del conducto, así que callarla ahorra pero es más peligroso. Cada noche se gasta un poco más rápido.

## Las noches
1. **El Fan**: ciérrale la persiana o canta con Lumi (R).
2. **La Fotógrafa**: va por los conductos (cámara 5). Cuando esté en la rejilla, apúntale con la linterna (F) o cierra el conducto (Q). Dos fotos = fin.
3. **El Mánager**: apaga altavoces, cámaras y luces. Sal a encenderlos (E) sin que te vea.
4. **La Antigua Idol**: canta por los altavoces y tapa a Lumi. Búscala en las cámaras y córtala con X.
5. **El Club de Fans**: uno por el pasillo, uno por el conducto (solo Q) y uno escondido en mantenimiento (mira la cámara 4 antes de ir).
6. **Lumi.exe**: si no está en ninguna cámara, NO TE MUEVAS. Si sale en tu puerta, cierra.
7. **El Último Concierto**: todos vuelven y la persiana está rota. Arregla focos, proyector y altavoces del escenario y a las 6 canta con Lumi.

Superar una noche desbloquea la siguiente (se guarda en el navegador). Al superar la 5 se desbloquea la **noche personalizada**. Hay **10 objetos** escondidos (menú Extras).
Truco para probar: añade `?todo` al enlace para tener todo desbloqueado.

## 📞 Llamadas
Cada noche empieza con una llamada. Si quieres ponerle voz, guárdala como `voces/llamada1.mp3` … `voces/llamada7.mp3` (el texto sale en pantalla igual).
## 🧊 Modelo 3D de Lumi
Lumi ya viene hecha con código (coletas, lazos, falda, botas y auriculares). Si algún día tienes un modelo propio:
Exporta el modelo como **GLB** y guárdalo como `modelos/lumi.glb`. El juego lo carga solo (lo escala, le da brillo de holograma y, si trae animación, la reproduce). Si no está, usa la Lumi de bloques.

## 🎵 Canciones de Lumi
El juego trae su propia canción hecha con código (spooky kawaii, 150 BPM). Si quieres usar las tuyas:
Mete tus canciones en la carpeta `canciones/` con estos nombres:

    canciones/cancion1.mp3
    canciones/cancion2.mp3
    ...hasta cancion8.mp3

Si hay alguna, el juego la usa en lugar de la música provisional y pasa de una a otra en orden.

## 🎤 Voces (ElevenLabs)
Guarda cada frase como mp3 en la carpeta `voces/` con el nombre exacto. Las que falten solo salen como subtítulo.

### Lumi (voz dulce de idol)
| Archivo | Frase |
|---|---|
| `intro.mp3` | ¡Hola, vigilante! Soy Lumi. Mientras yo cante, estarás a salvo... ¿vale? |
| `intro2.mp3` | Si se suelta un cable o se va la luz, ve a la sala de mantenimiento: sal al pasillo, puerta de la izquierda. |
| `cable.mp3` | ¡Ay! ¡Se ha soltado un cable! ¡Ve a la sala de mantenimiento, rápido! |
| `cable_ok.mp3` | ¡Ya puedo cantar otra vez! ¡Vuelve a la oficina! |
| `near.mp3` | Alguien viene por el pasillo... creo que es un fan... muy, muy fan. |
| `door.mp3` | ¡Está en la puerta! ¡Cierra la persiana o canta conmigo! |
| `rhythm_ok.mp3` | ¡Lo has hecho genial! ¡Se ha ido corriendo! |
| `rhythm_bad.mp3` | ¡No! ¡Cierra la persiana, YA! |
| `fuse.mp3` | ¡Se ha ido la luz! Los fusibles están en la sala de mantenimiento... ¡corre! |
| `fuse_ok.mp3` | ¡Luz otra vez! Buen trabajo. Vuelve conmigo. |
| `chase.mp3` | ¡TE HA VISTO! ¡Corre a la oficina y cierra la persiana! (gritando) |
| `lowpower.mp3` | La energía se acaba... tengo... frío... (más lenta y apagada) |
| `hour.mp3` | ¡Una hora menos! Sigue así. |

### El Fan (voz grave, babosa y espeluznante)
| Archivo | Frase |
|---|---|
| `fan_door.mp3` | Lumi-chaaan... déjame verla... solo un autógrafo... |
| `fan_leave.mp3` | Vale... volveré... con flores... |
| `fan_chase.mp3` | Tú... tú no eres Lumi-chan... ¡APÁRTATE! |
| `fan_stage.mp3` | Hehehe... Lumi-chan me ha mirado... me ha mirado A MÍ... |

### Frases nuevas (noches 2-7)
| Archivo | Quién | Frase |
|---|---|---|
| `tip2.mp3` | Lumi | Si oyes clics de cámara... mira la rejilla del conducto y enciende la linterna con la F. |
| `tip3.mp3` | Lumi | Si me apagan los altavoces, ¡enciéndelos rápido! Sin música... me apago. |
| `tip4.mp3` | Lumi | Alguien está usando mis altavoces... ¡búscala en las cámaras y córtala con la X! |
| `tip5.mp3` | Lumi | ¡Son tres! Persiana o conducto: solo puedes cerrar uno a la vez. |
| `tip6.mp3` | Lumi.exe | n o   t e   m u e v a s (voz rota y grave) |
| `tip7.mp3` | Lumi | ¡Arregla el escenario! Los focos, el proyector y los altavoces. |
| `foto_near.mp3` | Lumi | Clic... clic... ¿has oído eso? Viene por los conductos... |
| `foto_vent.mp3` | Lumi | ¡Está en la rejilla! ¡Apúntale con la linterna! |
| `foto_leave.mp3` | Lumi | ¡Se ha ido! Odia salir movida en las fotos. |
| `foto_flash.mp3` | Fotógrafa | ¡Sonríe! |
| `club_vent.mp3` | Lumi | ¡Hay un fan en el conducto! ¡Ciérralo con la Q! |
| `club_leave.mp3` | Fan | Jo... el conducto está cerrado... |
| `club_maint.mp3` | Lumi | Cuidado... hay alguien en mantenimiento. Mira la cámara 4 antes de ir. |
| `one_only.mp3` | Lumi | ¡Solo puedes cerrar una cosa a la vez: la persiana o el conducto! |
| `mgr_off.mp3` | Lumi | ¡Ha apagado algo! Mira los avisos... |
| `mgr_speaker.mp3` | Lumi | ¡Me ha apagado los altavoces! ¡Enciéndelos en el escenario! |
| `idol_start.mp3` | Sora | ...esta canción... era mía... (cantado, triste) |
| `idol_cut.mp3` | Lumi | ¡Ya no se oye! Gracias... |
| `exe_door.mp3` | Lumi.exe | e s t o y   e n   t u   p u e r t a |
| `door_broken.mp3` | Lumi | La persiana está rota... ¡si viene, tendrás que cantar conmigo! |
| `repair_ok.mp3` | Lumi | ¡Uno menos! |
| `final_ready.mp3` | Lumi | ¡El escenario está listo! Ahora solo tenemos que llegar a las seis... |
| `final_start.mp3` | Lumi | ¡Son las seis! ¡Canta conmigo! ¡AHORA! |

## 🗂️ Cómo está organizado el código
Como en el juego del vaquero, el juego está repartido en archivos pequeños:
- `index.html`: las pantallas (menú, HUD, paneles) y la lista de archivos que se cargan, en orden.
- `css/estilo.css`: todos los estilos.
- `js/config.js`: ajustes, noches, monstruos de cada noche y guardado.
- `js/mapa/`: oficina, pasillo, mantenimiento, escenario y zonas por donde se puede andar.
- `js/modelos/`: Lumi y el fan.
- `js/audio/`: la canción, los instrumentos y los efectos de sonido.
- `js/minijuegos/`: cables, fusibles y ritmo.
- `js/monstruos/`: un archivo por monstruo.
- `js/entrada.js`: ratón y teclado · `js/bucle.js`: lo que pasa en cada fotograma.
