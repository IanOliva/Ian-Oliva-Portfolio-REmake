import { Vector3 } from "three";

// Apertura (radianes) del cono de la linterna. La comparten el SpotLight y el polvo, para
// que las particulas se iluminen exactamente donde llega el haz.
export const FLASHLIGHT_ANGLE = 0.32;

/**
 * Estado de la linterna que se actualiza en cada frame para que otros efectos lo lean
 * (hoy, el polvo). Es un objeto mutable y no estado de React a proposito: cambia 60 veces
 * por segundo y re-renderizar por eso seria carisimo.
 *
 *   position   donde esta la linterna (mundo)
 *   direction  hacia donde apunta (unitario)
 *   strength   0 = apagada, 1 = intensidad plena (incluye el fundido y las fallas)
 */
export const flashlightState = {
  position: new Vector3(),
  direction: new Vector3(0, 0, -1),
  strength: 0,
};
