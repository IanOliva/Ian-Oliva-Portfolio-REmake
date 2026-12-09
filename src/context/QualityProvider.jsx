import { useCallback, useMemo, useState } from "react";
import { QualityContext } from "./QualityContext";
import {
  QUALITY_LEVELS,
  QUALITY_PRESETS,
  detectInitialQuality,
} from "@/lib/quality";

const STORAGE_KEY = "portfolio-quality";

// null = el visitante nunca eligio: manda la deteccion automatica.
const loadSavedChoice = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return QUALITY_LEVELS.includes(saved) ? saved : null;
  } catch {
    return null;
  }
};

export const QualityProvider = ({ children }) => {
  const [userChoice, setUserChoice] = useState(loadSavedChoice);
  const [autoQuality, setAutoQuality] = useState(detectInitialQuality);

  // La eleccion explicita del visitante siempre gana sobre la automatica.
  const quality = userChoice ?? autoQuality;

  const setQuality = useCallback((level) => {
    if (!QUALITY_LEVELS.includes(level)) return;

    setUserChoice(level);

    try {
      localStorage.setItem(STORAGE_KEY, level);
    } catch {
      // Sin almacenamiento la eleccion vale solo para esta visita.
    }
  }, []);

  // El monitor de rendimiento avisa que la escena no sostiene los fps.
  // Solo baja la calidad (nunca la sube) y solo si el visitante no eligio una.
  const reportLowPerformance = useCallback(() => {
    setAutoQuality("low");
  }, []);

  const value = useMemo(
    () => ({
      quality,
      settings: QUALITY_PRESETS[quality],
      isAuto: userChoice === null,
      setQuality,
      reportLowPerformance,
    }),
    [quality, userChoice, setQuality, reportLowPerformance],
  );

  return (
    <QualityContext.Provider value={value}>{children}</QualityContext.Provider>
  );
};
