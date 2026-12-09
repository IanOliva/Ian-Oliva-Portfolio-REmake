import { useCallback } from "react";
import { RepeatWrapping } from "three";
import { useTexture } from "@react-three/drei";

/**
 * Textura repetible (paredes, techo). La configuracion corre una sola vez al cargar
 * (callback estable) en vez de mutar la textura en el cuerpo del componente, que lo
 * hacia en cada render de cada pared.
 *
 * Anisotropia alta: sin ella las texturas planas vistas en angulo rasante (paredes
 * desde la camara) se ven borrosas. three la limita al maximo que soporte la GPU.
 */
export const useTiledTexture = (url, repeatX = 1, repeatY = 1) => {
  const configure = useCallback(
    (texture) => {
      texture.wrapS = texture.wrapT = RepeatWrapping;
      texture.repeat.set(repeatX, repeatY);
      texture.anisotropy = 8;
      texture.needsUpdate = true;
    },
    [repeatX, repeatY],
  );

  return useTexture(url, configure);
};
