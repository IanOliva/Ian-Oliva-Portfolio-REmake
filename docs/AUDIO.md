# Sistema de audio

Todo el sonido de la app pasa por `src/audio/`. Ningun componente crea `new Audio(...)`.

| Archivo | Rol |
|---|---|
| `catalog.js` | Que sonidos existen y cuanto suena cada uno |
| `soundManager.js` | `playSound`, `stopSound`, `preloadSounds`, silencio global, `getVolume` |
| `useSound.js` | Hooks de React: `useSound()`, `useSoundMuted()` |

## Volumen

    volumen final = MASTER_VOLUME x CHANNEL_VOLUME[canal] x <NOMBRE>_VOLUME

Todo en `catalog.js`, de 0 a 1:

- **Un sonido**: su constante (`UI_CLICK_VOLUME`, `DOOR_LOCKED_VOLUME`...).
- **Una categoria entera** (por ejemplo bajar toda la musica): `CHANNEL_VOLUME.music`.
- **Todo**: `MASTER_VOLUME`.

Canales: `ui` (clics), `sfx` (efectos del mundo), `music`, `ambient` (escena 3D).

## Agregar un sonido

1. Copiar el archivo a `public/sounds/` (ej. `phone-ring.mp3`).
2. En `catalog.js`, declarar la constante y la entrada:

       export const PHONE_RING_VOLUME = 0.4;

       phoneRing: { src: "/sounds/phone-ring.mp3", channel: "sfx", volume: PHONE_RING_VOLUME },

   Opciones: `loop: true` (se repite hasta `stopSound`), `overlap: true` (varias a la vez).
3. Usarlo donde corresponda:

       import { playSound, stopSound } from "@/audio/soundManager";

       playSound("phoneRing");
       stopSound("phoneRing");

Si el id no existe, en desarrollo se avisa por consola y no pasa nada mas.

## Silencio

El interruptor "Sonido" del panel de Ajustes (barra de navegacion y pantalla de bienvenida) llama a `toggleMuted()` y silencia todo: efectos, musica y
ambiente. Se guarda en `localStorage` (`portfolio-sound`). Los efectos no se disparan en
silencio; la musica arranca muteada para continuar donde iba al reactivar.

Desde un componente: `const { muted, toggleMuted } = useSound();`

## Sonidos sintetizados (Web Audio)

`roomTone` y `lampHum` no tienen archivo: los generan `RoomTone.jsx` y `LampHum.jsx` en la
escena 3D. Su entrada en el catalogo (sin `src`) solo aporta el volumen, que leen con
`getVolume("roomTone")`. `playSound` los ignora a proposito.

## Sonidos de los objetos

Cada objeto de la sala suena al interactuar con el (clic en el objeto 3D, en la barra de
navegacion o en el boton de la puerta: los tres pasan por `navigateToObject`).

El mapa esta en `src/audio/objectSounds.js` (objeto -> evento -> sonido) y los archivos van
en `public/sounds/objects/`. Archivos que espera hoy:

| Objeto | id | Evento | Archivo | Constante de volumen |
|---|---|---|---|---|
| Computadora | `hero` | interact | `objects/computer.mp3` | `COMPUTER_INTERACT_VOLUME` |
| Pizarron | `about` | interact | `objects/board.mp3` | `BOARD_INTERACT_VOLUME` |
| Archivero | `projects` | interact | `objects/cabinet.mp3` | `CABINET_INTERACT_VOLUME` |
| Telefono | `contact` | interact | `objects/phone.mp3` | `PHONE_INTERACT_VOLUME` |
| Puerta (abierta) | `ending` | interact | `objects/door-open.mp3` | `DOOR_OPEN_VOLUME` |
| Puerta (trabada) | `ending` | locked | `door-locked.mp3` (ya existe) | `DOOR_LOCKED_VOLUME` |

Mientras falte un archivo, ese objeto no suena y en desarrollo la consola avisa la ruta
exacta que falta. No hace falta tocar codigo: se copia el mp3 con ese nombre.

Ideas para buscar: computadora (teclas, beep de arranque), pizarron (papel, chincheta),
archivero (cajon metalico), telefono (levantar el tubo / tono), puerta (chirrido al abrir).
Bancos con licencias libres: freesound.org (revisar si pide atribucion), pixabay.com/sound-effects.
Conviene mp3 cortos (1-3 s), recortados sin silencio al inicio, y normalizados de volumen
(luego se ajusta fino con la constante).

### Cambiar el nombre del archivo o agregar eventos

- Otro nombre/ruta: editar `src` de la entrada en `catalog.js`.
- Otro evento (por ejemplo `hover` o `close`): agregarlo en `OBJECT_SOUNDS` con su sonido en
  el catalogo y llamar a `playObjectSound("id", "evento")` donde ocurra.
- Un objeto nuevo: agregar su id en `OBJECT_SOUNDS` (el mismo id de `data/exploration.js`).

## Musica de fondo: intro y ambient

| Sonido | Donde suena | Archivo | Volumen | Fundidos |
|---|---|---|---|---|
| `intro` | Pantalla de bienvenida de la sala (`IntroScreen`), hasta pulsar "Continuar" | `public/sounds/intro.mp3` | `INTRO_VOLUME` | entra 0.8 s, sale 0.8 s |
| `ambient` | Sala 3D, desde que se pulsa "Continuar" (bucle) | `public/sounds/ambient.mp3` | `AMBIENT_VOLUME` | entra 2.5 s, sale 1.5 s |
| `soundtrack` | Sitio clasico (`/classic`, `pages/Home.jsx`) | `public/sounds/soundtrack.mp3` | `SOUNDTRACK_VOLUME` | sin fundido |

- **Autoplay:** los navegadores no dejan sonar nada hasta que el visitante interactua con la
  pagina. `playWhenAllowed(id)` lo intenta de inmediato y, si lo bloquean, reintenta en el
  primer clic, toque o tecla. Devuelve una funcion para cancelar (se usa al desmontar).
  En una primera visita la intro suele quedar bloqueada hasta el primer clic (por ejemplo en el
  selector de idioma); el clic en "Continuar" siempre permite arrancar el ambient.
- **Fundidos:** `fadeIn` y `fadeOut` (milisegundos) son campos de cada sonido en `catalog.js`;
  `playSound(id, { fadeIn })` y `stopSound(id, { fadeOut })` los pisan para un caso puntual.
- **Continuar:** `IntroScreen` corta la intro (con fundido) y llama a `onContinue`; la sala arranca
  ahi el ambient y lo apaga al salir. El ambient se precarga cuando la escena termina de cargar.
- **Peso:** `ambient.mp3` es el archivo mas grande del sitio. Si hace falta aligerarlo:
  `ffmpeg -i ambient.mp3 -ac 2 -b:a 96k ambient-96k.mp3` (suele bajar a un tercio sin perdida notable).
- **Se superpone con** el tono de fondo sintetizado de la sala (`roomTone`, `ROOM_TONE_VOLUME`) y
  el zumbido de la lampara. Si el `ambient.mp3` ya cubre ese rol, poner `ROOM_TONE_VOLUME = 0`.

## Pendiente
- El Home no tiene boton de sonido propio: respeta el silencio guardado, pero solo se cambia
  desde el panel de Ajustes de la sala.
- Los sonidos de objetos son planos (no posicionales). Si se quiere que se oigan desde el
  lugar del objeto, hace falta un componente con `PositionalAudio`, como `LampHum`.
