import { useContext } from "react";
import { QualityContext } from "./QualityContext";

export const useQuality = () => {
  const context = useContext(QualityContext);

  if (!context) {
    throw new Error("useQuality must be used inside QualityProvider");
  }

  return context;
};
