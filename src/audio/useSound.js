import { useSyncExternalStore } from "react";
import {
  isMuted,
  playSound,
  setMuted,
  stopSound,
  subscribeMuted,
  toggleMuted,
} from "./soundManager";

/** Estado de silencio global, reactivo. */
export const useSoundMuted = () =>
  useSyncExternalStore(subscribeMuted, isMuted, () => false);

/** Todo lo necesario para un componente: estado, control y reproduccion. */
export const useSound = () => {
  const muted = useSoundMuted();

  return { muted, setMuted, toggleMuted, playSound, stopSound };
};
