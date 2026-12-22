import { describe, expect, it } from "vitest";
import {
  BOARD_ITEMS,
  BOARD_STRINGS,
  getItemSize,
  getPinPosition,
  resolvePins,
  resolveStrings,
} from "@/data/boardLayout";

// Medidas del corcho del pizarron (ver data/boardLayout.js).
const CORK = { xMin: -2.1, xMax: 2.1, yMin: -1.4, yMax: 1.5 };

// Rectangulo que ocupa una foto, teniendo en cuenta que esta girada.
const boundsOf = (item) => {
  const [width, height] = getItemSize(item);
  const cos = Math.abs(Math.cos(item.tilt));
  const sin = Math.abs(Math.sin(item.tilt));
  const w = width * cos + height * sin;
  const h = width * sin + height * cos;

  return {
    x0: item.at[0] - w / 2,
    x1: item.at[0] + w / 2,
    y0: item.at[1] - h / 2,
    y1: item.at[1] + h / 2,
  };
};

const overlaps = (a, b) =>
  a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

describe("fotos del pizarron", () => {
  it("tienen ids unicos", () => {
    const ids = BOARD_ITEMS.map((item) => item.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("caben dentro del corcho", () => {
    BOARD_ITEMS.forEach((item) => {
      const b = boundsOf(item);

      expect(b.x0, item.id).toBeGreaterThanOrEqual(CORK.xMin);
      expect(b.x1, item.id).toBeLessThanOrEqual(CORK.xMax);
      expect(b.y0, item.id).toBeGreaterThanOrEqual(CORK.yMin);
      expect(b.y1, item.id).toBeLessThanOrEqual(CORK.yMax);
    });
  });

  it("no se superponen entre si", () => {
    BOARD_ITEMS.forEach((a, i) => {
      BOARD_ITEMS.slice(i + 1).forEach((b) => {
        expect(overlaps(boundsOf(a), boundsOf(b)), `${a.id} / ${b.id}`).toBe(false);
      });
    });
  });
});

describe("hilos y chinches", () => {
  it("cada hilo une dos fotos que existen", () => {
    const ids = new Set(BOARD_ITEMS.map((item) => item.id));

    BOARD_STRINGS.forEach(({ from, to }) => {
      expect(ids.has(from), from).toBe(true);
      expect(ids.has(to), to).toBe(true);
    });
  });

  it("ninguna foto queda suelta (todas tienen al menos un hilo)", () => {
    const used = new Set(BOARD_STRINGS.flatMap(({ from, to }) => [from, to]));

    BOARD_ITEMS.forEach((item) => expect(used.has(item.id), item.id).toBe(true));
  });

  it("ningun hilo cruza una foto de punta a punta", () => {
    const rects = BOARD_ITEMS.map(boundsOf);

    resolveStrings().forEach(({ key, start, end }) => {
      // Solo el tramo central: los extremos terminan clavados dentro de su foto.
      for (let t = 0.2; t <= 0.8; t += 0.05) {
        const x = start[0] + (end[0] - start[0]) * t;
        const y = start[1] + (end[1] - start[1]) * t;
        const inside = rects.some((r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1);

        expect(inside, `${key} en t=${t.toFixed(2)}`).toBe(false);
      }
    });
  });

  it("hay una chinche por extremo, sin repetir", () => {
    const ends = new Set(
      BOARD_STRINGS.flatMap((s) => [
        `${s.from}.${s.fromAnchor ?? "top"}`,
        `${s.to}.${s.toAnchor ?? "top"}`,
      ]),
    );
    const pins = resolvePins();

    expect(pins).toHaveLength(ends.size);
    expect(new Set(pins.map((pin) => pin.key)).size).toBe(pins.length);
  });

  it("la chinche queda dentro de su foto, sobre el papel", () => {
    const ian = BOARD_ITEMS.find((item) => item.id === "ian");
    const [, height] = getItemSize(ian);
    const [x, y, z] = getPinPosition(ian, "top");

    expect(x).toBeCloseTo(0, 9);
    expect(y).toBeLessThan(ian.at[1] + height / 2);
    expect(z).toBeGreaterThan(ian.z);
  });
});
