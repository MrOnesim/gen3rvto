"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { copy, type Copy, type Lang } from "@/lib/copy";

export type { Lang, Copy } from "@/lib/copy";

type LangCtx = { lang: Lang; t: Copy; toggle: () => void };

const LangContext = createContext<LangCtx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isEn = pathname === "/en" || pathname.startsWith("/en/");
  // L'URL fait foi sur /en ; ailleurs on respecte la préférence enregistrée.
  const [preferredLang, setPreferredLang] = useState<Lang>("fr");
  const lang: Lang = isEn ? "en" : preferredLang;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (isEn) {
      window.localStorage.setItem("gen3rvto-lang", "en");
      return;
    }
    const stored = window.localStorage.getItem("gen3rvto-lang");
    if (stored === "fr" || stored === "en") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- préférence stockée, appliquée après montage
      setPreferredLang(stored);
    }
  }, [isEn]);

  const toggle = () => {
    const next: Lang = lang === "fr" ? "en" : "fr";
    window.localStorage.setItem("gen3rvto-lang", next);
    setPreferredLang(next);
    const target = next === "en"
      ? `/en${pathname === "/" ? "" : pathname}`
      : pathname.replace(/^\/en/, "") || "/";
    router.push(target);
  };

  return <LangContext.Provider value={{ lang, t: copy[lang], toggle }}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LangProvider");
  return ctx;
}
