import { useRef } from "react";
import { useGLTF } from "@react-three/drei";
import lampModel from "@/assets/models/ceilingLamp.glb";
import { usePortfolio } from "@/context/PortfolioContext";
import { useQuality } from "@/context/useQuality";
import { useShadowModel } from "../../hooks/useShadowModel";
import { useHorrorFlicker } from "../../hooks/useHorrorFlicker";
import LampHum from "../../audio/LampHum";

const LAMP_INTENSITY = 3.5;

const CeilingLamp = ({ position = [0, 0, 0] }) => {
  const scene = useShadowModel(lampModel);
  const lightRef = useRef();
  const { activeSection } = usePortfolio();
  const { settings } = useQuality();

  // La luz falla de a ratos, salvo mientras el visitante lee una seccion.
  useHorrorFlicker(lightRef, {
    base: LAMP_INTENSITY,
    enabled: !activeSection,
  });

  return (
    <group position={position}>
      {/* Modelo de la lampara */}
      <primitive object={scene} scale={1} />

      {/* Zumbido electrico: baja y se corta junto con la luz */}
      <LampHum lightRef={lightRef} baseIntensity={LAMP_INTENSITY} />

      {/* Luz que sale de la lampara */}
      <pointLight
        ref={lightRef}
        position={[0, -0.4, 0]}
        intensity={LAMP_INTENSITY}
        distance={10}
        decay={2}
        color="#fff1d0"
        castShadow={settings.shadows}
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-near={0.3}
        shadow-camera-far={10}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
    </group>
  );
};

useGLTF.preload(lampModel);

export default CeilingLamp;
