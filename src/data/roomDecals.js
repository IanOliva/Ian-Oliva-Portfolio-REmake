/**
 * DECALS DE LA SALA (manchas y suciedad)
 *
 * Cada decal se apoya sobre una superficie y se ubica con coordenadas de esa superficie:
 *
 *   backWall   pared del fondo      at: [x, y]   x de -5 a 5,  y de 0 a 5
 *   rightWall  pared derecha        at: [z, y]   z de -5 a 5,  y de 0 a 5  (pizarron, telefono, puerta)
 *   leftWall   pared izquierda      at: [z, y]
 *   floor      piso                 at: [x, z]
 *
 * Campos:
 *   texture  damp | streaks | blotch | dried   (ver scripts/generate-decals.py)
 *   at       posicion sobre la superficie (ver arriba)
 *   size     [ancho, alto] en metros
 *   spin     giro en radianes dentro de la superficie (variar evita que se repitan)
 *   opacity  0-1
 *
 * Para sumar uno: agregar una entrada. Para otra mancha: generar otra textura y registrarla
 * en components/three/room/decals/RoomDecals.jsx.
 */
export const ROOM_DECALS = [
  // --- Pared del fondo (se ve de frente desde la camara) ---
  { id: "back-damp-left", texture: "damp", surface: "backWall", at: [-2.3, 3.85], size: [3.6, 2.6], opacity: 0.85 },
  { id: "back-damp-right", texture: "damp", surface: "backWall", at: [3.4, 4.1], size: [2.6, 1.8], opacity: 0.6, spin: Math.PI },
  { id: "back-streaks", texture: "streaks", surface: "backWall", at: [0.3, 3.1], size: [1.8, 2.6], opacity: 0.75 },

  // --- Pared derecha (pizarron en z=-1, telefono en z=2, puerta en z=3.5) ---
  { id: "right-damp-back", texture: "damp", surface: "rightWall", at: [-3.4, 4.0], size: [3.2, 2.2], opacity: 0.8 },
  { id: "right-streaks", texture: "streaks", surface: "rightWall", at: [0.5, 3.3], size: [1.6, 2.4], opacity: 0.7 },

  // --- Pared izquierda ---
  { id: "left-damp", texture: "damp", surface: "leftWall", at: [-0.5, 3.7], size: [4, 2.8], opacity: 0.75 },

  // --- Piso ---
  { id: "floor-blotch-center", texture: "blotch", surface: "floor", at: [-1.3, 0.9], size: [2.3, 2.3], opacity: 0.8, spin: 0.7 },
  { id: "floor-blotch-cabinet", texture: "blotch", surface: "floor", at: [-3.3, -3.1], size: [1.7, 1.7], opacity: 0.7, spin: 2.4 },
  // Rastro seco que va del centro hacia la puerta (x=5, z=3.5).
  { id: "floor-dried-trail-a", texture: "dried", surface: "floor", at: [1.9, 1.9], size: [2.2, 2.2], opacity: 0.85, spin: 0.35 },
  { id: "floor-dried-trail-b", texture: "dried", surface: "floor", at: [3.6, 2.9], size: [1.5, 1.5], opacity: 0.8, spin: 0.2 },
];
