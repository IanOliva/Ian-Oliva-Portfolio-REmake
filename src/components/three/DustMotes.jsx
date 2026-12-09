import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial, Vector3 } from "three";
import { useQuality } from "@/context/useQuality";
import { FLASHLIGHT_ANGLE, flashlightState } from "./flashlightState";

// Perillas de ajuste del polvo.
const POINT_SIZE = 18; // tamano base de cada mota
const MAX_POINT_PX = 10; // tope de tamano en pantalla (motas muy cercanas a la camara)
const BEAM_BRIGHTNESS = 0.9; // cuanto se ilumina una mota dentro del haz
const LAMP_GLOW = 0.3; // brillo tenue de las motas cerca de la lampara
const BASE_ALPHA = 0.03; // visibilidad minima fuera de toda luz
const CONE_WIDEN = 1.15; // el haz del polvo es un poco mas ancho que el del SpotLight
const DRIFT_SPEED = 1; // 0 = quieto

// Limites de la sala donde flota el polvo.
const BOUNDS = { x: 4.8, zMin: -4.8, zMax: 4.8, yMin: 0.3, yMax: 4.8 };

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

// PRNG con semilla: el polvo queda igual en cada visita y el render es puro.
const createRandom = (seed) => {
  let a = seed >>> 0;

  return () => {
    a += 0x6d2b79f5;
    let t = a;

    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uMaxPx;
  uniform float uPixelRatio;
  uniform vec3 uLightPos;
  uniform vec3 uLightDir;
  uniform float uConeCos;
  uniform float uBeam;
  uniform vec3 uLampPos;
  uniform float uBeamBrightness;
  uniform float uLampGlow;
  uniform float uBaseAlpha;
  attribute float aSeed;
  varying float vAlpha;

  void main() {
    // Deriva lenta, calculada en la GPU a partir del tiempo y la semilla de cada mota.
    vec3 p = position;
    p.x += sin(uTime * 0.15 + aSeed * 30.0) * 0.35;
    p.y += sin(uTime * 0.11 + aSeed * 17.0) * 0.25;
    p.z += cos(uTime * 0.13 + aSeed * 23.0) * 0.35;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Dentro del cono de la linterna: se ilumina, con borde suave y fundido con la distancia.
    vec3 toP = p - uLightPos;
    float d = max(length(toP), 0.0001);
    float cosA = dot(toP / d, uLightDir);
    float inner = mix(uConeCos, 1.0, 0.6);
    float beam = smoothstep(uConeCos, inner, cosA)
               * (1.0 - smoothstep(5.0, 14.0, d))
               * smoothstep(0.4, 1.5, d)
               * uBeam;

    // Resplandor tenue cerca de la lampara del techo.
    float lamp = (1.0 - smoothstep(0.8, 3.2, distance(p, uLampPos))) * uLampGlow;

    float twinkle = 0.75 + 0.25 * sin(uTime * (0.6 + aSeed * 1.2) + aSeed * 40.0);
    vAlpha = (uBaseAlpha + beam * uBeamBrightness + lamp) * twinkle;

    float size = uSize * (0.6 + aSeed * 0.8) * uPixelRatio / max(-mv.z, 0.1);
    gl_PointSize = clamp(size, 1.0, uMaxPx * uPixelRatio);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha;

    if (a < 0.003) discard;

    gl_FragColor = vec4(1.0, 0.92, 0.78, a);
  }
`;

/**
 * Polvo en suspension: motas que casi no se ven hasta que las cruza el haz de la linterna
 * (o la luz de la lampara). Un solo draw call; la deriva y la iluminacion se calculan en
 * el vertex shader, asi que no hay trabajo de JS por particula en cada frame.
 *
 * Con prefers-reduced-motion el polvo queda quieto (sigue iluminandose con el haz).
 *
 * @param {[number, number, number]} lampPosition  posicion de la lampara del techo
 */
const DustMotes = ({ lampPosition }) => {
  const { settings } = useQuality();
  const count = settings.dustCount;

  const geometry = useMemo(() => {
    const random = createRandom(20260);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (random() * 2 - 1) * BOUNDS.x;
      positions[i * 3 + 1] = BOUNDS.yMin + random() * (BOUNDS.yMax - BOUNDS.yMin);
      positions[i * 3 + 2] = BOUNDS.zMin + random() * (BOUNDS.zMax - BOUNDS.zMin);
      seeds[i] = random();
    }

    const result = new BufferGeometry();

    result.setAttribute("position", new BufferAttribute(positions, 3));
    result.setAttribute("aSeed", new BufferAttribute(seeds, 1));

    return result;
  }, [count]);

  const reducedMotion = useMemo(prefersReducedMotion, []);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uSize: { value: POINT_SIZE },
          uMaxPx: { value: MAX_POINT_PX },
          uPixelRatio: { value: 1 },
          uLightPos: { value: new Vector3() },
          uLightDir: { value: new Vector3(0, 0, -1) },
          uConeCos: { value: Math.cos(FLASHLIGHT_ANGLE * CONE_WIDEN) },
          uBeam: { value: 0 },
          uLampPos: { value: new Vector3(...lampPosition) },
          uBeamBrightness: { value: BEAM_BRIGHTNESS },
          uLampGlow: { value: LAMP_GLOW },
          uBaseAlpha: { value: BASE_ALPHA },
        },
      }),
    [lampPosition],
  );

  useEffect(
    () => () => {
      geometry.dispose();
    },
    [geometry],
  );

  useEffect(
    () => () => {
      material.dispose();
    },
    [material],
  );

  useFrame(({ clock, gl }) => {
    const uniforms = material.uniforms;

    uniforms.uTime.value = reducedMotion ? 0 : clock.elapsedTime * DRIFT_SPEED;
    uniforms.uPixelRatio.value = gl.getPixelRatio();
    uniforms.uLightPos.value.copy(flashlightState.position);
    uniforms.uLightDir.value.copy(flashlightState.direction);
    uniforms.uBeam.value = Math.min(1, flashlightState.strength);
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
};

export default DustMotes;
