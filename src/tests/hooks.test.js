import { beforeAll, describe, expect, it, vi } from "vitest";
import { createDismissHandlers } from "@/hooks/useDismiss";
import {
  createFlashlightShortcutHandler,
  isTypingTarget,
} from "@/hooks/useFlashlightShortcut";

// Element minimo: `closest` responde si el nodo "es" alguno de los selectores indicados.
class FakeElement {
  constructor(selectors = []) {
    this.selectors = selectors;
  }

  closest(query) {
    const wanted = query.split(",").map((part) => part.trim());

    return wanted.some((selector) => this.selectors.includes(selector)) ? this : null;
  }
}

beforeAll(() => {
  vi.stubGlobal("Element", FakeElement);
});

const keyEvent = (overrides = {}) => ({
  key: "",
  repeat: false,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  target: new FakeElement(),
  stopped: false,
  stopPropagation() {
    this.stopped = true;
  },
  ...overrides,
});

const refTo = (...nodes) => ({ current: { contains: (node) => nodes.includes(node) } });

describe("cerrar un panel (Escape y clic afuera)", () => {
  const panel = {};
  const button = {};
  const outside = {};

  const setup = () => {
    const calls = [];
    const handlers = createDismissHandlers({
      containerRef: refTo(panel),
      triggerRef: refTo(button),
      onDismiss: (options) => calls.push(options),
    });

    return { calls, handlers };
  };

  it("Escape cierra, devuelve el foco y NO se propaga (no sale tambien de la inspeccion)", () => {
    const { calls, handlers } = setup();
    const event = keyEvent({ key: "Escape" });

    handlers.onKeyDown(event);

    expect(calls).toEqual([{ restoreFocus: true }]);
    expect(event.stopped).toBe(true);
  });

  it("otras teclas no hacen nada", () => {
    const { calls, handlers } = setup();
    const event = keyEvent({ key: "Enter" });

    handlers.onKeyDown(event);

    expect(calls).toHaveLength(0);
    expect(event.stopped).toBe(false);
  });

  it("un clic dentro del panel o en su boton no lo cierra; afuera si", () => {
    const { calls, handlers } = setup();

    handlers.onPointerDown({ target: panel });
    handlers.onPointerDown({ target: button });
    expect(calls).toHaveLength(0);

    handlers.onPointerDown({ target: outside });
    expect(calls).toEqual([{ restoreFocus: false }]);
  });

  it("funciona aunque las refs todavia no esten montadas", () => {
    const calls = [];
    const handlers = createDismissHandlers({
      containerRef: { current: null },
      triggerRef: { current: null },
      onDismiss: (options) => calls.push(options),
    });

    handlers.onPointerDown({ target: outside });

    expect(calls).toHaveLength(1);
  });
});

describe("atajo F de la linterna", () => {
  const run = (event) => {
    let toggled = 0;

    createFlashlightShortcutHandler(() => {
      toggled += 1;
    })(event);

    return toggled;
  };

  it("alterna con f y F", () => {
    expect(run(keyEvent({ key: "f" }))).toBe(1);
    expect(run(keyEvent({ key: "F" }))).toBe(1);
  });

  it("ignora otras teclas, la repeticion y las combinaciones", () => {
    expect(run(keyEvent({ key: "g" }))).toBe(0);
    expect(run(keyEvent({ key: "f", repeat: true }))).toBe(0);
    expect(run(keyEvent({ key: "f", ctrlKey: true }))).toBe(0);
    expect(run(keyEvent({ key: "f", metaKey: true }))).toBe(0);
    expect(run(keyEvent({ key: "f", altKey: true }))).toBe(0);
  });

  it("no actua mientras se escribe en un campo de texto", () => {
    ["input", "textarea", "select", "[contenteditable='true']"].forEach((selector) => {
      expect(run(keyEvent({ key: "f", target: new FakeElement([selector]) })), selector).toBe(0);
    });
  });

  it("si actua con el foco en un boton (por ejemplo el de Ajustes)", () => {
    expect(run(keyEvent({ key: "f", target: new FakeElement(["button"]) }))).toBe(1);
  });

  it("isTypingTarget tolera objetivos que no son elementos", () => {
    expect(isTypingTarget(null)).toBe(false);
    expect(isTypingTarget({})).toBe(false);
  });
});
