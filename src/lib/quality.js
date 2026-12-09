// Niveles de calidad de la escena 3D. Cada preset agrupa todo lo que cuesta GPU,
// para que los componentes pregunten "¿hay sombras?" y no "¿es un celular?".
export const QUALITY_LEVELS = ["high", "low"];

export const QUALITY_PRESETS = {
  high: {
    // Techo de devicePixelRatio. El PerformanceMonitor puede bajar de aca, nunca subir.
    maxDpr: 1.5,
    // Luces con sombra (la lampara de techo y el foco del pizarron).
    shadows: true,
    // Efectos de post-procesado (grano, bloom...). Se agregan en commits siguientes.
    postprocessing: true,
    // Particulas de polvo en suspension.
    dustCount: 300,
  },
  low: {
    maxDpr: 1,
    shadows: false,
    postprocessing: false,
    dustCount: 80,
  },
};

export const DEFAULT_QUALITY = "high";

// Heuristica conservadora: solo se arranca en "low" cuando hay una senal clara de
// equipo limitado. Si el equipo no rinde, el PerformanceMonitor lo baja despues.
export const detectInitialQuality = () => {
  if (typeof window === "undefined") return DEFAULT_QUALITY;

  const isTouchFirst = window.matchMedia?.("(pointer: coarse)").matches;
  const lowCores = (navigator.hardwareConcurrency ?? 8) <= 2;
  const lowMemory = (navigator.deviceMemory ?? 8) <= 2;

  return isTouchFirst || lowCores || lowMemory ? "low" : DEFAULT_QUALITY;
};
