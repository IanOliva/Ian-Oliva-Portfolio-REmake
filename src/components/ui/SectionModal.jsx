import { useEffect, useId, useRef } from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useLanguage } from "@/context/useLanguage";
import ProjectsSection from "@/components/sections/ProjectsSection";
import AboutSection from "@/components/sections/AboutSection";
import HeroSection from "@/components/sections/HeroSection";
import TechnicalProfile from "@/components/sections/TechnicalProfile";
import ContactSection from "@/components/sections/ContactSection";
import EndingSection from "@/components/sections/EndingSection"; 

// Elementos a los que se puede llegar con la tecla Tab.
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

// Códigos decorativos por sección para reforzar la estética de archivo/expediente.
const SECTION_CODES = {
  hero: "ENTRY // 00",
  about: "DOSSIER // 01",
  projects: "EVIDENCE // 02",
  skills: "AUTOPSY-SPEC // 03",
  contact: "RADIO-FREQ // 04",
  ending: "NETWORK // 05",
};

const SectionModal = () => {
  const { activeSection, closeSection } = usePortfolio();
  const { t } = useLanguage();

  const titleId = useId();
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  // Al abrir, el foco pasa al modal; al cerrar, vuelve a donde estaba.
  useEffect(() => {
    if (!activeSection) {
      return;
    }

    const previouslyFocused = document.activeElement;

    closeButtonRef.current?.focus();

    return () => {
      previouslyFocused?.focus?.();
    };
  }, [activeSection]);

  // Escape cierra el modal y Tab queda dando vueltas dentro de él.
  useEffect(() => {
    if (!activeSection) {
      return;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeSection();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) {
        return;
      }

      const focusable = dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR);

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeSection, closeSection]);

  if (!activeSection) {
    return null;
  }

  // Cierra solo si el clic empezó en el fondo oscuro, no dentro del modal.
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
      case "ending":
        return <EndingSection />;
      default:
        return null;
    }
  };

  return (
    <div
      onMouseDown={handleBackdropMouseDown}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-xs sm:p-6"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[85vh] w-full max-w-6xl flex-col overflow-hidden border border-stone-700/70 bg-[#0d0c0c] text-stone-100 shadow-[0_0_70px_rgba(0,0,0,0.9),inset_0_0_90px_rgba(0,0,0,0.75)]"
      >
        {/* Viñeta decorativa interna para dar profundidad sin afectar la lectura. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(127,29,29,0.12),transparent_55%)]"
        />

        {/* Header */}
        <div className="relative z-10 flex shrink-0 items-center justify-between border-b border-stone-800 bg-[#080707]/95 px-6 py-4">
          <div>
            {/* Adorno de ambientación, los lectores de pantalla lo saltean. */}
            <p
              aria-hidden="true"
              className="font-mono text-[11px] uppercase tracking-[0.35em] text-red-700"
            >
              {SECTION_CODES[activeSection] ?? "ARCHIVE // IO-01"}
            </p>

            <h2
              id={titleId}
              className="mt-1 font-mono text-sm uppercase tracking-[0.22em] text-stone-100"
            >
              {t(`sections.${activeSection}`)}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeSection}
            aria-keyshortcuts="Escape"
            className="cursor-target border border-stone-700 bg-stone-950 px-3.5 py-2 font-mono text-xs uppercase tracking-[0.15em] text-stone-300 transition duration-150 hover:border-red-800 hover:bg-red-950/50 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            {t("modal.close")} [ESC]
          </button>
        </div>

        {/* Content */}
        <div className="relative z-10 overflow-y-auto px-1">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default SectionModal;