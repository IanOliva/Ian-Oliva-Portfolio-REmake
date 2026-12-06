import React from "react";
import { Section } from "@/components/Section";
import HighlightedText from "@/components/misc/HighlightedText";
import { useLanguage } from "@/context/useLanguage";

const HeroSection = () => {
  const { t } = useLanguage();

  return (
    <Section id="hero" className="relative overflow-hidden text-center">
      {/* Overlay CRT Scanlines */}
      <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(255,0,0,0.05)_0_2px,transparent_2px_4px)] opacity-20 animate-[scrollLines_6s_linear_infinite]" />

      <div className="flex flex-col justify-center space-y-6">
        {/* Nombre */}
        <h1 className="text-4xl md:text-8xl font-resident tracking-wider text-foreground text-glow animate-fade-in text-left">
          {t("content.hero.file")}
        </h1>
        <h2 className="text-4xl md:text-6xl font-resident tracking-wider text-foreground text-glow animate-fade-in text-left flex items-center">
          <div>
            {t("content.hero.subject")} <span className="text-primary">I</span>AN <span className="text-primary">O</span>LIVA
          </div>
           <h5 className="md:text-4xl">(ID: IO-DEV-05-06)</h5>
        </h2>


        {/* Párrafo estilo dossier */}
        <p className="max-w-3xl text-left font-mono text-lg md:text-lg text-muted-foreground opacity-0 animate-fade-in-delay-3 ">
          <HighlightedText text={t("content.hero.dossier")} />
        </p>

        {/* Guía de exploración: la habitación es la navegación del sitio */}
        <div className="max-w-3xl border-l-2 border-primary pl-4 text-left font-mono opacity-0 animate-fade-in-delay-3">
          <p className="text-xs tracking-[0.3em] text-red-500"> 
            {t("content.hero.objectiveLabel")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("content.hero.objective")}
          </p>
        </div>
      </div>

    </Section>
  );
};

export default HeroSection;