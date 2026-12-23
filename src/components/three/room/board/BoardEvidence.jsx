import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";

// Filtrado anisotropico: el pizarron se ve en angulo y, sin esto, el texto de las polaroids
// (los anos) se ve borroso. three lo limita a lo que soporte la GPU.
const sharpen = (texture) => {
  texture.anisotropy = 8;
};

// Resaltado al examinar: la foto se aclara (un color por encima de 1 multiplica el mapa) y
// se despega un poco del corcho.
const NORMAL_COLOR = new THREE.Color(1, 1, 1);
const HIGHLIGHT_COLOR = new THREE.Color(1.6, 1.6, 1.6);
const LIFT_SCALE = 0.07;
const LIFT_Z = 0.03;
const LIFT_SPEED = 12; // 1/segundo

/**
 * Foto o documento pegado en el pizarron.
 *
 * Si recibe `onInspect`, se vuelve examinable: pasar el cursor la resalta y avisa, y salir del
 * cursor llama a `onRelease`. El clic (o toque) hace lo mismo salvo que haya `onSelect`, que lo
 * reemplaza (por ejemplo para abrir una seccion). Sin `onInspect` no reacciona a nada,
 * asi no compite con el resaltado general del pizarron.
 */
const BoardEvidence = ({
  image,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = [0.8, 1],
  highlighted = false,
  onInspect,
  onSelect,
  onRelease,
}) => {
  const texture = useTexture(image, sharpen);

  const liftRef = useRef(null);
  const lift = useRef(0);

  useFrame((_, delta) => {
    const target = highlighted ? 1 : 0;

    // Ya asentado: el frame queda libre.
    if (lift.current === target) return;

    lift.current = THREE.MathUtils.damp(
      lift.current,
      target,
      LIFT_SPEED,
      Math.min(delta, 0.1),
    );

    if (Math.abs(lift.current - target) < 0.001) lift.current = target;

    const group = liftRef.current;

    if (!group) return;

    group.scale.setScalar(1 + LIFT_SCALE * lift.current);
    group.position.z = LIFT_Z * lift.current;
  });

  const handlers = onInspect
    ? {
        onPointerOver: (event) => {
          event.stopPropagation();
          onInspect();
        },
        onPointerOut: (event) => {
          event.stopPropagation();
          onRelease?.();
        },
        // Clic o toque: en pantallas tactiles no existe el hover.
        onClick: (event) => {
          event.stopPropagation();
          (onSelect ?? onInspect)();
        },
      }
    : {};

  return (
    <group position={position} rotation={rotation}>
      <group ref={liftRef}>
        {/* Papel */}
        <mesh castShadow receiveShadow {...handlers}>
          <planeGeometry args={size} />
          <meshStandardMaterial
            map={texture}
            color={highlighted ? HIGHLIGHT_COLOR : NORMAL_COLOR}
            roughness={0.9}
            side={THREE.DoubleSide}
            transparent={true}
            alphaTest={0.5}
          />
        </mesh>
      </group>
    </group>
  );
};

export default BoardEvidence;
