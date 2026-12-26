import ProjectSheets from "@/components/misc/ProjectSheets";

// Proyectos tiene su propia estetica: una carpeta de expedientes que se hojea.
const ProjectsSection = () => {
  return (
    <section className="w-full max-w-3xl">
      <ProjectSheets />
    </section>
  );
};

export default ProjectsSection;
