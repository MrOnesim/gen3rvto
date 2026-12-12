"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useLang } from "./lang";
import { Logo } from "./ui";

export function Header() {
  const { lang, t, toggle } = useLang();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menu]);

  // Une entrée est active sur sa page et sur ses sous-pages (ex. /musique/kichta).
  const isActive = (href: string) =>
    href === "/" || href === "/en"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const navLinks = t.nav.map((item) => ({ ...item, active: isActive(item.href) }));

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] h-[2px] bg-brand transition-[width] duration-150"
        style={{ width: `${progress}%` }}
      />
      <header
        className={`sticky top-0 left-0 z-50 flex h-[72px] w-full items-center justify-between border-b border-white/10 bg-ink/90 px-5 backdrop-blur-md transition-shadow md:h-[92px] md:px-[4.3vw] ${
          scrolled ? "shadow-[0_10px_30px_#0009]" : ""
        }`}
      >
        <Logo href={lang === "en" ? "/en" : "/"} />

        <nav className="hidden md:flex items-center gap-[2.2vw]" aria-label="Navigation principale">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenu(false)}
              aria-current={item.active ? "page" : undefined}
              className={`text-[11px] font-bold tracking-[1.4px] uppercase transition-colors hover:text-brand ${
                item.active ? "text-brand underline decoration-brand decoration-1 underline-offset-[6px]" : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <nav
          id="mobile-navigation"
          className={menu
            ? "md:hidden fixed inset-0 top-[72px] z-40 flex flex-col items-center justify-center gap-7 bg-ink/95 backdrop-blur-md"
            : "hidden"}
          aria-label="Navigation mobile"
        >
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenu(false)}
              aria-current={item.active ? "page" : undefined}
              className={`font-display text-[27px] tracking-[1px] uppercase ${item.active ? "text-brand" : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-[10px] md:gap-[22px]">
          <button
            type="button"
            onClick={toggle}
            aria-label={lang === "fr" ? "Passer en anglais" : "Passer en français"}
            className="inline-flex items-center gap-[6px] border border-[#777] px-[14px] py-[9px] text-[11px] font-bold tracking-[1px] transition-colors hover:border-brand"
          >
            <span className={lang === "fr" ? "text-brand" : "text-muted"}>FR</span>
            <span className="text-[#555]">/</span>
            <span className={lang === "en" ? "text-brand" : "text-muted"}>EN</span>
          </button>
          <button
            className="md:hidden"
            onClick={() => setMenu(!menu)}
            aria-label={lang === "fr" ? "Ouvrir le menu" : "Open menu"}
            aria-expanded={menu}
            aria-controls="mobile-navigation"
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}
