import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const randomBetween = (min, max) => min + Math.random() * (max - min);

/**
 * Parpadeo de luz de survival horror sobre una luz de three.
 *
 * - "respiracion": oscilacion suave permanente (+-2%), como una bombilla vieja.
 * - "evento": cada tanto la luz falla unos instantes (cortes rapidos e irregulares).
 *
 * Accesibilidad: con prefers-reduced-motion solo queda la respiracion suave, y los
 * eventos se pausan cuando `enabled` es false (por ejemplo mientras se lee una seccion).
 * Los destellos fuertes pueden afectar a personas fotosensibles.
 *
 * @param {React.RefObject} lightRef  ref de la luz (usa .intensity)
 * @param {object} options
 * @param {number|(() => number)} options.base  intensidad base. Si es funcion se lee en
 *                                             cada frame (util para sumar un fundido)
 * @param {boolean} [options.enabled=true]    permite eventos de falla
 * @param {[number, number]} [options.gap]    segundos entre eventos
 * @param {[number, number]} [options.duration] duracion de cada evento
 * @param {number} [options.floor=0.06]       fraccion de intensidad durante un corte
 */
export const useHorrorFlicker = (
  lightRef,
  {
    base,
    enabled = true,
    gap = [7, 18],
    duration = [0.25, 0.9],
    floor = 0.06,
  },
) => {
  const reduced = useRef(prefersReducedMotion());
  const nextEvent = useRef(randomBetween(...gap));
  const eventEnd = useRef(0);

  useFrame(({ clock }) => {
    const light = lightRef.current;

    if (!light) return;

    const t = clock.elapsedTime;

    let multiplier = 1 + Math.sin(t * 2) * 0.023;

    if (enabled && !reduced.current) {
      if (t >= nextEvent.current && t >= eventEnd.current) {
        eventEnd.current = t + randomBetween(...duration);
        nextEvent.current = eventEnd.current + randomBetween(...gap);
      }

      if (t < eventEnd.current) {
        // Producto de dos senos de frecuencia distinta: cortes irregulares, no periodicos.
        const noise = Math.sin(t * 61) * Math.sin(t * 37.3);

        multiplier *= noise > 0.15 ? 1 : floor;
      }
    }

    const baseIntensity = typeof base === "function" ? base() : base;

    light.intensity = baseIntensity * multiplier;
  });
};
