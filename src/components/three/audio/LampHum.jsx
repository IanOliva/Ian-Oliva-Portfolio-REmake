import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { PositionalAudio } from "three";
import { getVolume } from "@/audio/soundManager";
import { useAudioListener } from "./useAudioListener";

// Perillas de ajuste.
// El volumen base vive en audio/catalog.js (LAMP_HUM_VOLUME).
const MAINS_HZ = 100; // la red de 50 Hz (Argentina) zumba al doble de la frecuencia
const LOWPASS_HZ = 700;
const REF_DISTANCE = 1.5; // hasta aca no atenua; despues baja con la distancia
const ROLLOFF = 1.4;
const MAX_LEVEL_RATIO = 1.3;
const GAIN_SMOOTHING = 0.015; // segundos

/**
 * Zumbido electrico de la lampara, posicional (se oye mas fuerte cuando la camara esta
 * cerca) y sincronizado con la luz: cuando la lampara parpadea o se corta, el zumbido
 * baja con ella. Se sintetiza con Web Audio (sin archivos).
 *
 * Va como hijo del grupo de la lampara, asi hereda su posicion.
 *
 * @param {React.RefObject} lightRef  ref de la luz cuya intensidad se sigue
 * @param {number} baseIntensity      intensidad nominal de esa luz
 */
const LampHum = ({ lightRef, baseIntensity }) => {
  const listener = useAudioListener();
  const outputRef = useRef(null);

  const audio = useMemo(() => new PositionalAudio(listener), [listener]);

  useEffect(() => {
    const context = listener.context;

    const output = context.createGain();
    output.gain.value = 0;

    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = LOWPASS_HZ;

    // Diente de sierra (buzz) + una octava arriba apenas desafinada (batido sutil).
    const buzz = context.createOscillator();
    buzz.type = "sawtooth";
    buzz.frequency.value = MAINS_HZ;

    const overtone = context.createOscillator();
    overtone.type = "sine";
    overtone.frequency.value = MAINS_HZ * 2 + 1.3;

    const overtoneGain = context.createGain();
    overtoneGain.gain.value = 0.5;

    buzz.connect(filter);
    overtone.connect(overtoneGain).connect(filter);
    filter.connect(output);

    buzz.start();
    overtone.start();

    audio.setNodeSource(output);
    audio.setRefDistance(REF_DISTANCE);
    audio.setRolloffFactor(ROLLOFF);

    outputRef.current = output;

    return () => {
      outputRef.current = null;
      buzz.stop();
      overtone.stop();
      audio.disconnect();
      output.disconnect();
    };
  }, [audio, listener]);

  useFrame(() => {
    const light = lightRef.current;
    const output = outputRef.current;

    if (!light || !output) return;

    const ratio = Math.min(MAX_LEVEL_RATIO, light.intensity / baseIntensity);

    output.gain.setTargetAtTime(
      getVolume("lampHum") * ratio,
      listener.context.currentTime,
      GAIN_SMOOTHING,
    );
  });

  return <primitive object={audio} />;
};

export default LampHum;
