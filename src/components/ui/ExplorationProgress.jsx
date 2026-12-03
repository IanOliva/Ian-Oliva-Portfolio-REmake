import { cn } from "@/lib/utils";
import { usePortfolio } from "@/context/PortfolioContext";
import { useLanguage } from "@/context/useLanguage";

const ExplorationProgress = () => {
  const { explorationProgress } = usePortfolio();
  const { t } = useLanguage();

  const { count, total } = explorationProgress;

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-40 bg-black/70 px-3 py-2 font-mono">
      <p className="text-xs tracking-[0.2em] text-neutral-300">
        {t("exploration.label")}{" "}
        <span className="tabular-nums text-white">
          {count}/{total}
        </span>
      </p>

      <div
        role="progressbar"
        aria-label={t("exploration.label")}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={count}
        className="mt-2 flex gap-1"
      >
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 w-8 border border-red-900/60",
              index < count ? "bg-red-600" : "bg-transparent",
            )}
          />
        ))}
      </div>
    </div>
  );
};

export default ExplorationProgress;