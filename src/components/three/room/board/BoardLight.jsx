import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { useQuality } from "@/context/useQuality";

const BoardLight = () => {
  const lightRef = useRef();
  const targetRef = useRef();

  const { scene } = useThree();
  const { settings } = useQuality();

  useEffect(() => {
    if (!lightRef.current || !targetRef.current) return;

    lightRef.current.target = targetRef.current;

    scene.add(targetRef.current);

    return () => {
      scene.remove(targetRef.current);
    };
  }, [scene]);

  return (
    <>
      <spotLight
        ref={lightRef}
        position={[2.8, 4.3, -1]}
        intensity={8}
        distance={8}
        angle={0.45}
        penumbra={0.6}
        decay={2}
        color="#fff5e1"
        castShadow={settings.shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      <object3D
        ref={targetRef}
        position={[4.7, 2.8, -1]}
      />
    </>
  );
};

export default BoardLight;