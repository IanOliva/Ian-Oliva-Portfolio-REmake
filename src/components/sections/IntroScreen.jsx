import { useEffect, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/useLanguage";
import FuzzyText from "../misc/FuzzyText";
import LightRays from "../misc/LightRays";
import LoadingBar from "@/components/ui/LoadingBar.jsx";

const FADE_OUT_MS = 500;

const IntroScreen = ({ onContinue }) => {
  const { progress, active, errors } = useProgress();
  const { t } = useLanguage();

  const [entering, setEntering] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const timeoutRef = useRef(null);

  const hasError = errors.length > 0;
  // Si hay activos cargándose, esperamos a que termine; si no hay activos,
  // consideramos listo cuando progress >= 100 o no está activo tras iniciar.
  const isReady = !active && (progress >= 100 || progress === 0);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleContinue = () => {
    if (entering || hasError) return;

    setEntering(true);
    onContinue?.();

    timeoutRef.current = setTimeout(() => {
      setDismissed(true);
    }, FADE_OUT_MS);
  };

  if (dismissed) {
    return null;
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-[999] flex flex-col items-center justify-center overflow-hidden bg-black px-6 text-center text-white",
        "transition-opacity duration-500 motion-reduce:transition-none",
        entering ? "pointer-events-none opacity-0" : "opacity-100",
      )}
    >
      {/* Haz de luz atmosférico de fondo */}
      <LightRays
        raysOrigin="left"
        raysColor="#b00020"
        raysSpeed={1.5}
        lightSpread={1}
        fadeDistance={2}
        rayLength={3}
        followMouse={true}
        mouseInfluence={0.1}
        noiseAmount={0}
        distortion={0.05}
        className="custom-rays"
      />

      {/* Viñeta para mejorar contraste del texto sobre los rayos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.85)_100%)]"
      />

      {/* Contenido principal */}
      <div className="relative z-10 flex w-full max-w-lg flex-col items-center font-typewriter">
        <FuzzyText>BIENVENIDO</FuzzyText>

        <p className="mt-4 max-w-md text-sm tracking-wide text-stone-300 sm:text-base [text-shadow:0_2px_6px_rgba(0,0,0,0.95)]">
          Una presentación con una estética survival horror.
        </p>

        {/* Estado de carga 3D o error */}
        <div className="mt-8 flex w-full flex-col items-center gap-3">
          {hasError ? (
            <div role="alert" className="flex max-w-sm flex-col items-center gap-3">
              <p className="text-xs text-red-400 sm:text-sm">
                {t("loading.error")}
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="cursor-target border border-red-900/70 bg-black/70 px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-red-400 transition hover:bg-red-950/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
              >
                {t("loading.retry")}
              </button>
            </div>
          ) : (
            <>
              {!isReady && (
                <div className="w-full max-w-xs font-mono">
                  <LoadingBar progress={active ? progress : null} />
                </div>
              )}

              <button
                type="button"
                onClick={handleContinue}
                disabled={!isReady || entering}
                className={cn(
                  "cursor-target mt-2 border px-7 py-3 text-sm uppercase tracking-[0.25em] transition-all duration-300",
                  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500",
                  isReady && !entering
                    ? "border-red-700/80 bg-primary/90 text-white shadow-[0_0_24px_rgba(176,0,32,0.45)] hover:border-red-500 hover:bg-primary"
                    : "cursor-not-allowed border-stone-800 bg-stone-950/80 text-stone-500 opacity-75",
                )}
              >
                {entering
                  ? "ACCEDIENDO..."
                  : isReady
                    ? "CONTINUAR"
                    : "CARGANDO ESCENA..."}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntroScreen;