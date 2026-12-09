import { cn } from "@/lib/utils";
import { usePortfolio } from "@/context/PortfolioContext";
import { useLanguage } from "@/context/useLanguage";
import { FINAL_SECTION } from "@/data/exploration";

// Indicador de progreso flotante en esquina, sin caja sólida:
// tipografía de máquina de escribir, segmentos minimalistas y sombra
// marcada para leerse sobre el escenario 3D.
const ExplorationProgress = () => {
  const { explorationProgress, navigateToObject, isBusy } = usePortfolio();
  const { t } = useLanguage();

  const { count, total, isComplete } = explorationProgress;

  return (
    <div className="pointer-events-none fixed bottom-6 left-6 z-50 max-w-xs font-typewriter [text-shadow:0_2px_3px_rgba(0,0,0,0.95),0_0_12px_rgba(0,0,0,0.85)]">
      {/* Contador de progreso */}
      <p className="text-sm tracking-wide text-stone-200 text-left">
        {t("exploration.label")}{" "}
        <span className="tabular-nums text-red-500">
          [{count}/{total}]
        </span>
      </p>

      {/* Barra segmentada estilo inventario / estado */}
      <div
        role="progressbar"
        aria-label={t("exploration.label")}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={count}
        className="mt-2 flex gap-1.5"
      >
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 w-7 shadow-[0_1px_4px_rgba(0,0,0,0.9)] transition-colors duration-300",
              index < count
                ? "bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.6)]"
                : "border border-stone-600/70 bg-black/30",
            )}
          />
        ))}
      </div>

      {/* Región viva: anuncia cuando se desbloquea la puerta final */}
      <div aria-live="polite" className="mt-3">
        {isComplete && (
          <div>
            <p className="text-sm leading-snug text-stone-100">
              {t("exploration.doorReady")}
            </p>

            <button
              type="button"
              aria-disabled={isBusy}
              onClick={() => navigateToObject(FINAL_SECTION)}
              className="pointer-events-auto cursor-target mt-2 inline-flex items-center gap-1.5 text-sm tracking-wide text-red-500 transition hover:text-stone-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500 aria-disabled:pointer-events-none aria-disabled:opacity-50"
            >
              <span aria-hidden="true">&gt;</span>
              <span className="underline decoration-red-800/80 underline-offset-4">
                {t("exploration.goToDoor")}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExplorationProgress;