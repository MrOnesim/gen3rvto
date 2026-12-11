import type { Metadata } from "next";
import { MusiquePageContent } from "@/components/pages/musique";
import { copy } from "@/lib/copy";
import { alternatesFor } from "@/lib/site";

export const metadata: Metadata = {
  alternates: alternatesFor("/musique"),
  title: "Musique",
  description: "Discographie de GEN3RVTO : Habibi, Flip Flap, Kichta, JSL3KIP 1 et plus. Écoutez sur Spotify, Apple Music et YouTube.",
};

export default function MusiquePage() {
  return <MusiquePageContent t={copy.fr} lang="fr" />;
}
