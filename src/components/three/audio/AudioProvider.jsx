import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { AudioListener } from "three";
import { useSoundMuted } from "@/audio/useSound";
import { AudioListenerContext } from "./AudioListenerContext";

/**
 * Un unico "oido" para toda la escena, pegado a la camara: asi el sonido posicional
 * (PositionalAudio) se oye segun donde este la camara y hacia donde mira.
 *
 * Tambien se ocupa de las reglas del navegador:
 * - El AudioContext nace suspendido hasta que hay un gesto del visitante: se reanuda con
 *   el primer click / tecla.
 * - Se suspende cuando la pestana no esta visible (no gasta CPU ni suena de fondo).
 * - El volumen maestro sigue el silencio global (audio/soundManager).
 */
const AudioProvider = ({ children }) => {
  const { camera } = useThree();
  const muted = useSoundMuted();

  const listener = useMemo(() => new AudioListener(), []);

  useEffect(() => {
    camera.add(listener);

    return () => {
      camera.remove(listener);
    };
  }, [camera, listener]);

  useEffect(() => {
    listener.setMasterVolume(muted ? 0 : 1);
  }, [listener, muted]);

  useEffect(() => {
    const context = listener.context;

    const resume = () => {
      if (context.state === "suspended" && !document.hidden) {
        context.resume().catch(() => {
          // Sin gesto todavia: se reintenta en la proxima interaccion.
        });
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (context.state === "running") context.suspend().catch(() => {});
      } else {
        resume();
      }
    };

    resume();

    window.addEventListener("pointerdown", resume);
    window.addEventListener("keydown", resume);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [listener]);

  return (
    <AudioListenerContext.Provider value={listener}>
      {children}
    </AudioListenerContext.Provider>
  );
};

export default AudioProvider;
