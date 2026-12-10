"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

interface LangContextValue {
  lang: Lang;
  toggleLang: () => void;
  t: (en: string, ar: string) => string;
}

const LANG_KEY = "sesh-lang";

const LangContext = createContext<LangContextValue | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");

  // Restore the visitor's language after mount (static export renders EN first)
  useEffect(() => {
    try {
      if (window.localStorage.getItem(LANG_KEY) === "ar") {
        const id = window.setTimeout(() => setLang("ar"), 0);
        return () => window.clearTimeout(id);
      }
    } catch {
      // Private mode: stay in EN
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const toggleLang = () =>
    setLang((prev) => {
      const next = prev === "en" ? "ar" : "en";
      try {
        window.localStorage.setItem(LANG_KEY, next);
      } catch {
        // Private mode: language lasts for this page only
      }
      return next;
    });
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  return (
    <LangContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside LangProvider");
  return ctx;
}
