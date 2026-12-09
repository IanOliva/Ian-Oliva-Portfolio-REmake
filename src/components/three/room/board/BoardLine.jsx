import { useMemo } from "react";
import { Vector3 } from "three";
import { QuadraticBezierLine } from "@react-three/drei";

// Sombra del hilo sobre el corcho: desplazada hacia abajo-derecha y un poco mas atras.
const SHADOW_OFFSET = new Vector3(0.03, -0.035, -0.03);

/**
 * Hilo rojo entre dos chinches.
 *
 * Un hilo flojo cuelga por gravedad: la curva se dobla hacia ABAJO (eje Y del pizarron)
 * segun el largo del hilo. Antes se curvaba solo sobre el eje X, asi que un hilo vertical
 * u horizontal quedaba mal sin importar el valor de `curve`.
 *
 * Los extremos son los centros de las cabezas de las chinches: pasar los mismos valores
 * que `BoardPin` (el hilo sale justo de la chinche).
 *
 * @param {[number, number, number]} start   extremo inicial (coordenadas del pizarron)
 * @param {[number, number, number]} end     extremo final
 * @param {number} sag        cuanto cuelga, como fraccion del largo (0 = tenso, 0.15 = flojo)
 * @param {boolean} shadow    dibuja una sombra suave del hilo sobre el corcho
 */
const BoardLine = ({
  start = [0, 0, 0],
  end = [1, 1, 0],
  color = "#4f1212",
  sag = 0.07,
  lineWidth = 3,
  shadow = true,
}) => {
  const curve = useMemo(() => {
    const from = new Vector3(...start);
    const to = new Vector3(...end);

    // En una curva de Bezier cuadratica el punto medio recorre solo la MITAD del desvio
    // del punto de control: por eso se duplica para lograr la caida pedida.
    const control = from.clone().lerp(to, 0.5);
    control.y -= from.distanceTo(to) * sag * 2;

    return {
      control: control.toArray(),
      shadowStart: from.clone().add(SHADOW_OFFSET).toArray(),
      shadowEnd: to.clone().add(SHADOW_OFFSET).toArray(),
      shadowControl: control.clone().add(SHADOW_OFFSET).toArray(),
    };
  }, [start, end, sag]);

  return (
    <>
      {shadow && (
        <QuadraticBezierLine
          start={curve.shadowStart}
          end={curve.shadowEnd}
          mid={curve.shadowControl}
          color="#000000"
          lineWidth={lineWidth + 1}
          transparent
          opacity={0.3}
        />
      )}

      <QuadraticBezierLine
        start={start}
        end={end}
        mid={curve.control}
        color={color}
        lineWidth={lineWidth}
        transparent
        opacity={0.9}
      />
    </>
  );
};

export default BoardLine;
