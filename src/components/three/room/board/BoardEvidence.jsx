import * as THREE from "three";
import { useTexture } from "@react-three/drei";

// Filtrado anisotropico: el pizarron se ve en angulo y, sin esto, el texto de las polaroids
// (los anos) se ve borroso. three lo limita a lo que soporte la GPU.
const sharpen = (texture) => {
  texture.anisotropy = 8;
};

const BoardEvidence = ({
  image,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = [0.8, 1],
}) => {
  const texture = useTexture(image, sharpen);

  return (
    <group position={position} rotation={rotation}>
      {/* Papel */}
      <mesh castShadow receiveShadow>
        <planeGeometry args={size} />
        <meshStandardMaterial
          map={texture}
          roughness={0.9}
          side={THREE.DoubleSide}
          transparent={true}
          alphaTest={0.5}
        />
      </mesh>
    </group>
  );
};

export default BoardEvidence;