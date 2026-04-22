import ProjectCard from "@/components/ProjectCard";
import SectionHeading from "@/components/SectionHeading";

const projects = [
    {
        title: "E-Community Social Platform",
        description: "06/2025 - Present | Software Developer | Freelance / Personal Projects",
        tags: ["React", "Node.js", "MongoDB", "Socket.io", "WebRTC", "Docker"],
        git: "https://github.com/lebao2612/E-Communi",
        demo: "https://dsbzempbthi3k.cloudfront.net",
        bullets: [
            "Designed and developed a full-stack social platform for real-time posts, comments, and communication.",
            "Built RESTful APIs, JWT authentication, and MongoDB data flow for scalable backend services.",
            "Implemented real-time chat and notifications using Socket.io and WebRTC (PeerJS).",
        ],
    },
    {
        title: "SayReal - Driver-on-demand Service",
        description: "Mobile Developer | Team project",
        tags: ["Flutter", "Riverpod", "Dio", "gRPC", "Mapbox", "Firebase"],
        bullets: [
            "Developed a Flutter app using layered architecture with Riverpod and Repository pattern.",
            "Implemented JWT authentication, booking, tracking, and chat features with gRPC streaming and Protobuf.",
            "Added maps, biometric login, notifications, and Firebase monitoring.",
        ],
    },
    {
        title: "E-Commerce System",
        description: "Full-stack e-commerce platform focused on browsing, cart management, and transactions.",
        tags: ["React", "Node.js", "Express", "MongoDB", "Git"],
        git: "https://github.com/lebao2612/Web_Project",
        bullets: [
            "Built APIs for authentication, product, and order management.",
            "Developed responsive UI based on Figma design and collaborated using Git.",
        ],
    },
    {
        title: "Medical System",
        description: "Frontend Developer | Healthcare dashboard and patient-management system.",
        tags: ["React", "SCSS", "RESTful APIs", "Git"],
        git: "https://github.com/lebao2612/medical-system",
        bullets: [
            "Developed dashboards for patients and doctors to improve healthcare data management.",
            "Implemented search, filtering, validation, and API integration features.",
        ],
    },
];

export default function Projects() {
    return (
        <section id="projects" className="px-6 py-20 sm:px-8 lg:px-10 lg:py-24">
            <div className="mx-auto max-w-7xl">
                <SectionHeading eyebrow="Experience" title="Projects & Experience" eyebrowClassName="project-eyebrow" />

                <div className="grid gap-6 md:grid-cols-2">
                    {projects.map((project) => (
                        <ProjectCard
                            key={project.title}
                            title={project.title}
                            description={project.description}
                            tags={project.tags}
                            bullets={project.bullets}
                            git={project.git}
                            demo={project.demo}
                        />
                    ))}
                </div>

                <div className="mt-12 flex justify-center">
                    <a
                        href="https://github.com/lebao2612"
                        target="_blank"
                        rel="noreferrer"
                        className="github-cta-text inline-flex items-center rounded-2xl border border-white/10 bg-white/4 px-7 py-4 text-base font-semibold text-white transition-all duration-300 hover:border-indigo-400/30 hover:bg-white/8"
                    >
                        View More on GitHub
                    </a>
                </div>
            </div>
        </section>
    );
}