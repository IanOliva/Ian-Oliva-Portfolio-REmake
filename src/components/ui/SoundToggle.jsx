import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/useLanguage";
import { usePortfolio } from "@/context/PortfolioContext";

// Activa o silencia el sonido ambiente de la escena (zumbido y tono de fondo).
const SoundToggle = () => {
  const { soundOn, toggleSound } = usePortfolio();
  const { t } = useLanguage();

  return (
    <button
      type="button"
      aria-pressed={soundOn}
      aria-label={t("sound.toggle")}
      onClick={toggleSound}
      className={cn(
        "cursor-target border border-red-900/60 bg-black/80 px-3 py-2 font-mono text-xs uppercase backdrop-blur-sm transition",
        "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-500",
        soundOn ? "bg-red-950/60 text-white" : "text-red-500 hover:text-white",
      )}
    >
      {t("sound.label")}
    </button>
  );
};

export default SoundToggle;
