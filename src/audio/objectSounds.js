import { playSound } from "./soundManager";

/**
 * SONIDO DE CADA OBJETO DE LA SALA
 *
 * Mapa  id del objeto -> evento -> id de sonido (de audio/catalog.js).
 * El id del objeto es el mismo que usa el resto de la app (data/exploration.js):
 *
 *   hero     computadora       about   pizarron
 *   projects archivero         contact telefono
 *   ending   puerta
 *
 * Eventos disponibles hoy:
 *   interact  el visitante interactua y el objeto se abre / se enfoca
 *   locked    el objeto esta bloqueado y no se abre (hoy solo la puerta)
 *
 * Para sumar un evento nuevo (hover, close...) agregarlo aca y llamar a
 * playObjectSound(id, "evento") donde ocurra. Si un objeto no tiene un evento, no suena.
 */
export const OBJECT_SOUNDS = {
  hero: { interact: "computerInteract" },
  about: { interact: "boardInteract" },
  projects: { interact: "cabinetInteract" },
  contact: { interact: "phoneInteract" },
  ending: { interact: "doorOpen", locked: "doorLocked" },
};

/** Reproduce el sonido que le corresponde a un objeto para un evento. */
export const playObjectSound = (objectId, event = "interact") => {
  const soundId = OBJECT_SOUNDS[objectId]?.[event];

  if (soundId) playSound(soundId);
};

/** Todos los ids de sonido de objetos (para precargarlos). */
export const getObjectSoundIds = () => [
  ...new Set(Object.values(OBJECT_SOUNDS).flatMap(Object.values)),
];
