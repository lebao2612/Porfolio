import Pill from "@/components/Pill";

type ProjectCardProps = {
    title: string;
    description: string;
    tags: string[];
    bullets?: string[];
    git?: string;
    demo?: string;
};

export default function ProjectCard({
    title,
    description,
    tags,
    bullets = [],
    git,
    demo,
}: ProjectCardProps) {
    return (
        <article className="group rounded-3xl border border-white/10 bg-white/4 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.28)] transition-transform duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:bg-white/6">
            <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                    <h3 className="text-2xl font-semibold text-white">{title}</h3>
                    <p className="mt-4 max-w-xl text-base leading-7 text-white/65">{description}</p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 p-2 text-white/40 transition-colors group-hover:text-indigo-300">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </span>
            </div>

            <div className="flex flex-wrap gap-3">
                {tags.map((tag) => (
                    <Pill key={tag}>{tag}</Pill>
                ))}
            </div>

            {bullets.length > 0 ? (
                <ul className="mt-6 space-y-3 text-sm leading-6 text-white/70">
                    {bullets.map((bullet) => (
                        <li key={bullet} className="flex gap-3">
                            <span className="mt-1 text-indigo-300">•</span>
                            <span>{bullet}</span>
                        </li>
                    ))}
                </ul>
            ) : null}

            {git || demo ? (
                <div className="mt-8 flex flex-wrap gap-3">
                    {git ? (
                        <a
                            href={git}
                            target="_blank"
                            rel="noreferrer"
                            className="github-card-btn-text inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-5 py-3 text-base font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-400/40"
                            style={{ color: "#ffffff" }}
                        >
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                <path d="M9 19c-4 1.5-4-2-5-2" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M15 22v-3.5a3 3 0 0 0-.8-2.2c2.6-.3 5.4-1.2 5.4-6A4.6 4.6 0 0 0 18.4 7a4.3 4.3 0 0 0-.1-3s-1-.3-3.3 1.2a11.5 11.5 0 0 0-6 0C6.7 3.7 5.7 4 5.7 4a4.3 4.3 0 0 0-.1 3 4.6 4.6 0 0 0-1.2 3.3c0 4.8 2.8 5.7 5.4 6a3 3 0 0 0-.8 2.2V22" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            GitHub
                        </a>
                    ) : null}

                    {demo ? (
                        <a
                            href={demo}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-500 px-5 py-3 text-base font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110"
                        >
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                <path d="M14 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M10 14 20 4" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Demo
                        </a>
                    ) : null}
                </div>
            ) : null}
        </article>
    );
}