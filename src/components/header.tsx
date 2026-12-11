"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { useLang } from "./lang";
import { Logo } from "./ui";

export function Header() {
  const { lang, t, toggle } = useLang();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const home = pathname === "/" || pathname === "/en";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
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

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] h-[2px] bg-brand transition-[width] duration-150"
        style={{ width: `${progress}%` }}
      />
      <header
        className={`sticky top-0 left-0 z-50 flex h-[72px] w-full items-center justify-between border-b px-5 transition-colors md:h-[92px] md:px-[4.3vw] ${
          scrolled || !home ? "border-[#222] bg-ink/85 backdrop-blur-md" : "border-transparent bg-transparent"
        }`}
      >
        <Logo href={lang === "en" ? "/en" : "/"} />

        <nav className="hidden md:flex items-center gap-[2.2vw]" aria-label="Navigation principale">
          {t.nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenu(false)}
                aria-current={active ? "page" : undefined}
                className={`text-[11px] font-bold tracking-[1.4px] uppercase transition-colors hover:text-brand ${
                  active ? "text-brand underline decoration-brand decoration-1 underline-offset-[6px]" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <nav
          id="mobile-navigation"
          className={menu
            ? "md:hidden fixed inset-0 top-[72px] z-40 flex flex-col items-center justify-center gap-7 bg-ink/[0.97]"
            : "hidden"}
          aria-label="Navigation mobile"
        >
          {t.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenu(false)}
              className="font-display text-[27px] tracking-[1px] uppercase"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-[10px] md:gap-[22px]">
          <button
            onClick={toggle}
            className="border border-[#777] px-[14px] py-[9px] text-[11px] font-bold tracking-[1px] inline-flex items-center gap-[6px] transition-colors hover:border-brand hover:text-brand"
          >
            <span className={lang === "fr" ? "text-white" : "text-[#a1a1a1]"}>FR</span>
            <span className="text-[#777]">/</span>
            <span className={lang === "en" ? "text-white" : "text-[#a1a1a1]"}>EN</span>
            <span className="sr-only">{lang === "fr" ? "Changer de langue" : "Switch language"}</span>
          </button>
          <Link
            href={lang === "en" ? "/en/booking" : "/booking"}
            className="hidden md:flex h-[38px] px-[15px] items-center gap-[14px] border border-[#777] text-[11px] tracking-[1.4px] font-bold transition-colors hover:border-brand hover:text-brand"
          >
            BOOKING
            <ArrowRight size={15} />
          </Link>
          <button
            className="md:hidden"
            onClick={() => setMenu(!menu)}
            aria-label="Menu"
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
