import { useLayoutEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";

/**
 * Carga un .glb (cacheado por drei) y configura sombras una sola vez.
 *
 * Antes cada modelo hacia `scene.traverse(...)` en el cuerpo del componente, es decir
 * en cada render. Aca el recorrido corre solo cuando cambia el modelo o las opciones.
 *
 * - clone: usar cuando el mismo .glb se monta mas de una vez (ej. las chinches).
 *   Un mismo Object3D no puede tener dos padres: sin clonar, solo el ultimo se vería.
 *   El clon comparte geometria y materiales, asi que no duplica memoria de GPU.
 */
export const useShadowModel = (
  url,
  { clone = false, castShadow = true, receiveShadow = true } = {},
) => {
  const { scene } = useGLTF(url);

  const model = useMemo(
    () => (clone ? scene.clone(true) : scene),
    [scene, clone],
  );

  useLayoutEffect(() => {
    model.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = castShadow;
      child.receiveShadow = receiveShadow;
    });
  }, [model, castShadow, receiveShadow]);

  return model;
};
