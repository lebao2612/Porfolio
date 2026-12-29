"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { PageFlip, type PageRect } from "page-flip";

import { getPortfolioContent, type Locale } from "@/data/portfolio";
import { playPaperFlipSound } from "@/lib/sound";

import FrontCover from "./pages/FrontCover";
import InsideCoverPage from "./pages/InsideCoverPage";
import TableOfContents from "./pages/TableOfContents";
import ChapterOpenerPage from "./pages/ChapterOpenerPage";
import AboutPage from "./pages/AboutPage";
import ProjectsPage from "./pages/ProjectsPage";
import SkillsPage from "./pages/SkillsPage";
import ExperiencePage from "./pages/ExperiencePage";
import ContactPage from "./pages/ContactPage";
import BackCover from "./pages/BackCover";
import FlipbookControls from "./FlipbookControls";
import SoundToggle from "./SoundToggle";
import LanguageToggle from "./LanguageToggle";
import CommandPalette from "./CommandPalette";
import QuickReaderView from "./QuickReaderView";

const PAGE_COUNT = 18;
const INNER_PAGE_COUNT = PAGE_COUNT - 2;
const LANG_STORAGE_KEY = "portfolio-lang";

interface ParsedUrlState {
  sheet: number;
  hasExplicitPage: boolean;
  readerMode: boolean;
  locale: Locale;
}

function parseUrlState(): ParsedUrlState {
  if (typeof window === "undefined") {
    return {
      sheet: 1,
      hasExplicitPage: false,
      readerMode: false,
      locale: "en",
    };
  }

  const params = new URLSearchParams(window.location.search);

  let locale: Locale = "en";
  const rawLang = params.get("lang")?.trim().toLowerCase();
  if (rawLang === "vi" || rawLang === "en") {
    locale = rawLang;
  } else {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "vi" || saved === "en") {
        locale = saved;
      }
    } catch {
      // Ignore storage restrictions
    }
  }

  const readerMode = params.get("view")?.trim().toLowerCase() === "reader";

  const rawPage = params.get("page")?.trim().toLowerCase();
  let sheet = 1;
  let hasExplicitPage = false;

  if (rawPage) {
    hasExplicitPage = true;
    if (rawPage === "cover" || rawPage === "0") {
      sheet = 1;
    } else if (rawPage === "back") {
      sheet = PAGE_COUNT;
    } else {
      const parsedNum = Number.parseInt(rawPage, 10);
      if (!Number.isNaN(parsedNum)) {
        if (parsedNum >= 1 && parsedNum <= INNER_PAGE_COUNT) {
          sheet = parsedNum + 1;
        } else if (parsedNum > INNER_PAGE_COUNT) {
          sheet = PAGE_COUNT;
        }
      }
    }
  }

  return { sheet, hasExplicitPage, readerMode, locale };
}

interface FlipbookPortfolioProps {
  onBackToHub?: () => void;
  externalLocale?: Locale;
  onLocaleChange?: (locale: Locale) => void;
  initialReaderMode?: boolean;
}

export default function FlipbookPortfolio({
  onBackToHub,
  externalLocale,
  onLocaleChange,
  initialReaderMode = false,
}: FlipbookPortfolioProps = {}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const pageFlipRef = useRef<PageFlip | null>(null);
  const pendingStartSheetRef = useRef<number | null>(null);

  const [slotElements, setSlotElements] = useState<HTMLElement[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [focusedSheet, setFocusedSheet] = useState<number | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("landscape");
  const [bookRect, setBookRect] = useState<PageRect | null>(null);
  const [readerMode, setReaderMode] = useState(initialReaderMode);
  const [locale, setLocaleState] = useState<Locale>(externalLocale ?? "en");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [urlHydrated, setUrlHydrated] = useState(false);

  const setLocale = useCallback(
    (next: Locale | ((prev: Locale) => Locale)) => {
      setLocaleState((prev) => {
        const resolved = typeof next === "function" ? next(prev) : next;
        onLocaleChange?.(resolved);
        return resolved;
      });
    },
    [onLocaleChange]
  );

  useEffect(() => {
    if (externalLocale && externalLocale !== locale) {
      queueMicrotask(() => setLocaleState(externalLocale));
    }
  }, [externalLocale, locale]);

  const currentPageRef = useRef(currentPage);
  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  // Keep soundEnabled in a ref so toggling sound never re-initializes PageFlip
  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Hydrate initial URL & saved language on mount + handle browser Back/Forward
  useEffect(() => {
    const initial = parseUrlState();
    pendingStartSheetRef.current = initial.sheet;

    queueMicrotask(() => {
      setLocaleState(initial.locale);
      setReaderMode(initial.readerMode);
      setCurrentPage(initial.sheet);
      if (initial.hasExplicitPage) {
        setFocusedSheet(initial.sheet);
      }
      setUrlHydrated(true);
    });

    const handlePopState = () => {
      const next = parseUrlState();
      setLocaleState(next.locale);
      setReaderMode(next.readerMode);
      setFocusedSheet(next.hasExplicitPage ? next.sheet : null);

      if (!next.readerMode) {
        const pf = pageFlipRef.current;
        if (pf) {
          pf.turnToPage(next.sheet - 1);
          setCurrentPage(pf.getCurrentPageIndex() + 1);
        } else {
          pendingStartSheetRef.current = next.sheet;
          setCurrentPage(next.sheet);
        }
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Initialize PageFlip in 3D Book view
  useEffect(() => {
    if (readerMode || !urlHydrated) return;

    const host = hostRef.current;
    if (!host) return;

    const targetStartSheet =
      pendingStartSheetRef.current ?? currentPageRef.current;
    pendingStartSheetRef.current = null;
    const clampedStartIdx = Math.min(
      PAGE_COUNT - 1,
      Math.max(0, targetStartSheet - 1)
    );

    // Create dedicated mount element and imperative portal slots so React never
    // fights PageFlip over DOM parent/child ownership (safe across HMR & StrictMode).
    const bookEl = document.createElement("div");
    bookEl.id = "flipbook";
    bookEl.className = "relative w-full h-full";
    host.appendChild(bookEl);

    const slots = Array.from({ length: PAGE_COUNT }, (_, idx) => {
      const slot = document.createElement("div");
      slot.className = "w-full h-full";
      if (idx === 0 || idx === PAGE_COUNT - 1) {
        slot.dataset.density = "hard";
      }
      return slot;
    });

    const pageFlip = new PageFlip(bookEl, {
      width: 500,
      height: 650,
      minWidth: 320,
      maxWidth: 550,
      minHeight: 400,
      maxHeight: 710,
      size: "stretch",
      autoSize: false,
      drawShadow: true,
      maxShadowOpacity: 0.55,
      flippingTime: 780,
      usePortrait: true,
      showCover: true,
      mobileScrollSupport: true,
      showPageCorners: false,
      clickEventForward: true,
      useMouseEvents: true,
      startPage: clampedStartIdx,
      startZIndex: 1,
      swipeDistance: 40,
      disableFlipByClick: false,
    });

    pageFlipRef.current = pageFlip;
    pageFlip.loadFromHTML(slots);

    // Block PageFlip's bubble-phase mousedown/touchstart on .stf__block whenever the user
    // interacts with nested buttons, links, or form controls.
    const stopInteractivePropagation = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          'button, a, input, textarea, select, label, [data-pageflip-ignore="true"]'
        )
      ) {
        e.stopPropagation();
      }
    };

    slots.forEach((el) => {
      el.addEventListener("mousedown", stopInteractivePropagation);
      el.addEventListener("touchstart", stopInteractivePropagation);
    });

    const syncBounds = () => {
      try {
        setOrientation(pageFlip.getOrientation());
        setBookRect({ ...pageFlip.getBoundsRect() });
      } catch {
        // Ignore before init
      }
    };

    pageFlip.on("init", (e) => {
      if (typeof e.data === "object" && e.data !== null && "mode" in e.data) {
        const mode = (e.data as { mode?: "portrait" | "landscape" }).mode;
        if (mode) setOrientation(mode);
      }
      setCurrentPage(pageFlip.getCurrentPageIndex() + 1);
      syncBounds();
    });

    pageFlip.on("changeOrientation", (e) => {
      if (e.data === "portrait" || e.data === "landscape") {
        setOrientation(e.data);
      }
      setCurrentPage(pageFlip.getCurrentPageIndex() + 1);
      requestAnimationFrame(syncBounds);
    });

    pageFlip.on("flip", (e) => {
      const nextPage = typeof e.data === "number" ? e.data + 1 : 1;
      setCurrentPage(nextPage);
      syncBounds();
      if (soundEnabledRef.current) {
        playPaperFlipSound();
      }
    });

    pageFlip.on("changeState", (e) => {
      setIsFlipping(e.data === "flipping");
      if (e.data === "user_fold") {
        setFocusedSheet(null);
      }
    });

    const handleResize = () => {
      requestAnimationFrame(syncBounds);
    };
    window.addEventListener("resize", handleResize);

    queueMicrotask(() => {
      setOrientation(pageFlip.getOrientation());
      setSlotElements(slots);
      setCurrentPage(pageFlip.getCurrentPageIndex() + 1);
    });

    return () => {
      window.removeEventListener("resize", handleResize);
      pageFlipRef.current = null;
      setSlotElements([]);
      slots.forEach((el) => {
        el.removeEventListener("mousedown", stopInteractivePropagation);
        el.removeEventListener("touchstart", stopInteractivePropagation);
      });
      try {
        pageFlip.destroy();
      } catch {
        bookEl.remove();
      }
    };
  }, [readerMode, urlHydrated]);

  // Sync active page, reader view, and language back to browser URL & localStorage
  useEffect(() => {
    if (
      !urlHydrated ||
      typeof window === "undefined" ||
      (!readerMode && slotElements.length === 0)
    ) {
      return;
    }

    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, locale);
    } catch {
      // Ignore storage restrictions
    }

    let effectiveSheet = currentPage;
    if (focusedSheet !== null) {
      if (
        orientation === "landscape" &&
        currentPage >= 2 &&
        currentPage < PAGE_COUNT
      ) {
        const spreadStart =
          currentPage % 2 === 0 ? currentPage : currentPage - 1;
        if (focusedSheet === spreadStart || focusedSheet === spreadStart + 1) {
          effectiveSheet = focusedSheet;
        }
      } else if (focusedSheet === currentPage) {
        effectiveSheet = focusedSheet;
      }
    }

    const params = new URLSearchParams();
    if (readerMode) {
      params.set("view", "reader");
    } else if (effectiveSheet >= PAGE_COUNT) {
      params.set("page", "back");
    } else if (effectiveSheet > 1) {
      params.set("page", String(effectiveSheet - 1));
    } else if (onBackToHub) {
      params.set("section", "book");
    }

    if (locale === "vi") {
      params.set("lang", "vi");
    }

    const searchStr = params.toString();
    const hashStr = readerMode ? window.location.hash : "";
    const nextUrl = `${window.location.pathname}${searchStr ? `?${searchStr}` : ""
      }${hashStr}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${readerMode ? window.location.hash : ""
      }`;

    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [
    urlHydrated,
    slotElements.length,
    currentPage,
    focusedSheet,
    orientation,
    readerMode,
    locale,
    onBackToHub,
  ]);

  const goToPage = useCallback((page: number) => {
    if (page < 1 || page > PAGE_COUNT) return;
    setFocusedSheet(page);
    const pf = pageFlipRef.current;
    if (!pf) {
      pendingStartSheetRef.current = page;
      setCurrentPage(page);
      return;
    }
    const targetIdx = page - 1;
    if (pf.getCurrentPageIndex() === targetIdx) return;
    pf.flip(targetIdx);
  }, []);

  const handleSelectSheetFromPalette = useCallback(
    (sheet: number) => {
      if (sheet < 1 || sheet > PAGE_COUNT) return;
      if (readerMode) {
        pendingStartSheetRef.current = sheet;
        setFocusedSheet(sheet);
        setCurrentPage(sheet);
        setReaderMode(false);
        return;
      }
      goToPage(sheet);
    },
    [readerMode, goToPage]
  );

  const goPrev = useCallback(() => {
    setFocusedSheet(null);
    const pf = pageFlipRef.current;
    if (pf && pf.getCurrentPageIndex() > 0) {
      pf.flipPrev();
    }
  }, []);

  const goNext = useCallback(() => {
    setFocusedSheet(null);
    const pf = pageFlipRef.current;
    if (pf && pf.getCurrentPageIndex() < PAGE_COUNT - 1) {
      pf.flipNext();
    }
  }, []);

  // Global keyboard shortcuts: Ctrl+K / Cmd+K search + Arrow navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      if (readerMode || paletteOpen) return;
      const activeEl = document.activeElement as HTMLElement | null;
      const activeTag = activeEl?.tagName.toLowerCase();
      if (
        activeTag === "input" ||
        activeTag === "textarea" ||
        activeTag === "select" ||
        activeEl?.isContentEditable
      ) {
        return;
      }
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goPrev, goNext, readerMode, paletteOpen]);

  const content = getPortfolioContent(locale);
  const { profile, chapterOpeners, bookmarkTabs, ui } = content;

  // In landscape spread mode, shift closed covers toward the desk center
  const stageShiftClass =
    orientation === "landscape"
      ? currentPage === 1
        ? "-translate-x-[23%]"
        : currentPage === PAGE_COUNT
          ? "translate-x-[23%]"
          : "translate-x-0"
      : "translate-x-0";

  const isTabActive = (tabPage: number) => {
    if (tabPage === 8) {
      return currentPage >= 8 && currentPage <= 13;
    }
    if (orientation === "portrait" || currentPage === 1 || currentPage === PAGE_COUNT) {
      return currentPage === tabPage;
    }
    const spreadStart = currentPage % 2 === 0 ? currentPage : currentPage - 1;
    return tabPage === spreadStart || tabPage === spreadStart + 1;
  };

  const pages = [
    <FrontCover
      key="front-cover"
      id="page-front-cover"
      locale={locale}
      onOpen={() => goToPage(2)}
      onOpenReader={() => setReaderMode(true)}
    />,
    <InsideCoverPage
      key="inside-cover"
      id="page-inside-cover"
      pageNumber={1}
      totalPages={INNER_PAGE_COUNT}
      locale={locale}
      onJump={goToPage}
    />,
    <TableOfContents
      key="toc"
      id="page-toc"
      pageNumber={2}
      totalPages={INNER_PAGE_COUNT}
      locale={locale}
      onPageJump={goToPage}
    />,
    <ChapterOpenerPage
      key="ch-about"
      id="page-ch-about"
      pageNumber={3}
      totalPages={INNER_PAGE_COUNT}
      side="left"
      locale={locale}
      chapter={chapterOpeners.about}
    />,
    <AboutPage
      key="about"
      id="page-about"
      pageNumber={4}
      totalPages={INNER_PAGE_COUNT}
      side="right"
      locale={locale}
    />,
    <ChapterOpenerPage
      key="ch-experience"
      id="page-ch-experience"
      pageNumber={5}
      totalPages={INNER_PAGE_COUNT}
      side="left"
      locale={locale}
      chapter={chapterOpeners.experience}
    />,
    <ExperiencePage
      key="experience"
      id="page-experience"
      pageNumber={6}
      totalPages={INNER_PAGE_COUNT}
      side="right"
      locale={locale}
    />,
    <ChapterOpenerPage
      key="ch-projects"
      id="page-ch-projects"
      pageNumber={7}
      totalPages={INNER_PAGE_COUNT}
      side="left"
      locale={locale}
      chapter={chapterOpeners.projects}
    />,
    <ProjectsPage
      key="projects-1"
      id="page-projects-1"
      pageNumber={8}
      totalPages={INNER_PAGE_COUNT}
      side="right"
      mode="case-1"
      locale={locale}
    />,
    <ProjectsPage
      key="projects-2"
      id="page-projects-2"
      pageNumber={9}
      totalPages={INNER_PAGE_COUNT}
      side="left"
      mode="case-2"
      locale={locale}
    />,
    <ProjectsPage
      key="projects-3"
      id="page-projects-3"
      pageNumber={10}
      totalPages={INNER_PAGE_COUNT}
      side="right"
      mode="case-3"
      locale={locale}
    />,
    <ProjectsPage
      key="projects-4"
      id="page-projects-4"
      pageNumber={11}
      totalPages={INNER_PAGE_COUNT}
      side="left"
      mode="case-4"
      locale={locale}
    />,
    <ProjectsPage
      key="projects-archive"
      id="page-projects-archive"
      pageNumber={12}
      totalPages={INNER_PAGE_COUNT}
      side="right"
      mode="archive"
      locale={locale}
    />,
    <ChapterOpenerPage
      key="ch-skills"
      id="page-ch-skills"
      pageNumber={13}
      totalPages={INNER_PAGE_COUNT}
      side="left"
      locale={locale}
      chapter={chapterOpeners.skills}
    />,
    <SkillsPage
      key="skills"
      id="page-skills"
      pageNumber={14}
      totalPages={INNER_PAGE_COUNT}
      side="right"
      locale={locale}
    />,
    <ChapterOpenerPage
      key="ch-contact"
      id="page-ch-contact"
      pageNumber={15}
      totalPages={INNER_PAGE_COUNT}
      side="left"
      locale={locale}
      chapter={chapterOpeners.contact}
    />,
    <ContactPage
      key="contact"
      id="page-contact"
      pageNumber={16}
      totalPages={INNER_PAGE_COUNT}
      side="right"
      locale={locale}
    />,
    <BackCover
      key="back-cover"
      id="page-back-cover"
      locale={locale}
      onCloseBook={() => goToPage(1)}
    />,
  ];

  return (
    <>
      {readerMode ? (
        <QuickReaderView
          locale={locale}
          onChangeLocale={setLocale}
          onOpenSearch={() => setPaletteOpen(true)}
          onBackToBook={() => setReaderMode(false)}
        />
      ) : (
        <div className="desk-stage relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden px-3 py-2 sm:px-6 sm:py-3">
          {/* Subtle architectural desk grid */}
          <div className="desk-grid pointer-events-none absolute inset-0" />

          {/* Top Studio Bar: Brand + Chapter Bookmarks + Utilities */}
          <header className="relative z-20 flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              {onBackToHub && (
                <button
                  type="button"
                  data-testid="back-to-hub-btn"
                  onClick={onBackToHub}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#d4b075]/45 bg-[#12172a]/90 px-2.5 font-mono text-[11px] font-medium text-[#f2dcb3] transition-all hover:border-[#f2dcb3] hover:bg-[#1a223d]"
                >
                  <span aria-hidden="true">←</span>
                  <span>{locale === "vi" ? "3D Hub" : "3D Studio"}</span>
                </button>
              )}
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4b075]/35 bg-[#12172a] font-serif text-sm font-bold text-[#e5c994]">
                LB
              </div>
              <div className="hidden md:block">
                <p className="font-serif text-sm font-semibold leading-none text-white">
                  {profile.name}
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  {ui.studioSubtitle}
                </p>
              </div>
            </div>

            {/* Chapter Bookmark Tabs */}
            <nav
              aria-label="Chapter bookmarks"
              className="order-3 flex w-full items-center justify-start gap-1 overflow-x-auto pb-1 sm:order-2 sm:w-auto sm:justify-center sm:pb-0"
            >
              {bookmarkTabs.map((tab) => {
                const active = isTabActive(tab.page);
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-bookmark-id={tab.id}
                    onClick={() => goToPage(tab.page)}
                    className={`cursor-pointer whitespace-nowrap rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-all duration-200 ${active
                      ? "border-[#d4b075]/60 bg-[#d4b075]/18 text-[#f3dfb6] shadow-[0_0_16px_rgba(212,176,117,0.18)]"
                      : "border-white/10 bg-white/[0.04] text-slate-300/80 hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                      }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {/* Utility Actions: Search (Ctrl+K) + Language (EN/VI) + Reader/PDF + Sound */}
            <div className="order-2 flex items-center gap-1.5 sm:order-3 sm:gap-2">
              <button
                type="button"
                data-testid="open-search-btn"
                onClick={() => setPaletteOpen(true)}
                aria-label={ui.palette.title}
                title={`${ui.palette.title} (Ctrl+K)`}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.06] px-2.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-all duration-200 hover:border-[#d4b075]/45 hover:bg-white/10 hover:text-white"
              >
                <svg className="h-3.5 w-3.5 text-[#e5c994]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                </svg>
                <span className="hidden xl:inline">{ui.searchButtonLabel}</span>
                <kbd className="hidden rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 lg:inline-block">
                  Ctrl K
                </kbd>
              </button>

              <LanguageToggle
                locale={locale}
                onChange={setLocale}
                variant="studio"
              />

              <button
                type="button"
                data-testid="open-reader-btn"
                onClick={() => setReaderMode(true)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.06] px-2.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-all duration-200 hover:border-[#d4b075]/45 hover:bg-white/10 hover:text-white sm:px-3"
                title={ui.palette.actions.openReader}
              >
                <svg className="h-4 w-4 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.9" aria-hidden="true">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points="14 2 14 8 20 8" strokeLinecap="round" strokeLinejoin="round" />
                  <line x1="16" y1="13" x2="8" y2="13" strokeLinecap="round" />
                  <line x1="16" y1="17" x2="8" y2="17" strokeLinecap="round" />
                </svg>
                <span className="hidden lg:inline">{ui.readerButtonLabel}</span>
              </button>

              <SoundToggle
                soundEnabled={soundEnabled}
                onToggle={setSoundEnabled}
                locale={locale}
              />
            </div>
          </header>

          {/* Center 3D Book Stage */}
          <div className="relative z-10 my-auto flex w-full max-w-[1100px] items-center justify-center py-2">
            {/* Soft desk contact shadow beneath the physical book */}
            <div
              className={`pointer-events-none absolute -bottom-3 h-10 w-[72%] rounded-full bg-black/75 blur-2xl transition-transform duration-700 ease-out ${stageShiftClass}`}
            />

            {/* Book Mount Container */}
            <div
              className={`relative w-full max-w-[1040px] h-[min(650px,calc(100dvh-132px))] min-h-[420px] transition-transform duration-700 ease-out ${stageShiftClass}`}
            >
              {/* Open-book spine shadow indicator */}
              {orientation === "landscape" && currentPage > 1 && currentPage < PAGE_COUNT && (
                <div className="pointer-events-none absolute left-1/2 top-2 bottom-2 z-20 w-px -translate-x-1/2 bg-black/25 shadow-[0_0_18px_4px_rgba(0,0,0,0.28)]" />
              )}

              {/* Persistent crimson silk bookmark ribbon hanging below the book */}
              {bookRect && (
                <div
                  data-testid="book-ribbon-bookmark"
                  className="pointer-events-none absolute z-0 h-11 w-[19px] transition-[left,top] duration-500 ease-out"
                  style={{
                    top: `${bookRect.top + bookRect.height - 14}px`,
                    left: `${orientation === "landscape" && currentPage === PAGE_COUNT
                      ? bookRect.left + bookRect.pageWidth - 52
                      : bookRect.left + bookRect.width - 52
                      }px`,
                    background:
                      "linear-gradient(90deg, #5c1111 0%, #991b1b 32%, #c52222 52%, #7f1d1d 100%)",
                    boxShadow:
                      "inset 0 12px 10px -4px rgba(0,0,0,0.75), 0 8px 16px rgba(0,0,0,0.55)",
                    clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)",
                  }}
                />
              )}

              {/* PageFlip Imperative Host */}
              <div ref={hostRef} className="relative z-10 h-full w-full" />

              {/* Portal each page cleanly into PageFlip's imperative slots */}
              {slotElements.length === pages.length &&
                pages.map((pageNode, idx) => createPortal(pageNode, slotElements[idx]))}
            </div>
          </div>

          {/* Bottom Controls Dock */}
          <div className="relative z-20 w-full">
            <FlipbookControls
              currentPage={currentPage}
              totalPages={PAGE_COUNT}
              locale={locale}
              onPrev={goPrev}
              onNext={goNext}
              onPageJump={goToPage}
              disabled={isFlipping}
            />
          </div>
        </div>
      )}

      {/* Global Developer Command Palette (Ctrl + K) */}
      <CommandPalette
        open={paletteOpen}
        locale={locale}
        readerMode={readerMode}
        soundEnabled={soundEnabled}
        onClose={() => setPaletteOpen(false)}
        onSelectSheet={handleSelectSheetFromPalette}
        onToggleReader={() => setReaderMode((prev) => !prev)}
        onToggleLocale={() =>
          setLocale((prev) => (prev === "en" ? "vi" : "en"))
        }
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />
    </>
  );
}
