const LINKS = [
  {
    id: "01",
    name: "GITHUB",
    description: "SOURCE CODE // REPOSITORIES & BUILDS",
    endpoint: "github.com/IanOliva",
    url: "https://github.com/IanOliva",
  },
  {
    id: "02",
    name: "LINKEDIN",
    description: "PROFESSIONAL NETWORK // DOSSIER",
    endpoint: "linkedin.com",
    url: "https://www.linkedin.com/",
  },
];

const SocialLinks = () => {
  return (
    <section
      aria-labelledby="social-links-heading"
      className="flex min-h-[500px] flex-col justify-between bg-[#080808] px-6 py-8 font-mono text-stone-100 md:px-10"
    >
      <div>
        {/* Cabecera tipo pantalla de consola */}
        <div className="mb-8 border-b border-stone-800 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.3em] text-red-700">
            <span aria-hidden="true">TTY-02 // EXTERNAL UPLINK</span>
            <span aria-hidden="true" className="text-stone-500">
              STATUS: READY
            </span>
          </div>

          <h2
            id="social-links-heading"
            className="mt-2 text-xl uppercase tracking-[0.2em] text-stone-100 sm:text-2xl"
          >
            &gt;_ EXTERNAL CONNECTIONS
          </h2>

          <p className="mt-2.5 max-w-2xl text-xs leading-6 text-stone-400">
            External communication channels and professional network nodes.
          </p>
        </div>

        {/* Nodos / comandos de consola */}
        <div className="grid gap-4 md:grid-cols-2">
          {LINKS.map((link) => (
            <a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex flex-col justify-between border border-stone-800 bg-[#0c0b0b] p-5 transition duration-150 hover:border-red-800/90 hover:bg-red-950/15 focus-visible:border-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              <div>
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-stone-500">
                  <span aria-hidden="true">NODE // {link.id}</span>
                  <span
                    aria-hidden="true"
                    className="text-red-700 transition group-hover:text-red-500"
                  >
                    [OPEN]
                  </span>
                </div>

                <p className="mt-3 text-lg uppercase tracking-[0.2em] text-stone-100 transition group-hover:text-red-400">
                  <span
                    aria-hidden="true"
                    className="mr-2 text-red-700 transition group-hover:text-red-500"
                  >
                    &gt;
                  </span>
                  {link.name}
                </p>

                <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-stone-400">
                  {link.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-stone-900 pt-3 text-[11px] text-stone-500">
                <span className="truncate">{link.endpoint}</span>
                <span
                  aria-hidden="true"
                  className="ml-3 text-red-700 transition duration-150 group-hover:translate-x-1 group-hover:text-red-400"
                >
                  -&gt;
                </span>
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Pie de consola */}
      <div
        aria-hidden="true"
        className="mt-10 flex items-center justify-between border-t border-stone-900 pt-3 text-[10px] uppercase tracking-[0.25em] text-stone-600"
      >
        <span>EOF // SESSION BUFFER</span>
        <span>TARGET: _BLANK</span>
      </div>
    </section>
  );
};

export default SocialLinks;