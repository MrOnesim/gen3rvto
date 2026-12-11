import type { Metadata } from "next";
import { MusiquePageContent } from "@/components/pages/musique";
import { copy } from "@/lib/copy";
import { alternatesFor } from "@/lib/site";

export const metadata: Metadata = {
  alternates: alternatesFor("/musique", "en"),
  title: "Music",
  description: "GEN3RVTO discography: Habibi, Flip Flap, Kichta, JSL3KIP 1 and more. Listen on Spotify, Apple Music and YouTube.",
};

export default function EnMusiquePage() {
  return <MusiquePageContent t={copy.en} lang="en" />;
}
