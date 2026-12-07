import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils } from "three";
import { usePortfolio } from "@/context/PortfolioContext";

const AMBIENT_INTENSITY = 0.3;
const FRONT_INTENSITY = 1.2;

// Con la linterna encendida el cuarto queda a media luz (fraccion de la intensidad normal).
// Es el numero para ajustar cuanta oscuridad se quiere: 1 = sin cambio, 0 = negro total.
const FLASHLIGHT_DIM = 0.4;
const DIM_SPEED = 3;

const RoomLights = () => {
  const ambientRef = useRef();
  const frontRef = useRef();
  const dim = useRef(1);

  const { flashlightOn } = usePortfolio();

  useFrame((_, delta) => {
    dim.current = MathUtils.damp(
      dim.current,
      flashlightOn ? FLASHLIGHT_DIM : 1,
      DIM_SPEED,
      Math.min(delta, 0.1),
    );

    if (ambientRef.current) {
      ambientRef.current.intensity = AMBIENT_INTENSITY * dim.current;
    }

    if (frontRef.current) {
      frontRef.current.intensity = FRONT_INTENSITY * dim.current;
    }
  });

  return (
    <>
      {/* Iluminacion ambiental */}
      <ambientLight ref={ambientRef} intensity={AMBIENT_INTENSITY} />

      {/* Luz frontal suave */}
      <pointLight
        ref={frontRef}
        position={[0, 3, 4]}
        intensity={FRONT_INTENSITY}
        distance={10}
        decay={2}
      />

      {/*
        Relleno sobre el pizarron. Casi coincide con BoardLight (que es quien proyecta
        la sombra), asi que aca no se calcula un segundo shadow map.
      */}
      <spotLight
        position={[3.5, 4.5, -1]}
        intensity={8}
        distance={8}
        angle={0.45}
        penumbra={0.6}
        decay={2}
        color="#fff4df"
      />
    </>
  );
};

export default RoomLights;
