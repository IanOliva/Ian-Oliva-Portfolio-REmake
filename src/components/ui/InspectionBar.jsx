import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { usePortfolio } from "@/context/PortfolioContext";
import { useLanguage } from "@/context/useLanguage";
import { getInspection } from "@/data/inspection";

/**
 * Controles mientras se inspecciona un objeto (el pizarron):
 * - un boton por elemento, para quien no puede usar hover (teclado, pantallas tactiles o
 *   lector de pantalla): al enfocarlo o tocarlo se resalta y el personaje lo comenta
 * - "Volver" (y la tecla Esc) para soltar el objeto y que la camara regrese
 */
const InspectionBar = () => {
  const {
    inspectedObject,
    activeSection,
    openSection,
    inspectFocus,
    inspect,
    releaseInspect,
    exitInspection,
  } = usePortfolio();
  const { t } = useLanguage();

  const exitButtonRef = useRef(null);
  const isOpen = Boolean(inspectedObject);
  const inspection = isOpen ? getInspection(inspectedObject) : null;

  // El foco pasa a "Volver" al entrar y regresa a donde estaba al salir.
  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement;

    exitButtonRef.current?.focus();

    return () => {
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      // Con una ventana abierta, Esc solo la cierra (lo hace su propio dialogo): la
      // inspeccion sigue. Aca no se compara con `isOpen` sino con la ventana.
      if (event.key === "Escape" && !activeSection) exitInspection();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, activeSection, exitInspection]);

  if (!inspection) return null;

  // Elemento resaltado que ademas abre una seccion al hacer clic (el expediente).
  const focusedItem = inspection.items.find((item) => item.id === inspectFocus);

  return (
    <section
      aria-label={t("inspect.label")}
      className="fixed bottom-6 right-6 z-50 flex max-w-xs flex-col items-end gap-2 font-typewriter animate-fade-in motion-reduce:animate-none"
    >
      <p className="font-mono text-[10px] tracking-[0.3em] text-red-500 [text-shadow:0_2px_3px_rgba(0,0,0,0.95)]">
        {t("inspect.title")}
      </p>

      <ul className="flex flex-wrap justify-end gap-1.5">
        {inspection.items.map(({ id, label, narration, opens }) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={inspectFocus === id}
              onMouseEnter={() => inspect(id, narration)}
              onMouseLeave={() => releaseInspect(id)}
              onFocus={() => inspect(id, narration)}
              onBlur={() => releaseInspect(id)}
              onClick={() =>
                opens ? openSection(opens) : inspect(id, narration)
              }
              className={cn(
                "cursor-target border border-red-900/60 bg-black/80 px-3 py-1.5 font-mono text-xs uppercase backdrop-blur-sm transition",
                "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-500",
                inspectFocus === id
                  ? "bg-red-950/60 text-white"
                  : "text-red-500 hover:text-white",
              )}
            >
              {t(label)}
            </button>
          </li>
        ))}
      </ul>

      {/* Aviso de que el clic abre algo: el hover solo comenta, no lo dice */}
      <p
        aria-live="polite"
        className="min-h-4 font-mono text-[11px] tracking-wider text-stone-300 [text-shadow:0_2px_3px_rgba(0,0,0,0.95)]"
      >
        {focusedItem?.opens && `[${t("inspect.open")}]`}
      </p>

      <button
        ref={exitButtonRef}
        type="button"
        onClick={exitInspection}
        aria-keyshortcuts="Escape"
        className="cursor-target border border-red-900/60 bg-black/80 px-3 py-2 font-mono text-xs uppercase text-stone-100 backdrop-blur-sm transition hover:bg-red-950/40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-500"
      >
        ← {t("inspect.exit")} (Esc)
      </button>
    </section>
  );
};

export default InspectionBar;
