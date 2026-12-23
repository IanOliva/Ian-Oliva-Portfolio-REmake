import { useEffect, useId, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/useLanguage";
import { useDialog } from "@/hooks/useDialog";
import FuzzyText from "../misc/FuzzyText";
import LightRays from "../misc/LightRays";
import LoadingBar from "@/components/ui/LoadingBar.jsx";
import WelcomeSettings from "@/components/ui/WelcomeSettings";
import { playWhenAllowed, preloadSounds, stopSound } from "@/audio/soundManager";

const FADE_OUT_MS = 500;

// La intro no se puede cerrar con Escape: solo con el botón de continuar.
const ignoreClose = () => {};

const IntroScreen = ({ onContinue }) => {
  const { progress, active, errors, total } = useProgress();
  const { t } = useLanguage();

  const [entering, setEntering] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const timeoutRef = useRef(null);

  const titleId = useId();
  const continueButtonRef = useRef(null);

  const dialogRef = useDialog({
    isOpen: !dismissed,
    onClose: ignoreClose,
    initialFocusRef: continueButtonRef,
  });

  const hasError = errors.length > 0;
  // Listo solo cuando la carga ya empezó (total > 0) y terminó. Antes de que
  // empiece, progress vale 0 y active es false, y eso NO significa "listo".
  const hasStarted = total > 0;
  const isReady = hasStarted && !active && progress >= 100;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // La intro suena mientras se ve esta pantalla. Si el navegador bloquea el autoplay (nadie
  // interactuo todavia), arranca en el primer clic o tecla. Al continuar (o al desmontarse)
  // se apaga con fundido: los tiempos estan en audio/catalog.js.
  const cancelIntroRef = useRef(null);

  useEffect(() => {
    cancelIntroRef.current = playWhenAllowed("intro");

    return () => {
      cancelIntroRef.current?.();
      stopSound("intro");
    };
  }, []);

  // Con la escena ya cargada, el visitante queda leyendo esta pantalla: es buen momento para
  // ir bajando el ambient (pesa varios MB) sin competir con la carga de los modelos.
  useEffect(() => {
    if (isReady) preloadSounds(["ambient"]);
  }, [isReady]);

  const handleContinue = () => {
    if (!isReady || entering || hasError) return;

    setEntering(true);

    // Corta la intro (y cancela un reintento pendiente) antes de que entre el ambient.
    cancelIntroRef.current?.();
    stopSound("intro");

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
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className={cn(
        "fixed inset-0 z-[999] flex flex-col items-center justify-center overflow-hidden bg-black px-6 text-center text-white",
        "transition-opacity duration-500 motion-reduce:transition-none",
        entering ? "pointer-events-none opacity-0" : "opacity-100",
      )}
    >
      {/* Haz de luz atmosférico de fondo. Va en un contenedor absoluto para que
          no ocupe lugar y el contenido quede centrado. */}
      <div className="absolute inset-0">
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
      </div>

      {/* Viñeta para mejorar contraste del texto sobre los rayos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.85)_100%)]"
      />

      {/* Contenido principal */}
      <div className="relative z-10 flex w-full max-w-lg flex-col items-center font-typewriter">
        {/* El título animado se dibuja en un canvas: este es el que leen los lectores de pantalla */}
        <h1 id={titleId} className="sr-only">
          {t("intro.title")}
        </h1>

        <div aria-hidden="true">
          <FuzzyText>{t("intro.title")}</FuzzyText>
        </div>

        <p className="mt-4 max-w-md text-sm tracking-wide text-stone-300 sm:text-base [text-shadow:0_2px_6px_rgba(0,0,0,0.95)]">
          {t("intro.subtitle")}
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

              {/* Anuncia a los lectores de pantalla cuando la escena termina de cargar */}
              <p role="status" className="sr-only">
                {isReady ? t("intro.ready") : ""}
              </p>

              <button
                ref={continueButtonRef}
                type="button"
                onClick={handleContinue}
                aria-disabled={!isReady || entering}
                className={cn(
                  "cursor-target mt-2 border px-7 py-3 text-sm uppercase tracking-[0.25em] transition-all duration-300",
                  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500",
                  isReady && !entering
                    ? "border-red-700/80 bg-primary/90 text-white shadow-[0_0_24px_rgba(176,0,32,0.45)] hover:border-red-500 hover:bg-primary"
                    : "cursor-not-allowed border-stone-800 bg-stone-950/80 text-stone-500 opacity-75",
                )}
              >
                {entering
                  ? t("intro.entering")
                  : isReady
                    ? t("intro.continue")
                    : t("intro.loadingScene")}
              </button>
            </>
          )}
        </div>

        {/* Idioma, graficos y linterna: dentro de la intro para poder usarse (es un dialogo modal) */}
        <WelcomeSettings />
      </div>
    </div>
  );
};

export default IntroScreen;