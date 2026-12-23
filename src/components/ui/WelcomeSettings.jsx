import { useCallback, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/useLanguage";
import { useDismiss } from "@/hooks/useDismiss";
import SettingsPanel from "./SettingsPanel";

/**
 * Opcion "Ajustes" del menu principal (pantalla de bienvenida): un boton que despliega el mismo
 * panel de la barra de navegacion, justo debajo. Va dentro del dialogo de la intro para que
 * el foco y el teclado funcionen con su trampa de foco.
 */
const WelcomeSettings = () => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const panelId = useId();

  const close = useCallback(({ restoreFocus }) => {
    setOpen(false);

    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  useDismiss({
    isOpen: open,
    onDismiss: close,
    containerRef: panelRef,
    triggerRef: buttonRef,
  });

  return (
    <div className="mt-6 flex flex-col items-center gap-3">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "cursor-target border px-5 py-2 font-mono text-xs uppercase tracking-[0.25em] transition",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500",
          open
            ? "border-red-700/80 bg-red-950/50 text-white"
            : "border-red-900/60 bg-black/70 text-red-400 hover:bg-red-950/40 hover:text-white",
        )}
      >
        {t("settings.label")}
      </button>

      {open && (
        <div ref={panelRef}>
          <SettingsPanel id={panelId} />
        </div>
      )}
    </div>
  );
};

export default WelcomeSettings;
