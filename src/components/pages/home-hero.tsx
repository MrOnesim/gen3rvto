"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, Play } from "lucide-react";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/copy";
import { releases, social } from "../data";
import { FacebookIcon, InstagramIcon, SpotifyIcon, TikTokIcon, YouTubeIcon } from "../brands";

const heroImages = [
  "/images/hero-images/hero.jpg",
  "/images/hero-images/IMG_0196.jpeg",
  "/images/hero-images/IMG_0197.jpeg",
  "/images/hero-images/IMG_0198.jpeg",
  "/images/hero-images/gen3rvto-hero.jpg",
];
const fixedHeroImage = "/images/hero-images/gen3rvto-hero.jpg";
const sideHeroImages = heroImages.filter((src) => src !== fixedHeroImage);

export function HomeHero({ lang }: { lang: Lang }) {
  const [index, setIndex] = useState(0);
  const prefix = lang === "en" ? "/en" : "";
  const release = releases[index];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % releases.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const changeSlide = (direction: number) => {
    setIndex((current) => (current + direction + releases.length) % releases.length);
  };

  return (
    <section
      id="home"
      className="relative min-h-[560px] h-[min(760px,calc(100svh-72px))] overflow-hidden bg-[#080808] md:min-h-[640px] md:h-[min(900px,calc(100svh-92px))]"
      aria-label="GEN3RVTO — dernières sorties"
    >
      <Image
        src={fixedHeroImage}
        alt=""
        fill
        priority
        sizes="(max-width: 768px) 0px, 55vw"
        aria-hidden="true"
        className="hidden object-cover object-[center_20%] grayscale contrast-[1.08] opacity-70 md:block"
      />
      {heroImages.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          priority={i === 0}
          sizes={src === fixedHeroImage ? "(max-width: 768px) 170vw, 55vw" : "(max-width: 768px) 100vw, 55vw"}
          aria-hidden="true"
          className={`${src === fixedHeroImage ? "object-cover object-[60%_50%]" : "object-contain object-right"} grayscale contrast-[1.08] transition-opacity duration-[1400ms] ease-in-out md:hidden ${i === index ? "opacity-70" : "opacity-0"}`}
        />
      ))}
      <div
        aria-hidden="true"
        className="absolute right-[8vw] top-[15%] bottom-[15%] z-[1] hidden w-[clamp(210px,25vw,390px)] overflow-hidden border border-white/20 bg-[#050505] md:block"
      >
        {sideHeroImages.map((src, i) => (
          <Image
            key={`side-${src}`}
            src={src}
            alt=""
            fill
            sizes="(max-width: 768px) 0px, 25vw"
            className={`object-contain grayscale contrast-[1.08] transition-opacity duration-[1400ms] ease-in-out ${i === index % sideHeroImages.length ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, #050505 2%, #050505d9 28%, #05050580 58%, #05050512 100%), linear-gradient(0deg, #050505 0%, #05050570 20%, transparent 58%)",
        }}
      />
      <div className="absolute inset-0 z-[2] opacity-[0.13] noise" />

      <div className="absolute z-[4] left-6 md:left-[9.2vw] top-[39%] md:top-1/2 -translate-y-1/2">
        <h1 className="font-display font-black uppercase text-[clamp(72px,12vw,190px)] leading-[0.7] tracking-[-6px]">
          GEN3
          <br />
          <i
            className="not-italic text-transparent ml-10 md:ml-[8vw]"
            style={{ WebkitTextStroke: "2px #eee", textShadow: "0 4px 30px #0009" }}
          >
            RVTO
          </i>
        </h1>
        <p className="text-[11px] md:text-[12px] tracking-[3px] md:tracking-[4px] text-[#c5c5c5] font-bold mt-8">
          RAP · TRAP · MELO TRAP · DRILL
        </p>

        <div className="mt-8 md:mt-10 flex items-center gap-4 md:gap-5">
          <div className="relative w-[68px] h-[68px] md:w-[82px] md:h-[82px] shrink-0 overflow-hidden border border-white/25 bg-[#080808] shadow-[0_8px_35px_#0008]">
            {releases.map((item, i) => (
              <Image
                key={item.slug}
                src={item.cover}
                alt=""
                fill
                sizes="82px"
                className={`object-contain transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}
              />
            ))}
          </div>
          <div className="min-w-0">
            <p className="text-[9px] tracking-[2px] uppercase text-[#aaa] mb-1">
              {lang === "fr" ? "Sélection du moment" : "Featured track"}
            </p>
            <p key={release.slug} className="font-display text-[18px] md:text-[22px] tracking-[0.5px] leading-tight max-w-[250px]">
              {release.title}
            </p>
            <Link
              href={`${prefix}/musique/${release.slug}`}
              className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[1.5px] text-white border-b border-brand py-1 mt-2 hover:text-brand transition-colors"
            >
              <Play size={12} fill="currentColor" />
              {lang === "fr" ? "Écouter ce morceau" : "Listen to this track"}
            </Link>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="absolute z-[3] right-[2vw] bottom-5 font-display text-[20vw] tracking-[-1vw] text-white/[0.03] leading-none pointer-events-none select-none">
        3KIP
      </div>

      <div className="absolute z-[5] bottom-[calc(92px+env(safe-area-inset-bottom))] left-6 md:bottom-7 md:left-[4vw] flex items-center gap-3">
        <button
          type="button"
          onClick={() => changeSlide(-1)}
          aria-label={lang === "fr" ? "Morceau précédent" : "Previous track"}
          className="w-10 h-10 grid place-items-center rounded-full border border-white/25 bg-black/30 text-white transition-colors hover:border-brand hover:text-brand"
        >
          <ArrowLeft size={17} />
        </button>
        <span className="min-w-[48px] text-center text-[10px] tracking-[2px] text-[#ccc]" aria-live="polite">
          0{index + 1} / 0{releases.length}
        </span>
        <button
          type="button"
          onClick={() => changeSlide(1)}
          aria-label={lang === "fr" ? "Morceau suivant" : "Next track"}
          className="w-10 h-10 grid place-items-center rounded-full border border-white/25 bg-black/30 text-white transition-colors hover:border-brand hover:text-brand"
        >
          <ArrowRight size={17} />
        </button>
        <Link
          href={`${prefix}/musique`}
          className="hidden sm:inline-flex items-center gap-2 border-b border-white/40 py-2 ml-3 text-[10px] uppercase tracking-[1.5px] text-white hover:border-brand hover:text-brand"
        >
          {lang === "fr" ? "Toute la musique" : "All music"}
          <ArrowDown size={14} />
        </Link>
      </div>

      <div className="hidden md:flex absolute z-[5] right-[3.2vw] top-1/2 -translate-y-1/2 flex-col gap-[20px]">
        <a href={social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-brand"><InstagramIcon size={17} /></a>
        <a href={social.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="hover:text-brand"><TikTokIcon size={17} /></a>
        <a href={social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-brand"><FacebookIcon size={17} /></a>
        <a href={social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-brand"><YouTubeIcon size={17} /></a>
        <a href={social.spotify} target="_blank" rel="noopener noreferrer" aria-label="Spotify" className="hover:text-brand"><SpotifyIcon size={17} /></a>
      </div>
    </section>
  );
}
