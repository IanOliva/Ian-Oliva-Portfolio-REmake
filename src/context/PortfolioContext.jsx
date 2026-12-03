import { createContext, useContext, useEffect, useState } from "react";
import { REQUIRED_SECTIONS } from "@/data/exploration";

const PortfolioContext = createContext(null);

const VISITED_STORAGE_KEY = "portfolio-visited-sections";

// El progreso dura lo que dura la visita: sobrevive a recargar la página,
// pero se reinicia en una visita nueva.
const loadVisitedSections = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(VISITED_STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export const PortfolioProvider = ({ children }) => {
  const [hoveredObject, setHoveredObject] = useState(null);

  const [activeSection, setActiveSection] = useState(null);

  const [cameraTarget, setCameraTarget] = useState(null);

  const [isCameraMoving, setIsCameraMoving] = useState(false);

  const [isReturning, setIsReturning] = useState(false);

  const [visitedSections, setVisitedSections] = useState(loadVisitedSections);

  useEffect(() => {
    try {
      sessionStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(visitedSections));
    } catch {
      // El almacenamiento puede no estar disponible; el progreso sigue en memoria.
    }
  }, [visitedSections]);

  const markVisited = (section) => {
    setVisitedSections((current) =>
      current.includes(section) ? current : [...current, section],
    );
  };

  const explorationProgress = {
    count: REQUIRED_SECTIONS.filter((id) => visitedSections.includes(id)).length,
    total: REQUIRED_SECTIONS.length,
  };
  explorationProgress.isComplete =
    explorationProgress.count === explorationProgress.total;

  const openSection = (section) => {
    setActiveSection(section);
    markVisited(section);
  };

  const closeSection = () => {
    setActiveSection(null);
    setIsReturning(true);
  };

  const navigateToObject = (section) => {
    // Se ignora el pedido si ya hay un viaje en curso o una sección abierta.
    if (isCameraMoving || isReturning || activeSection) return;

    setCameraTarget({
      section,
    });

    setIsCameraMoving(true);
  };

  const finishCameraMovement = () => {
    if (cameraTarget?.section) {
      setActiveSection(cameraTarget.section);
      markVisited(cameraTarget.section);
    }

    setIsCameraMoving(false);
    setCameraTarget(null);
  };

  return (
    <PortfolioContext.Provider
      value={{
        hoveredObject,
        setHoveredObject,

        activeSection,
        openSection,
        closeSection,

        cameraTarget,
        isCameraMoving,
        navigateToObject,
        finishCameraMovement,

        isReturning,
        setIsReturning,

        visitedSections,
        explorationProgress,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);

  if (!context) {
    throw new Error("usePortfolio must be used inside PortfolioProvider");
  }

  return context;
};