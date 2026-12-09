import { useTexture } from "@react-three/drei";
import { ROOM_DECALS } from "@/data/roomDecals";

import damp from "@/assets/textures/decals/damp.webp";
import streaks from "@/assets/textures/decals/streaks.webp";
import blotch from "@/assets/textures/decals/blotch.webp";
import dried from "@/assets/textures/decals/dried.webp";

const TEXTURES = { damp, streaks, blotch, dried };

// El decal flota apenas delante de la superficie para no pelear con ella (z-fighting).
const SURFACE_OFFSET = 0.012;

// La losa del piso mide 0.061 m de alto (el piso visible esta en y = 0.061): si el decal
// se pusiera en y = 0 quedaria enterrado.
const FLOOR_Y = 0.07;

// Cada superficie traduce las coordenadas `at` del decal a posicion y rotacion 3D.
// La rotacion apunta la normal del plano hacia el interior de la sala.
const SURFACES = {
  backWall: {
    position: ([a, b]) => [a, b, -5 + SURFACE_OFFSET],
    rotation: [0, 0, 0],
  },
  rightWall: {
    position: ([a, b]) => [5 - SURFACE_OFFSET, b, a],
    rotation: [0, -Math.PI / 2, 0],
  },
  leftWall: {
    position: ([a, b]) => [-5 + SURFACE_OFFSET, b, a],
    rotation: [0, Math.PI / 2, 0],
  },
  floor: {
    position: ([a, b]) => [a, FLOOR_Y, b],
    rotation: [-Math.PI / 2, 0, 0],
  },
};

const Decal = ({ decal, texture }) => {
  const surface = SURFACES[decal.surface];

  if (!surface) return null;

  const [rx, ry, rz] = surface.rotation;

  return (
    <mesh
      position={surface.position(decal.at)}
      // `spin` gira el decal dentro de su superficie (eje Z local del plano).
      rotation={[rx, ry, rz + (decal.spin ?? 0)]}
      receiveShadow
      renderOrder={1}
    >
      <planeGeometry args={decal.size} />
      <meshStandardMaterial
        map={texture}
        transparent
        opacity={decal.opacity ?? 1}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-2}
        roughness={1}
        metalness={0}
      />
    </mesh>
  );
};

/**
 * Manchas y suciedad sobre paredes y piso. Son planos con textura (sin DecalGeometry): una
 * malla por mancha, sin geometria extra. La lista vive en data/roomDecals.js.
 */
const RoomDecals = () => {
  const textures = useTexture(TEXTURES);

  return (
    <group>
      {ROOM_DECALS.map((decal) => (
        <Decal key={decal.id} decal={decal} texture={textures[decal.texture]} />
      ))}
    </group>
  );
};

export default RoomDecals;
