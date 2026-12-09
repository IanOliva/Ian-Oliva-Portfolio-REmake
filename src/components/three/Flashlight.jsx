import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { usePortfolio } from "@/context/PortfolioContext";
import { useQuality } from "@/context/useQuality";
import { useHorrorFlicker } from "./hooks/useHorrorFlicker";
import { FLASHLIGHT_ANGLE, flashlightState } from "./flashlightState";

const INTENSITY = 45;
const AIM_DISTANCE = 10;

// Velocidades de suavizado (1/segundo).
const AIM_LAG = 9; // la linterna "pesa": sigue al cursor con un pequeno retraso
const FADE_SPEED = 6; // encendido / apagado

// Donde se sostiene la linterna respecto de la camara (derecha, abajo, adelante).
const SHOULDER_OFFSET = new THREE.Vector3(0.35, -0.25, -0.2);

// Vectores temporales reutilizados: nada se aloca dentro del loop.
const desiredDirection = new THREE.Vector3();
const lightPosition = new THREE.Vector3();

/**
 * Linterna en primera persona: un SpotLight que sale de la camara y apunta hacia donde
 * esta el cursor. No hace raycast contra la escena (seria caro por frame): ilumina lo que
 * quede en la direccion del puntero, que es justo lo que haria una linterna real.
 *
 * Cuando hay un viaje de camara o una ventana abierta apunta al centro de la pantalla,
 * donde queda el objeto enfocado, asi nunca se queda iluminando "otra cosa".
 */
const Flashlight = () => {
  const lightRef = useRef();
  const { camera, scene } = useThree();
  const { flashlightOn, isCameraMoving, isReturning, activeSection } =
    usePortfolio();

  // En un viaje o con una ventana abierta apunta al centro (donde queda el objeto enfocado).
  // Al inspeccionar un objeto NO: la linterna es la herramienta para examinarlo y sigue al cursor.
  const aimAtCenter = isCameraMoving || isReturning || Boolean(activeSection);
  const { settings } = useQuality();

  const target = useMemo(() => new THREE.Object3D(), []);
  const fade = useRef(flashlightOn ? 1 : 0);
  const aim = useRef(new THREE.Vector3(0, 0, -1));
  const aimReady = useRef(false);

  // El target de un SpotLight tiene que estar en la escena para que se actualice.
  useEffect(() => {
    const light = lightRef.current;

    if (!light) return;

    light.target = target;
    scene.add(target);

    return () => {
      scene.remove(target);
    };
  }, [scene, target]);

  useFrame(({ pointer }, rawDelta) => {
    const light = lightRef.current;

    if (!light) return;

    const delta = Math.min(rawDelta, 0.1);

    fade.current = THREE.MathUtils.damp(
      fade.current,
      flashlightOn ? 1 : 0,
      FADE_SPEED,
      delta,
    );

    // Direccion deseada: el rayo del cursor (o el centro de la pantalla si hay una seccion).
    camera.updateMatrixWorld();

    desiredDirection
      .set(aimAtCenter ? 0 : pointer.x, aimAtCenter ? 0 : pointer.y, 0.5)
      .unproject(camera)
      .sub(camera.position)
      .normalize();

    if (aimReady.current) {
      aim.current
        .lerp(desiredDirection, 1 - Math.exp(-AIM_LAG * delta))
        .normalize();
    } else {
      aim.current.copy(desiredDirection);
      aimReady.current = true;
    }

    lightPosition
      .copy(SHOULDER_OFFSET)
      .applyQuaternion(camera.quaternion)
      .add(camera.position);

    light.position.copy(lightPosition);
    target.position.copy(lightPosition).addScaledVector(aim.current, AIM_DISTANCE);

    // Lo leen otros efectos (el polvo se ilumina solo dentro del haz).
    flashlightState.position.copy(lightPosition);
    flashlightState.direction.copy(aim.current);
  });

  // Falla de forma esporadica (mas espaciada que la lampara). Debe ir DESPUES del
  // useFrame de arriba: asi el fundido ya esta actualizado cuando se lee.
  useHorrorFlicker(lightRef, {
    base: () => INTENSITY * fade.current,
    enabled: flashlightOn && !activeSection,
    gap: [20, 40],
    duration: [0.15, 0.5],
    floor: 0.15,
  });

  // Despues del parpadeo: la intensidad ya incluye las fallas, y el polvo las sigue.
  useFrame(() => {
    const light = lightRef.current;

    flashlightState.strength = light ? light.intensity / INTENSITY : 0;
  });

  return (
    <spotLight
      ref={lightRef}
      color="#ffe9c4"
      intensity={0}
      angle={FLASHLIGHT_ANGLE}
      penumbra={0.7}
      distance={16}
      decay={2}
      castShadow={settings.shadows}
      shadow-mapSize-width={512}
      shadow-mapSize-height={512}
      shadow-camera-near={0.3}
      shadow-camera-far={16}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
    />
  );
};

export default Flashlight;
