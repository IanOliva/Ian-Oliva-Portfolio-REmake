import { renderToString } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/context/LanguageProvider";
import { QualityProvider } from "@/context/QualityProvider";
import { PortfolioProvider } from "@/context/PortfolioContext";
import SettingsPanel from "@/components/ui/SettingsPanel";
import WelcomeSettings from "@/components/ui/WelcomeSettings";
import { RoomNavbar } from "@/components/ui/RoomNavbar";
import { createStorage } from "./helpers/fakeBrowser";

// La barra incluye un boton de tema y un HUD que no hacen falta para estas pruebas.
vi.mock("@/components/misc/ThemeToggle.jsx", () => ({ default: () => null }));
vi.mock("@/components/misc/healthHud.jsx", () => ({ default: () => null }));

beforeAll(() => {
  // Idioma fijo: Node expone navigator.language y cambiaria la deteccion.
  vi.stubGlobal("localStorage", createStorage({ "portfolio-language": "es" }));
});

const render = (node) =>
  renderToString(
    <LanguageProvider>
      <QualityProvider>
        <PortfolioProvider>{node}</PortfolioProvider>
      </QualityProvider>
    </LanguageProvider>,
  );

const textOf = (html) => html.replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");
const count = (html, pattern) => (html.match(pattern) || []).length;

// Los render van en beforeAll (no en el cuerpo del describe): el cuerpo se ejecuta al recolectar
// los tests, antes de que beforeAll fije el idioma.
describe("SettingsPanel", () => {
  let html;

  beforeAll(() => {
    html = render(<SettingsPanel id="panel" />);
  });

  it("muestra idioma, graficos, linterna y sonido", () => {
    const text = textOf(html);

    ["Idioma", "Gráficos", "Linterna", "Sonido", "Alta", "Baja"].forEach((word) => {
      expect(text, word).toContain(word);
    });
  });

  it("cada control es un boton alternable (2 idiomas + 2 graficos + linterna + sonido)", () => {
    expect(count(html, /aria-pressed/g)).toBe(6);
  });

  it("estado inicial: espanol, calidad alta, linterna apagada, sonido activo", () => {
    const pressed = (label) =>
      html.match(new RegExp(`aria-pressed="(true|false)"[^>]*>(?:<[^>]*>)*${label}<`))?.[1];

    expect(pressed("es")).toBe("true");
    expect(pressed("en")).toBe("false");
    expect(pressed("Alta")).toBe("true");
    expect(pressed("Baja")).toBe("false");
    expect(pressed("Apagada")).toBe("false");
    expect(pressed("Activado")).toBe("true");
  });

  it("el indicador de linterna declara la tecla F", () => {
    expect(html).toMatch(/aria-keyshortcuts="F"[\s\S]*?<kbd[^>]*>F<\/kbd>/);
  });

  it("cada control se nombra con una etiqueta que existe (aria-labelledby valido)", () => {
    const ids = [...html.matchAll(/aria-labelledby="([^"]+)"/g)].map((match) => match[1]);

    expect(ids).toHaveLength(4);
    ids.forEach((id) => expect(html, id).toContain(`id="${id}"`));
  });
});

describe("WelcomeSettings", () => {
  let html;

  beforeAll(() => {
    html = render(<WelcomeSettings />);
  });

  it("empieza cerrado: solo el boton, sin el panel", () => {
    expect(html).toMatch(/aria-expanded="false"/);
    expect(textOf(html)).toContain("Ajustes");
    expect(html).not.toContain('role="group"');
  });
});

describe("RoomNavbar", () => {
  let html;

  beforeAll(() => {
    html = render(<RoomNavbar />);
  });

  it("tiene los cuatro objetos y 'Ajustes' al final", () => {
    ["Inicio", "Sobre mí", "Proyectos", "Contacto", "Ajustes"].forEach((label) => {
      expect(html, label).toContain(label);
    });

    expect(html.indexOf("Contacto")).toBeLessThan(html.indexOf("Ajustes"));
  });

  it("'Ajustes' no esta dentro del nav de secciones y el panel arranca cerrado", () => {
    expect(count(html, /<nav /g)).toBe(1);
    expect(count(html, /aria-expanded="false"/g)).toBe(1);
    expect(html).not.toContain('aria-label="Ajustes"');
  });
});
