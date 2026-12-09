import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { usePortfolio } from "@/context/PortfolioContext";

const HOVER_EMISSIVE_COLOR = "#555454";
const HOVER_BASE_INTENSITY = 0.08;
const HOVER_FLASH_INTENSITY = 0.35;

// Velocidades de suavizado (1/segundo). Equivalen a los factores por frame que
// se usaban antes (0.08 y 0.15 a 60 fps) pero no dependen de la tasa de refresco.
const FLASH_DECAY_HOVERED = 5;
const FLASH_DECAY_IDLE = 10;

const InteractiveObject = ({
  children,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  id,
  onInteract,
  hitbox = [1, 1, 1],
}) => {
  const { hoveredObject, setHoveredObject, inspectedObject } = usePortfolio();

  // Mientras se inspecciona un objeto, ninguno reacciona al cursor: el hitbox de este
  // objeto taparia a los elementos que se estan examinando (y el aviso "[Clic] ..." mentiria).
  const isInert = Boolean(inspectedObject);

  const isHovered = hoveredObject?.id === id;

  const visualRef = useRef();
  const materialsRef = useRef([]);
  const flashRef = useRef(0);
  const appliedRef = useRef(0);

  const handlePointerOver = (event) => {
    event.stopPropagation();

    // Evita un re-render del provider por cada pointermove sobre el mismo objeto.
    setHoveredObject((current) => (current?.id === id ? current : { id }));
  };

  const handlePointerOut = (event) => {
    event.stopPropagation();

    setHoveredObject((current) => (current?.id === id ? null : current));
  };

  const handleClick = (event) => {
    event.stopPropagation();

    onInteract?.();
  };

  // Los materiales se juntan una sola vez por hover (no en cada frame).
  useEffect(() => {
    if (!isHovered || !visualRef.current) return;

    const found = new Set();

    visualRef.current.traverse((object) => {
      if (!object.isMesh || !object.material) return;

      const list = Array.isArray(object.material)
        ? object.material
        : [object.material];

      list.forEach((material) => {
        if (material.emissive) found.add(material);
      });
    });

    found.forEach((material) => material.emissive.set(HOVER_EMISSIVE_COLOR));

    materialsRef.current = [...found];

    // Flash inicial al entrar.
    flashRef.current = 1;
  }, [isHovered]);

  useFrame((_, delta) => {
    const materials = materialsRef.current;

    if (materials.length === 0) return;

    const decay = isHovered ? FLASH_DECAY_HOVERED : FLASH_DECAY_IDLE;

    flashRef.current -= flashRef.current * (1 - Math.exp(-decay * delta));

    const intensity = isHovered
      ? HOVER_BASE_INTENSITY + flashRef.current * HOVER_FLASH_INTENSITY
      : flashRef.current * HOVER_FLASH_INTENSITY;

    // Sin cambios visibles: no se toca ningun material.
    if (Math.abs(intensity - appliedRef.current) < 0.0005 && isHovered) return;

    // Ya se apago del todo: se deja en 0 y el frame queda libre hasta el proximo hover.
    const settled = !isHovered && intensity < 0.002;
    const value = settled ? 0 : intensity;

    if (value !== appliedRef.current) {
      materials.forEach((material) => {
        material.emissiveIntensity = value;
      });
      appliedRef.current = value;
    }

    if (settled) materialsRef.current = [];
  });

  const handlers = isInert
    ? {}
    : {
        onPointerOver: handlePointerOver,
        onPointerOut: handlePointerOut,
        onClick: handleClick,
      };

  return (
    <group position={position} rotation={rotation}>
      {/* Modelo visual */}
      <group ref={visualRef} {...handlers}>
        {children}
      </group>

      {/* Hitbox invisible (no existe mientras se inspecciona) */}
      {!isInert && (
        <mesh visible={false} {...handlers}>
          <boxGeometry args={hitbox} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}
    </group>
  );
};

export default InteractiveObject;
