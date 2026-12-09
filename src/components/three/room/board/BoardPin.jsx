import { useGLTF } from "@react-three/drei";
import boardPinModel from "@/assets/models/board_pin.glb";
import { useShadowModel } from "../../hooks/useShadowModel";

const BoardPin = ({
  position = [0, 0, 0],
  rotation = [1, 0, 0],
  scale = 6,
}) => {
  // El mismo .glb se monta varias veces (una por chinche): hace falta un clon por
  // instancia. Antes se clonaba en cada render y los props castShadow/receiveShadow
  // del <primitive> no llegaban a las mallas hijas.
  const clonedScene = useShadowModel(boardPinModel, { clone: true });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={clonedScene} />
    </group>
  );
};

// Precarga el modelo 3D para evitar parpadeos al montarse
useGLTF.preload(boardPinModel);

export default BoardPin;
