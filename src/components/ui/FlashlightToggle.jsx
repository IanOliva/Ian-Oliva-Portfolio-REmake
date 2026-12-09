import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/useLanguage";
import { usePortfolio } from "@/context/PortfolioContext";

const SHORTCUT_KEY = "f";

// No robar la tecla mientras el visitante escribe (por ejemplo en el formulario de contacto).
const isTypingTarget = (target) =>
  target instanceof Element &&
  Boolean(target.closest("input, textarea, select, [contenteditable='true']"));

const FlashlightToggle = () => {
  const { flashlightOn, toggleFlashlight } = usePortfolio();
  const { t } = useLanguage();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key.toLowerCase() !== SHORTCUT_KEY) return;
      if (isTypingTarget(event.target)) return;

      toggleFlashlight();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleFlashlight]);

  return (
    <button
      type="button"
      aria-pressed={flashlightOn}
      aria-keyshortcuts="F"
      aria-label={t("flashlight.toggle")}
      onClick={toggleFlashlight}
      className={cn(
        "cursor-target flex items-center gap-2 border border-red-900/60 bg-black/80 px-3 py-2 font-mono text-xs uppercase backdrop-blur-sm transition",
        "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-500",
        flashlightOn
          ? "bg-red-950/60 text-white"
          : "text-red-500 hover:text-white",
      )}
    >
      {t("flashlight.label")}
      <kbd className="border border-current px-1 text-[10px] leading-4">F</kbd>
    </button>
  );
};

export default FlashlightToggle;
