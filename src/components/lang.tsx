"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { copy, type Copy, type Lang } from "@/lib/copy";

export type { Lang, Copy } from "@/lib/copy";

type LangCtx = { lang: Lang; t: Copy; toggle: () => void };

const LangContext = createContext<LangCtx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  // L'URL fait toujours foi : /en* => anglais, tout le reste => français.
  // Cela évite d'afficher une navigation anglaise sur une page française
  // après une simple visite sur /en (préférence mémorisée incohérente).
  const lang: Lang = pathname === "/en" || pathname.startsWith("/en/") ? "en" : "fr";

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggle = () => {
    const next: Lang = lang === "fr" ? "en" : "fr";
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
