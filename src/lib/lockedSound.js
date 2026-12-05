// Sonido de una puerta trabada: reproduce el archivo de public/sounds.
const LOCKED_SOUND_SRC = "/sounds/door-locked.mp3";
const LOCKED_SOUND_VOLUME = 0.3;

let lockedAudio = null;

export const playLockedSound = () => {
  try {
    if (!lockedAudio) {
      lockedAudio = new Audio(LOCKED_SOUND_SRC);
      lockedAudio.volume = LOCKED_SOUND_VOLUME;
    }

    lockedAudio.currentTime = 0;

    Promise.resolve(lockedAudio.play()).catch(() => {
      // El sonido es un adorno: si el navegador lo bloquea, el texto alcanza.
    });
  } catch {
    // Ver nota en el bloque anterior.
  }
};