import { createContext, useContext, useEffect, useState } from "react";
import { FINAL_SECTION, REQUIRED_SECTIONS } from "@/data/exploration";
import { playObjectSound } from "@/audio/objectSounds";
import {
  INSPECTION_NARRATION_MS,
  getInspection,
  isInspectable,
} from "@/data/inspection";

const PortfolioContext = createContext(null);

const VISITED_STORAGE_KEY = "portfolio-visited-sections";
const SESSION_START_KEY = "portfolio-session-start";

// La linterna arranca encendida solo con mouse: en pantallas tactiles no hay "cursor"
// que la apunte y el cuarto a oscuras seria dificil de explorar.
const prefersFinePointer = () =>
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.("(pointer: fine)").matches);

const SOUND_STORAGE_KEY = "portfolio-sound";

// El sonido ambiente arranca activo salvo que el visitante lo haya silenciado antes.
const loadSoundPreference = () => {
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
};

// Cuánto tiempo queda en pantalla un mensaje del personaje.
const NARRATION_MS = 3500;

// El progreso dura lo que dura la visita: sobrevive a recargar la página,
// pero se reinicia en una visita nueva.
const loadVisitedSections = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(VISITED_STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

// Momento en que empezó la visita. Se guarda para que recargar la página
// no reinicie el tiempo.
const loadSessionStart = () => {
  try {
    const saved = Number(sessionStorage.getItem(SESSION_START_KEY));

    if (Number.isFinite(saved) && saved > 0) return saved;

    const now = Date.now();
    sessionStorage.setItem(SESSION_START_KEY, String(now));
    return now;
  } catch {
    return Date.now();
  }
};

export const PortfolioProvider = ({ children }) => {
  const [hoveredObject, setHoveredObject] = useState(null);

  const [activeSection, setActiveSection] = useState(null);

  // Objeto que se esta inspeccionando (la camara esta enfrente y no hay modal), o null.
  const [inspectedObject, setInspectedObject] = useState(null);

  // Elemento resaltado dentro del objeto inspeccionado (por hover, clic o foco de teclado).
  const [inspectFocus, setInspectFocus] = useState(null);

  const [cameraTarget, setCameraTarget] = useState(null);

  const [isCameraMoving, setIsCameraMoving] = useState(false);

  const [isReturning, setIsReturning] = useState(false);

  const [visitedSections, setVisitedSections] = useState(loadVisitedSections);

  const [narration, setNarration] = useState(null);

  const [flashlightOn, setFlashlightOn] = useState(prefersFinePointer);

  const toggleFlashlight = () => setFlashlightOn((current) => !current);

  const [soundOn, setSoundOn] = useState(loadSoundPreference);

  const toggleSound = () => setSoundOn((current) => !current);

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, soundOn ? "on" : "off");
    } catch {
      // Sin almacenamiento la preferencia vale solo para esta visita.
    }
  }, [soundOn]);

  const [sessionStart] = useState(loadSessionStart);

  const getElapsedSeconds = () =>
    Math.max(0, Math.round((Date.now() - sessionStart) / 1000));

  useEffect(() => {
    if (!narration) return;

    const timeout = setTimeout(
      () => setNarration(null),
      narration.duration ?? NARRATION_MS,
    );

    return () => clearTimeout(timeout);
  }, [narration]);

  // Mensajes cortos del personaje. Cada llamada reinicia el tiempo en pantalla.
  // `duration` (ms) reemplaza el tiempo por defecto para frases mas largas.
  const say = (key, { duration } = {}) =>
    setNarration({ key, id: Date.now(), duration });

  useEffect(() => {
    try {
      sessionStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(visitedSections));
    } catch {
      // El almacenamiento puede no estar disponible; el progreso sigue en memoria.
    }
  }, [visitedSections]);

  const markVisited = (section) => {
    setVisitedSections((current) =>
      current.includes(section) ? current : [...current, section],
    );
  };

  const explorationProgress = {
    count: REQUIRED_SECTIONS.filter((id) => visitedSections.includes(id)).length,
    total: REQUIRED_SECTIONS.length,
  };
  explorationProgress.isComplete =
    explorationProgress.count === explorationProgress.total;

  // Hay un viaje en curso, una sección volviendo, algo abierto o un objeto inspeccionado.
  const isBusy =
    isCameraMoving ||
    isReturning ||
    Boolean(activeSection) ||
    Boolean(inspectedObject);

  const isSectionLocked = (section) =>
    section === FINAL_SECTION && !explorationProgress.isComplete;

  const openSection = (section) => {
    setActiveSection(section);
    markVisited(section);
  };

  const closeSection = () => {
    setActiveSection(null);
    setIsReturning(true);
  };

  // Resalta un elemento del objeto inspeccionado y, si se pasa, el personaje lo comenta.
  // No repite la frase mientras ya esta en pantalla (el cursor temblando no la reinicia).
  const inspect = (id, narrationKey) => {
    setInspectFocus(id);

    if (narrationKey && narration?.key !== narrationKey) {
      say(narrationKey, { duration: INSPECTION_NARRATION_MS });
    }
  };

  // Solo quita el resaltado si sigue siendo el de este elemento.
  const releaseInspect = (id) => {
    setInspectFocus((current) => (current === id ? null : current));
  };

  const exitInspection = () => {
    setInspectedObject(null);
    setInspectFocus(null);
    setIsReturning(true);
  };

  const navigateToObject = (section) => {
    // Se ignora el pedido si ya hay un viaje en curso o una sección abierta.
    if (isBusy) return;

    // Una sección bloqueada no se abre: el personaje lo comenta y nada más.
    if (isSectionLocked(section)) {
      say("narrator.locked");
      playObjectSound(section, "locked");
      return;
    }

    // Cada objeto suena a su manera. Pasan por aca los tres caminos: clic en el objeto 3D,
    // la barra de navegacion y el boton de la puerta.
    playObjectSound(section, "interact");

    setCameraTarget({
      section,
    });

    setIsCameraMoving(true);
  };

  const finishCameraMovement = () => {
    const section = cameraTarget?.section;

    if (section && isInspectable(section)) {
      // No se abre ventana: la camara se queda enfrente y se puede examinar cada elemento.
      // Llegar cuenta como visita (para abrir la puerta del final).
      setInspectedObject(section);
      markVisited(section);
      setHoveredObject(null);
      say(getInspection(section).arrival, { duration: INSPECTION_NARRATION_MS });
    } else if (section) {
      setActiveSection(section);
      markVisited(section);
    }

    setIsCameraMoving(false);
    setCameraTarget(null);
  };

  return (
    <PortfolioContext.Provider
      value={{
        hoveredObject,
        setHoveredObject,

        activeSection,
        openSection,
        closeSection,

        inspectedObject,
        inspectFocus,
        inspect,
        releaseInspect,
        exitInspection,

        cameraTarget,
        isCameraMoving,
        navigateToObject,
        finishCameraMovement,

        isReturning,
        setIsReturning,

        flashlightOn,
        toggleFlashlight,

        soundOn,
        toggleSound,

        isBusy,
        isSectionLocked,
        narration,
        say,

        visitedSections,
        explorationProgress,
        getElapsedSeconds,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);

  if (!context) {
    throw new Error("usePortfolio must be used inside PortfolioProvider");
  }

  return context;
};