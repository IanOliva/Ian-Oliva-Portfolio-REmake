import { useMemo } from "react";
import { Vector2 } from "three";
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  ToneMapping,
} from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";

// Valores de ajuste del look. Todos son sutiles a proposito: en survival horror el
// efecto tiene que sentirse, no verse.
const BLOOM_INTENSITY = 0.35;
const BLOOM_THRESHOLD = 0.85; // solo lo muy brillante (la lampara) brilla
const GRAIN_OPACITY = 0.4;
const ABERRATION = 0.0007;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/**
 * Cadena de post-procesado (se carga con React.lazy y solo en calidad "high").
 *
 * IMPORTANTE: cuando hay un EffectComposer, el tone mapping del renderer deja de
 * aplicarse a la imagen final, por eso ToneMapping va explicito y ultimo, con el mismo
 * ACES Filmic que usa Canvas por defecto. Sin el, la escena se veria mas lavada.
 *
 * Con prefers-reduced-motion se omiten el grano animado y la aberracion cromatica.
 */
const PostEffects = () => {
  const reducedMotion = useMemo(prefersReducedMotion, []);
  const aberrationOffset = useMemo(
    () => new Vector2(ABERRATION, ABERRATION),
    [],
  );

  // Dos composers en vez de hijos condicionales: EffectComposer espera efectos validos.
  if (reducedMotion) {
    return (
      <EffectComposer multisampling={4}>
        <Bloom
          mipmapBlur
          intensity={BLOOM_INTENSITY}
          luminanceThreshold={BLOOM_THRESHOLD}
        />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={4}>
      <Bloom
        mipmapBlur
        intensity={BLOOM_INTENSITY}
        luminanceThreshold={BLOOM_THRESHOLD}
      />
      <ChromaticAberration
        offset={aberrationOffset}
        radialModulation={false}
        modulationOffset={0}
      />
      <Noise
        premultiply
        blendFunction={BlendFunction.SOFT_LIGHT}
        opacity={GRAIN_OPACITY}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
};

export default PostEffects;
