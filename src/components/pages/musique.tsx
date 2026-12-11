import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import type { Copy, Lang } from "@/lib/copy";
import { Eyebrow, btnPrimary } from "../ui";
import { latestRelease, platformLinks, platformIcons, releaseTone, releases, videos, type Release } from "../data";
import { Reveal } from "../reveal";
import { YouTubeEmbed } from "../youtube-embed";

function CoverArt({ title, i, tone }: { title: string; i: number; tone: Release["tone"] }) {
  const conf = releaseTone[tone];
  return (
    <div className={`relative aspect-square overflow-hidden p-[25px] flex flex-col items-center justify-center ${conf.text}`} style={conf.style}>
      <span className="absolute inset-[8%] border border-white/40 rotate-[8deg]" />
      {tone === "red" && <span className="absolute w-[37%] h-[82%] rounded-full bg-[#090909] shadow-[0_0_45px_#000]" />}
      <span className="absolute top-4 left-4 text-[11px] z-[1]">0{i + 1}</span>
      <b className={`font-display italic text-[clamp(36px,5vw,76px)] tracking-[-2px] z-[1] ${tone === "dark" ? "text-transparent" : ""}`} style={tone === "dark" ? { WebkitTextStroke: "1px #bbb" } : undefined}>
        {title}
      </b>
      <small className="text-[10px] tracking-[5px] z-[1]">GEN3RVTO</small>
      <i className="absolute right-4 bottom-[14px] font-display text-[15px] text-brand not-italic z-[1]">3KIP</i>
    </div>
  );
}

function ListenBar({ t }: { t: Copy }) {
  return (
    <div className="mt-[65px] bg-[#111] text-white flex flex-col md:flex-row md:items-center gap-[20px] p-[20px_22px]">
      <div>
        <span className="text-[10px] tracking-[2px] text-brand uppercase">{t.latest}</span>
        <strong className="block font-display text-[20px] mt-[5px]">{latestRelease.title}</strong>
        <span className="block text-[11px] text-[#b3b3b3] mt-[4px]">{latestRelease.date}</span>
      </div>
      <div className="flex flex-wrap items-center gap-[14px] md:ml-auto">
        <a href={latestRelease.spotify} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
          <Play size={15} fill="currentColor" /> {t.listen}
        </a>
        <a href={latestRelease.apple} target="_blank" rel="noopener noreferrer" className="text-[11px] uppercase tracking-[1px] text-[#c9c9c9] border-b border-[#555] pb-[4px] hover:text-brand hover:border-brand">
          Apple Music ↗
        </a>
        {latestRelease.youtube && (
          <a href={latestRelease.youtube} target="_blank" rel="noopener noreferrer" className="text-[11px] uppercase tracking-[1px] text-[#c9c9c9] border-b border-[#555] pb-[4px] hover:text-brand hover:border-brand">
            YouTube ↗
          </a>
        )}
      </div>
    </div>
  );
}

export function MusiquePageContent({ t, lang }: { t: Copy; lang: Lang }) {
  const prefix = lang === "en" ? "/en" : "";

  return (
    <main id="main" className="overflow-hidden">
      {/* ===== DISCOGRAPHY ===== */}
      <section id="music" className="bg-[#f0efeb] text-[#0a0a0a] px-5 md:px-[8vw] pt-[110px] md:pt-[150px] pb-[85px] md:pb-[120px]">
        <div className="flex items-end justify-between mb-[55px]">
          <div>
            <Eyebrow red onLight>{t.musicEyebrow}</Eyebrow>
            <h2 className="font-display uppercase font-normal text-[clamp(48px,6vw,92px)] leading-[0.95] tracking-[-2px] mt-[18px]">{t.musicTitle}</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-[22px]">
          {releases.map((r, i) => (
            <Reveal as="article" key={r.title} delay={i * 90} className="relative">
              <Link href={`${prefix}/musique/${r.slug}`} aria-label={`${r.title} — détails`} className="block overflow-hidden group">
                <div className="transition-transform duration-500 group-hover:scale-[1.03]">
                  <CoverArt title={r.title} i={i} tone={r.tone} />
                </div>
              </Link>
              {i === 0 && (
                <span className="pointer-events-none absolute right-3 top-3 z-[3] bg-brand-surface px-[10px] py-[5px] text-[10px] font-bold tracking-[1.5px] text-white uppercase">
                  {lang === "fr" ? "Nouveau" : "New"}
                </span>
              )}
              <div className="flex justify-between items-center pt-[17px]">
                <div>
                  <span className="text-[10px] text-brand-ink tracking-[1.5px]">{r.status}</span>
                  <h3 className="text-[16px] my-[5px]">
                    <Link href={`${prefix}/musique/${r.slug}`} className="hover:text-brand">{r.title}</Link>
                  </h3>
                  <p className="text-[11px] text-[#525252] m-0 tracking-[1px]">{r.date}</p>
                  <div className="flex gap-[14px] mt-[10px]">
                    <a href={r.spotify} target="_blank" rel="noopener noreferrer" className="text-[11px] tracking-[1px] uppercase text-[#525252] border-b border-[#ccc] pb-[3px] hover:text-brand hover:border-brand">Spotify</a>
                    <a href={r.apple} target="_blank" rel="noopener noreferrer" className="text-[11px] tracking-[1px] uppercase text-[#525252] border-b border-[#ccc] pb-[3px] hover:text-brand hover:border-brand">Apple</a>
                    {r.youtube && <a href={r.youtube} target="_blank" rel="noopener noreferrer" className="text-[11px] tracking-[1px] uppercase text-[#525252] border-b border-[#ccc] pb-[3px] hover:text-brand hover:border-brand">YouTube</a>}
                  </div>
                </div>
                <a href={r.spotify} target="_blank" rel="noopener noreferrer" aria-label={`Écouter ${r.title}`} className="w-10 h-10 shrink-0 rounded-full border border-[#aaa] grid place-items-center transition-colors hover:bg-brand-surface hover:border-brand hover:text-white">
                  <Play size={18} fill="currentColor" />
                </a>
              </div>
            </Reveal>
          ))}
        </div>

        <ListenBar t={t} />
      </section>

      {/* ===== VIDEOS ===== */}
      <section id="videos" className="bg-[#070707] px-5 md:px-[8vw] py-[85px] md:py-[120px]">
        <div className="mb-[55px]">
          <Eyebrow red>{t.videoEyebrow}</Eyebrow>
          <h2 className="font-display uppercase font-normal text-[clamp(48px,6vw,92px)] leading-[0.95] tracking-[-2px] mt-[18px]">{t.videoTitle}</h2>
        </div>

        <Reveal as="figure" className="m-0">
          <YouTubeEmbed id={videos[0].youtubeId} title={`GEN3RVTO — ${videos[0].title}`} />
          <figcaption className="flex items-center gap-[13px] mt-4">
            <span className="bg-brand-surface px-[10px] py-[6px] text-[10px] tracking-[2px]">OFFICIAL VIDEO</span>
            <span className="font-display text-[22px] tracking-[1px]">{videos[0].title}</span>
          </figcaption>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-6 mt-8">
          {videos.slice(1).map((v, i) => (
            <Reveal as="figure" key={v.youtubeId} delay={i * 90} className="m-0">
              <YouTubeEmbed id={v.youtubeId} title={`GEN3RVTO — ${v.title}`} />
              <figcaption className="font-display text-[18px] tracking-[1px] mt-3">{v.title}</figcaption>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== PLATFORMS ===== */}
      <section id="platforms" className="bg-[#111] text-[#eee] border-b border-[#2a2a2a] px-5 md:px-[8vw] py-7 md:py-9 flex flex-col md:flex-row md:items-center gap-4 md:gap-[5vw]">
        <div className="min-w-[180px]">
          <p className="m-0 mb-[7px] text-[11px] font-extrabold tracking-[2px] text-white">{t.platformTitle}</p>
          <p className="m-0 text-[11px] text-[#a1a1a1] tracking-[1px] uppercase">{t.platformSub}</p>
        </div>
        <div className="flex items-center overflow-x-auto no-scrollbar flex-1 -mx-5 md:mx-0">
          {t.platforms.map((name) => {
            const Icon = platformIcons[name];
            const href = platformLinks[name];
            const content = (
              <>
                {Icon && <Icon size={16} className="opacity-80" />}
                <span className="font-display text-[15px] tracking-[0.5px]">{name}</span>
                <i className="not-italic text-[11px] text-brand">↗</i>
              </>
            );
            return href ? (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-[10px] whitespace-nowrap px-[22px] py-[13px] border-l border-[#333] text-[#c9c9c9] transition-colors hover:text-white">
                {content}
              </a>
            ) : (
              <span key={name} className="flex items-center gap-[10px] whitespace-nowrap px-[22px] py-[13px] border-l border-[#333] text-[#c9c9c9]">
                {content}
              </span>
            );
          })}
        </div>
      </section>

      <div className="bg-[#080808] px-5 md:px-[8vw] py-[60px] text-center">
        <Link href="#music" className="inline-flex items-center gap-4 text-[11px] tracking-[1.5px] uppercase border-b border-[#555] pb-[8px] hover:text-brand hover:border-brand">
          {t.allReleases}
          <ArrowRight size={16} />
        </Link>
      </div>
    </main>
  );
}
