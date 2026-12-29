"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getPortfolioContent, type Locale } from "@/data/portfolio";
import { getStudioContent, type StudioSectionId } from "@/data/studio";

export interface StudioCommandPaletteProps {
  open: boolean;
  locale: Locale;
  activeView: "hub" | StudioSectionId;
  onClose: () => void;
  onNavigateHub: () => void;
  onNavigateSection: (section: StudioSectionId) => void;
  onOpenProjectCaseStudy: (projectId: string) => void;
  onOpenContact: () => void;
  onOpenQuickResume: () => void;
  onToggleLocale: () => void;
}

interface GlobalCommandItem {
  id: string;
  group: "section" | "project" | "action";
  title: string;
  subtitle: string;
  badge: string;
  keywords: string[];
  run: () => void;
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

export default function StudioCommandPalette({
  open,
  locale,
  activeView,
  onClose,
  onNavigateHub,
  onNavigateSection,
  onOpenProjectCaseStudy,
  onOpenContact,
  onOpenQuickResume,
  onToggleLocale,
}: StudioCommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isVi = locale === "vi";
  const studio = getStudioContent(locale);
  const portfolio = getPortfolioContent(locale);

  const items = useMemo<GlobalCommandItem[]>(() => {
    const list: GlobalCommandItem[] = [
      {
        id: "nav-hub",
        group: "section",
        title: isVi ? "Không gian Bàn làm việc 3D" : "3D Midnight Atelier Desk",
        subtitle: isVi ? "Quay về căn phòng 3D tương tác" : "Return to interactive 3D studio room",
        badge: "3D HUB",
        keywords: ["3d", "studio", "home", "desk", "room", "phong", "ban"],
        run: () => {
          onNavigateHub();
          onClose();
        },
      },
      {
        id: "nav-achievements",
        group: "section",
        title: studio.hub.objects.achievements.title,
        subtitle: studio.hub.objects.achievements.subtitle,
        badge: "01",
        keywords: ["achievements", "projects", "trophy", "cup", "du an", "thanh tuu"],
        run: () => {
          onNavigateSection("achievements");
          onClose();
        },
      },
      {
        id: "nav-journey",
        group: "section",
        title: studio.hub.objects.journey.title,
        subtitle: studio.hub.objects.journey.subtitle,
        badge: "02",
        keywords: ["journey", "timeline", "notes", "blog", "compass", "hanh trinh", "nhat ky"],
        run: () => {
          onNavigateSection("journey");
          onClose();
        },
      },
      {
        id: "nav-book",
        group: "section",
        title: studio.hub.objects.book.title,
        subtitle: studio.hub.objects.book.subtitle,
        badge: "03",
        keywords: ["book", "flipbook", "portfolio", "profile", "sach", "ho so"],
        run: () => {
          onNavigateSection("book");
          onClose();
        },
      },
      {
        id: "action-contact",
        group: "action",
        title: isVi ? "Mở thẻ Liên hệ & CV nhanh" : "Open Quick Contact & Resume Card",
        subtitle: `${portfolio.profile.email} · ${portfolio.profile.phone}`,
        badge: "CV",
        keywords: ["contact", "cv", "resume", "hire", "email", "phone", "lien he"],
        run: () => {
          onClose();
          onOpenContact();
        },
      },
      {
        id: "action-download-pdf",
        group: "action",
        title: isVi ? "Tải xuống CV PDF chuẩn ATS" : "Download ATS Resume (PDF)",
        subtitle: "Le-Bao-Software-Developer-CV.pdf",
        badge: "PDF",
        keywords: ["download", "cv", "pdf", "resume", "ats", "tai cv"],
        run: () => {
          const link = document.createElement("a");
          link.href = portfolio.profile.cvPdfUrl;
          link.download = "Le-Bao-Software-Developer-CV.pdf";
          link.click();
          onClose();
        },
      },
      {
        id: "action-resume",
        group: "action",
        title: isVi ? "Xem CV Chế độ Đọc Nhanh" : "Open Quick Reader Resume / CV",
        subtitle: isVi ? "Bản tóm tắt hồ sơ sạch sẽ, dễ đọc" : "Clean scannable resume view",
        badge: "READ",
        keywords: ["cv", "print", "reader", "resume", "in cv"],
        run: () => {
          onClose();
          onOpenQuickResume();
        },
      },
      {
        id: "action-copy-email",
        group: "action",
        title: isVi ? "Sao chép Email liên hệ" : "Copy Contact Email",
        subtitle: portfolio.profile.email,
        badge: "COPY",
        keywords: ["email", "mail", "copy", "sao chep"],
        run: () => {
          navigator.clipboard?.writeText(portfolio.profile.email).catch(() => {});
          setCopiedNotice(true);
          window.setTimeout(() => {
            setCopiedNotice(false);
            onClose();
          }, 700);
        },
      },
      {
        id: "action-lang",
        group: "action",
        title: isVi ? "Chuyển ngôn ngữ sang Tiếng Anh (EN)" : "Switch Language to Vietnamese (VI)",
        subtitle: isVi ? "Đổi toàn bộ giao diện & nội dung" : "Switch full UI & content language",
        badge: isVi ? "EN" : "VI",
        keywords: ["language", "en", "vi", "vietnamese", "english", "ngon ngu"],
        run: () => {
          onToggleLocale();
          onClose();
        },
      },
      ...studio.achievements.items.map<GlobalCommandItem>((proj) => ({
        id: `proj-${proj.id}`,
        group: "project",
        title: proj.title,
        subtitle: `${proj.subtitle} · ${proj.stack.slice(0, 3).join(", ")}`,
        badge: proj.code,
        keywords: [
          proj.title,
          proj.subtitle,
          proj.category,
          ...proj.languages,
          ...proj.stack,
        ],
        run: () => {
          onOpenProjectCaseStudy(proj.id);
          onClose();
        },
      })),
    ];

    // Deprioritize current view navigation item slightly so actions/other views sit at top
    return list.filter((item) => !(activeView === "hub" && item.id === "nav-hub"));
  }, [
    isVi,
    studio,
    portfolio.profile.email,
    portfolio.profile.phone,
    portfolio.profile.cvPdfUrl,
    activeView,
    onClose,
    onNavigateHub,
    onNavigateSection,
    onOpenProjectCaseStudy,
    onOpenContact,
    onOpenQuickResume,
    onToggleLocale,
  ]);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return items;
    const tokens = q.split(/\s+/).filter(Boolean);
    return items.filter((item) => {
      const hay = normalize([item.title, item.subtitle, item.badge, ...item.keywords].join(" "));
      return tokens.every((t) => hay.includes(t));
    });
  }, [items, query]);

  const safeIdx = filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  if (!open) return null;

  const handleClose = () => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isVi ? "Tìm kiếm nhanh toàn trang" : "Global Studio Command Palette"}
      data-testid="studio-command-palette"
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/72 px-4 pt-[11vh] backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#d4b075]/35 bg-[#0c1121]/96 text-slate-100 shadow-[0_30px_90px_rgba(0,0,0,0.82)] backdrop-blur-xl"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            handleClose();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            if (filtered.length > 0) setActiveIndex((prev) => (prev + 1) % filtered.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (filtered.length > 0) {
              setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
            }
          } else if (e.key === "Enter" && filtered[safeIdx]) {
            e.preventDefault();
            filtered[safeIdx].run();
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <svg
            className="h-4.5 w-4.5 shrink-0 text-[#d4b075]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={
              isVi
                ? "Tìm dự án (Flutter, Three.js...), mở CV, đổi ngôn ngữ..."
                : "Jump to projects (Flutter, Three.js...), CV, contact, actions..."
            }
            className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            className="cursor-pointer rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:bg-white/10"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2" role="listbox">
          {copiedNotice ? (
            <div className="py-8 text-center font-mono text-sm text-emerald-300">
              ✓ {isVi ? "Đã sao chép email" : "Copied email"} ({portfolio.profile.email})
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-slate-400">
              {isVi ? "Không tìm thấy lệnh hoặc dự án phù hợp." : "No matching commands or projects."}
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => item.run()}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    active
                      ? "bg-[#d4b075]/18 text-white ring-1 ring-[#d4b075]/45"
                      : "text-slate-200 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-400">{item.subtitle}</p>
                  </div>
                  <span className="shrink-0 rounded-lg border border-[#d4b075]/30 bg-[#13192e] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#e5c994]">
                    {item.badge}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-black/25 px-4 py-2 font-mono text-[10px] text-slate-400">
          <span>{isVi ? "↑↓ di chuyển · ↵ mở · Esc đóng" : "↑↓ navigate · ↵ open · Esc close"}</span>
          <span className="text-[#d4b075]/85">Ctrl + K</span>
        </div>
      </div>
    </div>
  );
}
