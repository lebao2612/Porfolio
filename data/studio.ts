import type { Locale } from "./portfolio";

export type StudioSectionId = "achievements" | "journey" | "book";

export type AchievementCategory =
  | "all"
  | "website"
  | "landing"
  | "game"
  | "mobile";

export type AchievementRarity = "legendary" | "epic" | "rare";

export interface AchievementCaseStudy {
  role: string;
  problem: string;
  solution: string;
  architecture: string[];
  impact: { label: string; value: string }[];
}

export interface AchievementItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  category: Exclude<AchievementCategory, "all">;
  languages: string[];
  stack: string[];
  rarity: AchievementRarity;
  xp: number;
  status: "unlocked" | "in_progress";
  year: string;
  highlights: string[];
  previewImage?: string;
  caseStudy?: AchievementCaseStudy;
  demo?: string;
  git?: string;
}

export type MilestoneType = "career" | "project" | "education" | "certificate";

export interface TimelineMilestone {
  id: string;
  period: string;
  type: MilestoneType;
  title: string;
  organization: string;
  summary: string;
  highlights: string[];
  tags: string[];
}

export type NoteTopic = "all" | "frontend" | "backend" | "mobile" | "creative";

export interface JournalNote {
  id: string;
  date: string;
  readTime: string;
  topic: Exclude<NoteTopic, "all">;
  title: string;
  excerpt: string;
  tags: string[];
  sections: {
    heading: string;
    body: string;
  }[];
  takeaway: string;
}

export interface StudioHubObjectMeta {
  id: StudioSectionId;
  index: string;
  badge: string;
  title: string;
  subtitle: string;
  cta: string;
  accent: string;
}

export interface StudioContent {
  locale: Locale;
  hub: {
    eyebrow: string;
    title: string;
    subtitle: string;
    interactionHint: string;
    enteringPrefix: string;
    quickJumpLabel: string;
    objects: Record<StudioSectionId, StudioHubObjectMeta>;
  };
  backToHub: string;
  achievements: {
    eyebrow: string;
    title: string;
    subtitle: string;
    unlockedLabel: string;
    totalXpLabel: string;
    searchPlaceholder: string;
    allLanguagesLabel: string;
    emptyTitle: string;
    emptyHint: string;
    statusUnlocked: string;
    statusInProgress: string;
    viewDetails: string;
    closeDetails: string;
    liveDemo: string;
    sourceCode: string;
    highlightsTitle: string;
    stackTitle: string;
    rarityLabels: Record<AchievementRarity, string>;
    categories: { id: AchievementCategory; label: string }[];
    items: AchievementItem[];
  };
  journey: {
    eyebrow: string;
    title: string;
    subtitle: string;
    tabs: {
      timeline: string;
      notes: string;
    };
    milestoneFilters: { id: "all" | MilestoneType; label: string }[];
    noteTopicFilters: { id: NoteTopic; label: string }[];
    readNote: string;
    backToNotes: string;
    keyTakeaway: string;
    milestones: TimelineMilestone[];
    notes: JournalNote[];
  };
}

const VI_STUDIO: StudioContent = {
  locale: "vi",
  backToHub: "Không gian 3D",
  hub: {
    eyebrow: "MIDNIGHT ATELIER · 3D STUDIO",
    title: "Lê Bảo · Interactive Portfolio",
    subtitle: "Chọn một vật thể trên bàn làm việc 3D để khám phá",
    interactionHint:
      "Giữ & kéo chuột để nhìn quanh phòng · Nhấp đúp để căn giữa · Nhấn vật thể để mở",
    enteringPrefix: "Đang mở",
    quickJumpLabel: "Chuyển nhanh",
    objects: {
      achievements: {
        id: "achievements",
        index: "01",
        badge: "CÚP · THÀNH TỰU",
        title: "Thành Tựu",
        subtitle: "Dự án theo Website, Landing Page, Game & Mobile",
        cta: "Mở kho thành tựu",
        accent: "#e8c26a",
      },
      journey: {
        id: "journey",
        index: "02",
        badge: "LA BÀN · HÀNH TRÌNH",
        title: "Hành Trình & Nhật Ký",
        subtitle: "Cột mốc học tập, làm nghề & ghi chú kiến thức",
        cta: "Xem hành trình",
        accent: "#818cf8",
      },
      book: {
        id: "book",
        index: "03",
        badge: "SÁCH · HỒ SƠ",
        title: "Cuốn Sách Hồ Sơ",
        subtitle: "Ấn bản Flipbook 3D lật trang vật lý",
        cta: "Mở cuốn sách",
        accent: "#34d399",
      },
    },
  },
  achievements: {
    eyebrow: "HỆ THỐNG THÀNH TỰU · PROJECT VAULT",
    title: "Bảng Thành Tựu Dự Án",
    subtitle:
      "Tổng hợp các dự án đa ngôn ngữ và nhiều tuyến nội dung đã hoàn thiện — phân loại rõ theo Website, Landing Page, Game và Mobile.",
    unlockedLabel: "Đã mở khóa",
    totalXpLabel: "Tổng điểm kinh nghiệm",
    searchPlaceholder: "Tìm theo tên dự án, ngôn ngữ, công nghệ...",
    allLanguagesLabel: "Tất cả ngôn ngữ",
    emptyTitle: "Chưa có thành tựu nào khớp bộ lọc",
    emptyHint: "Thử đổi danh mục hoặc bỏ chọn bộ lọc ngôn ngữ để xem thêm.",
    statusUnlocked: "Đã mở khóa",
    statusInProgress: "Đang chinh phục",
    viewDetails: "Chi tiết",
    closeDetails: "Đóng",
    liveDemo: "Xem Demo",
    sourceCode: "Mã nguồn",
    highlightsTitle: "Điểm nhấn đạt được",
    stackTitle: "Ngôn ngữ & Công nghệ",
    rarityLabels: {
      legendary: "Huyền Thoại",
      epic: "Sử Thi",
      rare: "Hiếm",
    },
    categories: [
      { id: "all", label: "Tất cả" },
      { id: "website", label: "Website" },
      { id: "landing", label: "Landing Page" },
      { id: "game", label: "Game" },
      { id: "mobile", label: "Mobile / App" },
    ],
    items: [
      {
        id: "e-community",
        code: "ACH-01",
        title: "E-Community Social Platform",
        subtitle: "Mạng xã hội thời gian thực Full-Stack",
        description:
          "Nền tảng mạng xã hội hỗ trợ đăng bài, bình luận, nhắn tin trực tiếp và gọi thoại/video thời gian thực, triển khai hoàn chỉnh với Docker và AWS CloudFront.",
        category: "website",
        languages: ["JavaScript", "TypeScript"],
        stack: ["React", "Node.js", "MongoDB", "Socket.io", "WebRTC", "Docker"],
        rarity: "legendary",
        xp: 650,
        status: "unlocked",
        year: "2025 - 2026",
        highlights: [
          "Thiết kế kiến trúc Full-Stack với RESTful APIs, JWT Auth và luồng dữ liệu MongoDB mở rộng.",
          "Xây dựng chat real-time & thông báo tức thì bằng Socket.io kết hợp WebRTC (PeerJS).",
          "Đóng gói Docker và triển khai bản demo trực tuyến ổn định.",
        ],
        caseStudy: {
          role: "Full-Stack Developer",
          problem:
            "Xây dựng một mạng xã hội đầy đủ tính năng thời gian thực (bài viết, chat, gọi thoại/video P2P) mà vẫn đảm bảo độ trễ thấp, xác thực an toàn và triển khai gọn nhẹ.",
          solution:
            "Tách bạch RESTful APIs (CRUD, phân trang, JWT refresh) với lớp sự kiện real-time Socket.io + WebRTC signaling, đóng gói toàn bộ backend/frontend bằng Docker và phân phối qua AWS CloudFront.",
          architecture: [
            "React SPA kết nối REST API qua Axios interceptors tự động làm mới JWT token.",
            "Socket.io room-based messaging đồng bộ trạng thái online, typing và thông báo tức thì.",
            "WebRTC (PeerJS) xử lý luồng âm thanh/video trực tiếp P2P giảm tải băng thông máy chủ.",
            "Docker Compose chuẩn hóa môi trường dev-prod kèm phân phối tĩnh AWS CloudFront.",
          ],
          impact: [
            { label: "Giao tiếp", value: "Socket.io + WebRTC" },
            { label: "Triển khai", value: "Docker + CloudFront" },
            { label: "Trạng thái", value: "Live Production" },
          ],
        },
        git: "https://github.com/lebao2612/E-Communi",
        demo: "https://dsbzempbthi3k.cloudfront.net",
      },
      {
        id: "sayreal-mobile",
        code: "ACH-02",
        title: "SayReal · Driver-on-Demand",
        subtitle: "Ứng dụng di động đặt tài xế lái hộ",
        description:
          "Ứng dụng di động đa nền tảng xây dựng bằng Flutter theo kiến trúc phân lớp, tích hợp bản đồ Mapbox, gọi gRPC streaming thời gian thực và đăng nhập sinh trắc học.",
        category: "mobile",
        languages: ["Dart"],
        stack: ["Flutter", "Riverpod", "Dio", "gRPC", "Protobuf", "Mapbox", "Firebase"],
        rarity: "legendary",
        xp: 600,
        status: "unlocked",
        year: "2025",
        highlights: [
          "Áp dụng kiến trúc phân lớp chuẩn với Riverpod & Repository pattern dễ bảo trì.",
          "Triển khai đặt chuyến, theo dõi lộ trình trực tiếp và chat qua gRPC streaming & Protobuf.",
          "Tích hợp Mapbox, xác thực sinh trắc học, push notification và giám sát Firebase.",
        ],
        caseStudy: {
          role: "Mobile Developer (Flutter)",
          problem:
            "Dịch vụ đặt tài xế lái hộ đòi hỏi cập nhật tọa độ tài xế liên tục trên bản đồ, khớp chuyến tức thì và giữ pin/băng thông di động tối ưu.",
          solution:
            "Áp dụng Clean Layered Architecture với Riverpod state management, thay thế polling truyền thống bằng gRPC bidirectional streaming (Protobuf) kết hợp Mapbox SDK mượt mà.",
          architecture: [
            "Tách 3 lớp Presentation (Riverpod) → Domain → Data Repositories (Dio + gRPC stubs).",
            "Bi-directional gRPC stream phát tọa độ GPS & trạng thái chuyến đi theo thời gian thực.",
            "Sinh trắc học cục bộ + Firebase Cloud Messaging nhắc tài xế & khách tức thì.",
          ],
          impact: [
            { label: "Giao thức", value: "gRPC + Protobuf" },
            { label: "Bản đồ", value: "Mapbox Live GPS" },
            { label: "Kiến trúc", value: "Riverpod Clean" },
          ],
        },
      },
      {
        id: "secom-landing",
        code: "ACH-03",
        title: "SECOM Brand Landing Page",
        subtitle: "Tái thiết kế Landing Page doanh nghiệp thương mại điện tử",
        description:
          "Làm mới toàn diện giao diện trang giới thiệu doanh nghiệp SECOM theo hướng hiện đại, tối ưu trải nghiệm đa thiết bị, tốc độ tải trang và tỷ lệ chuyển đổi.",
        category: "landing",
        languages: ["TypeScript", "CSS"],
        stack: ["React", "Next.js", "Tailwind CSS", "Responsive UI"],
        rarity: "epic",
        xp: 450,
        status: "unlocked",
        year: "2026",
        highlights: [
          "Tái cấu trúc bố cục, hệ thống typography và visual hierarchy rõ ràng trên mọi màn hình.",
          "Tối ưu trải nghiệm người dùng và đồng bộ nhận diện thương hiệu doanh nghiệp.",
          "Cải thiện hiệu năng hiển thị và khả năng bảo trì component dùng lại.",
        ],
        caseStudy: {
          role: "Full-Stack Developer (Fresher)",
          problem:
            "Trang giới thiệu cũ thiếu phân cấp thị giác rõ ràng trên mobile và khó tái sử dụng các section khi đội marketing cần cập nhật chiến dịch mới.",
          solution:
            "Xây dựng lại toàn bộ Landing Page bằng bộ component module hóa với Next.js + Tailwind CSS, chuẩn hóa spacing, typography và luồng CTA rõ ràng.",
          architecture: [
            "Hệ thống section component tái sử dụng theo dữ liệu cấu hình sạch sẽ.",
            "Responsive grid từ mobile 375px tới màn hình desktop rộng.",
            "Tối ưu tài nguyên ảnh và phân tách CSS gọn nhẹ giảm thời gian tải trang.",
          ],
          impact: [
            { label: "Thiết bị", value: "100% Responsive" },
            { label: "Kiến trúc", value: "Modular Sections" },
            { label: "Môi trường", value: "Production Corp" },
          ],
        },
      },
      {
        id: "portfolio-3d-studio",
        code: "ACH-04",
        title: "Midnight Atelier 3D Portfolio",
        subtitle: "Không gian 3D tương tác & Cuốn sách Flipbook vật lý",
        description:
          "Portfolio sáng tạo kết hợp Three.js WebGL với hiệu ứng ánh sáng, vật thể 3D tương tác và cuốn sách lật trang vật lý hỗ trợ song ngữ EN/VI.",
        category: "landing",
        languages: ["TypeScript", "GLSL / WebGL"],
        stack: ["Next.js", "Three.js", "Tailwind CSS", "PageFlip", "Playwright"],
        rarity: "epic",
        xp: 520,
        status: "unlocked",
        year: "2026",
        highlights: [
          "Dựng không gian 3D bàn làm việc ánh sáng studio với Three.js, raycasting và chuyển cảnh camera mượt.",
          "Kết hợp cuốn sách 3D lật trang vật lý kèm âm thanh giấy, tìm kiếm nhanh Ctrl+K và chế độ Reader.",
          "Kiểm thử tự động hóa giao diện bằng Playwright E2E.",
        ],
        previewImage: "/assets/og-midnight-atelier.jpg",
        git: "https://github.com/lebao2612/Porfolio",
        demo: "https://porfolio-coral-eta.vercel.app",
        caseStudy: {
          role: "Creator & 3D Web Engineer",
          problem:
            "Portfolio web truyền thống khó thể hiện trực quan chiều sâu kỹ thuật đồ họa, tối ưu hiệu năng và độ trau chuốt tương tác trong 10 giây đầu tiên.",
          solution:
            "Dựng căn phòng 3D Midnight Atelier vuông 90° hoàn chỉnh bằng Three.js PBR, shader tường gạch vintage & tủ sách gỗ mục, hậu kỳ ống kính f/5.6 + Gaussian bloom, tay POV 7 xương nhặt vật thể, mưa/sấm chớp GLSL + Web Audio và cuốn sách Flipbook 3D.",
          architecture: [
            "Nén lượng tử KHR_mesh_quantization + EXT_texture_webp giữ 13 model 3D dưới 3.9 MB.",
            "Custom Linear HDR Post-FX: f/5.6 Depth Softness + 2-Pass Separable Bloom + Full-Frame FXAA + ACES.",
            "Keep-alive mounting cho canvas 3D (quay lại phòng 0ms) + cổng Harness CI Playwright tự động.",
          ],
          impact: [
            { label: "13 Models 3D", value: "3.88 MB WebP" },
            { label: "Hậu kỳ", value: "f/5.6 HDR + Bloom" },
            { label: "Chất lượng", value: "100% CI Harness" },
          ],
        },
      },
      {
        id: "ecommerce-system",
        code: "ACH-05",
        title: "E-Commerce Web System",
        subtitle: "Hệ thống thương mại điện tử Full-Stack",
        description:
          "Website bán hàng trực tuyến hoàn chỉnh với tính năng duyệt sản phẩm, bộ lọc, giỏ hàng, quản lý đơn hàng và phân quyền người dùng.",
        category: "website",
        languages: ["JavaScript"],
        stack: ["React", "Node.js", "Express", "MongoDB", "Git"],
        rarity: "rare",
        xp: 380,
        status: "unlocked",
        year: "2024",
        highlights: [
          "Xây dựng hệ thống REST APIs cho xác thực, quản lý danh mục sản phẩm và vòng đời đơn hàng.",
          "Chuyển hóa chuẩn xác thiết kế Figma thành giao diện responsive mượt mà.",
        ],
        caseStudy: {
          role: "Full-Stack Developer",
          problem:
            "Cần quy trình mua sắm liền mạch từ tìm kiếm lọc sản phẩm, giỏ hàng bền vững đến theo dõi trạng thái đơn hàng và trang quản trị.",
          solution:
            "Xây dựng backend Express + MongoDB rõ ràng theo mô hình MVC/REST kết hợp React frontend đồng bộ trạng thái giỏ hàng và kiểm soát quyền truy cập theo vai trò.",
          architecture: [
            "REST APIs phân tách module Auth, Catalog, Cart và Order Lifecycle.",
            "Middleware xác thực JWT và kiểm tra vai trò Admin/Customer cho từng endpoint.",
            "Chuyển đổi giao diện Figma sang React components responsive.",
          ],
          impact: [
            { label: "Stack", value: "MERN Full-Stack" },
            { label: "Quy trình", value: "Git Team Flow" },
            { label: "Phân quyền", value: "RBAC + JWT" },
          ],
        },
        git: "https://github.com/lebao2612/Web_Project",
      },
      {
        id: "medical-system",
        code: "ACH-06",
        title: "Medical Healthcare Dashboard",
        subtitle: "Hệ thống quản lý phòng khám & hồ sơ bệnh nhân",
        description:
          "Ứng dụng web hỗ trợ bác sĩ và bệnh nhân quản lý lịch hẹn, hồ sơ y tế, tìm kiếm đa tiêu chí và xác thực biểu mẫu chặt chẽ.",
        category: "website",
        languages: ["JavaScript", "SCSS"],
        stack: ["React", "SCSS", "RESTful APIs", "Git"],
        rarity: "rare",
        xp: 350,
        status: "unlocked",
        year: "2024",
        highlights: [
          "Phát triển dashboard trực quan riêng biệt cho vai trò bệnh nhân và bác sĩ.",
          "Triển khai tìm kiếm, lọc dữ liệu nâng cao, validation biểu mẫu và tích hợp API.",
        ],
        caseStudy: {
          role: "Frontend Developer",
          problem:
            "Dữ liệu lịch khám và hồ sơ bệnh nhân nhiều trường thông tin phức tạp, dễ sai sót nếu biểu mẫu không được kiểm tra chặt và luồng lọc chậm.",
          solution:
            "Thiết kế giao diện dashboard phân tách rõ góc nhìn Bác sĩ và Bệnh nhân, xây dựng bộ lọc đa tiêu chí mượt và lớp validation đầu vào chặt chẽ trước khi gửi API.",
          architecture: [
            "Phân tách luồng giao diện theo vai trò Doctor Dashboard & Patient Portal.",
            "Tổ chức style SCSS theo module đảm bảo nhất quán màu sắc và bảng dữ liệu.",
            "Lớp helper validation chuẩn hóa thông tin y tế trước khi gọi REST APIs.",
          ],
          impact: [
            { label: "Vai trò", value: "Doctor & Patient" },
            { label: "Biểu mẫu", value: "Strict Validation" },
            { label: "Tìm kiếm", value: "Multi-Filter UI" },
          ],
        },
        git: "https://github.com/lebao2612/medical-system",
      },
      {
        id: "starlight-arcade-game",
        code: "ACH-07",
        title: "WebGL / Canvas Game Lab",
        subtitle: "Tuyến dự án Mini-Game tương tác trên trình duyệt",
        description:
          "Khu vực dành riêng cho các tựa game web sắp ra mắt — thử nghiệm cơ chế vòng lặp game (game loop), vật lý va chạm, đồ họa Canvas/Three.js và bảng xếp hạng.",
        category: "game",
        languages: ["TypeScript", "C# / Unity"],
        stack: ["Three.js", "HTML5 Canvas", "Web Audio API", "Game Loop"],
        rarity: "epic",
        xp: 500,
        status: "in_progress",
        year: "2026",
        highlights: [
          "Đang xây dựng tuyến nội dung Game tương tác chạy trực tiếp trên web không cần cài đặt.",
          "Thử nghiệm hệ thống điều khiển mượt 60FPS, hiệu ứng hạt (particle) và âm thanh tổng hợp.",
          "Sẵn sàng mở rộng thêm nhiều tựa game đa thể loại vào kho thành tựu.",
        ],
        caseStudy: {
          role: "Creative & Game Developer",
          problem:
            "Đưa trải nghiệm game 60FPS có phản hồi âm thanh, hạt hiệu ứng và va chạm mượt mà lên thẳng trình duyệt không cần cài đặt nặng.",
          solution:
            "Xây dựng kiến trúc vòng lặp fixed-timestep decoupled khỏi React render, kết hợp WebGL/Canvas và Web Audio API tổng hợp hiệu ứng âm thanh không tốn băng thông.",
          architecture: [
            "Fixed-timestep update loop đảm bảo vật lý ổn định trên màn hình 60Hz–144Hz.",
            "Web Audio API procedural SFX giúp phản hồi thao tác 0ms.",
            "Cấu trúc plugin-ready để bổ sung thêm mini-game trực tiếp vào kho Thành Tựu.",
          ],
          impact: [
            { label: "Mục tiêu", value: "60FPS Native Web" },
            { label: "Âm thanh", value: "Zero-Asset Audio" },
            { label: "Trạng thái", value: "Active R&D" },
          ],
        },
      },
    ],
  },
  journey: {
    eyebrow: "LA BÀN HÀNH TRÌNH · STORYTELLING & NOTES",
    title: "Hành Trình & Nhật Ký",
    subtitle:
      "Ghi lại từng cột mốc trưởng thành trong học tập, công việc và những ghi chú kiến thức đúc kết qua nhiều ngôn ngữ & dự án.",
    tabs: {
      timeline: "Hành trình",
      notes: "Nhật ký & Ghi chú",
    },
    milestoneFilters: [
      { id: "all", label: "Tất cả" },
      { id: "career", label: "Sự nghiệp" },
      { id: "project", label: "Dự án nổi bật" },
      { id: "education", label: "Học tập" },
      { id: "certificate", label: "Chứng chỉ" },
    ],
    noteTopicFilters: [
      { id: "all", label: "Tất cả chủ đề" },
      { id: "frontend", label: "Frontend & 3D" },
      { id: "backend", label: "Backend & Real-time" },
      { id: "mobile", label: "Mobile / Flutter" },
      { id: "creative", label: "Game & Sáng tạo" },
    ],
    readNote: "Đọc ghi chú",
    backToNotes: "Quay lại danh sách",
    keyTakeaway: "Đúc kết cốt lõi",
    milestones: [
      {
        id: "ms-2026-multitrack",
        period: "Cuối 2026 · Hiện tại",
        type: "project",
        title: "Mở rộng đa tuyến nội dung: 3D Web, Landing Page & Game",
        organization: "Personal Creative Studio",
        summary:
          "Xây dựng hệ sinh thái dự án cá nhân đa dạng ngôn ngữ và trải nghiệm tương tác — bắt đầu từ không gian Portfolio 3D Three.js và các thử nghiệm Game Web.",
        highlights: [
          "Kết hợp tư duy kỹ thuật phần mềm chuẩn chỉnh với thẩm mỹ tương tác 3D.",
          "Tổ chức các dự án theo hệ thống Thành tựu để liên tục đặt mục tiêu mới.",
        ],
        tags: ["Three.js", "Next.js", "TypeScript", "Game Dev"],
      },
      {
        id: "ms-2026-secom",
        period: "04/2026 - 10/2026",
        type: "career",
        title: "Full-Stack Developer (Fresher)",
        organization: "SECOM · Công ty Thương mại điện tử",
        summary:
          "Tham gia phát triển thực chiến từ tái thiết kế Landing Page công ty, bảo trì ứng dụng web nội bộ cho đến tối ưu schema cơ sở dữ liệu và công cụ vận hành.",
        highlights: [
          "Thiết kế & xây dựng lại Landing Page công ty với giao diện hiện đại, chuẩn responsive.",
          "Xử lý bug, nâng cấp tính năng web nội bộ và chuẩn hóa cấu trúc database.",
          "Cải tiến công cụ workflow giúp tự động hóa thao tác lặp lại cho đội ngũ.",
        ],
        tags: ["Full-Stack", "Landing Page", "Database", "Internal Tools"],
      },
      {
        id: "ms-2025-ecommunity",
        period: "06/2025 - Nay",
        type: "project",
        title: "Phát triển E-Community & SayReal Mobile",
        organization: "Dự án Cá nhân & Làm việc nhóm",
        summary:
          "Chinh phục đồng thời hai bài toán thời gian thực khó: mạng xã hội WebRTC/Socket.io trên Web và ứng dụng đặt tài xế gRPC Streaming trên Flutter.",
        highlights: [
          "Làm chủ luồng real-time hai chiều (Socket.io, WebRTC, gRPC streaming).",
          "Triển khai thực tế qua Docker & CloudFront cùng quy trình Git nhóm bài bản.",
        ],
        tags: ["React", "Node.js", "Socket.io", "Flutter", "gRPC"],
      },
      {
        id: "ms-2024-toeic",
        period: "12/2023 - 07/2024",
        type: "certificate",
        title: "Hoàn thành bộ chứng chỉ TOEIC 4 kỹ năng",
        organization: "IIG Việt Nam",
        summary:
          "Đạt TOEIC Listening - Reading 775 (12/2023) và TOEIC Speaking - Writing 300 (07/2024), phục vụ đọc tài liệu kỹ thuật gốc và làm việc trong môi trường quốc tế.",
        highlights: [
          "TOEIC L-R: 775 điểm · TOEIC S-W: 300 điểm.",
          "Tự tin nghiên cứu tài liệu kiến trúc, mã nguồn mở và giao tiếp công việc bằng tiếng Anh.",
        ],
        tags: ["TOEIC 775", "TOEIC S-W 300", "English"],
      },
      {
        id: "ms-2022-hcmus",
        period: "2022 - 2026",
        type: "education",
        title: "Cử nhân CNTT (Loại Giỏi) · Chuyên ngành Kỹ thuật Phần mềm",
        organization: "ĐH Khoa học Tự nhiên, ĐHQG-HCM (HCMUS)",
        summary:
          "Hoàn thành chương trình đại học với GPA 3.75/4.00 (8.75/10), xây dựng nền tảng vững chắc về cấu trúc dữ liệu, kiến trúc phần mềm, cơ sở dữ liệu và phát triển web/mobile.",
        highlights: [
          "GPA 3.75/4.00 (8.75/10) — Xếp loại Giỏi.",
          "Thực hiện hàng loạt đồ án thực tế từ E-Commerce, Medical Dashboard đến hệ thống phân tán.",
        ],
        tags: ["HCMUS", "Software Engineering", "GPA 3.75/4.00"],
      },
    ],
    notes: [
      {
        id: "note-threejs-studio",
        date: "2026 · Ghi chú #01",
        readTime: "4 phút đọc",
        topic: "frontend",
        title: "Ánh sáng 3 điểm & cảm giác vật lý khi dựng cảnh Three.js cho Web",
        excerpt:
          "Cách biến các khối hình cơ bản trong Three.js thành vật thể có chiều sâu 'studio' chỉ bằng ánh sáng vàng đồng, rim light xanh chàm và chuyển động mượt.",
        tags: ["Three.js", "Lighting", "UI/UX", "WebGL"],
        sections: [
          {
            heading: "1. Ánh sáng quan trọng hơn số lượng đa giác",
            body: "Một vật thể 3D dù đơn giản nhưng nếu kết hợp ánh sáng chính ấm (Warm Gold Key Light), ánh sáng viền lạnh từ phía sau (Indigo Rim Light) và độ nhám bề mặt (metalness/roughness) hợp lý sẽ tạo chiều sâu nổi khối ngay lập tức mà vẫn giữ 60FPS trên mọi thiết bị.",
          },
          {
            heading: "2. Chuyển động tinh tế theo chuột & phản hồi hover",
            body: "Thay vì xoay giật cục, dùng công thức nội suy tuyến tính (lerp) cho camera parallax và độ cao levitate khi di chuột qua vật thể giúp người dùng cảm nhận rõ trọng lượng và sự sống động của từng đồ vật trên bàn làm việc.",
          },
        ],
        takeaway:
          "Giữ cảnh 3D gọn gàng, có điểm nhấn ánh sáng rõ ràng và luôn thiết kế fallback mượt mà để trải nghiệm web không bao giờ bị đứt gãy.",
      },
      {
        id: "note-realtime-arch",
        date: "2025 · Ghi chú #02",
        readTime: "5 phút đọc",
        topic: "backend",
        title: "Tách luồng REST API và Real-time (Socket.io / WebRTC) sao cho dễ mở rộng",
        excerpt:
          "Bài học thực tế khi xây dựng E-Community: giữ nghiệp vụ cốt lõi ở RESTful APIs nhưng vẫn đảm bảo tin nhắn, thông báo và tín hiệu cuộc gọi phản hồi tức thì.",
        tags: ["Node.js", "Socket.io", "WebRTC", "Architecture"],
        sections: [
          {
            heading: "1. Không dồn mọi thứ vào WebSocket",
            body: "Các thao tác CRUD có tính toàn vẹn dữ liệu cao (tạo bài viết, xác thực JWT, upload media) nên đi qua REST APIs chuẩn để tận dụng cache, status code rõ ràng và dễ log lỗi. WebSocket chỉ nên tập trung vào trạng thái tức thì như tin nhắn, typing indicator và thông báo.",
          },
          {
            heading: "2. Xử lý kết nối lại & đồng bộ trạng thái",
            body: "Người dùng mạng di động rất dễ rớt kết nối ngắn. Việc thiết kế event có ID duy nhất và cơ chế đồng bộ lại tin nhắn mới nhất khi reconnect giúp tránh mất hoặc trùng lặp dữ liệu hiển thị.",
          },
        ],
        takeaway:
          "Kiến trúc sạch không phải là dùng thật nhiều công nghệ mới, mà là đặt đúng công nghệ vào đúng vai trò của nó.",
      },
      {
        id: "note-flutter-grpc",
        date: "2025 · Ghi chú #03",
        readTime: "4 phút đọc",
        topic: "mobile",
        title: "Tổ chức tầng dữ liệu Flutter với Riverpod + gRPC Streaming",
        excerpt:
          "Kinh nghiệm xây dựng tính năng theo dõi vị trí tài xế và chat liên tục trên SayReal mà giao diện vẫn mượt và tách biệt khỏi logic mạng.",
        tags: ["Flutter", "Riverpod", "gRPC", "Clean Architecture"],
        sections: [
          {
            heading: "1. Tách Repository khỏi UI State",
            body: "Khi dùng gRPC streaming để nhận tọa độ liên tục, việc bọc stream trong tầng Repository rồi chuyển đổi sang state tối giản qua Riverpod giúp widget chỉ rebuild đúng phần bản đồ hoặc thẻ trạng thái cần thiết.",
          },
          {
            heading: "2. Quản lý vòng đời Stream cẩn thận",
            body: "Luôn hủy subscription khi người dùng rời màn hình đặt chuyến và có cơ chế backoff khi mất mạng để tránh rò rỉ bộ nhớ và hao pin thiết bị.",
          },
        ],
        takeaway:
          "Phân lớp rõ ràng giữa UI, State và Transport (gRPC/HTTP) giúp app di động mở rộng tính năng rất nhanh khi làm việc nhóm.",
      },
      {
        id: "note-gamification-portfolio",
        date: "2026 · Ghi chú #04",
        readTime: "3 phút đọc",
        topic: "creative",
        title: "Tư duy Game hóa (Gamification) trong sản phẩm Web & Portfolio",
        excerpt:
          "Tại sao mô hình Thành tựu (Achievements), độ hiếm và màn chọn cảnh 3D lại giúp người xem nhớ đến dự án của bạn lâu hơn gấp nhiều lần?",
        tags: ["Game Design", "Creative Coding", "Storytelling"],
        sections: [
          {
            heading: "1. Biến việc xem dự án thành một hành trình khám phá",
            body: "Thay vì một danh sách dài đơn điệu, việc chia các sản phẩm thành những 'Thành tựu đã mở khóa' kèm độ hiếm, điểm kinh nghiệm và phân loại rõ (Website, Landing Page, Game) tạo ra cảm giác tò mò và muốn bấm khám phá tiếp.",
          },
          {
            heading: "2. Đẹp nhưng vẫn phải nhanh cho nhà tuyển dụng",
            body: "Hiệu ứng 3D tạo ấn tượng đầu tiên mạnh mẽ, nhưng luôn cần lối tắt rõ ràng (như nút mở nhanh từng khu vực và chế độ Reader/PDF trong cuốn sách) để người bận rộn vẫn tìm thấy thông tin họ cần trong vài giây.",
          },
        ],
        takeaway:
          "Sáng tạo nhất là khi cân bằng được cảm xúc thị giác 'wow' với tính thực dụng và tốc độ truy cập thông tin.",
      },
    ],
  },
};

const EN_STUDIO: StudioContent = {
  locale: "en",
  backToHub: "3D Studio",
  hub: {
    eyebrow: "MIDNIGHT ATELIER · 3D STUDIO",
    title: "Le Bao · Interactive Portfolio",
    subtitle: "Choose an artifact on the 3D desk to explore",
    interactionHint:
      "Drag to look around · Double-click to recenter · Click any 3D object to enter",
    enteringPrefix: "Opening",
    quickJumpLabel: "Quick switch",
    objects: {
      achievements: {
        id: "achievements",
        index: "01",
        badge: "TROPHY · ACHIEVEMENTS",
        title: "Achievements",
        subtitle: "Projects by Website, Landing Page, Game & Mobile",
        cta: "Open achievements",
        accent: "#e8c26a",
      },
      journey: {
        id: "journey",
        index: "02",
        badge: "COMPASS · JOURNEY",
        title: "Journey & Notes",
        subtitle: "Career timeline, milestones & dev journal",
        cta: "Explore journey",
        accent: "#818cf8",
      },
      book: {
        id: "book",
        index: "03",
        badge: "BOOK · PROFILE",
        title: "Portfolio Book",
        subtitle: "Tactile 3D page-turning hardcover monograph",
        cta: "Open the book",
        accent: "#34d399",
      },
    },
  },
  achievements: {
    eyebrow: "ACHIEVEMENT SYSTEM · PROJECT VAULT",
    title: "Project Achievements",
    subtitle:
      "Multi-language projects across multiple creative & engineering tracks — organized into Website, Landing Page, Game, and Mobile.",
    unlockedLabel: "Unlocked",
    totalXpLabel: "Total Experience",
    searchPlaceholder: "Search projects, languages, tech stack...",
    allLanguagesLabel: "All languages",
    emptyTitle: "No achievements match these filters",
    emptyHint: "Try switching category or clearing the language filter.",
    statusUnlocked: "Unlocked",
    statusInProgress: "In Quest",
    viewDetails: "Inspect",
    closeDetails: "Close",
    liveDemo: "Live Demo",
    sourceCode: "Source Code",
    highlightsTitle: "Key Highlights",
    stackTitle: "Languages & Stack",
    rarityLabels: {
      legendary: "Legendary",
      epic: "Epic",
      rare: "Rare",
    },
    categories: [
      { id: "all", label: "All" },
      { id: "website", label: "Website" },
      { id: "landing", label: "Landing Page" },
      { id: "game", label: "Game" },
      { id: "mobile", label: "Mobile / App" },
    ],
    items: [
      {
        id: "e-community",
        code: "ACH-01",
        title: "E-Community Social Platform",
        subtitle: "Full-Stack Real-Time Social Network",
        description:
          "Full-stack social platform supporting posts, comments, real-time messaging, and peer-to-peer calls, containerized with Docker and deployed on AWS CloudFront.",
        category: "website",
        languages: ["JavaScript", "TypeScript"],
        stack: ["React", "Node.js", "MongoDB", "Socket.io", "WebRTC", "Docker"],
        rarity: "legendary",
        xp: 650,
        status: "unlocked",
        year: "2025 - 2026",
        highlights: [
          "Architected scalable RESTful APIs, JWT auth, and MongoDB data modeling.",
          "Built live messaging and notifications using Socket.io & WebRTC (PeerJS).",
          "Containerized with Docker and shipped a live demo on CloudFront.",
        ],
        caseStudy: {
          role: "Full-Stack Developer",
          problem:
            "Delivering a real-time social network with feeds, instant messaging, and P2P voice/video calls while maintaining low latency, secure auth, and repeatable deployment.",
          solution:
            "Decoupled stateless REST APIs (CRUD, feeds, JWT refresh) from stateful Socket.io event rooms and WebRTC signaling, containerized with Docker and delivered globally via AWS CloudFront.",
          architecture: [
            "React SPA with Axios interceptors handling seamless JWT session refresh.",
            "Room-scoped Socket.io messaging syncing presence, typing state, and live notifications.",
            "PeerJS / WebRTC direct P2P media channels reducing backend bandwidth overhead.",
            "Docker Compose environment parity paired with AWS CloudFront edge distribution.",
          ],
          impact: [
            { label: "Real-Time", value: "Socket.io + WebRTC" },
            { label: "Deployment", value: "Docker + CloudFront" },
            { label: "Status", value: "Live Production" },
          ],
        },
        git: "https://github.com/lebao2612/E-Communi",
        demo: "https://dsbzempbthi3k.cloudfront.net",
      },
      {
        id: "sayreal-mobile",
        code: "ACH-02",
        title: "SayReal · Driver-on-Demand",
        subtitle: "Cross-Platform Mobile Mobility App",
        description:
          "Flutter mobile app built with layered clean architecture, live Mapbox navigation, gRPC streaming chat & ride tracking, and biometric sign-in.",
        category: "mobile",
        languages: ["Dart"],
        stack: ["Flutter", "Riverpod", "Dio", "gRPC", "Protobuf", "Mapbox", "Firebase"],
        rarity: "legendary",
        xp: 600,
        status: "unlocked",
        year: "2025",
        highlights: [
          "Structured with layered architecture using Riverpod & Repository pattern.",
          "Implemented booking, real-time tracking, and chat via gRPC streaming & Protobuf.",
          "Integrated Mapbox maps, biometric auth, notifications, and Firebase monitoring.",
        ],
        caseStudy: {
          role: "Mobile Developer (Flutter)",
          problem:
            "Driver-on-demand dispatch requires continuous live map telemetry, instant ride matching, and resilient mobile networking without draining battery.",
          solution:
            "Implemented Clean Layered Architecture powered by Riverpod and replaced HTTP polling with compact Protobuf gRPC bidirectional streams paired with Mapbox SDK.",
          architecture: [
            "Strict 3-layer separation: Presentation (Riverpod) → Domain → Data Repositories (Dio + gRPC).",
            "Bidirectional gRPC streams synchronizing live driver coordinates and ride state.",
            "Biometric sign-in + Firebase Cloud Messaging for real-time trip alerts.",
          ],
          impact: [
            { label: "Transport", value: "gRPC + Protobuf" },
            { label: "Mapping", value: "Mapbox Live GPS" },
            { label: "Architecture", value: "Riverpod Clean" },
          ],
        },
      },
      {
        id: "secom-landing",
        code: "ACH-03",
        title: "SECOM Brand Landing Page",
        subtitle: "Corporate E-Commerce Landing Page Redesign",
        description:
          "Redesigned and rebuilt the SECOM company landing page with modern visual hierarchy, responsive craft, and crisp performance.",
        category: "landing",
        languages: ["TypeScript", "CSS"],
        stack: ["React", "Next.js", "Tailwind CSS", "Responsive UI"],
        rarity: "epic",
        xp: 450,
        status: "unlocked",
        year: "2026",
        highlights: [
          "Rebuilt layout system and responsive breakpoints for seamless mobile-to-desktop UX.",
          "Aligned typography and brand identity for stronger user clarity.",
          "Engineered reusable modular components for faster marketing iteration.",
        ],
        caseStudy: {
          role: "Full-Stack Developer (Fresher)",
          problem:
            "The legacy corporate landing page lacked mobile hierarchy clarity and made marketing content updates slow due to tightly coupled markup.",
          solution:
            "Rebuilt the page from scratch with modular Next.js & Tailwind CSS section primitives, clear typographic scale, and crisp conversion-focused CTAs.",
          architecture: [
            "Data-driven modular section components enabling rapid content updates.",
            "Fluid responsive grids tested from 375px mobile up to ultrawide desktop.",
            "Lean asset delivery and semantic markup improving perceived load speed.",
          ],
          impact: [
            { label: "Viewport", value: "100% Responsive" },
            { label: "System", value: "Modular Sections" },
            { label: "Release", value: "Production Corp" },
          ],
        },
      },
      {
        id: "portfolio-3d-studio",
        code: "ACH-04",
        title: "Midnight Atelier 3D Portfolio",
        subtitle: "Interactive Three.js Hub & Physical Flipbook",
        description:
          "Creative web studio combining a Three.js 3D desk scene with interactive artifacts and a physical page-turning hardcover book in EN/VI.",
        category: "landing",
        languages: ["TypeScript", "GLSL / WebGL"],
        stack: ["Next.js", "Three.js", "Tailwind CSS", "PageFlip", "Playwright"],
        rarity: "epic",
        xp: 520,
        status: "unlocked",
        year: "2026",
        highlights: [
          "Crafted a Three.js midnight studio environment with procedural materials, raycasting & smooth camera glides.",
          "Integrated a tactile 3D flipbook with paper audio, Ctrl+K search palette, and Reader view.",
          "Verified with automated Playwright E2E test suites.",
        ],
        previewImage: "/assets/og-midnight-atelier.jpg",
        git: "https://github.com/lebao2612/Porfolio",
        demo: "https://porfolio-coral-eta.vercel.app",
        caseStudy: {
          role: "Creator & 3D Web Engineer",
          problem:
            "Static developer portfolios rarely communicate real-time graphics craft, performance engineering, and interaction polish within the first 10 seconds.",
          solution:
            "Engineered a true 90-degree 3D Midnight Atelier studio in Three.js with vintage brick & weathered timber shaders, f/5.6 optical HDR post-processing, separable Gaussian bloom, 7-bone rigged POV hands, GLSL rain/lightning, Web Audio synthesis, and a tactile 3D Flipbook.",
          architecture: [
            "KHR_mesh_quantization + EXT_texture_webp keeping 13 real PBR GLB models under 3.9 MB.",
            "Custom Linear HDR Post-FX pipeline: f/5.6 Depth Softness + 2-Pass Bloom + Full-Frame FXAA + ACES.",
            "Keep-alive 3D hub mounting (0ms return) + automated Playwright & asset-budget CI Harness.",
          ],
          impact: [
            { label: "13 3D Models", value: "3.88 MB WebP" },
            { label: "Post-FX", value: "f/5.6 HDR + Bloom" },
            { label: "Quality", value: "100% CI Harness" },
          ],
        },
      },
      {
        id: "ecommerce-system",
        code: "ACH-05",
        title: "E-Commerce Web System",
        subtitle: "Full-Stack Online Storefront",
        description:
          "Complete e-commerce platform covering product discovery, cart management, checkout flow, and order administration.",
        category: "website",
        languages: ["JavaScript"],
        stack: ["React", "Node.js", "Express", "MongoDB", "Git"],
        rarity: "rare",
        xp: 380,
        status: "unlocked",
        year: "2024",
        highlights: [
          "Built authentication, product catalog, and order lifecycle APIs.",
          "Translated Figma designs into responsive React views in a team Git workflow.",
        ],
        caseStudy: {
          role: "Full-Stack Developer",
          problem:
            "Coordinating product filtering, persistent shopping cart state, role-guarded admin operations, and checkout flows cleanly across a multi-developer codebase.",
          solution:
            "Designed modular Express + MongoDB REST endpoints paired with a responsive React storefront and strict role-based JWT middleware.",
          architecture: [
            "Modular REST API domains covering Auth, Catalog, Cart, and Order Lifecycle.",
            "JWT authentication and Admin/Customer RBAC guards on protected mutations.",
            "Pixel-accurate Figma-to-React translation under structured Git PR workflows.",
          ],
          impact: [
            { label: "Stack", value: "MERN Full-Stack" },
            { label: "Workflow", value: "Git Team PRs" },
            { label: "Security", value: "RBAC + JWT" },
          ],
        },
        git: "https://github.com/lebao2612/Web_Project",
      },
      {
        id: "medical-system",
        code: "ACH-06",
        title: "Medical Healthcare Dashboard",
        subtitle: "Clinic & Patient Management Interface",
        description:
          "Role-based web dashboards helping doctors and patients manage healthcare records, appointments, filtering, and validated forms.",
        category: "website",
        languages: ["JavaScript", "SCSS"],
        stack: ["React", "SCSS", "RESTful APIs", "Git"],
        rarity: "rare",
        xp: 350,
        status: "unlocked",
        year: "2024",
        highlights: [
          "Built tailored dashboard workflows for both patients and doctors.",
          "Implemented multi-criteria search, filtering, form validation, and REST integration.",
        ],
        caseStudy: {
          role: "Frontend Developer",
          problem:
            "Clinical appointment & patient records involve dense multi-field forms where weak validation or cluttered filtering directly slows down care workflows.",
          solution:
            "Built distinct Doctor and Patient dashboard views with fast multi-criteria filtering, structured SCSS design tokens, and strict client-side form validation.",
          architecture: [
            "Role-separated UI views tailored for Doctor Schedules vs. Patient Records.",
            "Modular SCSS architecture keeping dense data tables crisp and readable.",
            "Reusable validation helpers guarding every REST form submission.",
          ],
          impact: [
            { label: "Portals", value: "Doctor & Patient" },
            { label: "Data Entry", value: "Strict Validation" },
            { label: "Discovery", value: "Multi-Filter UI" },
          ],
        },
        git: "https://github.com/lebao2612/medical-system",
      },
      {
        id: "starlight-arcade-game",
        code: "ACH-07",
        title: "WebGL / Canvas Game Lab",
        subtitle: "Browser-Native Interactive Game Track",
        description:
          "Dedicated quest slot for upcoming browser games — exploring 60FPS game loops, collision physics, Canvas/Three.js shaders, and synthesized sound effects.",
        category: "game",
        languages: ["TypeScript", "C# / Unity"],
        stack: ["Three.js", "HTML5 Canvas", "Web Audio API", "Game Loop"],
        rarity: "epic",
        xp: 500,
        status: "in_progress",
        year: "2026",
        highlights: [
          "Actively building playable browser-first games across multiple genres.",
          "Experimenting with 60FPS input loops, particle effects, and procedural Web Audio.",
          "Designed to grow into a full arcade collection inside the Achievements Vault.",
        ],
        caseStudy: {
          role: "Creative & Game Developer",
          problem:
            "Delivering zero-install 60FPS browser games with tactile physics, particle feedback, and instant audio latency without bloated asset downloads.",
          solution:
            "Prototyping a fixed-timestep engine decoupled from React renders, powered by HTML5 Canvas / Three.js and zero-asset Web Audio synthesis.",
          architecture: [
            "Fixed-timestep simulation ensuring consistent physics across 60Hz–144Hz monitors.",
            "Procedural Web Audio SFX for zero-latency gameplay feedback.",
            "Extensible arcade registry designed to plug straight into the Achievements Vault.",
          ],
          impact: [
            { label: "Target", value: "60FPS Native Web" },
            { label: "Audio", value: "Zero-Asset SFX" },
            { label: "Status", value: "Active R&D" },
          ],
        },
      },
    ],
  },
  journey: {
    eyebrow: "BRASS COMPASS · STORYTELLING & NOTES",
    title: "Journey & Dev Notes",
    subtitle:
      "Milestones across study, engineering work, and distilled technical notes gathered across multiple languages and tracks.",
    tabs: {
      timeline: "Timeline",
      notes: "Journal & Notes",
    },
    milestoneFilters: [
      { id: "all", label: "All" },
      { id: "career", label: "Career" },
      { id: "project", label: "Projects" },
      { id: "education", label: "Education" },
      { id: "certificate", label: "Certificates" },
    ],
    noteTopicFilters: [
      { id: "all", label: "All topics" },
      { id: "frontend", label: "Frontend & 3D" },
      { id: "backend", label: "Backend & Real-time" },
      { id: "mobile", label: "Mobile / Flutter" },
      { id: "creative", label: "Game & Creative" },
    ],
    readNote: "Read note",
    backToNotes: "Back to notes",
    keyTakeaway: "Key Takeaway",
    milestones: [
      {
        id: "ms-2026-multitrack",
        period: "Late 2026 · Present",
        type: "project",
        title: "Expanding Multi-Track Projects: 3D Web, Landing Pages & Games",
        organization: "Personal Creative Studio",
        summary:
          "Building a multi-language showcase spanning web platforms, creative 3D experiences, and browser games—anchored by this Three.js Interactive Studio.",
        highlights: [
          "Blending solid software engineering fundamentals with tactile 3D interaction.",
          "Tracking every new domain as an unlockable achievement.",
        ],
        tags: ["Three.js", "Next.js", "TypeScript", "Game Dev"],
      },
      {
        id: "ms-2026-secom",
        period: "04/2026 - 10/2026",
        type: "career",
        title: "Full-Stack Developer (Fresher)",
        organization: "SECOM · E-Commerce Company",
        summary:
          "Delivered end-to-end production work across a modern company landing page redesign, internal web application maintenance, and database schema improvements.",
        highlights: [
          "Redesigned and rebuilt the company landing page for modern responsive UX.",
          "Maintained internal operations web tools and fixed database schema consistency issues.",
          "Streamlined repetitive internal workflows to boost team productivity.",
        ],
        tags: ["Full-Stack", "Landing Page", "Database", "Internal Tools"],
      },
      {
        id: "ms-2025-ecommunity",
        period: "06/2025 - Present",
        type: "project",
        title: "Shipping E-Community & SayReal Mobile",
        organization: "Personal & Team Engineering",
        summary:
          "Tackled two real-time engineering challenges simultaneously: a Socket.io/WebRTC social platform on the web and a gRPC streaming Flutter mobility app.",
        highlights: [
          "Mastered real-time bidirectional systems across Socket.io, WebRTC, and gRPC.",
          "Shipped containerized services with Docker & CloudFront in structured Git workflows.",
        ],
        tags: ["React", "Node.js", "Socket.io", "Flutter", "gRPC"],
      },
      {
        id: "ms-2024-toeic",
        period: "12/2023 - 07/2024",
        type: "certificate",
        title: "Earned 4-Skill TOEIC Certifications",
        organization: "IIG Vietnam",
        summary:
          "Achieved TOEIC Listening-Reading 775 (12/2023) and TOEIC Speaking-Writing 300 (07/2024) for smooth collaboration and technical documentation.",
        highlights: [
          "TOEIC L-R: 775 · TOEIC S-W: 300.",
          "Comfortable reading RFCs, open-source codebases, and collaborating in English.",
        ],
        tags: ["TOEIC 775", "TOEIC S-W 300", "English"],
      },
      {
        id: "ms-2022-hcmus",
        period: "2022 - 2026",
        type: "education",
        title: "B.S. in Information Technology (Very Good) · Software Engineering",
        organization: "University of Science, VNU-HCM",
        summary:
          "Graduated with GPA 3.75/4.00 (8.75/10), building a strong foundation in software architecture, algorithms, databases, and full-stack development.",
        highlights: [
          "GPA 3.75/4.00 (8.75/10) — Very Good honors.",
          "Built multiple team & solo projects across E-Commerce, Healthcare, and Distributed Systems.",
        ],
        tags: ["VNU-HCM", "Software Engineering", "GPA 3.75/4.00"],
      },
    ],
    notes: [
      {
        id: "note-threejs-studio",
        date: "2026 · Note #01",
        readTime: "4 min read",
        topic: "frontend",
        title: "Three-Point Studio Lighting & Tactile Motion in Three.js",
        excerpt:
          "How warm brass key lights, indigo rim lights, and subtle damped physics turn procedural Three.js geometry into a memorable studio centerpiece.",
        tags: ["Three.js", "Lighting", "UI/UX", "WebGL"],
        sections: [
          {
            heading: "1. Lighting Beats Raw Polygon Count",
            body: "Even clean geometric silhouettes feel sculptural when paired with a warm gold key light, a cool indigo back rim light, and carefully tuned metalness/roughness values—keeping frame rates silky at 60FPS.",
          },
          {
            heading: "2. Damped Camera Parallax & Hover Levitation",
            body: "Interpolating camera orbit and object elevation with gentle damping gives every artifact physical weight without overwhelming the visitor.",
          },
        ],
        takeaway:
          "Keep 3D scenes focused, light them intentionally, and always pair them with crisp, accessible navigation.",
      },
      {
        id: "note-realtime-arch",
        date: "2025 · Note #02",
        readTime: "5 min read",
        topic: "backend",
        title: "Separating REST APIs from Real-Time Channels (Socket.io / WebRTC)",
        excerpt:
          "Lessons from E-Community: keeping core business integrity on REST while delivering instant messaging and call signaling over WebSockets.",
        tags: ["Node.js", "Socket.io", "WebRTC", "Architecture"],
        sections: [
          {
            heading: "1. Don't Force Every Action Through WebSockets",
            body: "Standard CRUD workflows—posts, JWT auth, file uploads—benefit from predictable HTTP semantics and caching. Reserve WebSockets for live presence, chat delivery, and signaling.",
          },
          {
            heading: "2. Design for Reconnection from Day One",
            body: "Mobile networks drop frequently. Idempotent message IDs and catch-up sync hooks on reconnect prevent duplicate or missing chat bubbles.",
          },
        ],
        takeaway:
          "Great architecture is not about stacking buzzwords—it is about giving each protocol the job it does best.",
      },
      {
        id: "note-flutter-grpc",
        date: "2025 · Note #03",
        readTime: "4 min read",
        topic: "mobile",
        title: "Structuring Flutter Data Layers with Riverpod + gRPC Streaming",
        excerpt:
          "Notes from SayReal on keeping live map tracking and chat responsive while isolating transport code cleanly from widgets.",
        tags: ["Flutter", "Riverpod", "gRPC", "Clean Architecture"],
        sections: [
          {
            heading: "1. Keep Repositories Independent of UI Widgets",
            body: "Wrapping gRPC streams inside Repository classes and projecting minimal immutable state via Riverpod ensures only the affected map pins or status badges rebuild.",
          },
          {
            heading: "2. Respect Stream Lifecycles",
            body: "Always dispose stream subscriptions when leaving tracking screens and add exponential backoff on disconnect to protect battery life.",
          },
        ],
        takeaway:
          "Clean boundaries between UI, State, and Transport let mobile teams ship features rapidly without regressions.",
      },
      {
        id: "note-gamification-portfolio",
        date: "2026 · Note #04",
        readTime: "3 min read",
        topic: "creative",
        title: "Applying Game-Inspired Storytelling to Developer Portfolios",
        excerpt:
          "Why an Achievements Vault, rarity tiers, and a 3D hub make technical projects far more memorable while staying recruiter-friendly.",
        tags: ["Game Design", "Creative Coding", "Storytelling"],
        sections: [
          {
            heading: "1. Turn Browsing into Discovery",
            body: "Grouping projects into unlockable achievements across Website, Landing Page, Game, and Mobile invites visitors to filter, inspect, and explore instead of passively skimming.",
          },
          {
            heading: "2. Pair Delight with Direct Utility",
            body: "A striking 3D stage makes a strong first impression, while quick-jump controls and the Reader/PDF mode ensure busy reviewers find facts in seconds.",
          },
        ],
        takeaway:
          "The strongest interactive experiences balance visual craft with effortless usability.",
      },
    ],
  },
};

export function getStudioContent(locale: Locale): StudioContent {
  return locale === "vi" ? VI_STUDIO : EN_STUDIO;
}
