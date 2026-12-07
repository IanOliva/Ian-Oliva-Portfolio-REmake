import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/useLanguage";
import { useQuality } from "@/context/useQuality";
import { QUALITY_LEVELS } from "@/lib/quality";

// Selector Alta / Baja. Mismo lenguaje visual que LanguageSelector.
const QualityToggle = () => {
  const { quality, setQuality } = useQuality();
  const { t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t("quality.label")}
      className="flex items-center border border-red-900/60 bg-black/80 font-mono text-xs backdrop-blur-sm"
    >
      <span className="px-3 py-2 uppercase text-neutral-400">
        {t("quality.label")}
      </span>

      {QUALITY_LEVELS.map((level) => (
        <button
          key={level}
          type="button"
          aria-pressed={quality === level}
          onClick={() => setQuality(level)}
          className={cn(
            "cursor-target px-3 py-2 uppercase transition",
            "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-500",
            quality === level
              ? "bg-red-950/60 text-white"
              : "text-red-500 hover:text-white",
          )}
        >
          {t(`quality.${level}`)}
        </button>
      ))}
    </div>
  );
};

export default QualityToggle;
