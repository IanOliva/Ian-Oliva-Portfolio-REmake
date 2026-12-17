import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/useLanguage";
import { useSound } from "@/audio/useSound";

// Silencia o reactiva TODO el sonido de la app (efectos, musica y ambiente).
const SoundToggle = () => {
  const { muted, toggleMuted } = useSound();
  const { t } = useLanguage();

  return (
    <button
      type="button"
      aria-pressed={!muted}
      aria-label={t("sound.toggle")}
      onClick={toggleMuted}
      className={cn(
        "cursor-target border border-red-900/60 bg-black/80 px-3 py-2 font-mono text-xs uppercase backdrop-blur-sm transition",
        "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-500",
        !muted ? "bg-red-950/60 text-white" : "text-red-500 hover:text-white",
      )}
    >
      {t("sound.label")}
    </button>
  );
};

export default SoundToggle;
