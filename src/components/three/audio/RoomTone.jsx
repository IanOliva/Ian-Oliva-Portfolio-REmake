import { useEffect } from "react";
import { getVolume } from "@/audio/soundManager";
import { useAudioListener } from "./useAudioListener";

// El volumen vive en audio/catalog.js (ROOM_TONE_VOLUME).
const NOISE_SECONDS = 8;
const LOWPASS_HZ = 180;
const EDGE_FADE_SAMPLES = 4096;

// Ruido marron (graves, tipo "aire de cuarto cerrado"), generado una vez en memoria.
// Los bordes del buffer se funden a cero para que el loop no haga "clic".
const createBrownNoise = (context) => {
  const length = Math.floor(context.sampleRate * NOISE_SECONDS);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);

  let last = 0;

  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;

    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }

  for (let i = 0; i < EDGE_FADE_SAMPLES; i += 1) {
    const gain = i / EDGE_FADE_SAMPLES;

    data[i] *= gain;
    data[length - 1 - i] *= gain;
  }

  return buffer;
};

/**
 * Tono de fondo constante, no posicional: el "silencio" incomodo del cuarto.
 * No usa archivos de audio: se sintetiza con Web Audio.
 */
const RoomTone = () => {
  const listener = useAudioListener();

  useEffect(() => {
    const context = listener.context;

    const source = context.createBufferSource();
    source.buffer = createBrownNoise(context);
    source.loop = true;

    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = LOWPASS_HZ;

    const gain = context.createGain();
    gain.gain.value = getVolume("roomTone");

    source.connect(lowpass).connect(gain).connect(listener.getInput());
    source.start();

    return () => {
      source.stop();
      source.disconnect();
      lowpass.disconnect();
      gain.disconnect();
    };
  }, [listener]);

  return null;
};

export default RoomTone;
