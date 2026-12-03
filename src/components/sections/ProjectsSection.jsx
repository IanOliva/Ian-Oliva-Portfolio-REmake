import React from "react";
import { ExternalLink, ArrowRight } from "lucide-react";
import ProjectsCarousel from "../misc/ProjectsCarousel";
import { Section } from "@/components/Section";
import ReusableTypewriter from "@/components/misc/ReusableTypewriter";
import HighlightedInitials from "@/components/misc/HighlightedInitials";
import { useLanguage } from "@/context/useLanguage";
const ProjectsSection = () => {
   const { t } = useLanguage();
  return (
    <Section id="projects">
      {/* Overlay CRT Scanlines */}
      <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(255,0,0,0.05)_0_2px,transparent_2px_4px)] opacity-20 animate-[scrollLines_6s_linear_infinite]" />
      <h2 className="text-4xl md:text-8xl font-resident tracking-wide text-left text-glow">
        <HighlightedInitials text={t("content.projects.title")} />
      </h2>
      <div className="text-left text-muted-foreground max-w-2xl text-lg font-mono">
        <ReusableTypewriter paragraphs={[t("content.projects.intro")]} />
      </div>

      <ProjectsCarousel />

      {/* <div className="text-center mt-12">
          <a
            className="cosmic-button w-fit flex items-center mx-auto gap-2"
            target="_blank"
            href="https://github.com/ianoliva"
          >
            Check My Github <ArrowRight size={16} />
          </a>
        </div> */}
    </Section>
  );
};

export default ProjectsSection;
