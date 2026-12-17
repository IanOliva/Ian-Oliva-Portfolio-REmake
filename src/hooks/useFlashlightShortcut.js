import { useEffect } from "react";
import { usePortfolio } from "@/context/PortfolioContext";

export const FLASHLIGHT_SHORTCUT_KEY = "f";

// No robar la tecla mientras el visitante escribe (por ejemplo en el formulario de contacto).
export const isTypingTarget = (target) =>
  target instanceof Element &&
  Boolean(target.closest("input, textarea, select, [contenteditable='true']"));

/** Manejador de la tecla F (logica pura, para poder probarla). */
export const createFlashlightShortcutHandler = (toggle) => (event) => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key.toLowerCase() !== FLASHLIGHT_SHORTCUT_KEY) return;
  if (isTypingTarget(event.target)) return;

  toggle();
};

/**
 * Atajo F para la linterna. Tiene que montarse en un lugar que siempre exista: antes vivia dentro
 * del boton de linterna, pero ese boton ahora esta en un panel que casi siempre esta cerrado.
 */
export const useFlashlightShortcut = () => {
  const { toggleFlashlight } = usePortfolio();

  useEffect(() => {
    const handleKeyDown = createFlashlightShortcutHandler(toggleFlashlight);

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleFlashlight]);
};
