import InteractiveObject from "../../interactables/InteractableObject";
import { usePortfolio } from "@/context/PortfolioContext";
import DoorModel from "./DoorModel";
import { FINAL_SECTION } from "@/data/exploration";

const Door = () => {
  const { navigateToObject } = usePortfolio();

  return (
    <InteractiveObject
      id={FINAL_SECTION}
      position={[4.95, 0, 3.5]}
      hitbox={[2, 4, 0.8]}
      onInteract={() => navigateToObject(FINAL_SECTION)}
    >
    <DoorModel />
    </InteractiveObject>
  );
};

export default Door;