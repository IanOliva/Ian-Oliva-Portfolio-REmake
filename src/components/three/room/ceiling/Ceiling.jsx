import { DoubleSide } from "three";

import ceilingTexture from "@/assets/textures/ceiling_texture.webp";
import { useTiledTexture } from "../../hooks/useTiledTexture";

const Ceiling = ({
  position = [0, 5, 0],
  rotation = [Math.PI / 2, 0, 0],
  size = [10, 10],
}) => {
  const texture = useTiledTexture(ceilingTexture, 1, 2);

  return (
    <mesh position={position} rotation={rotation} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial map={texture} side={DoubleSide} />
    </mesh>
  );
};

export default Ceiling;
