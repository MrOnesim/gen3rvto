import Link from "next/link";
import { ArrowLeft, Play } from "lucide-react";
import type { Lang } from "@/lib/copy";
import { btnPrimary } from "../ui";
import { releaseTone, youtubeId, type Release } from "../data";
import { YouTubeEmbed } from "../youtube-embed";

export function ReleasePageContent({ release, lang }: { release: Release; lang: Lang }) {
  const back = lang === "fr" ? "Toutes les sorties" : "All releases";
  const listen = lang === "fr" ? "Écouter" : "Listen";
  const videoLabel = lang === "fr" ? "Clip officiel" : "Official video";
  const conf = releaseTone[release.tone];

  return (
    <main id="main" className="bg-ink px-5 md:px-[8vw] pt-[110px] md:pt-[150px] pb-[85px] md:pb-[120px]">
      <Link href={lang === "fr" ? "/musique" : "/en/musique"} className="inline-flex items-center gap-2 text-[11px] tracking-[1.5px] uppercase text-[#aaa] hover:text-brand">
        <ArrowLeft size={16} /> {back}
      </Link>

      <div className="grid md:grid-cols-2 gap-10 md:gap-[6vw] items-start mt-12">
        <div className="relative aspect-square overflow-hidden p-[25px] flex flex-col items-center justify-center" style={conf.style}>
          <span className={`font-display italic text-[clamp(34px,6vw,80px)] tracking-[-2px] z-[1] ${conf.text}`}>{release.title}</span>
          <small className={`text-[10px] tracking-[5px] z-[1] ${conf.text}`}>GEN3RVTO</small>
          <i className="absolute right-5 bottom-4 font-display text-[16px] text-brand not-italic z-[1]">3KIP</i>
        </div>

        <div>
          <span className="text-[11px] tracking-[2px] text-brand uppercase">{release.status}</span>
          <h1 className="font-display uppercase text-[clamp(42px,6vw,88px)] leading-[0.95] tracking-[-2px] my-5">{release.title}</h1>
          <p className="text-[#aaa] text-[12px] tracking-[1px]">{release.date}</p>

          <div className="flex flex-wrap items-center gap-4 mt-10">
            <a href={release.spotify} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
              <Play size={16} fill="currentColor" /> {listen}
            </a>
            <a href={release.apple} target="_blank" rel="noopener noreferrer" className="text-[11px] uppercase tracking-[1px] border-b border-[#555] pb-1 hover:text-brand hover:border-brand">Apple Music ↗</a>
            {release.youtube && (
              <a href={release.youtube} target="_blank" rel="noopener noreferrer" className="text-[11px] uppercase tracking-[1px] border-b border-[#555] pb-1 hover:text-brand hover:border-brand">YouTube ↗</a>
            )}
          </div>

          {youtubeId(release.youtube) && (
            <div className="mt-12">
              <p className="text-[11px] tracking-[2px] uppercase text-[#aaa] mb-4">{videoLabel}</p>
              <YouTubeEmbed id={youtubeId(release.youtube)!} title={`GEN3RVTO — ${release.title}`} />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
