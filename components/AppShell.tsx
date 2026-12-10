"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useLang } from "../lib/i18n";
import { useBardySession } from "../lib/scrollStore";
import { JudgeBrief } from "./JudgeBrief";

const VISITOR_NAV = [
  { href: "/", en: "Ticket & Path", ar: "التذكرة والمسار" },
  { href: "/journey", en: "Walk GEM", ar: "الجولة" },
  { href: "/scroll", en: "My BARDY", ar: "برديتي" },
];

const BUILDER_EXTRA_NAV = [
  { href: "/map", en: "Indoor Map", ar: "الخريطة" },
  { href: "/ask", en: "Fact Finder", ar: "الحقائق" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { lang, toggleLang, t } = useLang();
  const { state, setViewMode, toggleLargeText } = useBardySession();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    const syncStatus = () => setOffline(!navigator.onLine);
    syncStatus();
    window.addEventListener("online", syncStatus);
    window.addEventListener("offline", syncStatus);
    return () => {
      window.removeEventListener("online", syncStatus);
      window.removeEventListener("offline", syncStatus);
    };
  }, []);

  const navItems =
    state.viewMode === "builder" ? [...VISITOR_NAV, ...BUILDER_EXTRA_NAV] : VISITOR_NAV;

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname === `${href}/`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-alabaster text-obsidian">
      <header className="sticky top-0 z-30 bg-alabaster/90 backdrop-blur-md border-b border-black/8 no-print">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 min-h-[44px] min-w-0 shrink">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
              <rect x="3" y="4" width="22" height="3.2" rx="1.6" fill="#C89D3C" />
              <rect x="6" y="7.2" width="16" height="13.6" fill="#F5EFE4" stroke="#171717" strokeWidth="1.25" />
              <path d="M9.5 11.5h9M9.5 14.5h6.5M9.5 17.5h9" stroke="#0F5C61" strokeWidth="1.3" strokeLinecap="round" />
              <rect x="3" y="20.8" width="22" height="3.2" rx="1.6" fill="#C89D3C" />
            </svg>
            <span className="font-editorial text-lg font-bold tracking-tight text-obsidian truncate">
              {t("SESH 𓏞", "سِش 𓏞")}
            </span>
          </Link>

          {/* Clean 3-tab Desktop Nav (5 tabs in Builder View) */}
          <nav
            aria-label={t("Primary navigation", "التنقل الرئيسي")}
            className="hidden sm:flex items-center gap-1 bg-white/85 border border-black/8 rounded-full p-1"
          >
            {navItems.map((item) => {
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`min-h-[36px] px-4 rounded-full text-xs font-medium flex items-center transition-colors ${
                    active ? "bg-obsidian text-white" : "text-stone hover:text-obsidian"
                  }`}
                >
                  {t(item.en, item.ar)}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            {offline && (
              <span className="text-[11px] font-medium px-2 py-1 rounded-full bg-teal/12 text-teal">
                {t("Offline", "بدون إنترنت")}
              </span>
            )}
            <button
              type="button"
              onClick={toggleLargeText}
              aria-pressed={state.largeText}
              aria-label={t("Toggle Large Text", "تكبير الخط")}
              className={`min-h-[38px] min-w-[38px] px-2 rounded-full text-xs font-semibold border cursor-pointer ${
                state.largeText
                  ? "bg-obsidian text-white border-obsidian"
                  : "bg-white text-obsidian border-black/12"
              }`}
            >
              Aa+
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="min-h-[38px] px-3 rounded-full text-xs font-semibold bg-white text-obsidian border border-black/12 hover:border-gold-text cursor-pointer"
            >
              {lang === "en" ? "العربية" : "EN"}
            </button>
          </div>
        </div>

        {/* Clean Mobile Pill Nav */}
        <nav
          aria-label={t("Mobile navigation", "التنقل للجوال")}
          className="sm:hidden border-t border-black/6 px-3 py-2 flex items-center justify-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {navItems.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-medium whitespace-nowrap flex items-center shrink-0 ${
                  active ? "bg-obsidian text-white" : "bg-white text-stone border border-black/8"
                }`}
              >
                {t(item.en, item.ar)}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {children}
      </main>

      {/* Discreet Footer with Visitor View vs. Builder / Judge View Switch */}
      <footer className="border-t border-black/8 py-6 px-4 sm:px-6 text-xs text-stone no-print">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-editorial font-bold text-obsidian">
              {t("SESH (𓏞) & BARDY", "سِش (𓏞) وبردي")}
            </span>
            <span>·</span>
            <span>{t("Grand Egyptian Museum · Team HACK 723", "المتحف المصري الكبير · فريق HACK 723")}</span>
            <span>·</span>
            <JudgeBrief />
          </div>

          <div className="inline-flex items-center rounded-full bg-white border border-black/12 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("visitor")}
              aria-pressed={state.viewMode === "visitor"}
              className={`min-h-[32px] px-3 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                state.viewMode === "visitor" ? "bg-obsidian text-white" : "text-stone hover:text-obsidian"
              }`}
            >
              {t("Visitor View", "عرض الزائر")}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("builder")}
              aria-pressed={state.viewMode === "builder"}
              className={`min-h-[32px] px-3 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                state.viewMode === "builder" ? "bg-teal text-white" : "text-stone hover:text-obsidian"
              }`}
            >
              {t("Builder / Judge View", "عرض المطورين والتحكيم")}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
