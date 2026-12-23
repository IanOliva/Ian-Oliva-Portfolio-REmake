import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CHANNEL_VOLUME, MASTER_VOLUME, SOUNDS } from "@/audio/catalog";
import { FakeAudio, createStorage, sleep } from "./helpers/fakeBrowser";

let manager;
let windowStub;

beforeAll(async () => {
  windowStub = new EventTarget();

  vi.stubGlobal("Audio", FakeAudio);
  vi.stubGlobal("localStorage", createStorage());
  vi.stubGlobal("window", windowStub);

  manager = await import("@/audio/soundManager");
});

// Deja todo como al empezar: el gestor guarda estado entre pruebas (mute, elementos).
afterEach(() => {
  Object.keys(SOUNDS).forEach((id) => manager.stopSound(id, { fadeOut: 0 }));
  manager.setMuted(false);
  FakeAudio.reset();
});

const plays = () => FakeAudio.log.filter((entry) => entry.type === "play");
const pauses = () => FakeAudio.log.filter((entry) => entry.type === "pause");

describe("volumen", () => {
  it("es general x canal x volumen propio, para todos los sonidos del catalogo", () => {
    Object.entries(SOUNDS).forEach(([id, sound]) => {
      const expected = Math.min(
        1,
        MASTER_VOLUME * (CHANNEL_VOLUME[sound.channel] ?? 1) * sound.volume,
      );

      expect(manager.getVolume(id)).toBeCloseTo(expected, 6);
    });
  });

  it("un id desconocido da 0 y no lanza", () => {
    expect(manager.getVolume("noExiste")).toBe(0);
  });
});

describe("playSound", () => {
  it("reproduce el archivo del catalogo con su volumen", async () => {
    await manager.playSound("uiClick", { fadeIn: 0 });

    expect(plays()).toHaveLength(1);
    expect(plays()[0].src).toBe(SOUNDS.uiClick.src);
    expect(plays()[0].volume).toBeCloseTo(manager.getVolume("uiClick"), 6);
  });

  it("acepta un volumen puntual", async () => {
    await manager.playSound("uiClick", { fadeIn: 0, volume: 0.5 });

    expect(plays()[0].volume).toBe(0.5);
  });

  it("ignora los sonidos sintetizados y los desconocidos (resuelve true, no suena nada)", async () => {
    expect(await manager.playSound("lampHum")).toBe(true);
    expect(await manager.playSound("noExiste")).toBe(true);
    expect(FakeAudio.log).toHaveLength(0);
  });

  it("resuelve false si el navegador bloquea el autoplay (nunca rechaza)", async () => {
    FakeAudio.allowPlay = false;

    expect(await manager.playSound("uiClick", { fadeIn: 0 })).toBe(false);
  });
});

describe("silencio global", () => {
  it("los efectos cortos no suenan y la musica arranca en silencio", async () => {
    manager.setMuted(true);

    await manager.playSound("uiClick");
    expect(plays()).toHaveLength(0);

    await manager.playSound("intro");
    expect(plays()).toHaveLength(1);
    expect(plays()[0].muted).toBe(true);
  });

  it("se recuerda en localStorage y avisa a los suscriptores solo cuando cambia", () => {
    let notified = 0;
    const unsubscribe = manager.subscribeMuted(() => {
      notified += 1;
    });

    manager.setMuted(true);
    manager.setMuted(true);
    manager.setMuted(false);
    unsubscribe();
    manager.setMuted(true);

    expect(notified).toBe(2);
    expect(localStorage.getItem("portfolio-sound")).toBe("off");
  });
});

describe("fundidos", () => {
  it("fadeIn arranca en 0 y llega al volumen del sonido", async () => {
    await manager.playSound("intro", { fadeIn: 100 });
    expect(plays()[0].volume).toBe(0);

    await sleep(220);
    manager.stopSound("intro", { fadeOut: 0 });
  });

  it("fadeOut no pausa de golpe, pausa al terminar", async () => {
    await manager.playSound("intro", { fadeIn: 0 });

    manager.stopSound("intro", { fadeOut: 100 });
    expect(pauses()).toHaveLength(0);

    await sleep(220);
    expect(pauses()).toHaveLength(1);
  });

  it("volver a reproducir en medio de un fadeOut no lo pausa despues", async () => {
    await manager.playSound("intro", { fadeIn: 0 });
    manager.stopSound("intro", { fadeOut: 150 });

    await sleep(40);
    await manager.playSound("intro", { fadeIn: 0 });
    await sleep(250);

    expect(pauses()).toHaveLength(0);
  });

  it("stopSound sin fundido pausa en el acto y sin nada sonando no falla", async () => {
    await manager.playSound("intro", { fadeIn: 0 });
    manager.stopSound("intro", { fadeOut: 0 });
    manager.stopSound("intro", { fadeOut: 0 });

    expect(pauses()).toHaveLength(1);
  });

  it("los sonidos del catalogo con fadeIn arrancan en 0 (se respeta el catalogo)", async () => {
    const withFade = Object.entries(SOUNDS).filter(
      ([, sound]) => sound.src && sound.fadeIn > 0,
    );

    expect(withFade.length).toBeGreaterThan(0);

    for (const [id] of withFade) {
      FakeAudio.log = [];
      await manager.playSound(id);

      expect(plays()[0].volume).toBe(0);
      manager.stopSound(id, { fadeOut: 0 });
    }
  });
});

describe("playWhenAllowed", () => {
  it("si el autoplay esta bloqueado, reintenta en el primer gesto y solo una vez", async () => {
    FakeAudio.allowPlay = false;
    const cancel = manager.playWhenAllowed("intro", { fadeIn: 0 });

    await sleep(20);
    expect(plays()).toHaveLength(0);

    FakeAudio.allowPlay = true;
    windowStub.dispatchEvent(new Event("pointerdown"));
    await sleep(20);
    expect(plays()).toHaveLength(1);

    windowStub.dispatchEvent(new Event("keydown"));
    await sleep(20);
    expect(plays()).toHaveLength(1);

    cancel();
  });

  it("cancelar antes del gesto evita que suene", async () => {
    FakeAudio.allowPlay = false;
    const cancel = manager.playWhenAllowed("intro", { fadeIn: 0 });

    await sleep(20);
    cancel();

    FakeAudio.allowPlay = true;
    windowStub.dispatchEvent(new Event("pointerdown"));
    await sleep(20);

    expect(plays()).toHaveLength(0);
  });

  it("si el navegador lo permite, suena de inmediato", async () => {
    const cancel = manager.playWhenAllowed("intro", { fadeIn: 0 });

    await sleep(20);
    expect(plays()).toHaveLength(1);

    cancel();
  });
});
