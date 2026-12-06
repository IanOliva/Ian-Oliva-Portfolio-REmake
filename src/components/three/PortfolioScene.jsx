import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Suspense, useState } from "react";
import Room from "./Room";
import CameraController from "./CameraController";
import InteractionPrompt from "../ui/InteractionPrompt";
import { RoomNavbar } from "@/components/ui/RoomNavbar";
import TargetCursor from "@/components/misc/TargetCursor";
import LanguageSelector from "@/components/ui/LanguageSelector";
import LoadingScreen from "../ui/LoadingScreen";
import SectionModal from "../ui/SectionModal";
import ExplorationProgress from "../ui/ExplorationProgress";
import NarratorMessage from "../ui/NarratorMessage";
import EndingOverlay from "../ui/EndingOverlay";
import Vignette from "../ui/Vignette";


// Resolucion de render: 1.5 como techo (antes 2) y baja a 1 si el monitor de
// rendimiento detecta que la escena no sostiene los fps.
const DPR_HIGH = 1.5;
const DPR_LOW = 1;

const PortfolioScene = () => {
  const [dpr, setDpr] = useState(DPR_HIGH);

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
          onIncline={() => setDpr(DPR_HIGH)}
          onDecline={() => setDpr(DPR_LOW)}
          onFallback={() => setDpr(DPR_LOW)}
        >
          <Suspense fallback={null}>
            <CameraController />
            <Room />
          </Suspense>
        </PerformanceMonitor>
      </Canvas>

      <Vignette />

       {/* UI HTML por encima del Canvas */}
      <LoadingScreen />
      <RoomNavbar />
      <LanguageSelector />
      <InteractionPrompt />
      <ExplorationProgress />
      <NarratorMessage />
      <SectionModal />
      <EndingOverlay />
    </div>
      <TargetCursor spinDuration={10} hideDefaultCursor={true} />
      </>
  );
};

export default PortfolioScene;