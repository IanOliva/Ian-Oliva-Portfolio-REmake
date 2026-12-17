import { useCallback, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import Hud from "@/components/misc/healthHud.jsx";
import ThemeToggle from "@/components/misc/ThemeToggle.jsx";
import { useLanguage } from "@/context/useLanguage";
import { usePortfolio } from "@/context/PortfolioContext";
import { playSound } from "@/audio/soundManager";
import { useDismiss } from "@/hooks/useDismiss";
import SettingsPanel from "./SettingsPanel";

// Cada ítem usa el mismo id que el objeto 3D al que lleva.
// La puerta del final no está: se descubre en la habitación.
const navItems = ["hero", "about", "projects", "contact"];

export const RoomNavbar = () => {
  const { t } = useLanguage();
  const {
    hoveredObject,
    setHoveredObject,
    navigateToObject,
    isBusy,
  } = usePortfolio();

  // Ajustes (idioma, graficos, linterna, sonido): un elemento mas de la barra que despliega un
  // panel debajo. No se bloquea con isBusy: se puede cambiar un ajuste en cualquier momento.
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsButtonRef = useRef(null);
  const settingsPanelRef = useRef(null);
  const settingsPanelId = useId();

  const closeSettings = useCallback(({ restoreFocus }) => {
    setSettingsOpen(false);

    if (restoreFocus) settingsButtonRef.current?.focus();
  }, []);

  useDismiss({
    isOpen: settingsOpen,
    onDismiss: closeSettings,
    containerRef: settingsPanelRef,
    triggerRef: settingsButtonRef,
  });

  const handleSelect = (id) => {
    if (isBusy) return;

    navigateToObject(id);
    playSound("uiClick");
  };

  // Resalta el objeto 3D correspondiente, igual que si se lo apuntara con el mouse.
  const handleMouseEnter = (id) => {
    if (isBusy) return;

    setHoveredObject({ id, via: "pointer" });
  };

  // Solo con foco de teclado: un clic con el mouse ya se resolvió en handleMouseEnter.
  const handleFocus = (event, id) => {
    if (isBusy || !event.currentTarget.matches(":focus-visible")) return;

    setHoveredObject({ id, via: "keyboard" });
  };

  // Solo limpia si el resaltado sigue siendo de este ítem.
  const handleLeave = (id) => {
    setHoveredObject((current) => (current?.id === id ? null : current));
  };

  return (
    <>
      <aside
        className={cn(
          "fixed top-1 left-1/2 z-50 flex w-[min(92vw,780px)] -translate-x-1/2 flex-row items-center justify-between gap-3 overflow-hidden",
          "rounded-[2px] border border-stone-800/80 border-b-red-950/70 px-4 py-2 font-typewriter text-lg text-stone-100",
          "bg-gradient-to-b from-[#110f0f]/90 via-[#0b0a0a]/85 to-[#070707]/90 backdrop-blur-md",
          "shadow-[0_12px_32px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.04)]",
          "animate-fade-in motion-reduce:animate-none",
        )}
      >
        {/* Viñeta oscura sutil para integrar la barra con el entorno */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(127,29,29,0.08),transparent_75%)]"
        />

        {/* Overlay CRT Scanlines discreto */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.03)_0_1px,transparent_1px_3px)] opacity-35"
        />

        {/* Controles izquierdos */}
        <div className="relative z-10 flex items-center gap-3">
          <ThemeToggle />

          <p className="leading-tight font-bold">
            <span className="text-glow text-stone-100">Ian Oliva</span>
            <span className="block font-mono text-[10px] tracking-[0.25em] text-red-600/90 uppercase">
              Portfolio
            </span>
          </p>
        </div>

        <div className="relative z-10 flex flex-row flex-wrap items-center justify-end gap-4 sm:gap-6">
          {/* Un botón por objeto de la habitación */}
          <nav
            aria-label={t("nav.label")}
            className="flex flex-row flex-wrap items-center justify-end gap-4 sm:gap-6"
          >
            {navItems.map((id) => {
              const isHighlighted = hoveredObject?.id === id;

              return (
                <button
                  key={id}
                  type="button"
                  data-text={t(`nav.${id}`)}
                  aria-disabled={isBusy}
                  onClick={() => handleSelect(id)}
                  onMouseEnter={() => handleMouseEnter(id)}
                  onMouseLeave={() => handleLeave(id)}
                  onFocus={(event) => handleFocus(event, id)}
                  onBlur={() => handleLeave(id)}
                  className={cn(
                    "cursor-target transition-colors duration-200",
                    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500",
                    "aria-disabled:pointer-events-none aria-disabled:opacity-50",
                    isHighlighted
                      ? "text-red-500 link-animated"
                      : "text-stone-300 hover:text-red-400 hover:link-animated",
                  )}
                >
                  {t(`nav.${id}`)}
                </button>
              );
            })}
          </nav>

          {/* Ajustes: no lleva a un objeto, despliega el panel de opciones */}
          <button
            ref={settingsButtonRef}
            type="button"
            data-text={t("settings.label")}
            aria-expanded={settingsOpen}
            aria-controls={settingsOpen ? settingsPanelId : undefined}
            onClick={() => setSettingsOpen((open) => !open)}
            className={cn(
              "cursor-target transition-colors duration-200",
              "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500",
              settingsOpen
                ? "text-red-500 link-animated"
                : "text-stone-300 hover:text-red-400 hover:link-animated",
            )}
          >
            {t("settings.label")}
          </button>
        </div>

        {/* <Hud /> */}
      </aside>

      {/* Panel de ajustes. Va FUERA de la barra porque esta recorta lo que se sale
          (overflow-hidden); se alinea con su borde derecho, justo debajo. */}
      {settingsOpen && (
        <div className="pointer-events-none fixed left-1/2 top-[3.6rem] z-[55] flex w-[min(92vw,780px)] -translate-x-1/2 justify-end">
          <div ref={settingsPanelRef} className="pointer-events-auto">
            <SettingsPanel id={settingsPanelId} />
          </div>
        </div>
      )}
    </>
  );
};
