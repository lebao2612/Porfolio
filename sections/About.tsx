import SectionHeading from "@/components/SectionHeading";

const highlights = [
    "React, Node.js, MongoDB, ExpressJS, RESTful APIs",
    "Socket.io, WebRTC, JWT authentication, Docker",
    "Flutter, Riverpod, Dio, gRPC, Mapbox, Firebase",
    "Responsive UI, reusable components, Git workflows",
];

export default function About() {
    return (
        <section id="about" className="px-6 py-20 sm:px-8 lg:px-10 lg:py-24">
            <div className="mx-auto max-w-7xl">
                <SectionHeading eyebrow="About" title="About Me" eyebrowClassName="project-eyebrow" />

                <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center justify-items-center">
                    {/* Image Section */}
                    <div className="flex justify-center items-center">
                        <div className="relative h-96 w-80 overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-[0_24px_70px_rgba(0,0,0,0.28)]">
                            <img
                                src="/assets/avatar.jpg"
                                alt="Bao Le"
                                className="h-full w-full object-cover"
                            />
                        </div>
                    </div>

                    {/* Content Section */}
                    <div>
                        <div className="space-y-6 text-lg leading-9 text-white/70 mb-10">
                            <p>
                                I&apos;m Le Bao, a final-year Information Technology student focused on software development internship opportunities. I build web and mobile products with a strong emphasis on clean architecture, responsive interfaces, and practical problem solving.
                            </p>
                            <p>
                                My experience includes full-stack web applications with React, Node.js, MongoDB, ExpressJS, Socket.io, WebRTC, and Docker, as well as mobile development using Flutter, Riverpod, Dio, gRPC, Mapbox, and Firebase.
                            </p>
                            <p>
                                I care about scalable systems, reusable components, team collaboration, and delivering products that are reliable and easy to use.
                            </p>
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-[0_24px_70px_rgba(0,0,0,0.28)]">
                            <h3 className="text-2xl font-semibold text-white">Education</h3>
                            <div className="mt-6 space-y-4 text-white/75">
                                <div>
                                    <p className="font-semibold text-white">University of Science, VNU-HCM</p>
                                    <p className="text-sm text-white/50">Information Technology</p>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                                        <p className="text-xs uppercase tracking-[0.3em] text-white/45">Major</p>
                                        <p className="mt-2 font-medium text-white">Software Engineering</p>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                                        <p className="text-xs uppercase tracking-[0.3em] text-white/45">GPA</p>
                                        <p className="mt-2 font-medium text-white">3.75/4.00</p>
                                        <p className="text-sm text-white/50">8.75/10</p>
                                    </div>
                                </div>
                            </div>

                            <h3 className="mt-10 text-2xl font-semibold text-white">What I Bring</h3>
                            <ul className="mt-8 space-y-5 text-white/70">
                                {highlights.map((item) => (
                                    <li key={item} className="flex gap-4">
                                        <span className="text-indigo-300">→</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}