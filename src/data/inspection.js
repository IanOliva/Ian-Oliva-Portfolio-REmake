import { BOARD_ITEMS } from "./boardLayout";

/**
 * OBJETOS QUE SE INSPECCIONAN (en vez de abrir un modal)
 *
 * Al llegar la camara a una seccion listada aca, no se abre ninguna ventana: la camara se
 * queda enfrente y cada elemento del objeto se puede examinar (hover, clic o teclado) y el
 * personaje lo comenta. Se sale con Esc o con el boton "Volver".
 *
 *   arrival    frase al llegar (clave i18n)
 *   items      elementos examinables:
 *                id         el mismo id que usa el objeto 3D
 *                label      nombre corto para el boton de la barra (clave i18n)
 *                narration  lo que dice el personaje (clave i18n)
 *                opens      (opcional) seccion que abre el clic; sin esto el clic solo comenta
 *
 * Para sumar otro objeto inspeccionable: agregarlo aca y hacer que su componente 3D llame a
 * inspect(id, narration) / releaseInspect(id) (ver Board.jsx y BoardEvidence.jsx).
 */
export const INSPECTIONS = {
  about: {
    arrival: "narrator.board.arrive",
    items: BOARD_ITEMS.map(({ id, opens }) => ({
      id,
      opens,
      label: `inspect.items.${id}`,
      narration: `narrator.board.${id}`,
    })),
  },
};

// Las frases de inspeccion son mas largas que un aviso: se dejan un poco mas en pantalla.
export const INSPECTION_NARRATION_MS = 5000;

export const isInspectable = (section) => Object.hasOwn(INSPECTIONS, section);

export const getInspection = (section) => INSPECTIONS[section] ?? null;
