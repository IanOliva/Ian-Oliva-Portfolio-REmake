import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { projects } from "@/data/projects";
import { useLanguage } from "@/context/useLanguage";

// Cuantas hojas de atras se ven asomando detras de la activa.
const MAX_VISIBLE_BEHIND = 3;

// Recorrido horizontal minimo (px) para considerar un arrastre como "pasar hoja".
const SWIPE_THRESHOLD = 48;

// Distancia de una hoja respecto de la activa, siguiendo el orden de la pila.
const getDepth = (index, activeIndex, total) =>
  (index - activeIndex + total) % total;

const getSheetTransform = (depth, isHidden) => {
  if (isHidden) {
    return "translate3d(0px, 40px, -260px) rotate(4deg) scale(0.86)";
  }

  const x = depth * 10;
  const y = depth * 13;
  const z = depth * -70;
  const rotate = -0.6 + depth * 1.1;
  const scale = 1 - depth * 0.035;

  return `translate3d(${x}px, ${y}px, ${z}px) rotate(${rotate}deg) scale(${scale})`;
};

const padNumber = (value) => String(value).padStart(2, "0");

/**
 * Pila de hojas de papel en 3D, como los expedientes de una carpeta.
 * La hoja activa queda al frente y las siguientes asoman detras; al pasarla
 * vuelve al fondo de la pila. Se maneja con botones, flechas del teclado o arrastre.
 */
const ProjectSheets = () => {
  const { t, localize } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const swipeStart = useRef(null);

  const total = projects.length;

  const showNext = useCallback(() => {
    setActiveIndex((current) => (current + 1) % total);
  }, [total]);

  const showPrevious = useCallback(() => {
    setActiveIndex((current) => (current - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPrevious();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showNext, showPrevious]);

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    swipeStart.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event) => {
    const start = swipeStart.current;
    swipeStart.current = null;

    if (!start) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;

    if (dx < 0) {
      showNext();
    } else {
      showPrevious();
    }
  };

  return (
    <div className="flex w-full flex-col items-center font-typewriter">
      <p className="mb-10 max-w-xl text-center text-sm text-stone-400 sm:text-base">
        {t("content.projects.intro")}
      </p>

      <div className="relative w-full max-w-[660px] pt-9">
        {/* Carpeta de fondo y su pestana, solo decorativas */}
        <div
          aria-hidden="true"
          className="absolute inset-x-3 -top-1 bottom-3 -rotate-[1.2deg] rounded-sm bg-gradient-to-b from-[#5d452e] to-[#3a2a1b] shadow-[0_30px_60px_rgba(0,0,0,0.75)]"
        />
        <div
          aria-hidden="true"
          className="absolute -top-7 left-6 flex h-9 w-44 items-end rounded-t-md bg-[#4f3a26] px-4 pb-1.5 text-xs tracking-[0.3em] text-amber-100/70 uppercase shadow-[0_-6px_14px_rgba(0,0,0,0.4)]"
        >
          {t("nav.projects")}
        </div>

        <div
          role="group"
          aria-label={t("content.projects.title")}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="relative mx-auto h-[520px] w-full max-w-[600px] touch-pan-y select-none sm:h-[540px]"
          style={{ perspective: "1600px" }}
        >
          {projects.map((project, index) => {
            const depth = getDepth(index, activeIndex, total);
            const isActive = depth === 0;
            const isHidden = depth > MAX_VISIBLE_BEHIND;

            return (
              <article
                key={project.id}
                aria-hidden={!isActive}
                inert={!isActive}
                className="paper-sheet absolute inset-0 flex flex-col px-5 pb-5 pt-8 transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none sm:px-8 sm:pb-7 sm:pt-9"
                style={{
                  transform: getSheetTransform(depth, isHidden),
                  opacity: isHidden ? 0 : 1 - depth * 0.08,
                  filter: isHidden ? "none" : `brightness(${1 - depth * 0.06})`,
                  zIndex: total - depth,
                  pointerEvents: isHidden ? "none" : undefined,
                }}
              >
                {/* Cinta que pega la hoja a la carpeta */}
                <span
                  aria-hidden="true"
                  className="absolute -top-2.5 left-1/2 h-5 w-24 -translate-x-1/2 -rotate-2 bg-amber-100/70 shadow-sm"
                />

                {/* Sello con el numero de expediente */}
                <span
                  aria-hidden="true"
                  className="absolute right-5 top-5 rotate-3 border-2 border-red-800/50 px-2 py-0.5 text-[11px] tracking-[0.2em] text-red-800/70 sm:right-7"
                >
                  EXP. {padNumber(index + 1)}
                </span>

                <figure className="mt-3 border-[6px] border-[#f4eee1] bg-[#f4eee1] shadow-[0_6px_16px_rgba(60,40,20,0.35)] sm:mt-4 sm:border-8">
                  <img
                    src={project.img}
                    alt={localize(project.alt)}
                    width={project.width}
                    height={project.height}
                    loading={isActive ? "eager" : "lazy"}
                    decoding="async"
                    draggable="false"
                    className="h-36 w-full object-cover object-top contrast-[0.95] sepia-[0.15] sm:h-48"
                  />
                </figure>

                <div className="mt-4 flex flex-col text-left sm:mt-5">
                  <p className="text-[11px] tracking-[0.25em] text-red-800/80 uppercase">
                    {localize(project.role)}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-stone-900 sm:text-2xl">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-700 sm:text-base">
                    {localize(project.description)}
                  </p>

                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <li
                        key={tech}
                        className="border border-stone-500/50 bg-stone-900/5 px-2 py-0.5 text-[11px] text-stone-800"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto flex items-center justify-between gap-4 pt-3">
                  <span
                    aria-hidden="true"
                    className="text-[11px] tracking-[0.3em] text-stone-500"
                  >
                    IO-DEV-05-06
                  </span>

                  {project.link && project.link !== "#" && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-red-800 underline decoration-red-800/50 underline-offset-4 transition hover:text-red-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
                    >
                      {t("content.projects.viewProject")}
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Controles para pasar las hojas */}
      <div className="mt-8 flex w-full max-w-[600px] items-center justify-between gap-4">
        <button
          type="button"
          onClick={showPrevious}
          aria-label={t("content.projects.previous")}
          className="cursor-target inline-flex items-center gap-1.5 border border-stone-700/70 bg-black/60 px-4 py-2 text-sm tracking-[0.15em] text-stone-200 uppercase transition hover:border-red-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          {t("content.projects.previous")}
        </button>

        <p
          aria-live="polite"
          className="text-sm tracking-[0.3em] text-stone-400 tabular-nums"
        >
          {padNumber(activeIndex + 1)} / {padNumber(total)}
        </p>

        <button
          type="button"
          onClick={showNext}
          aria-label={t("content.projects.next")}
          className="cursor-target inline-flex items-center gap-1.5 border border-stone-700/70 bg-black/60 px-4 py-2 text-sm tracking-[0.15em] text-stone-200 uppercase transition hover:border-red-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
        >
          {t("content.projects.next")}
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default ProjectSheets;
