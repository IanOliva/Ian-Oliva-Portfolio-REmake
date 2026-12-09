import { DoubleSide } from "three";

import wallTexture from "@/assets/textures/wall_texture.webp";
import { useTiledTexture } from "../../hooks/useTiledTexture";

const Wall = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = [10, 5],
}) => {
  const texture = useTiledTexture(wallTexture, 4, 2);

  return (
    <mesh position={position} rotation={rotation} receiveShadow>
      <planeGeometry args={size} />
      {/* DoubleSide: la pared derecha y la de cierre apuntan hacia afuera. */}
      <meshStandardMaterial map={texture} side={DoubleSide} />
    </mesh>
  );
};

export default Wall;
