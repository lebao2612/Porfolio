import IconButton from "@/components/IconButton";
import SectionHeading from "@/components/SectionHeading";

const socials = [
    {
        label: "Email",
        href: "mailto:btaldforever@gmail.com",
        icon: (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 6h16v12H4z" />
                <path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    },
    {
        label: "GitHub",
        href: "https://github.com/lebao2612",
        icon: (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M9 19c-4 1.5-4-2-5-2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M15 22v-3.5a3 3 0 0 0-.8-2.2c2.6-.3 5.4-1.2 5.4-6A4.6 4.6 0 0 0 18.4 7a4.3 4.3 0 0 0-.1-3s-1-.3-3.3 1.2a11.5 11.5 0 0 0-6 0C6.7 3.7 5.7 4 5.7 4a4.3 4.3 0 0 0-.1 3 4.6 4.6 0 0 0-1.2 3.3c0 4.8 2.8 5.7 5.4 6a3 3 0 0 0-.8 2.2V22" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    },
    {
        label: "Phone",
        href: "tel:+84932360257",
        icon: (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6.5 4.5c.8-.8 2-.8 2.8 0l1.4 1.4c.8.8.8 2 0 2.8l-1 1c.9 2 2.5 3.6 4.5 4.5l1-1c.8-.8 2-.8 2.8 0l1.4 1.4c.8.8.8 2 0 2.8l-1 1c-1 1-2.5 1.3-3.8.8-4.3-1.6-7.7-5-9.3-9.3-.5-1.3-.2-2.8.8-3.8l1-1Z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    },
    {
        label: "Location",
        href: "https://maps.google.com/?q=140+Diện+Biên+Phủ,+Bình+Thạnh,+TP+Hồ+Chí+Minh",
        icon: (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 21s5-5.5 5-10a5 5 0 0 0-10 0c0 4.5 5 10 5 10Z" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="12" cy="11" r="1.6" />
            </svg>
        ),
    },
];

export default function Contact() {
    return (
        <section id="contact" className="px-6 py-20 sm:px-8 lg:px-10 lg:pb-28 lg:pt-24">
            <div className="mx-auto max-w-7xl">
                <SectionHeading eyebrow="Contact" title="Let's Work Together" align="center" eyebrowClassName="project-eyebrow" />

                <div className="mx-auto max-w-3xl text-center">
                    <p className="text-lg leading-8 text-white/68 sm:text-xl">
                        I&apos;m always open to software developer internship opportunities and collaborative projects.
                    </p>

                    <div className="mt-8 grid gap-4 sm:grid-cols-2 text-left">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                            <p className="text-xs uppercase tracking-[0.3em] text-white/45">Phone</p>
                            <p className="mt-2 text-white">0932360257</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                            <p className="text-xs uppercase tracking-[0.3em] text-white/45">Email</p>
                            <p className="mt-2 text-white">btaldforever@gmail.com</p>
                        </div>
                    </div>

                    <div className="mt-12">
                        <a
                            href="mailto:btaldforever@gmail.com"
                            className="inline-flex rounded-3xl bg-indigo-400 px-10 py-5 text-xl font-semibold text-black shadow-[0_24px_60px_rgba(99,102,241,0.35)] transition-transform duration-300 hover:-translate-y-1 hover:bg-indigo-300"
                        >
                            Email Me
                        </a>
                    </div>

                    <div className="my-14 h-px bg-white/10" />

                    <div className="flex flex-wrap justify-center gap-5">
                        {socials.map((social) => (
                            <IconButton key={social.label} label={social.label} href={social.href}>
                                {social.icon}
                            </IconButton>
                        ))}
                    </div>

                    <p className="mt-14 text-sm text-white/45">
                        © 2026 Bao Le. Built with Next.js & Tailwind CSS.
                    </p>
                </div>
            </div>
        </section >
    );
}