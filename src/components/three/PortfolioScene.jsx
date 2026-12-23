import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import Room from "./Room";
import CameraController from "./CameraController";
import AudioProvider from "./audio/AudioProvider";
import InteractionPrompt from "../ui/InteractionPrompt";
import { RoomNavbar } from "@/components/ui/RoomNavbar";
import TargetCursor from "@/components/misc/TargetCursor";
import InspectionBar from "../ui/InspectionBar";
import IntroScreen from "../sections/IntroScreen";
import SectionModal from "../ui/SectionModal";
import ExplorationProgress from "../ui/ExplorationProgress";
import NarratorMessage from "../ui/NarratorMessage";
import EndingOverlay from "../ui/EndingOverlay";
import Vignette from "../ui/Vignette";
import { useQuality } from "@/context/useQuality";
import { useFlashlightShortcut } from "@/hooks/useFlashlightShortcut";
import { playWhenAllowed, preloadSounds, stopSound } from "@/audio/soundManager";
import { getObjectSoundIds } from "@/audio/objectSounds";

// El post-procesado se descarga aparte: en calidad baja ni siquiera se pide al servidor.
const PostEffects = lazy(() => import("./PostEffects"));


// Resolucion adaptativa: el techo lo pone el preset de calidad (settings.maxDpr) y el
// PerformanceMonitor la baja a DPR_MIN cuando la escena no sostiene los fps.
const DPR_MAX = 1.5;
const DPR_MIN = 1;

// Cuantas bajadas seguidas de rendimiento se toleran antes de pasar a calidad baja.
const DECLINES_BEFORE_LOW_QUALITY = 2;

const PortfolioScene = () => {
  const { settings, reportLowPerformance } = useQuality();

  // F enciende/apaga la linterna. Va aca (siempre montado) y no en el panel de ajustes.
  useFlashlightShortcut();
  const [adaptiveDpr, setAdaptiveDpr] = useState(DPR_MAX);
  const declines = useRef(0);

  const dpr = Math.min(adaptiveDpr, settings.maxDpr);

  // El ambiente arranca cuando el visitante pulsa "Continuar" en la intro (ese clic ya es un
  // gesto, asi que el navegador lo deja sonar) y se apaga con fundido al salir de la sala.
  const cancelAmbient = useRef(null);

  const startAmbient = () => {
    cancelAmbient.current = playWhenAllowed("ambient");
  };

  useEffect(
    () => () => {
      cancelAmbient.current?.();
      stopSound("ambient");
    },
    [],
  );

  // Pide los sonidos de la sala con anticipacion: el primer clic no tiene demora.
  useEffect(() => {
    preloadSounds(["uiClick", ...getObjectSoundIds()]);
  }, []);

  return (
    <>
    <div className="fixed inset-0 h-full w-full bg-black">
      {/* La camara arranca en la misma pose que usa CameraController: evita un frame con otra vista. */}
      <Canvas
        shadows
        camera={{
          position: [-4, 4.5, 4.5],
          fov: 55,
          near: 0.1,
          far: 40,
        }}
        dpr={dpr}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
      >
        <color attach="background" args={["#050505"]} />

        {/* Niebla densa del mismo color que el fondo: los rincones se pierden en la oscuridad. */}
        <fogExp2 attach="fog" args={["#050505", 0.04]} />

        <PerformanceMonitor
          flipflops={3}
          onIncline={() => {
            declines.current = 0;
            setAdaptiveDpr(DPR_MAX);
          }}
          onDecline={() => {
            declines.current += 1;
            setAdaptiveDpr(DPR_MIN);

            if (declines.current >= DECLINES_BEFORE_LOW_QUALITY) {
              reportLowPerformance();
            }
          }}
          onFallback={() => {
            setAdaptiveDpr(DPR_MIN);
            reportLowPerformance();
          }}
        >
          <Suspense fallback={null}>
            <AudioProvider>
              <CameraController />
              <Room />
            </AudioProvider>
          </Suspense>

          {settings.postprocessing && (
            <Suspense fallback={null}>
              <PostEffects />
            </Suspense>
          )}
        </PerformanceMonitor>
      </Canvas>

      <Vignette />

       {/* UI HTML por encima del Canvas */}
      <IntroScreen onContinue={startAmbient} />
      <RoomNavbar />
      <InteractionPrompt />
      <ExplorationProgress />
      <NarratorMessage />
      <InspectionBar />
      <SectionModal />
      <EndingOverlay />
    </div>
      <TargetCursor spinDuration={10} hideDefaultCursor={true} />
      </>
  );
};

export default PortfolioScene;