# Pizarron (seccion "about")

Tablero de investigacion con la linea de tiempo: el mapa (donde empezo todo), CUDI 2021,
UTN 2024, Jalasoft 2026, y de vuelta a Ian. Todo el layout vive en `src/data/boardLayout.js`.

## Agregar una foto
1. Copiar la imagen a `src/assets/textures/board/`.
2. En `Board.jsx`: importarla y registrarla en `IMAGES` (`miFoto: miFotoImport`).
3. En `boardLayout.js`, agregar a `BOARD_ITEMS`:

       { id: "nueva", image: "miFoto", at: [x, y], z: 0.02, height: 0.72, aspect: 0.86, tilt: 0.05 }

   `aspect` es ancho/alto de la imagen (ej. 674/784). Origen en el centro del pizarron;
   el corcho llega a x = +-2.1 e y = -1.4 .. 1.5.

## Agregar un hilo
En `BOARD_STRINGS`: `{ from: "id1", fromAnchor: "right", to: "id2", toAnchor: "left" }`.
Los bordes posibles son `top`, `bottom`, `left` y `right`; conviene el que mira a la otra
foto para que el hilo no tape una imagen. `sag` (opcional) es cuanto cuelga (0 = tenso).
La chinche se crea sola en cada extremo.

## Ajustes
- Tamano de las chinches: prop `scale` de `BoardPin` (por defecto 6).
- Color/grosor de los hilos: props de `BoardLine`.
- Lugar libre: abajo a la izquierda (~ x -1.2, y -0.7), pensado para una nota (ver props narrativos).
