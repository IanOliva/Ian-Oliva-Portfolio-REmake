// Vineta oscura sobre el Canvas: oscurece los bordes y concentra la mirada en el centro.
// Es solo CSS (sin pasada de post-procesado), asi que no cuesta nada en la GPU.
const Vignette = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0"
    style={{
      background:
        "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.55) 85%, rgba(0,0,0,0.85) 100%)",
    }}
  />
);

export default Vignette;
