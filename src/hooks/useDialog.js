import { useEffect, useRef } from "react";

// Elementos a los que se puede llegar con la tecla Tab.
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

// Comportamiento común de las ventanas de diálogo: el foco entra al abrir y
// vuelve al cerrar, Escape cierra y Tab queda dando vueltas dentro.
// Devuelve la ref que hay que poner en el contenedor del diálogo.
export const useDialog = ({ isOpen, onClose, initialFocusRef }) => {
  const dialogRef = useRef(null);

  // Al abrir, el foco pasa al diálogo; al cerrar, vuelve a donde estaba.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previouslyFocused = document.activeElement;

    initialFocusRef.current?.focus();

    return () => {
      previouslyFocused?.focus?.();
    };
  }, [isOpen, initialFocusRef]);

  // Escape cierra y Tab queda dando vueltas dentro del diálogo.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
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
  }, [isOpen, onClose]);

  return dialogRef;
};