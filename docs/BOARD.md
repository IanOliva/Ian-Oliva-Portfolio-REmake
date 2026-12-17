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
- Lugar libre: arriba a la derecha (~ x 1.7, y 1.2) y abajo al centro (~ x 0, y -1).

## El expediente ("Sobre mi")

El papel de abajo a la izquierda, atado con hilo rojo al retrato, abre la seccion "Sobre mi" al
hacer clic (o desde su boton en la barra). Al cerrar la ventana se vuelve a la inspeccion del
pizarron; la camara solo regresa con "Volver" / Esc. En `boardLayout.js` es el item con
`opens: "about"`: cualquier item puede abrir una seccion con ese campo. Su imagen sale de
`scripts/generate-board-dossier.py`.

## Inspeccion (el pizarron ya no abre "Sobre mi" solo)

Al seleccionar el pizarron la camara se posiciona enfrente y **no se abre ninguna ventana**:
se puede examinar cada elemento. Llegar cuenta como visita (para abrir la puerta del final).

- **Hover / clic / toque** sobre una foto: se aclara y se despega un poco, y el personaje la
  comenta. La linterna sigue al cursor (en otras secciones apunta al centro).
- **Barra inferior derecha**: un boton por elemento (teclado, tactil, lector de pantalla) y
  "Volver (Esc)" para soltar el pizarron y que la camara regrese.
- **Textos**: `narrator.board.<id>` en `src/i18n/es.js` y `en.js` (mas `arrive` al llegar).
  Cada foto nueva en `BOARD_ITEMS` necesita su texto `narrator.board.<id>` y su etiqueta
  `inspect.items.<id>` en los dos idiomas.
- **Datos**: `src/data/inspection.js` define que objetos se inspeccionan (hoy solo `about`).

`AboutSection` (el contenido de "Sobre mi") sigue en el proyecto pero ya no se abre desde
ningun lado. Para reconectarlo, por ejemplo al hacer clic en el retrato, habria que llamar a
`openSection("about")` desde un elemento del pizarron.
