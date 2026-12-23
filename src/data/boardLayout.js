/**
 * LAYOUT DEL PIZARRON (linea de tiempo en formato "tablero de investigacion")
 *
 * Coordenadas en el plano del pizarron, en metros, con el origen en su centro:
 *   x  hacia la derecha (de -2.1 a 2.1)     y  hacia arriba (de -1.4 a 1.5)
 * El corcho completo mide ~4.35 x 3 m. `z` es la altura sobre el corcho.
 *
 * Para sumar una foto:   agregar una entrada a BOARD_ITEMS (y su imagen en Board.jsx).
 * Para sumar un hilo:    agregar { from, to } a BOARD_STRINGS con los ids de dos items.
 * Para mover algo:       cambiar `at`. Las chinches y los hilos lo siguen solos.
 *
 *   image   nombre de la imagen (se resuelve en Board.jsx)
 *   at      [x, y] del centro de la foto
 *   z       altura sobre el corcho (las que se superponen necesitan z distintos)
 *   height  alto en metros
 *   aspect  ancho / alto de la IMAGEN (si se cambia el archivo, actualizarlo)
 *   tilt    giro en radianes: las fotos pegadas a mano nunca quedan derechas
 *   opens   (opcional) seccion que se abre al hacer clic, en vez de solo comentarlo
 */
export const BOARD_ITEMS = [
  { id: "ian", image: "ian", at: [0, 0], z: 0.05, height: 0.7, aspect: 0.75, tilt: 0 },
  { id: "map", image: "map", at: [-1.55, 0.75], z: 0.02, height: 0.95, aspect: 0.75, tilt: -0.08 },
  { id: "cudi", image: "cudi", at: [-0.4, 0.98], z: 0.02, height: 0.72, aspect: 0.86, tilt: 0.08 },
  { id: "utn", image: "utn", at: [1.2, 0.8], z: 0.02, height: 0.72, aspect: 0.9, tilt: -0.06 },
  { id: "jala", image: "jala", at: [1.45, -0.6], z: 0.02, height: 0.72, aspect: 0.91, tilt: 0.07 },
  // El expediente de "Sobre mi": colgado del retrato; al hacer clic abre esa seccion.
  { id: "dossier", image: "dossier", at: [-1.45, -0.55], z: 0.02, height: 0.85, aspect: 0.77, tilt: -0.04, opens: "about" },
];

/**
 * Hilos entre fotos. Cada extremo se clava en un borde de la foto (`anchor`: top, bottom,
 * left o right; por defecto top) con su propia chinche. Elegir el borde que mira hacia la
 * otra foto evita que el hilo cruce una imagen de punta a punta.
 *
 * Dos hilos pueden compartir chinche (el mapa tiene una sola en su borde derecho, y el
 * retrato una en el izquierdo, de donde salen el hilo al mapa y el hilo al expediente).
 *
 * Cuenta la historia en orden: Ian -> el mapa (donde empezo todo) -> CUDI 2021 -> UTN 2024
 * -> Jalasoft 2026, y de ahi vuelve a Ian. `sag` (opcional) regula cuanto cuelga el hilo.
 */
export const BOARD_STRINGS = [
  { from: "ian", fromAnchor: "left", to: "map", toAnchor: "right" },
  { from: "ian", fromAnchor: "left", to: "dossier", toAnchor: "right", sag: 0.08 },
  { from: "map", fromAnchor: "right", to: "cudi", toAnchor: "left" },
  { from: "cudi", fromAnchor: "right", to: "utn", toAnchor: "left", sag: 0.05 },
  { from: "utn", fromAnchor: "bottom", to: "jala", toAnchor: "top", sag: 0.04 },
  { from: "jala", fromAnchor: "left", to: "ian", toAnchor: "right", sag: 0.1 },
];

// La chinche clava la foto cerca de su borde y sobresale un poco del papel.
export const PIN_INSET = 0.07;
export const PIN_LIFT = 0.05;

const byId = new Map(BOARD_ITEMS.map((item) => [item.id, item]));

export const getItem = (id) => byId.get(id);

/** Tamano [ancho, alto] de un item, segun el alto y la proporcion de su imagen. */
export const getItemSize = (item) => [item.height * item.aspect, item.height];

// Desplazamiento del borde elegido, respecto del centro de la foto sin inclinar.
const anchorOffset = (item, anchor) => {
  const [w, h] = getItemSize(item);

  switch (anchor) {
    case "bottom":
      return [0, -(h / 2 - PIN_INSET)];
    case "left":
      return [-(w / 2 - PIN_INSET), 0];
    case "right":
      return [w / 2 - PIN_INSET, 0];
    case "top":
    default:
      return [0, h / 2 - PIN_INSET];
  }
};

/** Centro de la chinche en un borde de la foto, siguiendo la inclinacion de la foto. */
export const getPinPosition = (item, anchor = "top") => {
  const [ox, oy] = anchorOffset(item, anchor);
  const cos = Math.cos(item.tilt);
  const sin = Math.sin(item.tilt);

  return [
    item.at[0] + ox * cos - oy * sin,
    item.at[1] + ox * sin + oy * cos,
    item.z + PIN_LIFT,
  ];
};

const requireItem = (id, string) => {
  const item = byId.get(id);

  if (!item) {
    throw new Error(`boardLayout: el hilo ${string.from} -> ${string.to} usa "${id}", que no existe`);
  }

  return item;
};

/** Hilos con sus extremos ya resueltos (se calcula una sola vez: las props quedan estables). */
export const resolveStrings = () =>
  BOARD_STRINGS.map((string) => {
    const a = requireItem(string.from, string);
    const b = requireItem(string.to, string);

    return {
      key: `${string.from}.${string.fromAnchor ?? "top"}-${string.to}.${string.toAnchor ?? "top"}`,
      start: getPinPosition(a, string.fromAnchor),
      end: getPinPosition(b, string.toAnchor),
      sag: string.sag,
    };
  });

/** Una chinche por cada extremo de hilo (sin repetir si dos hilos comparten borde). */
export const resolvePins = () => {
  const pins = new Map();

  BOARD_STRINGS.forEach((string) => {
    [
      [string.from, string.fromAnchor ?? "top"],
      [string.to, string.toAnchor ?? "top"],
    ].forEach(([id, anchor]) => {
      const key = `${id}.${anchor}`;

      if (!pins.has(key)) {
        pins.set(key, { key, position: getPinPosition(requireItem(id, string), anchor) });
      }
    });
  });

  return [...pins.values()];
};
