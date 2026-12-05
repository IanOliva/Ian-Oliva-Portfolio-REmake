import { usePortfolio } from "@/context/PortfolioContext";
import { useLanguage } from "@/context/useLanguage";

// Frases cortas del personaje, como el texto suelto de un survival horror:
// sin cuadro, con sombra para que se lea sobre cualquier fondo.
// El contenedor con role="status" existe siempre para que los lectores de
// pantalla anuncien el texto cuando aparece.
const NarratorMessage = () => {
  const { narration } = usePortfolio();
  const { t } = useLanguage();

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50"
    >
      {narration && (
        <>
          {/* Degradado muy suave para dar contraste sin dibujar un cuadro */}
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/60 to-transparent" />

          <p
            key={narration.id}
            className="relative px-6 pb-24 text-center font-typewriter text-xl tracking-wide text-white animate-narration motion-reduce:animate-none md:text-2xl [text-shadow:0_2px_3px_rgba(0,0,0,0.95),0_0_14px_rgba(0,0,0,0.85)]"
          >
            {t(narration.key)}
          </p>
        </>
      )}
    </div>
  );
};

export default NarratorMessage;