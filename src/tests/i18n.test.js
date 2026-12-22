import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import es from "@/i18n/es";
import en from "@/i18n/en";
import { FINAL_SECTION, REQUIRED_SECTIONS } from "@/data/exploration";
import { QUALITY_LEVELS } from "@/lib/quality";

const lookup = (dictionary, key) =>
  key.split(".").reduce((node, part) => node?.[part], dictionary);

const flatten = (object, prefix = "") =>
  Object.entries(object).flatMap(([key, value]) =>
    value && typeof value === "object"
      ? flatten(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );

const SRC = fileURLToPath(new URL("..", import.meta.url));

const sourceFiles = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return ["i18n", "tests"].includes(entry.name) ? [] : sourceFiles(full);
    }

    return /\.jsx?$/.test(entry.name) ? [full] : [];
  });

describe("diccionarios", () => {
  it("es y en tienen exactamente las mismas claves", () => {
    const spanish = new Set(flatten(es));
    const english = new Set(flatten(en));

    expect([...spanish].filter((key) => !english.has(key))).toEqual([]);
    expect([...english].filter((key) => !spanish.has(key))).toEqual([]);
  });

  it("ningun texto esta vacio", () => {
    [es, en].forEach((dictionary) => {
      flatten(dictionary).forEach((key) => {
        const value = lookup(dictionary, key);

        if (typeof value === "string") expect(value.trim(), key).not.toBe("");
      });
    });
  });
});

describe("claves usadas en el codigo", () => {
  it("todas las claves literales t('...') existen en es y en", () => {
    const missing = [];

    sourceFiles(SRC).forEach((file) => {
      const code = fs.readFileSync(file, "utf8");

      for (const match of code.matchAll(/\bt\(\s*["']([A-Za-z][\w.]*)["']\s*[,)]/g)) {
        [["es", es], ["en", en]].forEach(([language, dictionary]) => {
          if (typeof lookup(dictionary, match[1]) !== "string") {
            missing.push(`${language}: ${match[1]} (${path.relative(SRC, file)})`);
          }
        });
      }
    });

    expect(missing).toEqual([]);
  });

  it("existen las claves que se arman en tiempo de ejecucion", () => {
    const dynamic = [
      ...QUALITY_LEVELS.map((level) => `quality.${level}`),
      ...[...REQUIRED_SECTIONS, FINAL_SECTION].map((id) => `objects.${id}`),
      ...REQUIRED_SECTIONS.map((id) => `nav.${id}`),
    ];

    [es, en].forEach((dictionary) => {
      dynamic.forEach((key) => {
        expect(typeof lookup(dictionary, key), key).toBe("string");
      });
    });
  });
});
