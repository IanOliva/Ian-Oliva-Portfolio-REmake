import { describe, expect, it } from "vitest";
import es from "@/i18n/es";
import en from "@/i18n/en";
import { BOARD_ITEMS } from "@/data/boardLayout";
import { getInspection, isInspectable } from "@/data/inspection";

const lookup = (dictionary, key) =>
  key.split(".").reduce((node, part) => node?.[part], dictionary);

const dictionaries = { es, en };

describe("objetos inspeccionables", () => {
  it("solo el pizarron (about) se inspecciona", () => {
    expect(isInspectable("about")).toBe(true);
    expect(isInspectable("hero")).toBe(false);
    expect(getInspection("hero")).toBeNull();
  });

  it("incluye exactamente las fotos del pizarron", () => {
    const ids = getInspection("about").items.map((item) => item.id);

    expect(ids).toEqual(BOARD_ITEMS.map((item) => item.id));
  });

  it("solo el expediente abre una seccion al hacer clic", () => {
    const opening = getInspection("about").items.filter((item) => item.opens);

    expect(opening.map((item) => [item.id, item.opens])).toEqual([["dossier", "about"]]);
  });
});

describe("textos de la inspeccion", () => {
  Object.entries(dictionaries).forEach(([language, dictionary]) => {
    it(`${language}: tiene la frase de llegada, las etiquetas y la narracion de cada foto`, () => {
      const inspection = getInspection("about");
      const keys = [
        inspection.arrival,
        "inspect.label",
        "inspect.title",
        "inspect.exit",
        "inspect.open",
        ...inspection.items.flatMap((item) => [item.label, item.narration]),
      ];

      keys.forEach((key) => {
        expect(typeof lookup(dictionary, key), `${language}: ${key}`).toBe("string");
      });
    });

    it(`${language}: las frases de cada foto son lo bastante cortas para leerse a tiempo`, () => {
      getInspection("about").items.forEach((item) => {
        expect(lookup(dictionary, item.narration).length, item.narration).toBeLessThanOrEqual(95);
      });
    });
  });
});
