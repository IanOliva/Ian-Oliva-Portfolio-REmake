import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { usePortfolio } from "@/context/PortfolioContext";

const CAMERA_POSITIONS = {
  hero: {
    position: [2, 3, -1.8],
    target: [1, 1.2, -4.5],
  },

  projects: {
    position: [-2.4, 2.6, -2.2],
    target: [-4.5, 1.4, -4],
  },

  about: {
    position: [2.2, 3.0, -1],
    target: [4.85, 2.8, -1],
  },

  contact: {
    position: [2.8, 3.2, 1.2],
    target: [4.9, 3, 2],
  },

  ending: {
    position: [2.8, 2.4, 2.8],
    target: [4.95, 1.5, 3.5],
  },
};

const START_POSITION = [-4, 4.5, 4.5];
const BASE_ROTATION = { x: -0.35, y: -0.55 };

// Velocidades de suavizado (1/segundo). Equivalen a los lerp por frame de antes
// (0.045 y 0.04 a 60 fps), pero ahora no cambian segun la tasa de refresco del monitor.
const TRAVEL_DAMPING = 2.8;
const LOOK_DAMPING = 2.5;

// Evita saltos enormes al volver de otra pestaña (delta gigante).
const MAX_DELTA = 0.1;

const ARRIVAL_DISTANCE = 0.03;
const ARRIVAL_ROTATION = 0.001;

const CameraController = () => {
  const { camera } = useThree();

  const {
    activeSection,
    inspectedObject,
    cameraTarget,
    isCameraMoving,
    finishCameraMovement,
    isReturning,
    setIsReturning,
  } = usePortfolio();

  const targetRotation = useRef({ ...BASE_ROTATION });
  const currentRotation = useRef({ ...BASE_ROTATION });

  const targetPosition = useRef(new THREE.Vector3());
  const targetQuaternion = useRef(new THREE.Quaternion());
  const returnPosition = useRef(new THREE.Vector3());
  const returnQuaternion = useRef(new THREE.Quaternion());
  const targetLookAt = useRef(new THREE.Vector3());

  const isTravelling = useRef(false);

  // Camara auxiliar para calcular hacia donde mira el destino. Se crea una vez
  // (antes se hacia camera.clone() en cada navegacion).
  const lookHelper = useMemo(() => new THREE.PerspectiveCamera(), []);

  /*
   * Posicion inicial. Layout effect: se aplica antes del primer frame pintado.
   */
  useLayoutEffect(() => {
    camera.position.set(...START_POSITION);
    camera.rotation.set(BASE_ROTATION.x, BASE_ROTATION.y, 0);
  }, [camera]);

  /*
   * Cuando recibimos una navegacion, preparamos el destino de la camara.
   */
  useEffect(() => {
    if (!cameraTarget?.section) return;

    const destination = CAMERA_POSITIONS[cameraTarget.section];

    if (!destination) return;

    // Guardamos donde estaba la camara antes del viaje
    returnPosition.current.copy(camera.position);
    returnQuaternion.current.copy(camera.quaternion);

    targetPosition.current.set(...destination.position);
    targetLookAt.current.set(...destination.target);

    lookHelper.position.copy(targetPosition.current);
    lookHelper.lookAt(targetLookAt.current);

    targetQuaternion.current.copy(lookHelper.quaternion);

    isTravelling.current = true;
  }, [cameraTarget, camera, lookHelper]);

  /*
   * Movimiento del mouse.
   */
  useEffect(() => {
    const handleMouseMove = (event) => {
      if (activeSection || inspectedObject || isCameraMoving) {
        return;
      }

      const normalizedX = (event.clientX / window.innerWidth) * 2 - 1;
      const normalizedY = (event.clientY / window.innerHeight) * 2 - 1;

      targetRotation.current.y = BASE_ROTATION.y - normalizedX * 0.12;
      targetRotation.current.x = BASE_ROTATION.x - normalizedY * 0.08;
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [activeSection, inspectedObject, isCameraMoving]);

  useEffect(() => {
    if (!isReturning) return;

    targetPosition.current.copy(returnPosition.current);
    targetQuaternion.current.copy(returnQuaternion.current);

    isTravelling.current = true;
  }, [isReturning]);

  /*
   * Un solo loop: el de R3F. Antes habia un requestAnimationFrame propio que se
   * cancelaba y recreaba cada vez que cambiaba el estado de la navegacion.
   */
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, MAX_DELTA);

    // CAMERA TRAVEL
    if (isTravelling.current) {
      const t = 1 - Math.exp(-TRAVEL_DAMPING * delta);

      camera.position.lerp(targetPosition.current, t);
      camera.quaternion.slerp(targetQuaternion.current, t);

      const distance = camera.position.distanceTo(targetPosition.current);
      const rotationDifference =
        1 - Math.abs(camera.quaternion.dot(targetQuaternion.current));

      if (distance < ARRIVAL_DISTANCE && rotationDifference < ARRIVAL_ROTATION) {
        camera.position.copy(targetPosition.current);
        camera.quaternion.copy(targetQuaternion.current);

        isTravelling.current = false;

        if (isReturning) {
          setIsReturning(false);
        } else {
          finishCameraMovement();
        }
      }
    }

    // MOUSE LOOK
    if (
      !isTravelling.current &&
      !activeSection &&
      !inspectedObject &&
      !isCameraMoving
    ) {
      const t = 1 - Math.exp(-LOOK_DAMPING * delta);

      currentRotation.current.x +=
        (targetRotation.current.x - currentRotation.current.x) * t;
      currentRotation.current.y +=
        (targetRotation.current.y - currentRotation.current.y) * t;

      camera.rotation.set(currentRotation.current.x, currentRotation.current.y, 0);
    }
  });

  return null;
};

export default CameraController;
