import { CHANNEL_VOLUME, MASTER_VOLUME, SOUNDS } from "./catalog";

/**
 * Gestor central de sonidos de la app (HTMLAudioElement).
 *
 * - Un solo lugar para mute, volumenes y manejo de errores: los componentes solo llaman
 *   playSound("id") y no conocen archivos ni volumenes.
 * - El silencio es global y se recuerda entre visitas.
 * - Es un modulo (no un componente): funciona igual en el Home y en la escena 3D.
 * - Los sonidos son adornos: si el navegador bloquea el audio o falla la carga, nunca
 *   se lanza un error ni se frena la interfaz.
 */

const STORAGE_KEY = "portfolio-sound";

const clamp01 = (value) => Math.min(1, Math.max(0, value));

const loadMuted = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "off";
  } catch {
    return false;
  }
};

let muted = loadMuted();

const subscribers = new Set();

// id -> elemento base (se reutiliza para no volver a pedir el archivo).
const baseElements = new Map();

// id -> elementos sonando ahora (la base y/o clones de `overlap`).
const playing = new Map();

const warnUnknown = (id) => {
  if (import.meta.env?.DEV) {
    console.warn(`[sound] "${id}" no existe en audio/catalog.js`);
  }
};

const track = (id, element) => {
  if (!playing.has(id)) playing.set(id, new Set());

  playing.get(id).add(element);
};

const untrack = (id, element) => {
  playing.get(id)?.delete(element);
};

/** Volumen final (0-1) de un sonido: general x canal x propio. */
export const getVolume = (id) => {
  const sound = SOUNDS[id];

  if (!sound) {
    warnUnknown(id);
    return 0;
  }

  return clamp01(
    MASTER_VOLUME * (CHANNEL_VOLUME[sound.channel] ?? 1) * sound.volume,
  );
};

const getBaseElement = (id, sound) => {
  let element = baseElements.get(id);

  if (!element) {
    element = new Audio(sound.src);
    element.preload = "auto";

    // Avisa (solo en desarrollo) cuando falta el archivo, para no buscar el error a ciegas.
    element.addEventListener(
      "error",
      () => {
        if (import.meta.env?.DEV) {
          console.warn(
            `[sound] No se pudo cargar "${sound.src}" (id "${id}"). Falta el archivo en public/?`,
          );
        }
      },
      { once: true },
    );

    baseElements.set(id, element);
  }

  return element;
};

/** Pide el archivo con anticipacion para que el primer clic no tenga demora. */
export const preloadSounds = (ids) => {
  ids.forEach((id) => {
    const sound = SOUNDS[id];

    if (!sound?.src) return;

    try {
      getBaseElement(id, sound);
    } catch {
      // Precargar es opcional.
    }
  });
};

/**
 * Reproduce un sonido del catalogo.
 * @param {string} id
 * @param {{ volume?: number }} [options]  volume reemplaza el volumen final (0-1)
 */
export const playSound = (id, options = {}) => {
  const sound = SOUNDS[id];

  if (!sound) {
    warnUnknown(id);
    return;
  }

  // Sonido sintetizado: lo reproduce su propio componente.
  if (!sound.src) return;

  // Silenciado: los efectos no se disparan; la musica si arranca (en mute) para que al
  // reactivar el sonido siga por donde iba, en vez de quedar sin empezar.
  if (muted && sound.channel !== "music") return;

  try {
    const base = getBaseElement(id, sound);
    const isBusy = !base.paused && !base.ended;
    const element = sound.overlap && isBusy ? base.cloneNode() : base;

    element.loop = Boolean(sound.loop);
    element.volume = clamp01(options.volume ?? getVolume(id));
    element.muted = muted;

    if (element === base) {
      element.currentTime = 0;
    } else {
      element.addEventListener("ended", () => untrack(id, element), {
        once: true,
      });
    }

    track(id, element);

    Promise.resolve(element.play()).catch(() => {
      // Autoplay bloqueado o archivo no disponible: el sonido es un adorno.
      untrack(id, element);
    });
  } catch {
    // Ver nota anterior.
  }
};

/** Detiene un sonido (todas sus reproducciones) y lo deja al principio. */
export const stopSound = (id) => {
  playing.get(id)?.forEach((element) => {
    try {
      element.pause();
      element.currentTime = 0;
    } catch {
      // El elemento ya no es valido: nada que detener.
    }
  });

  playing.delete(id);
};

// --- Silencio global ------------------------------------------------------------------

export const isMuted = () => muted;

export const setMuted = (next) => {
  if (next === muted) return;

  muted = next;

  playing.forEach((elements) => {
    elements.forEach((element) => {
      element.muted = muted;
    });
  });

  try {
    localStorage.setItem(STORAGE_KEY, muted ? "off" : "on");
  } catch {
    // Sin almacenamiento la eleccion vale solo para esta visita.
  }

  subscribers.forEach((notify) => notify());
};

export const toggleMuted = () => setMuted(!muted);

/** Para useSyncExternalStore: avisa cuando cambia el silencio. */
export const subscribeMuted = (callback) => {
  subscribers.add(callback);

  return () => subscribers.delete(callback);
};
