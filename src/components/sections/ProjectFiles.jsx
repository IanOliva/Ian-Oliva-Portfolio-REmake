import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { getNextTabIndex } from "@/lib/tabNavigation";
import { playSound } from "@/audio/soundManager";
import { useLanguage } from "@/context/useLanguage";
import { projects } from "@/data/projects";

const fileCode = (index) => `EXP-${String(index + 1).padStart(2, "0")}`;

// Foto pegada con cinta. Si el archivo falta o falla, queda el hueco rotulado.
const Photo = ({ project, missingText }) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="relative rotate-[-1deg] border-8 border-[#efe9da] bg-[#1b1816] shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
      <span
        aria-hidden="true"
        className="absolute -top-4 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2 bg-[#cdbf8f]/70"
      />
      {failed ? (
        <div className="flex aspect-video items-center justify-center text-sm tracking-[0.3em] text-stone-400">
          {missingText}
        </div>
      ) : (
        <img
          src={`${import.meta.env.BASE_URL}${project.img}`}
          alt={project.alt}
          width={project.width}
          height={project.height}
          onError={() => setFailed(true)}
          className="aspect-video w-full object-cover sepia-[0.35]"
        />
      )}
    </figure>
  );
};

const Sheet = ({ project, code }) => {
  const { t } = useLanguage();
  const hasLink = Boolean(project.link) && project.link !== "#";

  return (
    <article className="grid gap-8 bg-[#d6cbb2] p-6 text-[#26221e] shadow-[inset_0_0_60px_rgba(90,60,30,0.35)] md:grid-cols-[1.1fr_1fr] md:p-8">
      <Photo
        project={project}
        missingText={t("projectFiles.noPhoto")}
      />

      <div className="font-typewriter">
        <p className="text-sm tracking-[0.3em] text-[#961814]">{code}</p>
        <h3 className="mt-1 border-b-2 border-[#26221e]/60 pb-2 text-3xl">
          {project.title}
        </h3>

        <p className="mt-4 text-xs uppercase tracking-[0.25em] opacity-70">
          {t("projectFiles.role")}
        </p>
        <p>{project.role}</p>

        <p className="mt-4 leading-relaxed">{project.description}</p>

        <p className="mt-4 text-xs uppercase tracking-[0.25em] opacity-70">
          {t("projectFiles.tech")}
        </p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {project.technologies.map((technology) => (
            <li
              key={technology}
              className="border-2 border-[#961814]/70 px-2 py-0.5 text-sm uppercase text-[#961814]"
            >
              {technology}
            </li>
          ))}
        </ul>

        {hasLink ? (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-target mt-6 inline-block border border-[#26221e] px-4 py-2 uppercase transition hover:bg-[#26221e] hover:text-[#d6cbb2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#961814]"
          >
            {t("projectFiles.open")} →
          </a>
        ) : (
          <p className="mt-6 inline-block bg-[#26221e] px-4 py-2 text-sm uppercase text-[#d6cbb2]">
            {t("projectFiles.noLink")}
          </p>
        )}
      </div>
    </article>
  );
};

/**
 * Los proyectos como expedientes de un archivero: una pestana por carpeta y la hoja de la
 * carpeta abierta. Los datos salen de data/projects.js (agregar un proyecto no toca esto).
 */
const ProjectFiles = () => {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef([]);
  const id = useId();

  const open = (index) => {
    if (index === selected) return;

    setSelected(index);
    playSound("uiClick");
  };

  const handleKeyDown = (event) => {
    const next = getNextTabIndex(event.key, selected, projects.length);

    if (next === null) return;

    event.preventDefault();
    open(next);
    tabRefs.current[next]?.focus();
  };

  const project = projects[selected];

  return (
    <div className="flex flex-col gap-4 p-4 text-left md:flex-row md:p-6">
      <div
        role="tablist"
        aria-label={t("projectFiles.label")}
        onKeyDown={handleKeyDown}
        className="flex shrink-0 gap-1 overflow-x-auto pb-1 md:w-56 md:flex-col md:overflow-visible"
      >
        {projects.map((item, index) => (
          <button
            key={item.id}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === selected}
            aria-controls={`${id}-panel`}
            tabIndex={index === selected ? 0 : -1}
            onClick={() => open(index)}
            className={cn(
              "cursor-target shrink-0 rounded-tr-xl border-l-4 px-3 py-2 text-left font-typewriter transition",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-500",
              index === selected
                ? "border-[#961814] bg-[#d6cbb2] text-[#26221e]"
                : "border-red-950 bg-[#4a3b28] text-[#e8ddc4] hover:bg-[#5c4a32]",
            )}
          >
            <span className="block text-[10px] tracking-[0.3em] opacity-70">
              {fileCode(index)}
            </span>
            {item.title}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${selected}`}
        tabIndex={0}
        className="min-w-0 flex-1 focus-visible:outline-2 focus-visible:outline-red-500"
      >
        {/* key: reinicia la foto (y su estado de error) al cambiar de carpeta */}
        <Sheet key={project.id} project={project} code={fileCode(selected)} />
      </div>
    </div>
  );
};

export default ProjectFiles;
