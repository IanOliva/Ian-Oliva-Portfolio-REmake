import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { AudioListener } from "three";
import { usePortfolio } from "@/context/PortfolioContext";
import { AudioListenerContext } from "./AudioListenerContext";

/**
 * Un unico "oido" para toda la escena, pegado a la camara: asi el sonido posicional
 * (PositionalAudio) se oye segun donde este la camara y hacia donde mira.
 *
 * Tambien se ocupa de las reglas del navegador:
 * - El AudioContext nace suspendido hasta que hay un gesto del visitante: se reanuda con
 *   el primer click / tecla.
 * - Se suspende cuando la pestana no esta visible (no gasta CPU ni suena de fondo).
 * - El volumen maestro sigue el boton de sonido (soundOn).
 */
const AudioProvider = ({ children }) => {
  const { camera } = useThree();
  const { soundOn } = usePortfolio();

  const listener = useMemo(() => new AudioListener(), []);

  useEffect(() => {
    camera.add(listener);

    return () => {
      camera.remove(listener);
    };
  }, [camera, listener]);

  useEffect(() => {
    listener.setMasterVolume(soundOn ? 1 : 0);
  }, [listener, soundOn]);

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
