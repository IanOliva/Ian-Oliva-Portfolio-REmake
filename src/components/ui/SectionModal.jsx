import { useId, useRef } from "react";
import { usePortfolio } from "@/context/usePortfolio";
import { useLanguage } from "@/context/useLanguage";
import ProjectsSection from "@/components/sections/ProjectsSection";
import AboutSection from "@/components/sections/AboutSection";
import HeroSection from "@/components/sections/HeroSection";
import TechnicalProfile from "@/components/sections/TechnicalProfile";
import ContactSection from "@/components/sections/ContactSection";
import { useDialog } from "@/hooks/useDialog";
import { FINAL_SECTION } from "@/data/exploration";

// El modal es solo un contenedor transparente: cada seccion trae su propio aspecto
// (por ejemplo, Proyectos es una carpeta de hojas en 3D). Aca solo queda el boton
// de cerrar, discreto, y el fondo oscuro que se puede clicar para salir.
const SectionModal = () => {
  const { activeSection, closeSection } = usePortfolio();
  const { t } = useLanguage();

  const titleId = useId();
  const closeButtonRef = useRef(null);

  // El final del juego no usa este modal: tiene su propia ventana (EndingOverlay).
  const isOpen = Boolean(activeSection) && activeSection !== FINAL_SECTION;

  const dialogRef = useDialog({
    isOpen,
    onClose: closeSection,
    initialFocusRef: closeButtonRef,
  });

  if (!isOpen) {
    return null;
  }

  // Cierra solo si el clic empezo en el fondo, no dentro del contenido.
  const handleBackdropMouseDown = (event) => {
    if (event.target === event.currentTarget) {
      closeSection();
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case "projects":
        return <ProjectsSection />;
      case "about":
        return <AboutSection />;
      case "hero":
        return <HeroSection />;
      case "skills":
        return <TechnicalProfile />;
      case "contact":
        return <ContactSection />;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/85 text-neutral-200 backdrop-blur-sm">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={handleBackdropMouseDown}
        className="relative flex min-h-full items-center justify-center p-4 pt-16 pb-16 md:p-8 md:pt-16"
      >
        {/* Titulo solo para lectores de pantalla: cada seccion muestra el suyo */}
        <h2 id={titleId} className="sr-only">
          {t(`sections.${activeSection}`)}
        </h2>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={closeSection}
          aria-keyshortcuts="Escape"
          className="cursor-target fixed top-4 right-4 z-20 border border-stone-700/80 bg-black/70 px-3 py-2 font-mono text-xs tracking-wider text-stone-300 uppercase backdrop-blur-sm transition hover:border-red-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
        >
          {t("modal.close")} (Esc)
        </button>

        {renderContent()}
      </div>
    </div>
  );
};

export default SectionModal;
