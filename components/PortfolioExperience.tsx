"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/data/portfolio";
import type { StudioSectionId } from "@/data/studio";
import Studio3DScene from "./Studio3DScene";
import AchievementsView from "./AchievementsView";
import JourneyView from "./JourneyView";
import FlipbookPortfolio from "./FlipbookPortfolio";
import ContactCardModal from "./ContactCardModal";
import StudioCommandPalette from "./StudioCommandPalette";

type ActiveView = "hub" | StudioSectionId;

const LANG_STORAGE_KEY = "portfolio-lang";

function parseInitialState(): { view: ActiveView; locale: Locale } {
  if (typeof window === "undefined") {
    return { view: "hub", locale: "en" };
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

  const section = params.get("section")?.trim().toLowerCase();
  const hasBookDeepLink = params.has("page") || params.get("view") === "reader";

  let view: ActiveView = "hub";
  if (section === "achievements") {
    view = "achievements";
  } else if (section === "journey") {
    view = "journey";
  } else if (section === "book" || hasBookDeepLink) {
    view = "book";
  }

  return { view, locale };
}

export default function PortfolioExperience() {
  const [activeView, setActiveView] = useState<ActiveView>("hub");
  const [hubMounted, setHubMounted] = useState(false);
  const [locale, setLocaleState] = useState<Locale>("en");
  const [hydrated, setHydrated] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [bookStartReader, setBookStartReader] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const syncUrl = useCallback((nextView: ActiveView, nextLocale: Locale, push = false) => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (nextView === "achievements" || nextView === "journey" || nextView === "book") {
      params.set("section", nextView);
    }
    if (nextLocale === "vi") {
      params.set("lang", "vi");
    }
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    if (push) {
      window.history.pushState(null, "", nextUrl);
    } else {
      window.history.replaceState(null, "", nextUrl);
    }
  }, []);

  useEffect(() => {
    const initial = parseInitialState();
    queueMicrotask(() => {
      setActiveView(initial.view);
      if (initial.view === "hub") {
        setHubMounted(true);
      }
      setLocaleState(initial.locale);
      setHydrated(true);
    });

    const handlePopState = () => {
      const next = parseInitialState();
      setActiveView(next.view);
      if (next.view === "hub") {
        setHubMounted(true);
      }
      setLocaleState(next.locale);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleLocaleChange = useCallback(
    (nextLocale: Locale) => {
      setLocaleState(nextLocale);
      if (typeof window !== "undefined") {
        document.documentElement.lang = nextLocale;
        try {
          window.localStorage.setItem(LANG_STORAGE_KEY, nextLocale);
        } catch {
          // Ignore storage restrictions
        }
        if (activeView !== "book") {
          syncUrl(activeView, nextLocale, false);
        }
      }
    },
    [activeView, syncUrl]
  );

  const handleSelectSection = useCallback(
    (section: StudioSectionId) => {
      setBookStartReader(false);
      setSelectedProjectId(null);
      setActiveView(section);
      syncUrl(section, locale, true);
    },
    [locale, syncUrl]
  );

  const handleOpenProjectCaseStudy = useCallback(
    (projectId: string) => {
      setSelectedProjectId(projectId);
      setActiveView("achievements");
      syncUrl("achievements", locale, true);
    },
    [locale, syncUrl]
  );

  useEffect(() => {
    // Global Ctrl+K / Cmd+K shortcut across 3D Studio Hub, Achievements, and Journey views
    // (When activeView === "book", FlipbookPortfolio handles Ctrl+K with book sheet jumping)
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        if (activeView === "book") return;
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeView]);

  const handleOpenQuickResume = useCallback(() => {
    setBookStartReader(true);
    setActiveView("book");
    if (typeof window !== "undefined") {
      const params = new URLSearchParams();
      params.set("section", "book");
      params.set("view", "reader");
      if (locale === "vi") params.set("lang", "vi");
      window.history.pushState(null, "", `${window.location.pathname}?${params.toString()}`);
    }
  }, [locale]);

  const handleBackToHub = useCallback(() => {
    setHubMounted(true);
    setActiveView("hub");
    syncUrl("hub", locale, true);
  }, [locale, syncUrl]);

  if (!hydrated) {
    return <div className="desk-stage min-h-dvh w-full" />;
  }

  return (
    <>
      {hubMounted && (
        <div
          className={activeView === "hub" ? "block" : "hidden"}
          aria-hidden={activeView !== "hub"}
        >
          <Studio3DScene
            locale={locale}
            onChangeLocale={handleLocaleChange}
            onSelectSection={handleSelectSection}
            onOpenContact={() => setContactOpen(true)}
            onOpenPalette={() => setPaletteOpen(true)}
            isActive={activeView === "hub"}
          />
        </div>
      )}

      {activeView === "achievements" && (
        <AchievementsView
          key={selectedProjectId ?? "achievements-default"}
          locale={locale}
          onChangeLocale={handleLocaleChange}
          onBackToHub={handleBackToHub}
          onNavigateSection={handleSelectSection}
          initialProjectId={selectedProjectId}
        />
      )}

      {activeView === "journey" && (
        <JourneyView
          locale={locale}
          onChangeLocale={handleLocaleChange}
          onBackToHub={handleBackToHub}
          onNavigateSection={handleSelectSection}
        />
      )}

      {activeView === "book" && (
        <FlipbookPortfolio
          onBackToHub={handleBackToHub}
          externalLocale={locale}
          onLocaleChange={setLocaleState}
          initialReaderMode={bookStartReader}
        />
      )}

      <ContactCardModal
        open={contactOpen}
        locale={locale}
        onClose={() => setContactOpen(false)}
        onOpenQuickResume={handleOpenQuickResume}
      />

      <StudioCommandPalette
        open={paletteOpen && activeView !== "book"}
        locale={locale}
        activeView={activeView}
        onClose={() => setPaletteOpen(false)}
        onNavigateHub={handleBackToHub}
        onNavigateSection={handleSelectSection}
        onOpenProjectCaseStudy={handleOpenProjectCaseStudy}
        onOpenContact={() => setContactOpen(true)}
        onOpenQuickResume={handleOpenQuickResume}
        onToggleLocale={() => handleLocaleChange(locale === "en" ? "vi" : "en")}
      />
    </>
  );
}
