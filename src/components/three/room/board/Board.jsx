import InteractiveObject from "../../interactables/InteractableObject";
import { usePortfolio } from "@/context/PortfolioContext";
import { useTexture } from "@react-three/drei";

import BoardModel from "./BoardModel";
import BoardLine from "./BoardLine";
import BoardPin from "./BoardPin";
import BoardEvidence from "./BoardEvidence";
import { getInspection } from "@/data/inspection";
import {
  BOARD_ITEMS,
  getItemSize,
  resolvePins,
  resolveStrings,
} from "@/data/boardLayout";

import ianPhoto from "@/assets/textures/ian-pic.webp";
import argentinaMap from "@/assets/textures/arg_map.webp";
import cudiPolaroid from "@/assets/textures/board/cudi_polaroid.webp";
import utnPolaroid from "@/assets/textures/board/utn_polaroid.webp";
import jalaPolaroid from "@/assets/textures/board/jala_polaroid.webp";
import dossierImage from "@/assets/textures/board/dossier.webp";

// Nombre de imagen (el de data/boardLayout.js) -> archivo.
const IMAGES = {
  ian: ianPhoto,
  map: argentinaMap,
  cudi: cudiPolaroid,
  utn: utnPolaroid,
  jala: jalaPolaroid,
  dossier: dossierImage,
};

// id de cada foto -> frase del personaje al examinarla (data/inspection.js).
const NARRATIONS = Object.fromEntries(
  getInspection("about").items.map(({ id, narration }) => [id, narration]),
);

// Hilos y chinches resueltos una sola vez al cargar el modulo: sus props quedan estables.
const STRINGS = resolveStrings();
const PINS = resolvePins();

Object.values(IMAGES).forEach((url) => useTexture.preload(url));

const Board = () => {
  const {
    navigateToObject,
    openSection,
    inspectedObject,
    inspectFocus,
    inspect,
    releaseInspect,
  } = usePortfolio();

  // Con la camara enfrente (sin modal), cada foto se puede examinar.
  const isInspecting = inspectedObject === "about";

  return (
    <InteractiveObject
      id="about"
      position={[4.85, 2.8, -1]}
      rotation={[0, -Math.PI / 2, 0]}
      hitbox={[4.2, 2.9, 0.3]}
      onInteract={() => navigateToObject("about")}
    >
      <BoardModel />

      {/* Fotos y documentos */}
      {BOARD_ITEMS.map((item) => (
        <BoardEvidence
          key={item.id}
          image={IMAGES[item.image]}
          position={[item.at[0], item.at[1], item.z]}
          rotation={[0, 0, item.tilt]}
          size={getItemSize(item)}
          highlighted={isInspecting && inspectFocus === item.id}
          onInspect={
            isInspecting ? () => inspect(item.id, NARRATIONS[item.id]) : undefined
          }
          onSelect={item.opens ? () => openSection(item.opens) : undefined}
          onRelease={() => releaseInspect(item.id)}
        />
      ))}

      {/* Hilos: se dibujan de chinche a chinche */}
      {STRINGS.map(({ key, start, end, sag }) => (
        <BoardLine key={key} start={start} end={end} sag={sag} />
      ))}

      {/* Una chinche en cada extremo de hilo */}
      {PINS.map(({ key, position }) => (
        <BoardPin key={key} position={position} />
      ))}
    </InteractiveObject>
  );
};

export default Board;
