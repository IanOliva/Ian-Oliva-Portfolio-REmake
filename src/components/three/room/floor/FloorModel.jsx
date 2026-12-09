import { useGLTF } from "@react-three/drei";
import floorModel from "@/assets/models/floor.glb";
import { useShadowModel } from "../../hooks/useShadowModel";

const FloorModel = () => {
  // El piso solo recibe sombras: no proyecta ninguna.
  const scene = useShadowModel(floorModel, { castShadow: false });

  return (
    <primitive
      object={scene}
      scale={[2.5, 1.8, 1]}
      position={[-5, 0, -6]}
      rotation={[Math.PI / 2, 0, 0]}
    />
  );
};

useGLTF.preload(floorModel);

export default FloorModel;
