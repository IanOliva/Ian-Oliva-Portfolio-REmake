import { useGLTF } from "@react-three/drei";
import doorModel from "@/assets/models/door.glb";
import { useShadowModel } from "../../hooks/useShadowModel";

const DoorModel = () => {
  const scene = useShadowModel(doorModel);

  return <primitive object={scene} scale={1.6} rotation={[0, 1.57, 0]} />;
};

useGLTF.preload(doorModel);

export default DoorModel;
