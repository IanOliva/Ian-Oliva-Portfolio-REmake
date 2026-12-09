import { useGLTF } from "@react-three/drei";
import telephoneModel from "@/assets/models/telephone.glb";
import { useShadowModel } from "../../hooks/useShadowModel";

const TelephoneModel = () => {
  const scene = useShadowModel(telephoneModel);

  return <primitive object={scene} scale={0.15} rotation={[1.5, 0, 1.5]} />;
};

useGLTF.preload(telephoneModel);

export default TelephoneModel;
