import QualityToggle from "./QualityToggle";

// Controles de la escena (calidad, y mas adelante la linterna) apilados bajo el selector
// de idioma. Para mover todos juntos, basta con cambiar la posicion de este contenedor.
const SceneSettings = () => (
  <div className="fixed right-4 top-16 z-[60] flex flex-col items-end gap-2">
    <QualityToggle />
  </div>
);

export default SceneSettings;
