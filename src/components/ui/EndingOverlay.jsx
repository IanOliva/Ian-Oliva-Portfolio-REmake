import { useId, useRef } from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useLanguage } from "@/context/useLanguage";
import { useDialog } from "@/hooks/useDialog";
import { FINAL_SECTION } from "@/data/exploration";
import EndingSection from "@/components/sections/EndingSection";

// Ventana propia del final del juego: solo la hoja sobre la habitación, sin el
// recuadro del modal. Si el fondo se ve oscuro es solo un velo, sin desenfoque,
// para que la puerta siga viéndose detrás.
const EndingOverlay = () => {
  const { activeSection, closeSection } = usePortfolio();
  const { t } = useLanguage();

  const titleId = useId();
  const closeButtonRef = useRef(null);

  const isOpen = activeSection === FINAL_SECTION;

  const dialogRef = useDialog({
    isOpen,
    onClose: closeSection,
    initialFocusRef: closeButtonRef,
  });

  if (!isOpen) {
    return null;
  }

  // Cierra solo si el clic empezó fuera de la hoja.
  const handleBackdropMouseDown = (event) => {
    if (event.target === event.currentTarget) {
      closeSection();
    }
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[100] overflow-y-auto bg-black/50 backdrop-blur-sm"
    >
      <button
        ref={closeButtonRef}
        type="button"
        onClick={closeSection}
        aria-keyshortcuts="Escape"
        className="cursor-target fixed right-4 top-4 z-10 border border-red-900/60 bg-black/80 px-3 py-2 font-mono text-xs text-red-500 transition hover:bg-red-950/60 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
      >
        {t("modal.close")} (Esc)
      </button>

      <div
        onMouseDown={handleBackdropMouseDown}
        className="flex min-h-full items-center justify-center px-6 pb-8 pt-20"
      >
        <EndingSection titleId={titleId} />
      </div>
    </div>
  );
};

export default EndingOverlay;