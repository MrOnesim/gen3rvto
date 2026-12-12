"use client";

import Image from "next/image";
import { ChevronDown, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "./lang";

type YTPlayer = {
  loadVideoById: (id: string, startSeconds?: number) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted?: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
};

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<void> | null = null;
function loadYouTubeApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<void>((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    if (!document.getElementById("yt-iframe-api")) {
      const tag = document.createElement("script");
      tag.id = "yt-iframe-api";
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  });
  return apiPromise;
}

export function YouTubeMiniPlayer({ tracks }: { tracks: { id: string; title: string; cover: string }[] }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const indexRef = useRef(0);
  const nextRef = useRef<() => void>(() => {});
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { t, lang } = useLang();

  const current = tracks[index];

  // L'API YouTube n'est chargée qu'au premier clic de l'utilisateur.
  const ensurePlayer = useCallback(async (): Promise<YTPlayer | null> => {
    if (playerRef.current) return playerRef.current;
    try {
      await loadYouTubeApi();
    } catch {
      return null;
    }
    if (!hostRef.current || !window.YT) return null;
    const track = tracks[indexRef.current];
    if (!track) return null;

    const player = new window.YT.Player(hostRef.current, {
      videoId: track.id,
      playerVars: { autoplay: 0, mute: 1, controls: 0, modestbranding: 1, rel: 0, playsinline: 1 },
      events: {
        onReady: (event: any) => {
          event.target.mute();
          setReady(true);
        },
        onStateChange: (event: any) => {
          const YT = window.YT;
          setPlaying(event.data === YT.PlayerState.PLAYING);
          if (event.data === YT.PlayerState.PLAYING) setMuted(event.target.isMuted?.() ?? true);
          if (event.data === YT.PlayerState.ENDED) nextRef.current();
        },
      },
    }) as unknown as YTPlayer;

    playerRef.current = player;
    return player;
  }, [tracks]);

  const loadTrack = useCallback((i: number, autoplay = true) => {
    const player = playerRef.current;
    const track = tracks[i];
    if (!player || typeof player.loadVideoById !== "function" || !track) return;
    player.loadVideoById(track.id, 0);
    if (autoplay) player.playVideo();
  }, [tracks]);

  const next = useCallback(async () => {
    if (tracks.length === 0) return;
    const nextIndex = (indexRef.current + 1) % tracks.length;
    indexRef.current = nextIndex;
    setIndex(nextIndex);
    await ensurePlayer();
    loadTrack(nextIndex, true);
  }, [tracks.length, ensurePlayer, loadTrack]);

  useEffect(() => {
    nextRef.current = next;
  }, [next]);

  useEffect(() => () => {
    try {
      playerRef.current?.destroy();
    } catch {}
    playerRef.current = null;
  }, []);

  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      const duration = player.getDuration();
      if (duration > 0) setProgress(player.getCurrentTime() / duration);
    }, 500);
    return () => window.clearInterval(id);
  }, [ready]);

  const togglePlay = async () => {
    if (playing) {
      playerRef.current?.pauseVideo();
      return;
    }
    const player = await ensurePlayer();
    player?.playVideo();
  };

  const toggleMute = () => {
    const player = playerRef.current;
    if (!player || typeof player.unMute !== "function") return;
    if (muted) {
      player.unMute();
      setMuted(false);
    } else {
      player.mute();
      setMuted(true);
    }
  };

  if (hidden) return null;

  return (
    <>
      {expanded ? (
        <div className="fixed z-30 left-0 right-0 bottom-0 md:left-auto md:right-4 md:bottom-4 md:w-[340px] bg-[#0b0b0b] border border-[#222] md:rounded-xl overflow-hidden pb-[env(safe-area-inset-bottom)] md:pb-0 shadow-[0_10px_40px_#000a]">
          <div className="h-[3px] bg-[#1c1c1c]">
            <div className="h-full bg-brand transition-[width] duration-500" style={{ width: `${Math.min(100, progress * 100)}%` }} />
          </div>
          <div className="flex items-center gap-[10px] px-3 py-[10px]">
            <span className="relative shrink-0 w-10 h-10 rounded overflow-hidden bg-[#080808] border border-white/15 grid place-items-center">
              {current?.cover && <Image src={current.cover} alt="" fill sizes="40px" className="object-cover brightness-110" />}
              <span className={`absolute bottom-0 right-0 w-[7px] h-[7px] rounded-full bg-brand shadow-[0_0_0_2px_#000] ${playing && !muted ? "animate-pulse" : ""}`} />
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[10px] tracking-[1px] text-brand uppercase">{playing || ready ? t.nowPlaying : t.playerReady} · {index + 1}/{tracks.length}</p>
              <p className="text-[12px] text-white truncate">{current?.title}</p>
            </div>

            <button onClick={togglePlay} aria-label={playing ? "Pause" : "Lecture"} className="shrink-0 w-9 h-9 grid place-items-center bg-white text-[#111] rounded-full hover:bg-brand-surface hover:text-white transition-colors">
              {playing ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              )}
            </button>

            <button onClick={next} aria-label="Piste suivante" className="shrink-0 w-9 h-9 grid place-items-center border border-[#333] text-white rounded-full hover:border-brand hover:text-brand transition-colors">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5l9 7-9 7V5z" /><rect x="16" y="5" width="3" height="14" rx="1" /></svg>
            </button>

            <button onClick={toggleMute} aria-label={muted ? "Activer le son" : "Couper le son"} className="shrink-0 w-9 h-9 grid place-items-center border border-[#333] text-white rounded-full hover:border-brand hover:text-brand transition-colors">
              {muted ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 5V4L8 9H4z" /><path d="M16 9l4 4M20 9l-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 5V4L8 9H4z" /><path d="M16 8a4 4 0 0 1 0 8M18.5 5.5a8 8 0 0 1 0 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
              )}
            </button>

            <button onClick={() => setExpanded(false)} aria-label={lang === "fr" ? "Réduire le lecteur" : "Minimize player"} className="shrink-0 w-9 h-9 grid place-items-center text-[#999] hover:text-white transition-colors">
              <ChevronDown size={16} />
            </button>
            <button onClick={() => setHidden(true)} aria-label="Fermer le lecteur" className="shrink-0 w-9 h-9 grid place-items-center text-[#999] hover:text-white transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-label={lang === "fr" ? "Ouvrir le lecteur musical" : "Open music player"}
          className="fixed z-30 bottom-[calc(14px+env(safe-area-inset-bottom))] right-4 flex items-center gap-2 rounded-full border border-white/15 bg-[#0b0b0b] py-[5px] pl-[5px] pr-[13px] shadow-[0_8px_24px_#000a] transition-colors hover:border-brand"
        >
          <span className="relative w-9 h-9 shrink-0 overflow-hidden rounded-full border border-white/10 bg-[#080808]">
            {current?.cover && <Image src={current.cover} alt="" fill sizes="36px" className="object-cover" />}
            {playing && <span className="absolute bottom-0 right-0 w-[7px] h-[7px] rounded-full bg-brand shadow-[0_0_0_2px_#000] animate-pulse" />}
          </span>
          <span className="hidden min-w-0 text-left sm:block">
            <span className="block text-[9px] tracking-[1px] uppercase text-brand">{playing || ready ? t.nowPlaying : t.playerReady}</span>
            <span className="block max-w-[130px] truncate text-[11px] text-white">{current?.title}</span>
          </span>
          <Play size={13} fill="currentColor" className="shrink-0 text-white" />
        </button>
      )}
      <div ref={hostRef} className="fixed -left-[9999px] top-0 w-0 h-0 overflow-hidden pointer-events-none opacity-0" aria-hidden="true" />
    </>
  );
}
