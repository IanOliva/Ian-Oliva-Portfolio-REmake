// Dobles minimos de lo que el navegador ofrece y los tests no tienen (entorno de Node).

/** Audio simulado: registra cada play / pause y puede rechazar el autoplay. */
export class FakeAudio {
  static allowPlay = true;
  static log = [];

  static reset() {
    FakeAudio.allowPlay = true;
    FakeAudio.log = [];
  }

  constructor(src) {
    this.src = src;
    this.paused = true;
    this.ended = false;
    this.volume = 1;
    this.muted = false;
    this.loop = false;
    this.currentTime = 0;
  }

  addEventListener() {}

  cloneNode() {
    return new FakeAudio(this.src);
  }

  play() {
    if (!FakeAudio.allowPlay) {
      return Promise.reject(new Error("NotAllowedError"));
    }

    this.paused = false;
    FakeAudio.log.push({
      type: "play",
      src: this.src,
      volume: this.volume,
      muted: this.muted,
      loop: this.loop,
    });

    return Promise.resolve();
  }

  pause() {
    this.paused = true;
    FakeAudio.log.push({ type: "pause", src: this.src });
  }
}

/** localStorage en memoria. `initial` precarga valores (por ejemplo el idioma). */
export const createStorage = (initial = {}) => {
  const data = { ...initial };

  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
};

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
