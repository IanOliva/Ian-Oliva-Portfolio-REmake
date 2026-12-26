import { renderToString } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import ProjectFiles from "@/components/sections/ProjectFiles";
import { LanguageProvider } from "@/context/LanguageProvider";
import { projects } from "@/data/projects";
import { getNextTabIndex } from "@/lib/tabNavigation";
import { createStorage } from "./helpers/fakeBrowser";

describe("navegacion entre carpetas", () => {
  it("las flechas dan la vuelta y Home / End van a los extremos", () => {
    expect(getNextTabIndex("ArrowDown", 2, 3)).toBe(0);
    expect(getNextTabIndex("ArrowUp", 0, 3)).toBe(2);
    expect(getNextTabIndex("Home", 2, 3)).toBe(0);
    expect(getNextTabIndex("End", 0, 3)).toBe(2);
    expect(getNextTabIndex("a", 0, 3)).toBeNull();
  });
});

describe("ProjectFiles", () => {
  let html;

  beforeAll(() => {
    vi.stubGlobal("localStorage", createStorage({ "portfolio-language": "es" }));
    html = renderToString(
      <LanguageProvider>
        <ProjectFiles />
      </LanguageProvider>,
    );
  });

  it("tiene una pestana por proyecto y solo una abierta", () => {
    expect(html.match(/role="tab"/g)).toHaveLength(projects.length);
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
  });

  it("muestra la hoja del primer proyecto", () => {
    expect(html).toContain(projects[0].description);
    expect(html).toContain("EXP-01");
  });
});
