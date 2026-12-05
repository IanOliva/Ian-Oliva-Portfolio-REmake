import { usePortfolio } from "@/context/PortfolioContext";
import { useLanguage } from "@/context/useLanguage";

// Indicador de interacción estilo survival horror clásico:
// sin caja ni bordes, flotando en la parte inferior con degradado y sombra
// para garantizar contraste sobre la escena 3D.
const InteractionPrompt = () => {
  const { hoveredObject } = usePortfolio();
  const { t } = useLanguage();

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50"
    >
      {hoveredObject && (
        <>
          {/* Degradado suave inferior para dar lectura sin dibujar un cuadro */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/65 to-transparent"
          />

          <p
            key={`${hoveredObject.id}-${hoveredObject.via}`}
            className="relative flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-6 pb-10 text-center font-typewriter text-lg tracking-wide text-stone-100 animate-narration motion-reduce:animate-none md:text-xl [text-shadow:0_2px_3px_rgba(0,0,0,0.95),0_0_14px_rgba(0,0,0,0.85)]"
          >
            <span className="text-red-500">
              [
              {t(
                hoveredObject.via === "keyboard"
                  ? "prompt.keyboardAction"
                  : "prompt.action",
              )}
              ]
            </span>

            <span>{t(`objects.${hoveredObject.id}`)}</span>
          </p>
        </>
      )}
    </div>
  );
};

export default InteractionPrompt;