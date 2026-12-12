import type { CSSProperties, ReactNode } from "react";
import { AppleMusicIcon, AudiomackIcon, BoomplayIcon, DeezerIcon, SoundCloudIcon, SpotifyIcon, YouTubeIcon } from "./brands";

export type Release = {
  slug: string;
  title: string;
  date: string;
  cover: string;
  tone: "silver" | "red" | "dark";
  status: string;
  spotify: string;
  apple: string;
  youtube?: string;
};

export const releases: Release[] = [
  {
    slug: "habibi-princes-de-la-ville",
    title: "Habibi / Princes de la ville",
    date: "FEAT. Cml Blazing & Zulzo · 2026",
    cover: "/images/covers/Habibi-princes-de-la-ville.jpeg",
    tone: "silver",
    status: "OUT NOW",
    spotify: "https://open.spotify.com/track/7nh50kzl2p1OUzx8onxdSU",
    apple: "https://music.apple.com/bj/album/habibi-princes-de-la-ville-feat-cml-blazing-zulzo-single/6787277839?l=fr-FR",
    youtube: "https://youtu.be/j-TE9vClO7c",
  },
  {
    slug: "flip-flap",
    title: "FLIP FLAP",
    date: "SINGLE · 2026",
    cover: "/images/covers/Flip-flap.jpeg",
    tone: "red",
    status: "OUT NOW",
    spotify: "https://open.spotify.com/track/5JYxhuPatEgskofFAtAlPd",
    apple: "https://music.apple.com/bj/album/flip-flap/1895343964?i=6763499470&l=fr-FR",
    youtube: "https://youtu.be/Nqxhg-oOw7M",
  },
  {
    slug: "kichta",
    title: "KICHTA",
    date: "SINGLE · 2026",
    cover: "/images/covers/Kichta.jpeg",
    tone: "silver",
    status: "OUT NOW",
    spotify: "https://open.spotify.com/track/4VtpBu0OAx0ERx2KRQQ0kM",
    apple: "https://music.apple.com/bj/album/kichta/1863204089?i=1863204090&l=fr-FR",
    youtube: "https://youtu.be/LYl44nH3y4I",
  },
  {
    slug: "jsl3kip-1",
    title: "JSL3KIP 1",
    date: "SINGLE · 2026",
    cover: "/images/covers/JSL3KIP-1.jpeg",
    tone: "dark",
    status: "OUT NOW",
    spotify: "https://open.spotify.com/track/4avHOd6uLgXhNPy3Le9E8p",
    apple: "https://music.apple.com/bj/album/jamais-sans-l3kip-1-jsl3kip-1/1849673590?i=1849673594&l=fr-FR",
    youtube: "https://youtu.be/VY1FnTEN9z0",
  },
  {
    slug: "ville-aka-boy",
    title: "VILLE AKA BOY",
    date: "AIFTÉ ft. GEN3RVTO",
    cover: "/images/covers/Ville-AKA-boy-en%20feat-avec-AIFT%C3%89.jpeg",
    tone: "silver",
    status: "FEAT",
    spotify: "https://open.spotify.com/track/7zfveLBglN6cZJa44c790q",
    apple: "https://music.apple.com/bj/album/ville-aka-boy-feat-g3nervto/1839219739?i=1839219742&l=fr-FR",
  },
];

export const latestRelease = releases[0];

export function getRelease(slug: string): Release | undefined {
  return releases.find((release) => release.slug === slug);
}

export const releaseTone: Record<Release["tone"], { style: CSSProperties; text: string }> = {
  silver: { style: { background: "linear-gradient(145deg, #d0d0d0, #777 53%, #111)" }, text: "text-[#111]" },
  red: { style: { background: "radial-gradient(circle at center, #f83333 0, #8e0808 35%, #110000 78%)" }, text: "text-white" },
  dark: { style: { background: "repeating-linear-gradient(120deg, #0b0b0b 0, #0b0b0b 5px, #191919 6px, #191919 8px)" }, text: "text-[#ddd]" },
};

export const social = {
  spotify: "https://open.spotify.com/intl-fr/artist/0frrK6SVY9FkZhvaJYnHJU",
  apple: "https://music.apple.com/bj/artist/gen3rvto/1849757626?l=fr-FR",
  youtube: "https://www.youtube.com/@GEN3RVTO",
  whatsapp: "https://wa.me/22997257629",
  instagram: "https://www.instagram.com/gen3rvtofficial",
  tiktok: "https://www.tiktok.com/@gen3rvtoff",
  facebook: "https://www.facebook.com/share/1DricQWsoV/",
};

export type Video = { title: string; youtubeId: string; cover: string };

export function youtubeId(url?: string): string | undefined {
  return url?.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/)?.[1];
}

// Source unique : les vidéos découlent des sorties, plus de double saisi d'IDs.
export const videos: Video[] = releases
  .map((release) => ({ title: release.title, youtubeId: youtubeId(release.youtube), cover: release.cover }))
  .filter((video): video is Video => Boolean(video.youtubeId));

export const platformLinks: Record<string, string> = {
  Spotify: social.spotify,
  "Apple Music": social.apple,
  Deezer: "https://www.deezer.com/search/GEN3RVTO",
  "YouTube Music": "https://music.youtube.com/search?q=GEN3RVTO",
  Boomplay: "https://www.boomplay.com/search/GEN3RVTO",
  Audiomack: "https://audiomack.com/search?q=GEN3RVTO",
  SoundCloud: "https://soundcloud.com/gen3rvto",
  YouTube: social.youtube,
};

export type PlatformIcon = (props: { size?: number; className?: string }) => ReactNode;

export const platformIcons: Record<string, PlatformIcon> = {
  Spotify: SpotifyIcon,
  "Apple Music": AppleMusicIcon,
  Deezer: DeezerIcon,
  "YouTube Music": YouTubeIcon,
  Boomplay: BoomplayIcon,
  Audiomack: AudiomackIcon,
  SoundCloud: SoundCloudIcon,
  YouTube: YouTubeIcon,
};

export const galleryImages: Record<string, string> = {
  night: "/images/gen3rvto-night.jpg",
  portrait: "/images/gen3rvto-portrait.jpg",
  mic: "/images/gen3rvto-mic.jpg",
  live: "/images/gen3rvto-live.jpg",
};

export const archiveImages = [
  "/images/WhatsApp Image 2026-07-13 at 10.28.10 (1).jpeg",
  "/images/WhatsApp Image 2026-07-13 at 10.28.10.jpeg",
  "/images/WhatsApp Image 2026-07-13 at 10.28.11 (1).jpeg",
  "/images/WhatsApp Image 2026-07-13 at 10.28.11.jpeg",
  "/images/WhatsApp Image 2026-07-13 at 10.28.12.jpeg",
  "/images/WhatsApp Image 2026-07-13 at 10.28.13.jpeg",
  "/images/WhatsApp Image 2026-07-13 at 10.28.14 (1).jpeg",
  "/images/WhatsApp Image 2026-07-13 at 10.28.14.jpeg",
  "/images/WhatsApp Image 2026-07-13 at 10.28.15.jpeg",
];
