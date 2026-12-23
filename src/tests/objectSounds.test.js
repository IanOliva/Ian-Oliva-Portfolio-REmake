import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SOUNDS } from "@/audio/catalog";
import {
  OBJECT_SOUNDS,
  getObjectSoundIds,
  playObjectSound,
} from "@/audio/objectSounds";
import { FakeAudio, createStorage } from "./helpers/fakeBrowser";

beforeAll(() => {
  vi.stubGlobal("Audio", FakeAudio);
  vi.stubGlobal("localStorage", createStorage());
});

afterEach(() => {
  FakeAudio.reset();
});

describe("mapa de sonidos de objetos", () => {
  it("cada sonido mapeado existe en el catalogo y tiene archivo", () => {
    Object.entries(OBJECT_SOUNDS).forEach(([objectId, events]) => {
      Object.entries(events).forEach(([event, soundId]) => {
        expect(SOUNDS[soundId]?.src, `${objectId}.${event} -> ${soundId}`).toBeTruthy();
      });
    });
  });

  it("getObjectSoundIds lista cada sonido una sola vez", () => {
    const ids = getObjectSoundIds();

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("doorLocked");
  });

  it("la puerta suena distinto cerrada (locked) y abierta (interact)", () => {
    expect(OBJECT_SOUNDS.ending.locked).not.toBe(OBJECT_SOUNDS.ending.interact);
  });
});

describe("playObjectSound", () => {
  it("reproduce el archivo del objeto para ese evento", () => {
    playObjectSound("hero");
    playObjectSound("ending", "locked");

    const srcs = FakeAudio.log.map((entry) => entry.src);

    expect(srcs).toContain(SOUNDS[OBJECT_SOUNDS.hero.interact].src);
    expect(srcs).toContain(SOUNDS[OBJECT_SOUNDS.ending.locked].src);
  });

  it("un objeto o un evento sin sonido no hace nada", () => {
    playObjectSound("noExiste");
    playObjectSound("hero", "hover");

    expect(FakeAudio.log).toHaveLength(0);
  });
});
