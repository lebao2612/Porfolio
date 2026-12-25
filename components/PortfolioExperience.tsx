"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/data/portfolio";
import type { StudioSectionId } from "@/data/studio";
import Studio3DScene from "./Studio3DScene";
import AchievementsView from "./AchievementsView";
import JourneyView from "./JourneyView";
import FlipbookPortfolio from "./FlipbookPortfolio";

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
  const [locale, setLocaleState] = useState<Locale>("en");
  const [hydrated, setHydrated] = useState(false);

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
      setLocaleState(initial.locale);
      setHydrated(true);
    });

    const handlePopState = () => {
      const next = parseInitialState();
      setActiveView(next.view);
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
      setActiveView(section);
      syncUrl(section, locale, true);
    },
    [locale, syncUrl]
  );

  const handleBackToHub = useCallback(() => {
    setActiveView("hub");
    syncUrl("hub", locale, true);
  }, [locale, syncUrl]);

  if (!hydrated) {
    return <div className="desk-stage min-h-dvh w-full" />;
  }

  if (activeView === "achievements") {
    return (
      <AchievementsView
        locale={locale}
        onChangeLocale={handleLocaleChange}
        onBackToHub={handleBackToHub}
        onNavigateSection={handleSelectSection}
      />
    );
  }

  if (activeView === "journey") {
    return (
      <JourneyView
        locale={locale}
        onChangeLocale={handleLocaleChange}
        onBackToHub={handleBackToHub}
        onNavigateSection={handleSelectSection}
      />
    );
  }

  if (activeView === "book") {
    return (
      <FlipbookPortfolio
        onBackToHub={handleBackToHub}
        externalLocale={locale}
        onLocaleChange={setLocaleState}
      />
    );
  }

  return (
    <Studio3DScene
      locale={locale}
      onChangeLocale={handleLocaleChange}
      onSelectSection={handleSelectSection}
    />
  );
}
