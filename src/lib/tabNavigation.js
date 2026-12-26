// Navegacion por teclado de una lista de pestanas: flechas (con vuelta), Inicio y Fin.
// Devuelve el nuevo indice, o null si la tecla no es de navegacion.
export const getNextTabIndex = (key, index, total) => {
  if (total <= 0) return null;

  switch (key) {
    case "ArrowDown":
    case "ArrowRight":
      return (index + 1) % total;
    case "ArrowUp":
    case "ArrowLeft":
      return (index - 1 + total) % total;
    case "Home":
      return 0;
    case "End":
      return total - 1;
    default:
      return null;
  }
};
