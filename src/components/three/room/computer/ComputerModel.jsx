import { useGLTF } from "@react-three/drei";
import pcModel from "@/assets/models/pc.glb";
import { useShadowModel } from "../../hooks/useShadowModel";

const ComputerModel = () => {
  const scene = useShadowModel(pcModel);

  return <primitive object={scene} scale={2} rotation={[0, -1.5, 0]} />;
};

useGLTF.preload(pcModel);

export default ComputerModel;
