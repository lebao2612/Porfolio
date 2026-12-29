export type Locale = "en" | "vi";

export interface ChapterItem {
  number: string;
  title: string;
  subtitle: string;
  page: number;
}

export interface ChapterOpenerData {
  number: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  topics: { label: string; detail: string }[];
}

export interface ProjectItem {
  index: string;
  title: string;
  description: string;
  tags: string[];
  bullets: string[];
  git?: string;
  demo?: string;
}

export interface SkillGroup {
  title: string;
  subtitle: string;
  items: string[];
}

export interface CertificateItem {
  title: string;
  date: string;
  issuer: string;
  score: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period?: string;
  type?: string;
  tags?: string[];
  details: string[];
}

export interface BookmarkTab {
  id: string;
  label: string;
  page: number;
}

export interface PortfolioUI {
  studioSubtitle: string;
  searchPlaceholder: string;
  searchButtonLabel: string;
  readerButtonLabel: string;
  soundOn: string;
  soundMuted: string;
  soundMuteAria: string;
  soundEnableAria: string;
  runningHeaderLeft: string;
  runningHeaderVolume: string;
  inThisChapter: string;
  frontCover: {
    monograph: string;
    openBook: string;
    quickRead: string;
  };
  insideCover: {
    chapter: string;
    authorNote: string;
    monographLine: string;
    quote: string;
    openStatus: string;
    hireContact: string;
    readingGuide: string;
    guideSteps: [string, string, string];
  };
  toc: {
    chapter: string;
    eyebrow: string;
    title: string;
    clickHint: string;
    pagesUnit: string;
  };
  about: {
    chapter: string;
    openBadge: string;
    whatIBring: string;
  };
  projects: {
    caseStudyPrefix: string;
    highlightsLabel: string;
    liveDemo: string;
    archiveChapter: string;
    archiveEyebrow: string;
    archiveTitle: string;
    archiveSubtitle: string;
    teamRepo: string;
    liveShort: string;
    repoShort: string;
    viewGithubProfile: string;
  };
  skills: {
    chapter: string;
    eyebrow: string;
    title: string;
    certificatesLabel: string;
  };
  experience: {
    chapter: string;
    eyebrow: string;
    title: string;
  };
  contact: {
    chapter: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    phoneLabel: string;
    emailLabel: string;
    copy: string;
    copied: string;
    sendNote: string;
    yourName: string;
    namePlaceholder: string;
    emailAddress: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    composeBtn: string;
    draftOpened: string;
  };
  backCover: {
    editionLabel: string;
    endOfBook: string;
    thankYou: string;
    description: string;
    closeBook: string;
    yearEdition: string;
  };
  controls: {
    cover: string;
    back: string;
    prev: string;
    next: string;
    hint: string;
  };
  reader: {
    nav: {
      about: string;
      experience: string;
      projects: string;
      skills: string;
      contact: string;
    };
    printPdf: string;
    backToBook: string;
    heroSummary: string;
    viewExperience: string;
    contactMe: string;
    aboutEyebrow: string;
    aboutTitle: string;
    educationTitle: string;
    itFaculty: string;
    majorLabel: string;
    gpaLabel: string;
    experienceEyebrow: string;
    experienceTitle: string;
    projectsEyebrow: string;
    projectsTitle: string;
    viewMoreGithub: string;
    skillsEyebrow: string;
    skillsTitle: string;
    certificatesTitle: string;
    contactEyebrow: string;
    contactTitle: string;
    contactDesc: string;
    emailMe: string;
    footerNote: string;
  };
  palette: {
    title: string;
    placeholder: string;
    emptyTitle: string;
    emptyHint: string;
    quickTagsLabel: string;
    navigateHint: string;
    selectHint: string;
    closeHint: string;
    matchedPrefix: string;
    categories: {
      chapter: string;
      project: string;
      skill: string;
      certificate: string;
      experience: string;
      action: string;
    };
    actions: {
      openReader: string;
      openReaderSub: string;
      openBook: string;
      openBookSub: string;
      switchLang: string;
      switchLangSub: string;
      toggleSound: string;
      toggleSoundSub: string;
      copyEmail: string;
      copyEmailSub: string;
    };
  };
}

export interface PortfolioProfile {
  name: string;
  shortName: string;
  title: string;
  tagline: string;
  stackLine: string;
  edition: string;
  location: string;
  addressUrl: string;
  email: string;
  phone: string;
  phoneHref: string;
  github: string;
  linkedin?: string;
  facebook?: string;
  zalo?: string;
  zaloHref?: string;
  cvPdfUrl: string;
  avatar: string;
  education: {
    university: string;
    degree: string;
    major: string;
    gpa: string;
    gpaTen: string;
  };
  aboutParagraphs: string[];
  highlights: string[];
  currently: { label: string; value: string }[];
}

export interface PortfolioContent {
  locale: Locale;
  profile: PortfolioProfile;
  chapters: ChapterItem[];
  chapterOpeners: Record<"about" | "projects" | "skills" | "experience" | "contact", ChapterOpenerData>;
  projects: ProjectItem[];
  skillGroups: SkillGroup[];
  certificates: CertificateItem[];
  experiences: ExperienceItem[];
  bookmarkTabs: BookmarkTab[];
  ui: PortfolioUI;
}

const SHARED_LINKS = {
  addressUrl: "https://maps.google.com/?q=140+Diện+Biên+Phủ,+Bình+Thạnh,+TP+Hồ+Chí+Minh",
  email: "btaldforever@gmail.com",
  phone: "0932360257",
  phoneHref: "tel:+84932360257",
  github: "https://github.com/lebao2612",
  linkedin: "https://www.linkedin.com/in/lebao2612/",
  facebook: "https://www.facebook.com/le.baoo.873510",
  zalo: "0932360257",
  zaloHref: "https://zalo.me/0932360257",
  cvPdfUrl: "/cv/Le-Bao-Software-Developer-CV.pdf",
  avatar: "/assets/avatar.jpg",
};

const EN_CONTENT: PortfolioContent = {
  locale: "en",
  profile: {
    ...SHARED_LINKS,
    name: "Le Bao",
    shortName: "BAO LE",
    title: "Software Developer",
    tagline: "IT Graduate (Very Good) · Full-Stack Web & Mobile Developer",
    stackLine: "React · Node.js · MongoDB · Flutter · Docker",
    edition: "FIRST EDITION · 2026",
    location: "Ho Chi Minh City, Vietnam",
    education: {
      university: "University of Science, VNU-HCM",
      degree: "Bachelor of Information Technology",
      major: "Software Engineering",
      gpa: "3.75/4.00",
      gpaTen: "8.75/10",
    },
    aboutParagraphs: [
      "I'm Le Bao, an Information Technology graduate (Very Good) focused on software developer opportunities. I build web and mobile products with a strong emphasis on clean architecture, responsive interfaces, and practical problem solving.",
      "My experience includes full-stack web applications with React, Node.js, MongoDB, ExpressJS, Socket.io, WebRTC, and Docker, as well as mobile development using Flutter, Riverpod, Dio, gRPC, Mapbox, and Firebase.",
      "I care about scalable systems, reusable components, team collaboration, and delivering products that are reliable and easy to use.",
    ],
    highlights: [
      "React, Node.js, MongoDB, ExpressJS, RESTful APIs",
      "Socket.io, WebRTC, JWT authentication, Docker",
      "Flutter, Riverpod, Dio, gRPC, Mapbox, Firebase",
      "Responsive UI, reusable components, Git workflows",
    ],
    currently: [
      { label: "Education", value: "B.S. in IT (Very Good) · VNU-HCM" },
      { label: "Goal", value: "Seeking Software Developer Role" },
      { label: "Major", value: "Software Engineering" },
      { label: "Location", value: "Ho Chi Minh City, Vietnam" },
    ],
  },
  chapters: [
    {
      number: "01",
      title: "About the Author",
      subtitle: "Background, education & engineering mindset",
      page: 4,
    },
    {
      number: "02",
      title: "Work Experience",
      subtitle: "Industry roles, team collaboration & delivery",
      page: 6,
    },
    {
      number: "03",
      title: "Projects",
      subtitle: "E-Community, SayReal, E-Commerce & Medical System",
      page: 8,
    },
    {
      number: "04",
      title: "Skills & Certificates",
      subtitle: "Frontend, Backend, Tools & DevOps · TOEIC",
      page: 14,
    },
    {
      number: "05",
      title: "Get in Touch",
      subtitle: "Direct contact channels & message composer",
      page: 16,
    },
  ],
  chapterOpeners: {
    about: {
      number: "01",
      eyebrow: "Chapter One",
      title: "About the Author",
      subtitle: "Mindset, academic foundation & craft",
      description:
        "This chapter introduces who I am and my Information Technology studies (Software Engineering major) at the University of Science, VNU-HCM.",
      topics: [
        { label: "Education", detail: "University of Science, VNU-HCM · Very Good (3.75/4.00)" },
        { label: "Major", detail: "Software Engineering" },
        {
          label: "Stack",
          detail:
            "React, Node.js, Express, MongoDB, SCSS, RESTful APIs, Socket.io, WebRTC, Flutter, Riverpod, Dio, gRPC, Mapbox, Firebase, Docker, Git",
        },
      ],
    },
    experience: {
      number: "02",
      eyebrow: "Chapter Two",
      title: "Work Experience",
      subtitle: "Professional roles & hands-on delivery",
      description:
        "My practical work experience in real engineering teams—building production features, collaborating across disciplines, and shipping software.",
      topics: [
        { label: "Company", detail: "SECOM · E-Commerce Company" },
        { label: "Role", detail: "Full-Stack Developer (Fresher)" },
        { label: "Timeline", detail: "04/2026 - 10/2026" },
      ],
    },
    projects: {
      number: "03",
      eyebrow: "Chapter Three",
      title: "Projects",
      subtitle: "Web & mobile projects",
      description:
        "Four projects: E-Community Social Platform, SayReal - Driver-on-demand Service, E-Commerce System, and Medical System.",
      topics: [
        { label: "01 · E-Community", detail: "React, Node.js, MongoDB, Socket.io, WebRTC, Docker" },
        { label: "02 · SayReal", detail: "Flutter, Riverpod, Dio, gRPC, Mapbox, Firebase" },
        { label: "03 · E-Commerce", detail: "React, Node.js, Express, MongoDB, Git" },
        { label: "04 · Medical System", detail: "React, SCSS, RESTful APIs, Git" },
      ],
    },
    skills: {
      number: "04",
      eyebrow: "Chapter Four",
      title: "Skills & Certificates",
      subtitle: "Stack & certificates",
      description:
        "Frontend, Backend, Tools & DevOps, Languages & Study — together with TOEIC certificates from IIG.",
      topics: [
        { label: "Frontend", detail: "CSS, HTML5, JavaScript, ReactJS, SCSS, TypeScript" },
        { label: "Backend", detail: "MongoDB, ExpressJS, NodeJS, RESTful APIs, WebSocket" },
        { label: "Certificates", detail: "TOEIC S-W 300 · TOEIC L-R 775 (IIG)" },
      ],
    },
    contact: {
      number: "05",
      eyebrow: "Chapter Five",
      title: "Get in Touch",
      subtitle: "Let's build something reliable together",
      description:
        "Whether you are hiring a Software Developer, looking for a dedicated team collaborator, or want to discuss a web or mobile product idea, my direct channels are always open.",
      topics: [
        { label: "Phone", detail: "0932360257" },
        { label: "Email", detail: "btaldforever@gmail.com" },
        { label: "Based In", detail: "Ho Chi Minh City, Vietnam" },
      ],
    },
  },
  projects: [
    {
      index: "01",
      title: "E-Community Social Platform",
      description: "06/2025 - Present | Software Developer | Freelance / Personal Projects",
      tags: ["React", "Node.js", "MongoDB", "Socket.io", "WebRTC", "Docker"],
      bullets: [
        "Designed and developed a full-stack social platform for real-time posts, comments, and communication.",
        "Built RESTful APIs, JWT authentication, and MongoDB data flow for scalable backend services.",
        "Implemented real-time chat and notifications using Socket.io and WebRTC (PeerJS).",
      ],
      git: "https://github.com/lebao2612/E-Communi",
      demo: "https://dsbzempbthi3k.cloudfront.net",
    },
    {
      index: "02",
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
      index: "03",
      title: "E-Commerce System",
      description: "Full-stack e-commerce platform focused on browsing, cart management, and transactions.",
      tags: ["React", "Node.js", "Express", "MongoDB", "Git"],
      bullets: [
        "Built APIs for authentication, product, and order management.",
        "Developed responsive UI based on Figma design and collaborated using Git.",
      ],
      git: "https://github.com/lebao2612/Web_Project",
    },
    {
      index: "04",
      title: "Medical System",
      description: "Frontend Developer | Healthcare dashboard and patient-management system.",
      tags: ["React", "SCSS", "RESTful APIs", "Git"],
      bullets: [
        "Developed dashboards for patients and doctors to improve healthcare data management.",
        "Implemented search, filtering, validation, and API integration features.",
      ],
      git: "https://github.com/lebao2612/medical-system",
    },
  ],
  skillGroups: [
    {
      title: "Frontend",
      subtitle: "UI & Web Interfaces",
      items: ["CSS", "HTML5", "JavaScript", "ReactJS", "Responsive Design", "SCSS", "TypeScript"],
    },
    {
      title: "Backend",
      subtitle: "APIs & Database",
      items: ["MongoDB", "ExpressJS", "NodeJS", "RESTful APIs", "WebSocket"],
    },
    {
      title: "Tools & DevOps",
      subtitle: "Workflow & Deployment",
      items: ["Git", "Docker", "GitHub Actions", "Cloudinary", "Firebase"],
    },
    {
      title: "Languages & Study",
      subtitle: "Academic & Collaboration",
      items: ["Tiếng Anh - Trung cấp", "IT Graduate (Very Good)", "Software Engineering", "Team collaboration"],
    },
  ],
  certificates: [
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
  ],
  experiences: [
    {
      role: "Full-Stack Developer",
      company: "SECOM · E-Commerce Company",
      period: "04/2026 - 10/2026",
      type: "Fresher",
      details: [
        "Redesigned and rebuilt the company landing page with a modern, responsive interface to improve user experience.",
        "Maintained, debugged, and updated the company's internal web application to support daily operations and new requirements.",
        "Designed, updated, and fixed database schemas and data issues to keep application data consistent and reliable.",
        "Improved internal workflow tools to streamline repetitive tasks and boost team productivity.",
      ],
    },
  ],
  bookmarkTabs: [
    { id: "cover", label: "Cover", page: 1 },
    { id: "index", label: "Index", page: 3 },
    { id: "about", label: "About", page: 4 },
    { id: "exp", label: "Exp", page: 6 },
    { id: "projects", label: "Projects", page: 8 },
    { id: "skills", label: "Skills", page: 14 },
    { id: "contact", label: "Contact", page: 16 },
  ],
  ui: {
    studioSubtitle: "3D Portfolio Book",
    searchPlaceholder: "Search stack, projects, chapters...",
    searchButtonLabel: "Search",
    readerButtonLabel: "Reader",
    soundOn: "Sound",
    soundMuted: "Muted",
    soundMuteAria: "Mute page flip sound",
    soundEnableAria: "Enable page flip sound",
    runningHeaderLeft: "Le Bao · Portfolio",
    runningHeaderVolume: "Vol. 01",
    inThisChapter: "In This Chapter",
    frontCover: {
      monograph: "Portfolio Monograph",
      openBook: "Open Book",
      quickRead: "Quick Read",
    },
    insideCover: {
      chapter: "Preface",
      authorNote: "Author's Note",
      monographLine: "Software Engineering Monograph · University of Science, VNU-HCM",
      quote:
        "Clean architecture is not about complexity—it is about clarity that lets products scale and teams move with confidence.",
      openStatus: "Open to Software Developer Roles",
      hireContact: "Hire / Contact",
      readingGuide: "Reading Guide",
      guideSteps: [
        "Click & drag any page corner or edges to turn pages physically.",
        "Use the chapter bookmark tabs or Table of Contents to jump directly.",
        "Press ← / → arrow keys or Ctrl+K to search & jump instantly.",
      ],
    },
    toc: {
      chapter: "Contents",
      eyebrow: "Index & Chapters",
      title: "Table of Contents",
      clickHint: "Click any chapter to flip directly",
      pagesUnit: "Pages",
    },
    about: {
      chapter: "Chapter 01 · Profile",
      openBadge: "Open to Software Developer",
      whatIBring: "What I Bring",
    },
    projects: {
      caseStudyPrefix: "Project",
      highlightsLabel: "Highlights",
      liveDemo: "Demo",
      archiveChapter: "Chapter 03 · GitHub",
      archiveEyebrow: "Repositories",
      archiveTitle: "View More on GitHub",
      archiveSubtitle: "GitHub & demo links for each project.",
      teamRepo: "Team project",
      liveShort: "Demo",
      repoShort: "GitHub",
      viewGithubProfile: "View More on GitHub",
    },
    skills: {
      chapter: "Chapter 04 · Skills",
      eyebrow: "Chapter 04",
      title: "Skills & Certificates",
      certificatesLabel: "Certificates",
    },
    experience: {
      chapter: "Chapter 02 · Work Experience",
      eyebrow: "Chapter 02",
      title: "Work Experience",
    },
    contact: {
      chapter: "Chapter 05 · Contact",
      eyebrow: "Chapter 05",
      title: "Let's Work Together",
      subtitle: "Open to software developer roles and collaborative web/mobile projects.",
      phoneLabel: "Phone",
      emailLabel: "Email",
      copy: "Copy",
      copied: "Copied!",
      sendNote: "Send a Note",
      yourName: "Your Name",
      namePlaceholder: "Recruiter / Teammate Name",
      emailAddress: "Email Address",
      emailPlaceholder: "name@company.com",
      messageLabel: "Message",
      messagePlaceholder: "Tell me about your team or opportunity...",
      composeBtn: "Compose Email →",
      draftOpened: "Email Draft Opened!",
    },
    backCover: {
      editionLabel: "PORTFOLIO EDITION",
      endOfBook: "END OF BOOK",
      thankYou: "Thank You for Reading",
      description:
        "Crafted as an interactive 3D hardcover portfolio showcasing full-stack web and mobile engineering work.",
      closeBook: "Close Book (Back to Cover)",
      yearEdition: "2026 EDITION",
    },
    controls: {
      cover: "Cover",
      back: "Back",
      prev: "Prev",
      next: "Next",
      hint: "Click & drag corners · Ctrl+K to search",
    },
    reader: {
      nav: {
        about: "About",
        experience: "Experience",
        projects: "Projects",
        skills: "Skills",
        contact: "Contact",
      },
      printPdf: "Print / Save PDF",
      backToBook: "Back to 3D Book",
      heroSummary:
        "Information Technology graduate (Very Good) seeking a Software Developer position, with a strong foundation in both frontend and backend development. Experienced in building full-stack applications using React, Node.js, and MongoDB.",
      viewExperience: "View Experience",
      contactMe: "Contact Me",
      aboutEyebrow: "About",
      aboutTitle: "About Me",
      educationTitle: "Education",
      itFaculty: "Information Technology",
      majorLabel: "Major",
      gpaLabel: "GPA",
      experienceEyebrow: "Career",
      experienceTitle: "Work Experience",
      projectsEyebrow: "Projects",
      projectsTitle: "Selected Projects",
      viewMoreGithub: "View More on GitHub",
      skillsEyebrow: "Stack",
      skillsTitle: "Skills & Expertise",
      certificatesTitle: "Certificates",
      contactEyebrow: "Contact",
      contactTitle: "Let's Work Together",
      contactDesc: "I'm always open to software developer roles and collaborative projects.",
      emailMe: "Email Me",
      footerNote: "© 2026 Bao Le. Built with Next.js & Tailwind CSS.",
    },
    palette: {
      title: "Quick Jump & Developer Search",
      placeholder: "Type Flutter, Docker, gRPC, TOEIC, or a chapter...",
      emptyTitle: "No matching pages or skills found",
      emptyHint: "Try keywords like React, Flutter, Docker, gRPC, TOEIC, or Contact.",
      quickTagsLabel: "Popular searches",
      navigateHint: "Navigate",
      selectHint: "Jump",
      closeHint: "Close",
      matchedPrefix: "Matched:",
      categories: {
        chapter: "Chapter",
        project: "Project",
        skill: "Skill",
        certificate: "Certificate",
        experience: "Experience",
        action: "Action",
      },
      actions: {
        openReader: "Switch to Classic Reader View",
        openReaderSub: "Clean scrollable portfolio layout for quick reading",
        openBook: "Switch to 3D Hardcover Book View",
        openBookSub: "Interactive 3D page-turning monograph",
        switchLang: "Switch Language to Tiếng Việt (VI)",
        switchLangSub: "Translate entire book & reader interface",
        toggleSound: "Toggle Page-Flip Sound",
        toggleSoundSub: "Enable or mute paper rustle audio",
        copyEmail: "Copy Email Address",
        copyEmailSub: "btaldforever@gmail.com",
      },
    },
  },
};

const VI_CONTENT: PortfolioContent = {
  locale: "vi",
  profile: {
    ...SHARED_LINKS,
    name: "Lê Bảo",
    shortName: "LÊ BẢO",
    title: "Software Developer",
    tagline: "Cử nhân CNTT (Loại Giỏi) · Lập trình viên Full-Stack & Mobile",
    stackLine: "React · Node.js · MongoDB · Flutter · Docker",
    edition: "ẤN BẢN ĐẦU TIÊN · 2026",
    location: "TP. Hồ Chí Minh, Việt Nam",
    education: {
      university: "ĐH Khoa học Tự nhiên, ĐHQG-HCM",
      degree: "Cử nhân Công nghệ Thông tin",
      major: "Kỹ thuật Phần mềm",
      gpa: "3.75/4.00",
      gpaTen: "8.75/10",
    },
    aboutParagraphs: [
      "Mình là Lê Bảo, đã tốt nghiệp loại Giỏi ngành Công nghệ Thông tin, định hướng vị trí Software Developer. Mình xây dựng sản phẩm Web và Mobile với trọng tâm là kiến trúc sạch, giao diện responsive và giải quyết vấn đề thực tế.",
      "Kinh nghiệm của mình gồm ứng dụng Web Full-Stack với React, Node.js, MongoDB, ExpressJS, Socket.io, WebRTC và Docker, cùng phát triển Mobile với Flutter, Riverpod, Dio, gRPC, Mapbox và Firebase.",
      "Mình quan tâm đến hệ thống có khả năng mở rộng, component tái sử dụng, làm việc nhóm và tạo ra sản phẩm ổn định, dễ sử dụng.",
    ],
    highlights: [
      "React, Node.js, MongoDB, ExpressJS, RESTful APIs",
      "Socket.io, WebRTC, xác thực JWT, Docker",
      "Flutter, Riverpod, Dio, gRPC, Mapbox, Firebase",
      "Giao diện Responsive, component tái sử dụng, Git workflow",
    ],
    currently: [
      { label: "Học vấn", value: "Tốt nghiệp loại Giỏi CNTT · ĐH KHTN (ĐHQG-HCM)" },
      { label: "Mục tiêu", value: "Ứng tuyển vị trí Software Developer" },
      { label: "Chuyên ngành", value: "Kỹ thuật Phần mềm" },
      { label: "Khu vực", value: "TP. Hồ Chí Minh, Việt Nam" },
    ],
  },
  chapters: [
    {
      number: "01",
      title: "Giới thiệu Tác giả",
      subtitle: "Nền tảng học vấn, định hướng & tư duy kỹ thuật",
      page: 4,
    },
    {
      number: "02",
      title: "Kinh nghiệm Làm việc",
      subtitle: "Vai trò thực tế tại công ty, phối hợp nhóm & sản phẩm",
      page: 6,
    },
    {
      number: "03",
      title: "Dự án Tiêu biểu",
      subtitle: "E-Community, SayReal, E-Commerce & Medical System",
      page: 8,
    },
    {
      number: "04",
      title: "Kỹ năng & Chứng chỉ",
      subtitle: "Frontend, Backend, Tools & DevOps · TOEIC",
      page: 14,
    },
    {
      number: "05",
      title: "Liên hệ & Hợp tác",
      subtitle: "Kênh liên lạc trực tiếp & gửi tin nhắn nhanh",
      page: 16,
    },
  ],
  chapterOpeners: {
    about: {
      number: "01",
      eyebrow: "Chương Một",
      title: "Giới thiệu Tác giả",
      subtitle: "Tư duy sản phẩm, nền tảng học thuật & kỹ thuật",
      description:
        "Chương này giới thiệu về bản thân mình và quá trình học ngành Công nghệ Thông tin (chuyên ngành Kỹ thuật Phần mềm) tại ĐH Khoa học Tự nhiên, ĐHQG-HCM.",
      topics: [
        { label: "Học vấn", detail: "ĐH KHTN, ĐHQG-HCM · Loại Giỏi (3.75/4.00)" },
        { label: "Chuyên ngành", detail: "Kỹ thuật Phần mềm" },
        {
          label: "Công nghệ",
          detail:
            "React, Node.js, Express, MongoDB, SCSS, RESTful APIs, Socket.io, WebRTC, Flutter, Riverpod, Dio, gRPC, Mapbox, Firebase, Docker, Git",
        },
      ],
    },
    experience: {
      number: "02",
      eyebrow: "Chương Hai",
      title: "Kinh nghiệm Làm việc",
      subtitle: "Quá trình làm việc thực tế tại doanh nghiệp",
      description:
        "Kinh nghiệm đi làm thực tế trong đội ngũ phát triển phần mềm — xây dựng tính năng sản phẩm, phối hợp liên phòng ban và triển khai thực tế.",
      topics: [
        { label: "Công ty", detail: "SECOM · Công ty thương mại điện tử" },
        { label: "Vị trí", detail: "Full-Stack Developer (Fresher)" },
        { label: "Thời gian", detail: "04/2026 - 10/2026" },
      ],
    },
    projects: {
      number: "03",
      eyebrow: "Chương Ba",
      title: "Dự án Tiêu biểu",
      subtitle: "Các dự án Web & Mobile",
      description:
        "Gồm 4 dự án: E-Community Social Platform, SayReal - Driver-on-demand Service, E-Commerce System và Medical System.",
      topics: [
        { label: "01 · E-Community", detail: "React, Node.js, MongoDB, Socket.io, WebRTC, Docker" },
        { label: "02 · SayReal", detail: "Flutter, Riverpod, Dio, gRPC, Mapbox, Firebase" },
        { label: "03 · E-Commerce", detail: "React, Node.js, Express, MongoDB, Git" },
        { label: "04 · Medical System", detail: "React, SCSS, RESTful APIs, Git" },
      ],
    },
    skills: {
      number: "04",
      eyebrow: "Chương Bốn",
      title: "Kỹ năng & Chứng chỉ",
      subtitle: "Công nghệ & chứng chỉ",
      description:
        "Frontend, Backend, Tools & DevOps, Ngoại ngữ & Học tập — cùng chứng chỉ TOEIC từ IIG.",
      topics: [
        { label: "Frontend", detail: "CSS, HTML5, JavaScript, ReactJS, SCSS, TypeScript" },
        { label: "Backend", detail: "MongoDB, ExpressJS, NodeJS, RESTful APIs, WebSocket" },
        { label: "Chứng chỉ", detail: "TOEIC S-W 300 · TOEIC L-R 775 (IIG)" },
      ],
    },
    contact: {
      number: "05",
      eyebrow: "Chương Năm",
      title: "Liên hệ & Hợp tác",
      subtitle: "Cùng xây dựng những sản phẩm bền vững",
      description:
        "Nếu anh/chị đang tìm kiếm một Software Developer nhiệt huyết, một thành viên phối hợp ăn ý trong đội ngũ sản phẩm Web/Mobile, rất mong được kết nối và trao đổi trực tiếp.",
      topics: [
        { label: "Điện thoại", detail: "0932360257" },
        { label: "Email", detail: "btaldforever@gmail.com" },
        { label: "Địa điểm", detail: "TP. Hồ Chí Minh, Việt Nam" },
      ],
    },
  },
  projects: [
    {
      index: "01",
      title: "E-Community Social Platform",
      description: "06/2025 - Nay | Software Developer | Freelance / Dự án cá nhân",
      tags: ["React", "Node.js", "MongoDB", "Socket.io", "WebRTC", "Docker"],
      bullets: [
        "Thiết kế và phát triển nền tảng mạng xã hội Full-Stack cho đăng bài, bình luận và giao tiếp thời gian thực.",
        "Xây dựng RESTful APIs, xác thực JWT và luồng dữ liệu MongoDB cho backend có khả năng mở rộng.",
        "Triển khai chat và thông báo thời gian thực bằng Socket.io và WebRTC (PeerJS).",
      ],
      git: "https://github.com/lebao2612/E-Communi",
      demo: "https://dsbzempbthi3k.cloudfront.net",
    },
    {
      index: "02",
      title: "SayReal - Driver-on-demand Service",
      description: "Mobile Developer | Dự án nhóm",
      tags: ["Flutter", "Riverpod", "Dio", "gRPC", "Mapbox", "Firebase"],
      bullets: [
        "Phát triển ứng dụng Flutter theo kiến trúc phân lớp với Riverpod và Repository pattern.",
        "Triển khai xác thực JWT, đặt chuyến, theo dõi và chat với gRPC streaming và Protobuf.",
        "Tích hợp bản đồ, đăng nhập sinh trắc học, thông báo và giám sát Firebase.",
      ],
    },
    {
      index: "03",
      title: "E-Commerce System",
      description: "Nền tảng thương mại điện tử Full-Stack tập trung vào duyệt sản phẩm, quản lý giỏ hàng và giao dịch.",
      tags: ["React", "Node.js", "Express", "MongoDB", "Git"],
      bullets: [
        "Xây dựng APIs cho xác thực, quản lý sản phẩm và đơn hàng.",
        "Phát triển giao diện responsive theo thiết kế Figma và làm việc nhóm qua Git.",
      ],
      git: "https://github.com/lebao2612/Web_Project",
    },
    {
      index: "04",
      title: "Medical System",
      description: "Frontend Developer | Dashboard y tế và hệ thống quản lý bệnh nhân.",
      tags: ["React", "SCSS", "RESTful APIs", "Git"],
      bullets: [
        "Phát triển dashboard cho bệnh nhân và bác sĩ nhằm cải thiện quản lý dữ liệu y tế.",
        "Triển khai tính năng tìm kiếm, lọc, kiểm tra dữ liệu và tích hợp API.",
      ],
      git: "https://github.com/lebao2612/medical-system",
    },
  ],
  skillGroups: [
    {
      title: "Frontend",
      subtitle: "Giao diện Web",
      items: ["CSS", "HTML5", "JavaScript", "ReactJS", "Responsive Design", "SCSS", "TypeScript"],
    },
    {
      title: "Backend",
      subtitle: "APIs & Cơ sở dữ liệu",
      items: ["MongoDB", "ExpressJS", "NodeJS", "RESTful APIs", "WebSocket"],
    },
    {
      title: "Tools & DevOps",
      subtitle: "Quy trình & Triển khai",
      items: ["Git", "Docker", "GitHub Actions", "Cloudinary", "Firebase"],
    },
    {
      title: "Ngoại ngữ & Học tập",
      subtitle: "Chuyên ngành & Làm việc nhóm",
      items: ["Tiếng Anh - Trung cấp", "Tốt nghiệp loại Giỏi CNTT", "Kỹ thuật Phần mềm", "Làm việc nhóm"],
    },
  ],
  certificates: [
    {
      title: "TOEIC (Speaking - Writing)",
      date: "07/2024",
      issuer: "IIG",
      score: "Tổng điểm: 300",
    },
    {
      title: "TOEIC (Listening - Reading)",
      date: "12/2023",
      issuer: "IIG",
      score: "Tổng điểm: 775",
    },
  ],
  experiences: [
    {
      role: "Full-Stack Developer",
      company: "SECOM · Công ty thương mại điện tử",
      period: "04/2026 - 10/2026",
      type: "Fresher",
      details: [
        "Thiết kế và xây dựng lại trang landing page của công ty với giao diện hiện đại, chuẩn responsive nhằm nâng cao trải nghiệm người dùng.",
        "Bảo trì, sửa lỗi và cập nhật trang web làm việc nội bộ của công ty, đáp ứng các yêu cầu nghiệp vụ và đảm bảo vận hành ổn định.",
        "Thiết kế, chỉnh sửa cấu trúc cơ sở dữ liệu (database) và khắc phục các lỗi dữ liệu để duy trì tính nhất quán cho hệ thống.",
        "Cải tiến các công cụ (tools) hỗ trợ làm việc nội bộ giúp rút gọn thao tác lặp lại và tăng hiệu suất làm việc cho đội ngũ.",
      ],
    },
  ],
  bookmarkTabs: [
    { id: "cover", label: "Bìa", page: 1 },
    { id: "index", label: "Mục lục", page: 3 },
    { id: "about", label: "Giới thiệu", page: 4 },
    { id: "exp", label: "Kinh nghiệm", page: 6 },
    { id: "projects", label: "Dự án", page: 8 },
    { id: "skills", label: "Kỹ năng", page: 14 },
    { id: "contact", label: "Liên hệ", page: 16 },
  ],
  ui: {
    studioSubtitle: "Sách Portfolio 3D",
    searchPlaceholder: "Tìm công nghệ, dự án, chương...",
    searchButtonLabel: "Tìm kiếm",
    readerButtonLabel: "Bản đọc",
    soundOn: "Âm thanh",
    soundMuted: "Tắt tiếng",
    soundMuteAria: "Tắt tiếng lật trang",
    soundEnableAria: "Bật tiếng lật trang",
    runningHeaderLeft: "Lê Bảo · Portfolio",
    runningHeaderVolume: "Tập 01",
    inThisChapter: "Nội dung chương này",
    frontCover: {
      monograph: "Ấn bản Portfolio",
      openBook: "Mở Sách",
      quickRead: "Đọc Nhanh",
    },
    insideCover: {
      chapter: "Lời mở đầu",
      authorNote: "Lời Tác Giả",
      monographLine: "Hồ sơ Kỹ thuật Phần mềm · ĐH Khoa học Tự nhiên, ĐHQG-HCM",
      quote:
        "Kiến trúc sạch không nằm ở sự phức tạp — mà ở sự rõ ràng giúp sản phẩm dễ mở rộng và đội ngũ tự tin phát triển.",
      openStatus: "Sẵn sàng cho vị trí Software Developer",
      hireContact: "Liên hệ ngay",
      readingGuide: "Hướng dẫn đọc sách",
      guideSteps: [
        "Nhấn giữ & kéo góc hoặc mép trang để lật trang trực tiếp.",
        "Dùng thanh đánh dấu chương hoặc Mục lục để nhảy tới mục cần xem.",
        "Nhấn phím ← / → hoặc Ctrl+K để tìm nhanh công nghệ & dự án.",
      ],
    },
    toc: {
      chapter: "Mục lục",
      eyebrow: "Danh mục chương",
      title: "Mục lục",
      clickHint: "Nhấn vào chương bất kỳ để lật tới trang đó",
      pagesUnit: "Trang",
    },
    about: {
      chapter: "Chương 01 · Hồ sơ",
      openBadge: "Sẵn sàng nhận việc SW Dev",
      whatIBring: "Giá trị mang lại",
    },
    projects: {
      caseStudyPrefix: "Dự án",
      highlightsLabel: "Nội dung chính",
      liveDemo: "Demo",
      archiveChapter: "Chương 03 · GitHub",
      archiveEyebrow: "Kho mã nguồn",
      archiveTitle: "Xem thêm trên GitHub",
      archiveSubtitle: "Liên kết GitHub & bản demo cho từng dự án.",
      teamRepo: "Dự án nhóm",
      liveShort: "Demo",
      repoShort: "GitHub",
      viewGithubProfile: "Xem thêm trên GitHub",
    },
    skills: {
      chapter: "Chương 04 · Kỹ năng",
      eyebrow: "Chương 04",
      title: "Kỹ năng & Chứng chỉ",
      certificatesLabel: "Chứng chỉ",
    },
    experience: {
      chapter: "Chương 02 · Kinh nghiệm",
      eyebrow: "Chương 02",
      title: "Kinh nghiệm Làm việc",
    },
    contact: {
      chapter: "Chương 05 · Liên hệ",
      eyebrow: "Chương 05",
      title: "Kết nối & Hợp tác",
      subtitle: "Sẵn sàng cho vị trí Software Developer và các dự án Web/Mobile.",
      phoneLabel: "Điện thoại",
      emailLabel: "Email",
      copy: "Sao chép",
      copied: "Đã chép!",
      sendNote: "Gửi lời nhắn",
      yourName: "Tên của bạn",
      namePlaceholder: "Tên nhà tuyển dụng / đồng nghiệp",
      emailAddress: "Địa chỉ Email",
      emailPlaceholder: "ten@congty.com",
      messageLabel: "Nội dung",
      messagePlaceholder: "Chia sẻ về vị trí hoặc dự án của bạn...",
      composeBtn: "Soạn Email →",
      draftOpened: "Đã mở trình soạn Email!",
    },
    backCover: {
      editionLabel: "ẤN BẢN PORTFOLIO",
      endOfBook: "KẾT SÁCH",
      thankYou: "Cảm ơn bạn đã xem",
      description:
        "Thiết kế dưới dạng sách bìa cứng 3D tương tác, giới thiệu các dự án kỹ thuật phần mềm Web và Mobile.",
      closeBook: "Đóng sách (Về trang bìa)",
      yearEdition: "ẤN BẢN 2026",
    },
    controls: {
      cover: "Bìa",
      back: "Cuối",
      prev: "Trước",
      next: "Sau",
      hint: "Nhấn kéo góc trang · Ctrl+K tìm nhanh",
    },
    reader: {
      nav: {
        about: "Giới thiệu",
        experience: "Kinh nghiệm",
        projects: "Dự án",
        skills: "Kỹ năng",
        contact: "Liên hệ",
      },
      printPdf: "In / Lưu PDF",
      backToBook: "Về Sách 3D",
      heroSummary:
        "Cử nhân Công nghệ Thông tin tốt nghiệp loại Giỏi, định hướng vị trí Software Developer, có nền tảng vững về cả Frontend lẫn Backend và kinh nghiệm xây dựng ứng dụng thực tế với React, Node.js, Flutter, MongoDB.",
      viewExperience: "Xem Kinh nghiệm",
      contactMe: "Liên hệ",
      aboutEyebrow: "Giới thiệu",
      aboutTitle: "Về Bản Thân",
      educationTitle: "Học vấn",
      itFaculty: "Công nghệ Thông tin",
      majorLabel: "Chuyên ngành",
      gpaLabel: "GPA",
      experienceEyebrow: "Sự nghiệp",
      experienceTitle: "Kinh nghiệm Làm việc",
      projectsEyebrow: "Dự án",
      projectsTitle: "Dự án Tiêu biểu",
      viewMoreGithub: "Xem thêm trên GitHub",
      skillsEyebrow: "Công nghệ",
      skillsTitle: "Kỹ năng & Chuyên môn",
      certificatesTitle: "Chứng chỉ",
      contactEyebrow: "Liên hệ",
      contactTitle: "Kết nối & Hợp tác",
      contactDesc: "Mình luôn sẵn sàng cho cơ hội Software Developer và các dự án hợp tác phát triển sản phẩm.",
      emailMe: "Gửi Email",
      footerNote: "© 2026 Lê Bảo. Xây dựng với Next.js & Tailwind CSS.",
    },
    palette: {
      title: "Tìm kiếm nhanh & Chuyển trang",
      placeholder: "Gõ Flutter, Docker, gRPC, TOEIC, hoặc tên chương...",
      emptyTitle: "Không tìm thấy trang hoặc kỹ năng phù hợp",
      emptyHint: "Thử gõ từ khóa như React, Flutter, Docker, gRPC, TOEIC, hoặc Liên hệ.",
      quickTagsLabel: "Từ khóa phổ biến",
      navigateHint: "Di chuyển",
      selectHint: "Mở trang",
      closeHint: "Đóng",
      matchedPrefix: "Khớp:",
      categories: {
        chapter: "Chương",
        project: "Dự án",
        skill: "Kỹ năng",
        certificate: "Chứng chỉ",
        experience: "Kinh nghiệm",
        action: "Thao tác",
      },
      actions: {
        openReader: "Chuyển sang Bản đọc chuẩn",
        openReaderSub: "Giao diện cuộn truyền thống tiện đọc nhanh",
        openBook: "Chuyển sang chế độ Sách 3D",
        openBookSub: "Trải nghiệm lật sách bìa cứng 3D tương tác",
        switchLang: "Chuyển ngôn ngữ sang English (EN)",
        switchLangSub: "Đổi toàn bộ nội dung sách & bản đọc sang tiếng Anh",
        toggleSound: "Bật / Tắt âm thanh lật giấy",
        toggleSoundSub: "Tùy chỉnh hiệu ứng tiếng giấy khi lật trang",
        copyEmail: "Sao chép địa chỉ Email",
        copyEmailSub: "btaldforever@gmail.com",
      },
    },
  },
};

export const PORTFOLIO_BY_LOCALE: Record<Locale, PortfolioContent> = {
  en: EN_CONTENT,
  vi: VI_CONTENT,
};

export function getPortfolioContent(locale: Locale): PortfolioContent {
  return PORTFOLIO_BY_LOCALE[locale] ?? EN_CONTENT;
}

export interface SearchEntry {
  id: string;
  category: "chapter" | "project" | "skill" | "certificate" | "experience" | "action";
  title: string;
  subtitle: string;
  bookSheet?: number; // 1..18 physical sheet in PageFlip
  displayPage?: string; // e.g. "p.06", "Cover", "Back"
  keywords: string[];
  actionId?: "toggle-reader" | "toggle-lang" | "toggle-sound" | "copy-email";
}

export function buildSearchEntries(
  locale: Locale,
  options: { readerMode: boolean; soundEnabled: boolean }
): SearchEntry[] {
  const c = getPortfolioContent(locale);
  const p = c.ui.palette;

  const entries: SearchEntry[] = [
    // Chapters & Key Bookmarks
    {
      id: "page-cover",
      category: "chapter",
      title: locale === "vi" ? "Bìa trước — Lê Bảo Portfolio" : "Front Cover — Le Bao Portfolio",
      subtitle: c.profile.tagline,
      bookSheet: 1,
      displayPage: c.ui.controls.cover,
      keywords: ["cover", "front", "home", "start", "bìa", "trang đầu", "le bao", "lê bảo"],
    },
    {
      id: "page-preface",
      category: "chapter",
      title: c.ui.insideCover.authorNote,
      subtitle: c.ui.insideCover.openStatus,
      bookSheet: 2,
      displayPage: "p.01",
      keywords: ["preface", "author", "intro", "lời mở đầu", "lời tác giả", "hướng dẫn"],
    },
    {
      id: "page-toc",
      category: "chapter",
      title: c.ui.toc.title,
      subtitle: c.ui.toc.eyebrow,
      bookSheet: 3,
      displayPage: "p.02",
      keywords: ["toc", "table of contents", "index", "chapters", "mục lục", "danh mục"],
    },
    {
      id: "ch-01-about",
      category: "chapter",
      title: `${c.chapters[0].number} · ${c.chapters[0].title}`,
      subtitle: `${c.profile.education.university} · GPA ${c.profile.education.gpa}`,
      bookSheet: 4,
      displayPage: "p.03–04",
      keywords: [
        "about",
        "bio",
        "author",
        "profile",
        "education",
        "university of science",
        "vnu-hcm",
        "hcmus",
        "gpa",
        "3.75",
        "8.75",
        "software engineering",
        "giới thiệu",
        "học vấn",
        "khoa học tự nhiên",
        "đhqg",
        "kỹ thuật phần mềm",
      ],
    },
    {
      id: "ch-02-experience",
      category: "experience",
      title: `${c.chapters[1].number} · ${c.chapters[1].title}`,
      subtitle: c.experiences.map((e) => `${e.role} @ ${e.company}`).join(" · "),
      bookSheet: 7,
      displayPage: "p.05–06",
      keywords: [
        "experience",
        "work experience",
        "career",
        "company",
        "work",
        "job",
        "intern",
        "full-time",
        ...c.experiences.flatMap((e) => [e.role, e.company, ...(e.tags ?? [])]),
        "kinh nghiệm",
        "làm việc",
        "công ty",
      ],
    },
    {
      id: "ch-03-projects",
      category: "chapter",
      title: `${c.chapters[2].number} · ${c.chapters[2].title}`,
      subtitle: c.chapters[2].subtitle,
      bookSheet: 8,
      displayPage: "p.07",
      keywords: ["projects", "case studies", "portfolio", "work", "dự án", "sản phẩm"],
    },
    // Individual 4 Projects (sheets 9, 10, 11, 12 -> printed p.08, p.09, p.10, p.11)
    {
      id: "proj-01-ecommunity",
      category: "project",
      title: c.projects[0].title,
      subtitle: `${c.projects[0].description} · ${c.projects[0].tags.join(", ")}`,
      bookSheet: 9,
      displayPage: "p.08",
      keywords: [
        ...c.projects[0].tags,
        "e-community",
        "ecommuni",
        "social",
        "peerjs",
        "jwt",
        "chat",
        "real-time",
        "cloudfront",
        "aws",
        "video call",
        "mạng xã hội",
        "nhắn tin",
      ],
    },
    {
      id: "proj-02-sayreal",
      category: "project",
      title: c.projects[1].title,
      subtitle: `${c.projects[1].description} · ${c.projects[1].tags.join(", ")}`,
      bookSheet: 10,
      displayPage: "p.09",
      keywords: [
        ...c.projects[1].tags,
        "sayreal",
        "driver",
        "mobile",
        "dart",
        "protobuf",
        "gps",
        "biometric",
        "clean architecture",
        "repository pattern",
        "lái xe",
        "tài xế",
        "di động",
      ],
    },
    {
      id: "proj-03-ecommerce",
      category: "project",
      title: c.projects[2].title,
      subtitle: `${c.projects[2].description} · ${c.projects[2].tags.join(", ")}`,
      bookSheet: 11,
      displayPage: "p.10",
      keywords: [
        ...c.projects[2].tags,
        "e-commerce",
        "ecommerce",
        "store",
        "shop",
        "cart",
        "orders",
        "figma",
        "thương mại điện tử",
        "bán hàng",
        "giỏ hàng",
      ],
    },
    {
      id: "proj-04-medical",
      category: "project",
      title: c.projects[3].title,
      subtitle: `${c.projects[3].description} · ${c.projects[3].tags.join(", ")}`,
      bookSheet: 12,
      displayPage: "p.11",
      keywords: [
        ...c.projects[3].tags,
        "medical",
        "healthcare",
        "clinical",
        "doctor",
        "patient",
        "dashboard",
        "records",
        "y tế",
        "bệnh nhân",
        "bác sĩ",
        "phòng khám",
      ],
    },
    {
      id: "proj-archive",
      category: "project",
      title: c.ui.projects.archiveTitle,
      subtitle: "github.com/lebao2612",
      bookSheet: 13,
      displayPage: "p.12",
      keywords: ["github", "open source", "repositories", "repos", "code", "mã nguồn", "lebao2612"],
    },
    // Skills Groups (sheet 15 -> printed p.14, spread 14-15)
    ...c.skillGroups.map((group, idx) => ({
      id: `skill-group-${idx}`,
      category: "skill" as const,
      title: group.title,
      subtitle: group.items.join(" · "),
      bookSheet: 15,
      displayPage: "p.14",
      keywords: [
        ...group.items,
        group.title,
        group.subtitle,
        "skills",
        "stack",
        "tech",
        "devops",
        "ci/cd",
        "kỹ năng",
        "công nghệ",
      ],
    })),
    // Certificates
    {
      id: "certificates-toeic",
      category: "certificate",
      title: "TOEIC (775 Listening & Reading · 300 Speaking & Writing)",
      subtitle: `${c.ui.skills.certificatesLabel} · IIG`,
      bookSheet: 15,
      displayPage: "p.14",
      keywords: [
        "toeic",
        "775",
        "300",
        "iig",
        "english",
        "certificate",
        "credentials",
        "speaking",
        "writing",
        "listening",
        "reading",
        "chứng chỉ",
        "tiếng anh",
        "ngoại ngữ",
      ],
    },
    // Contact & Back Cover
    {
      id: "ch-05-contact",
      category: "chapter",
      title: `${c.chapters[4].number} · ${c.chapters[4].title}`,
      subtitle: `${c.profile.email} · ${c.profile.phone}`,
      bookSheet: 16,
      displayPage: "p.15–16",
      keywords: [
        "contact",
        "hire",
        "email",
        "phone",
        "message",
        "location",
        "ho chi minh",
        "btaldforever@gmail.com",
        "0932360257",
        "liên hệ",
        "tuyển dụng",
        "số điện thoại",
        "địa chỉ",
      ],
    },
    {
      id: "page-back-cover",
      category: "chapter",
      title: locale === "vi" ? "Bìa sau — Kết sách" : "Back Cover — End of Book",
      subtitle: c.ui.backCover.thankYou,
      bookSheet: 18,
      displayPage: c.ui.controls.back,
      keywords: ["back cover", "end", "close", "social", "bìa sau", "kết sách"],
    },
    // Quick Actions
    {
      id: "action-view",
      category: "action",
      title: options.readerMode ? p.actions.openBook : p.actions.openReader,
      subtitle: options.readerMode ? p.actions.openBookSub : p.actions.openReaderSub,
      actionId: "toggle-reader",
      keywords: ["reader", "pdf", "print", "cv", "resume", "scroll", "classic", "3d book", "in cv", "bản đọc"],
    },
    {
      id: "action-lang",
      category: "action",
      title: p.actions.switchLang,
      subtitle: p.actions.switchLangSub,
      actionId: "toggle-lang",
      keywords: ["language", "english", "vietnamese", "tiếng việt", "tiếng anh", "ngôn ngữ", "en", "vi", "translate"],
    },
    {
      id: "action-sound",
      category: "action",
      title: `${p.actions.toggleSound} (${options.soundEnabled ? "ON → OFF" : "OFF → ON"})`,
      subtitle: p.actions.toggleSoundSub,
      actionId: "toggle-sound",
      keywords: ["sound", "audio", "mute", "unmute", "âm thanh", "tắt tiếng"],
    },
    {
      id: "action-copy-email",
      category: "action",
      title: p.actions.copyEmail,
      subtitle: p.actions.copyEmailSub,
      actionId: "copy-email",
      keywords: ["copy email", "gmail", "mail", "btaldforever", "sao chép email"],
    },
  ];

  return entries;
}

export const QUICK_SEARCH_TAGS = [
  "Flutter",
  "Docker",
  "gRPC",
  "WebRTC",
  "MongoDB",
  "TOEIC",
  "GPA 3.75",
];

// Default English exports kept for convenience
export const PORTFOLIO_PROFILE = EN_CONTENT.profile;
export const CHAPTERS = EN_CONTENT.chapters;
export const CHAPTER_OPENERS = EN_CONTENT.chapterOpeners;
export const PROJECTS = EN_CONTENT.projects;
export const SKILL_GROUPS = EN_CONTENT.skillGroups;
export const CERTIFICATES = EN_CONTENT.certificates;
export const EXPERIENCES = EN_CONTENT.experiences;
export const BOOKMARK_TABS = EN_CONTENT.bookmarkTabs;
