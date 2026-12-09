import { useContext } from "react";
import { AudioListenerContext } from "./AudioListenerContext";

export const useAudioListener = () => {
  const listener = useContext(AudioListenerContext);

  if (!listener) {
    throw new Error("useAudioListener must be used inside AudioProvider");
  }

  return listener;
};
