import React, { useEffect, useState, lazy, Suspense } from "react";
import ThemeToggle from "@/components/misc/ThemeToggle";
import GrainBackground from "@/components/GrainBackground";
import TargetCursor from "@/components/misc/TargetCursor";
import { RoomNavbar } from "@/components/RoomNavbar";
import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import Footer from "@/components/sections/Footer";
import DecoderText from "@/components/misc/DecoderText";
import { playSound, stopSound } from "@/audio/soundManager";

// Separadas en su propio chunk: IntroScreen carga WebGL (ogl), ProjectsSection
// carga el carrusel Swiper y ContactSection carga emailjs + spoiled. Ninguna
// de las tres hace falta para el primer render del shell de la página.
const IntroScreen = lazy(() => import("@/components/sections/IntroScreen"));
const ProjectsSection = lazy(() => import("@/components/sections/ProjectsSection"));
const ContactSection = lazy(() => import("@/components/sections/ContactSection"));

const Home = () => {
  const [showIntro, setShowIntro] = useState(true);
  const handleContinue = () => {
    setShowIntro(false);
  };

  useEffect(() => {
    // La musica se pide e inicia recien en la primera interaccion (politica de autoplay del
    // navegador), en vez de descargarla apenas se monta el componente.
    const startSoundtrack = () => playSound("soundtrack");

    window.addEventListener("click", startSoundtrack, { once: true });

    return () => {
      window.removeEventListener("click", startSoundtrack);
      stopSound("soundtrack");
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden relative transition-colors duration-1000">
      {showIntro && (
        <Suspense fallback={<div className="fixed inset-0 z-[999] bg-black" />}>
          <IntroScreen onContinue={handleContinue} />
        </Suspense>
      )}
      <TargetCursor spinDuration={5} hideDefaultCursor={true} />
      {!showIntro && (
        <>
          {/* bg effect */}
          <GrainBackground />

          {/* Navbar */}
          <RoomNavbar />
          {/* Hero section */}
          <main className="md:ml-64 p-5">
            <HeroSection />

            <AboutSection />

            <Suspense fallback={null}>
              <ProjectsSection />
            </Suspense>

            <Suspense fallback={null}>
              <ContactSection />
            </Suspense>

            {/* Footer */}
            <Footer />
          </main>
        </>
      )}
    </div>
  );
};

export default Home;
