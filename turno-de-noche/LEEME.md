# LUMI: Night Shift (título provisional) — Noche 1

## Cómo jugar
- **WASD** moverse · **Shift** correr · **Ratón** mirar (haz clic en el juego para capturar el ratón; **ESC** pausa)
- **E** usar: cables y fusibles están en la **sala de mantenimiento** (pasillo, puerta de la izquierda)
- **TAB / 1-4** cámaras (solo desde la oficina) · **ESPACIO** persiana · **R** ritmo de pánico

Si la música para, el fan acelera. Si te ve fuera de la oficina, **te persigue**: corre a la oficina y cierra la persiana.

## 🧊 Modelo 3D de Lumi (Tripo)
Exporta el modelo como **GLB** y guárdalo como `modelos/lumi.glb`. El juego lo carga solo (lo escala, le da brillo de holograma y, si trae animación, la reproduce). Si no está, usa la Lumi de bloques.

## 🎵 Canciones de Lumi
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
