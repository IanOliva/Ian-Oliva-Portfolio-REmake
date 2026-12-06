import { useGLTF } from "@react-three/drei";
import boardModel from "@/assets/models/board.glb";
import { useShadowModel } from "../../hooks/useShadowModel";

const BoardModel = () => {
  const scene = useShadowModel(boardModel);

  return <primitive object={scene} scale={2.9} />;
};

useGLTF.preload(boardModel);

export default BoardModel;
