export default function Hero() {
    return (
        <section id="top" className="relative px-6 pb-20 pt-24 sm:px-8 lg:px-10 lg:pb-28 lg:pt-28">
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute left-1/2 top-0 h-80 w-208 -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />
                <div className="absolute -right-32 top-28 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
            </div>

            <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-5xl flex-col items-center justify-center text-center">
                <p className="mb-7 text-base font-semibold uppercase tracking-[0.32em] text-white/60 sm:text-lg">
                    Le Bao
                </p>
                <h1 className="max-w-4xl text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
                    Software Developer
                </h1>
                <p className="mt-8 max-w-2xl text-lg leading-8 text-white/62 sm:text-xl">
                    Final-year Information Technology student seeking a Software Developer position, with a strong foundation in both frontend and backend development. Experienced in building full-stack applications using React, Node.js, and MongoDB.
                </p>

                <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
                    <a
                        href="#projects"
                        className="rounded-2xl bg-indigo-400 px-6 py-4 text-base font-semibold text-black transition-all duration-300 hover:-translate-y-0.5 hover:bg-indigo-300"
                    >
                        View Experience
                    </a>
                    <a
                        href="#contact"
                        className="rounded-2xl border border-white/10 bg-white/3 px-6 py-4 text-base font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-400/30 hover:bg-white/6"
                    >
                        Contact Me
                    </a>
                </div>

                <a
                    href="#about"
                    className="mt-16 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/10 text-white/45 transition-colors hover:border-indigo-400/30 hover:text-white"
                    aria-label="Scroll to about section"
                >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M12 5v14" strokeLinecap="round" />
                        <path d="m6 13 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </a>
            </div>
        </section>
    );
}