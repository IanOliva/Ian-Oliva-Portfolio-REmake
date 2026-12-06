import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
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


const PortfolioScene = () => {
  return (
    <>
    <div className="fixed inset-0 h-full w-full bg-black">
      <Canvas shadows
        camera={{
          position: [0, 1.6, 7],
          fov: 55,
          near: 0.1,
          far: 100,
        }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: false,
        }}
      >
        <color attach="background" args={["#050505"]} />

        {/* Niebla densa del mismo color que el fondo: los rincones se pierden en la oscuridad. */}
        <fogExp2 attach="fog" args={["#050505", 0.04]} />

        <Suspense fallback={null}>
          <CameraController />
          <Room />
        </Suspense>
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