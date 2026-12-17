import { useId } from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/useLanguage";
import { useQuality } from "@/context/useQuality";
import { usePortfolio } from "@/context/PortfolioContext";
import { useSound } from "@/audio/useSound";
import { QUALITY_LEVELS } from "@/lib/quality";
import { FLASHLIGHT_SHORTCUT_KEY } from "@/hooks/useFlashlightShortcut";

const BUTTON =
  "cursor-target px-3 py-1.5 uppercase transition focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-500";
const ACTIVE = "bg-red-950/60 text-white";
const INACTIVE = "text-red-500 hover:text-white";

// Una fila: nombre del ajuste a la izquierda y su control a la derecha.
const Row = ({ label, labelId, children }) => (
  <div className="flex items-center justify-between gap-4">
    <span id={labelId} className="text-[11px] tracking-widest text-stone-400">
      {label}
    </span>
    {children}
  </div>
);

// Varias opciones excluyentes (idioma, graficos).
const Segmented = ({ labelId, options, value, onChange }) => (
  <div
    role="group"
    aria-labelledby={labelId}
    className="flex border border-red-900/60 bg-black/60"
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        lang={option.lang}
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
        className={cn(BUTTON, value === option.value ? ACTIVE : INACTIVE)}
      >
        {option.text}
      </button>
    ))}
  </div>
);

// Interruptor con su estado a la vista (linterna y sonido).
const Switch = ({ labelId, pressed, stateText, onClick, shortcut, title }) => (
  <button
    type="button"
    title={title}
    aria-pressed={pressed}
    aria-labelledby={labelId}
    aria-keyshortcuts={shortcut?.toUpperCase()}
    onClick={onClick}
    className={cn(
      "flex items-center gap-2 border border-red-900/60 bg-black/60",
      BUTTON,
      pressed ? ACTIVE : INACTIVE,
    )}
  >
    {stateText}
    {shortcut && (
      <kbd className="border border-current px-1 text-[10px] leading-4">
        {shortcut.toUpperCase()}
      </kbd>
    )}
  </button>
);

/**
 * Ajustes del visitante: idioma, graficos, linterna y sonido. Se usa en la barra de navegacion
 * y en la pantalla de bienvenida, asi que tiene que funcionar sin ninguna posicion propia.
 * El atajo F de la linterna no vive aca (useFlashlightShortcut): el panel suele estar cerrado.
 */
const SettingsPanel = ({ id, className }) => {
  const { t, language, setLanguage, languages } = useLanguage();
  const { quality, setQuality } = useQuality();
  const { flashlightOn, toggleFlashlight } = usePortfolio();
  const { muted, toggleMuted } = useSound();

  const ids = useId();
  const labelId = (name) => `${ids}-${name}`;

  return (
    <div
      id={id}
      role="group"
      aria-label={t("settings.label")}
      className={cn(
        "w-72 max-w-[92vw] space-y-3 border border-red-900/60 bg-black/90 p-4 font-mono text-xs backdrop-blur-md",
        "shadow-[0_12px_32px_rgba(0,0,0,0.85)] animate-fade-in motion-reduce:animate-none",
        className,
      )}
    >
      <Row label={t("settings.language")} labelId={labelId("language")}>
        <Segmented
          labelId={labelId("language")}
          value={language}
          onChange={setLanguage}
          options={languages.map((code) => ({
            value: code,
            text: code,
            lang: code,
          }))}
        />
      </Row>

      <Row label={t("settings.graphics")} labelId={labelId("graphics")}>
        <Segmented
          labelId={labelId("graphics")}
          value={quality}
          onChange={setQuality}
          options={QUALITY_LEVELS.map((level) => ({
            value: level,
            text: t(`quality.${level}`),
          }))}
        />
      </Row>

      <Row label={t("settings.flashlight")} labelId={labelId("flashlight")}>
        <Switch
          labelId={labelId("flashlight")}
          pressed={flashlightOn}
          stateText={t(flashlightOn ? "flashlight.on" : "flashlight.off")}
          onClick={toggleFlashlight}
          shortcut={FLASHLIGHT_SHORTCUT_KEY}
          title={t("flashlight.toggle")}
        />
      </Row>

      <Row label={t("settings.sound")} labelId={labelId("sound")}>
        <Switch
          labelId={labelId("sound")}
          pressed={!muted}
          stateText={t(muted ? "sound.off" : "sound.on")}
          onClick={toggleMuted}
          title={t("sound.toggle")}
        />
      </Row>
    </div>
  );
};

export default SettingsPanel;
