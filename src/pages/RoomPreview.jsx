import PortfolioScene from "@/components/three/PortfolioScene";
import { PortfolioProvider } from "@/context/PortfolioContext";
import { LanguageProvider }  from "@/context/LanguageProvider";
import { QualityProvider } from "@/context/QualityProvider";

const RoomPreview = () => {
  return (
    <LanguageProvider>
      <QualityProvider>
        <PortfolioProvider>
          <PortfolioScene />
        </PortfolioProvider>
      </QualityProvider>
    </LanguageProvider>
  );
};

export default RoomPreview;
