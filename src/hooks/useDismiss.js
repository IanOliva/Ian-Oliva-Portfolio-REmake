import { useEffect } from "react";

/**
 * Manejadores para cerrar un panel desplegable. Es logica pura (sin React) para poder probarla.
 *
 * - Escape: cierra el panel y devuelve el foco al boton que lo abrio. Se detiene ahi
 *   (stopPropagation): un Escape que cierra el panel no debe, ademas, hacer otra cosa como salir
 *   de la inspeccion de un objeto.
 * - Pulsar fuera del panel y del boton que lo abre: lo cierra sin mover el foco.
 */
export const createDismissHandlers = ({ containerRef, triggerRef, onDismiss }) => ({
  onKeyDown: (event) => {
    if (event.key !== "Escape") return;

    event.stopPropagation();
    onDismiss({ restoreFocus: true });
  },

  onPointerDown: (event) => {
    const { target } = event;

    if (containerRef.current?.contains(target)) return;
    if (triggerRef.current?.contains(target)) return;

    onDismiss({ restoreFocus: false });
  },
});

/**
 * Cierra un panel con Escape o al pulsar fuera. `onDismiss({ restoreFocus })` conviene que sea
 * estable (useCallback). El Escape se escucha en la fase de captura de window para ganarle a
 * los demas atajos de Escape de la pagina.
 */
export const useDismiss = ({ isOpen, onDismiss, containerRef, triggerRef }) => {
  useEffect(() => {
    if (!isOpen) return;

    const { onKeyDown, onPointerDown } = createDismissHandlers({
      containerRef,
      triggerRef,
      onDismiss,
    });

    window.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, onDismiss, containerRef, triggerRef]);
};
