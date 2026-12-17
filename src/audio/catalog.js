/**
 * CATALOGO DE SONIDOS
 *
 * Para agregar un sonido nuevo:
 *   1. Poner el archivo en public/sounds/ (o, si es sintetizado, omitir `src`).
 *   2. Declarar su constante de volumen abajo.
 *   3. Agregar una entrada en SOUNDS.
 *   4. Usarlo con playSound("miSonido") desde cualquier lado.
 *
 * Volumen final de un sonido = MASTER_VOLUME x CHANNEL_VOLUME[canal] x volumen propio.
 * Todos los valores van de 0 (silencio) a 1 (maximo).
 */

// --- Volumen general y por canal ---------------------------------------------------

export const MASTER_VOLUME = 1;

export const CHANNEL_VOLUME = {
  ui: 1, // clics e interfaz
  sfx: 1, // efectos del mundo (puertas, objetos)
  music: 1, // bandas sonoras
  ambient: 1, // sonido ambiente continuo de la escena 3D
};

// --- Volumen propio de cada sonido -------------------------------------------------

export const UI_CLICK_VOLUME = 0.1;
export const THEME_GLITCH_VOLUME = 1.0;
export const DOOR_LOCKED_VOLUME = 0.3;
export const SOUNDTRACK_VOLUME = 0.05; // sitio clasico (/classic)
// Pantalla de bienvenida de la sala (public/sounds/intro.mp3): suena hasta pulsar Continuar.
export const INTRO_VOLUME = 0.3;
// Sala 3D (public/sounds/ambient.mp3): bucle de fondo que arranca al pulsar Continuar.
export const AMBIENT_VOLUME = 0.25;
// Sonido de cada objeto de la sala al interactuar (ver audio/objectSounds.js).
export const COMPUTER_INTERACT_VOLUME = 0.5;
export const BOARD_INTERACT_VOLUME = 0.5;
export const CABINET_INTERACT_VOLUME = 0.5;
export const PHONE_INTERACT_VOLUME = 0.5;
export const DOOR_OPEN_VOLUME = 0.5;

export const ROOM_TONE_VOLUME = 1; // afinado a oido (antes 0.22)
export const LAMP_HUM_VOLUME = 0.1; // afinado a oido (antes 0.5)

// --- Definiciones ------------------------------------------------------------------
//
//   src      archivo en public/. Si falta, es un sonido sintetizado con Web Audio
//            (se reproduce desde su propio componente; aca solo vive su volumen).
//   channel  uno de CHANNEL_VOLUME.
//   volume   volumen propio (constante de arriba).
//   loop     true para repetirse hasta que se llame stopSound().
//   overlap  true para permitir varias reproducciones simultaneas (clics rapidos).
//   fadeIn / fadeOut  milisegundos de fundido al empezar / al detener con stopSound().
//            Para sonidos largos: un corte seco al cambiar de pantalla se oye mal.

export const SOUNDS = {
  uiClick: {
    src: "/sounds/inventory.mp3",
    channel: "ui",
    volume: UI_CLICK_VOLUME,
  },
  themeGlitch: {
    src: "/sounds/glitch.mp3",
    channel: "ui",
    volume: THEME_GLITCH_VOLUME,
  },
  doorLocked: {
    src: "/sounds/door-locked.mp3",
    channel: "sfx",
    volume: DOOR_LOCKED_VOLUME,
  },
  soundtrack: {
    src: "/sounds/soundtrack.mp3",
    channel: "music",
    volume: SOUNDTRACK_VOLUME,
  },
  intro: {
    src: "/sounds/intro.mp3",
    channel: "music",
    volume: INTRO_VOLUME,
    fadeIn: 800,
    fadeOut: 800,
  },
  ambient: {
    src: "/sounds/ambient.mp3",
    channel: "ambient",
    volume: AMBIENT_VOLUME,
    loop: true,
    fadeIn: 2500,
    fadeOut: 1500,
  },

  // Objetos de la sala. Los archivos van en public/sounds/objects/ (ver docs/AUDIO.md).
  // Mientras un archivo no exista, el objeto simplemente no suena.
  computerInteract: {
    src: "/sounds/objects/computer.mp3",
    channel: "sfx",
    volume: COMPUTER_INTERACT_VOLUME,
  },
  boardInteract: {
    src: "/sounds/objects/board.mp3",
    channel: "sfx",
    volume: BOARD_INTERACT_VOLUME,
  },
  cabinetInteract: {
    src: "/sounds/objects/cabinet.mp3",
    channel: "sfx",
    volume: CABINET_INTERACT_VOLUME,
  },
  phoneInteract: {
    src: "/sounds/objects/phone.mp3",
    channel: "sfx",
    volume: PHONE_INTERACT_VOLUME,
  },
  doorOpen: {
    src: "/sounds/objects/door-open.mp3",
    channel: "sfx",
    volume: DOOR_OPEN_VOLUME,
  },

  // Sintetizados (Web Audio): sin archivo.
  roomTone: { channel: "ambient", volume: ROOM_TONE_VOLUME },
  lampHum: { channel: "ambient", volume: LAMP_HUM_VOLUME },
};
