import { useState } from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useLanguage } from "@/context/useLanguage";
import { formatElapsed } from "@/lib/formatTime";

const EndingSection = () => {
  const { t } = useLanguage();
  const { explorationProgress, getElapsedSeconds } = usePortfolio();

  // El tiempo se calcula una sola vez, al abrir el final.
  const [elapsedSeconds] = useState(getElapsedSeconds);

  const { count, total } = explorationProgress;

  const callToAction = t("content.ending.callToAction");

  return (
    <section className="flex min-h-[420px] items-center justify-center bg-[#080808] px-4 py-12 md:px-12">
      {/* Hoja de papel escrita a máquina */}
      <article className="paper-sheet relative w-full max-w-2xl rotate-[-0.8deg] px-8 py-10 font-typewriter text-stone-900 md:px-12 md:py-12">
        {/* Cinta que sostiene la hoja, solo decorativa */}
        <span
          aria-hidden="true"
          className="absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 rotate-2 bg-amber-100/60 shadow-sm"
        />

        <p className="text-sm tracking-[0.3em] text-stone-700">
          {t("content.ending.eyebrow")}
        </p>

        <dl className="mt-8 grid gap-6 border-y border-dashed border-stone-500 py-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs tracking-[0.2em] text-stone-700">
              {t("exploration.label")}
            </dt>
            <dd className="mt-1 text-3xl tabular-nums">
              {count}/{total}
            </dd>
          </div>

          <div>
            <dt className="text-xs tracking-[0.2em] text-stone-700">
              {t("content.ending.time")}
            </dt>
            <dd className="mt-1 text-3xl tabular-nums">
              {formatElapsed(elapsedSeconds)}
            </dd>
          </div>
        </dl>

        <p className="mt-10 text-2xl leading-relaxed md:text-3xl">
          {t("content.ending.message")}
        </p>

        <p
          data-text={callToAction}
          className="glitch-text mt-5 text-2xl text-red-800 md:text-3xl"
        >
          {callToAction}
        </p>
      </article>
    </section>
  );
};

export default EndingSection;