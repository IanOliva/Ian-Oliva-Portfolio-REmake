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

// --- Fundidos --------------------------------------------------------------------------
//
// Con setInterval (no requestAnimationFrame): rAF se detiene en pestanas en segundo plano y
// un fundido de salida quedaria colgado con el sonido a medio volumen.

const FADE_TICK_MS = 40;

// elemento -> id del intervalo del fundido en curso
const fades = new Map();

const cancelFade = (element) => {
  const timer = fades.get(element);

  if (timer !== undefined) {
    clearInterval(timer);
    fades.delete(element);
  }
};

const fadeVolume = (element, to, ms, onDone) => {
  cancelFade(element);

  const from = element.volume;
  const startedAt = Date.now();

  const timer = setInterval(() => {
    const progress = Math.min(1, (Date.now() - startedAt) / ms);

    element.volume = clamp01(from + (to - from) * progress);

    if (progress >= 1) {
      cancelFade(element);
      onDone?.();
    }
  }, FADE_TICK_MS);

  fades.set(element, timer);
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
 *
 * @param {string} id
 * @param {{ volume?: number, fadeIn?: number }} [options]
 *   volume  reemplaza el volumen final (0-1)
 *   fadeIn  milisegundos de fundido de entrada (por defecto, el del catalogo)
 * @returns {Promise<boolean>} false solo si el navegador no dejo reproducir (por ejemplo
 *   autoplay bloqueado): ver playWhenAllowed. Nunca rechaza.
 */
export const playSound = (id, options = {}) => {
  const sound = SOUNDS[id];

  if (!sound) {
    warnUnknown(id);
    return Promise.resolve(true);
  }

  // Sonido sintetizado: lo reproduce su propio componente.
  if (!sound.src) return Promise.resolve(true);

  // Silenciado: los efectos cortos no se disparan. Los largos (musica o en bucle) si
  // arrancan, en mute, para que al reactivar el sonido sigan por donde iban.
  const isLong = Boolean(sound.loop) || sound.channel === "music";

  if (muted && !isLong) return Promise.resolve(true);

  try {
    const base = getBaseElement(id, sound);
    const isBusy = !base.paused && !base.ended;
    const element = sound.overlap && isBusy ? base.cloneNode() : base;

    // Un fundido de salida pendiente pausaria este mismo elemento: se cancela.
    cancelFade(element);

    const volume = clamp01(options.volume ?? getVolume(id));
    const fadeIn = options.fadeIn ?? sound.fadeIn ?? 0;

    element.loop = Boolean(sound.loop);
    element.muted = muted;
    element.volume = fadeIn > 0 ? 0 : volume;

    if (element === base) {
      element.currentTime = 0;
    } else {
      element.addEventListener("ended", () => untrack(id, element), {
        once: true,
      });
    }

    track(id, element);

    return Promise.resolve(element.play())
      .then(() => {
        if (fadeIn > 0) fadeVolume(element, volume, fadeIn);

        return true;
      })
      .catch(() => {
        // Autoplay bloqueado o archivo no disponible: el sonido es un adorno.
        untrack(id, element);

        return false;
      });
  } catch {
    return Promise.resolve(false);
  }
};

/**
 * Reproduce un sonido apenas el navegador lo permita. Si el autoplay esta bloqueado (nadie
 * interactuo todavia con la pagina), reintenta en el primer clic, toque o tecla.
 *
 * @returns {() => void} cancela el intento (por ejemplo al desmontar el componente)
 */
export const playWhenAllowed = (id, options = {}) => {
  let cancelled = false;
  let removeListeners = () => {};

  playSound(id, options).then((started) => {
    if (cancelled || started || typeof window === "undefined") return;

    const retry = () => {
      removeListeners();

      if (!cancelled) playSound(id, options);
    };

    const events = ["pointerdown", "keydown"];

    events.forEach((name) => window.addEventListener(name, retry));
    removeListeners = () =>
      events.forEach((name) => window.removeEventListener(name, retry));
  });

  return () => {
    cancelled = true;
    removeListeners();
  };
};

/**
 * Detiene un sonido (todas sus reproducciones) y lo deja al principio.
 * @param {{ fadeOut?: number }} [options]  fadeOut: milisegundos de fundido de salida
 *   (por defecto, el del catalogo)
 */
export const stopSound = (id, options = {}) => {
  const elements = playing.get(id);

  if (!elements) return;

  const fadeOut = options.fadeOut ?? SOUNDS[id]?.fadeOut ?? 0;

  playing.delete(id);

  elements.forEach((element) => {
    const finish = () => {
      try {
        element.pause();
        element.currentTime = 0;
      } catch {
        // El elemento ya no es valido: nada que detener.
      }
    };

    if (fadeOut > 0 && !element.paused) {
      fadeVolume(element, 0, fadeOut, finish);
    } else {
      cancelFade(element);
      finish();
    }
  });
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
