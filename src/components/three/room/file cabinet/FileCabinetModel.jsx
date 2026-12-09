import { useGLTF } from "@react-three/drei";
import fileCabinetModel from "@/assets/models/file_cabinet.glb";
import { useShadowModel } from "../../hooks/useShadowModel";

const FileCabinetModel = () => {
  const scene = useShadowModel(fileCabinetModel);

  return <primitive object={scene} scale={2} rotation={[0, 0, 0]} />;
};

useGLTF.preload(fileCabinetModel);

export default FileCabinetModel;
