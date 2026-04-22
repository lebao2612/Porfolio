import Pill from "@/components/Pill";
import SectionHeading from "@/components/SectionHeading";

const skillGroups = [
    {
        title: "Frontend",
        items: ["CSS", "HTML5", "JavaScript", "ReactJS", "Responsive Design", "SCSS", "TypeScript"],
    },
    {
        title: "Backend",
        items: ["MongoDB", "ExpressJS", "NodeJS", "RESTful APIs", "WebSocket"],
    },
    {
        title: "Tools & DevOps",
        items: ["Git", "Docker", "GitHub Actions", "Cloudinary", "Firebase"],
    },
    {
        title: "Languages & Study",
        items: ["Tiếng Anh - Trung cấp", "Final-year IT student", "Software Engineering", "Team collaboration"],
    },
];

const certificates = [
    {
        title: "TOEIC (Speaking - Writing)",
        date: "07/2024",
        issuer: "IIG",
        score: "Total Score: 300",
    },
    {
        title: "TOEIC (Listening - Reading)",
        date: "12/2023",
        issuer: "IIG",
        score: "Total Score: 775",
    },
];

export default function Skills() {
    return (
        <section id="skills" className="px-6 py-20 sm:px-8 lg:px-10 lg:py-24">
            <div className="mx-auto max-w-7xl">
                <SectionHeading eyebrow="Stack" title="Skills & Expertise" eyebrowClassName="project-eyebrow" />

                <div className="grid gap-10 md:grid-cols-2 xl:gap-14">
                    {skillGroups.map((group) => (
                        <div key={group.title}>
                            <h3 className="text-xl font-semibold text-white">{group.title}</h3>
                            <div className="mt-6 flex flex-wrap gap-3">
                                {group.items.map((item) => (
                                    <Pill key={item}>{item}</Pill>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-14 rounded-3xl border border-white/10 bg-white/5 p-8 shadow-[0_24px_70px_rgba(0,0,0,0.28)]">
                    <h3 className="text-2xl font-semibold text-white">Certificates</h3>
                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                        {certificates.map((certificate) => (
                            <div key={certificate.title} className="rounded-2xl border border-white/10 bg-black/20 p-5">
                                <p className="text-lg font-semibold text-white">{certificate.title}</p>
                                <p className="mt-2 text-sm text-white/50">{certificate.date} · {certificate.issuer}</p>
                                <p className="mt-3 text-white/75">{certificate.score}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}