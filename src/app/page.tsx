import type { Metadata } from "next";
import { releases, social } from "@/components/data";
import { HomePageContent } from "@/components/pages/home";
import { copy } from "@/lib/copy";
import { alternatesFor } from "@/lib/site";

export const metadata: Metadata = {
  alternates: alternatesFor("/"),
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  name: "GEN3RVTO",
  genre: ["Rap", "Trap", "Melo Trap", "Drill", "Hood Trap"],
  description: "Artiste béninois basé à Cotonou et fondateur du mouvement 3KIP.",
  foundingLocation: { "@type": "Place", name: "Cotonou, Bénin" },
  sameAs: [social.spotify, social.apple, social.youtube, social.instagram, social.tiktok],
  album: releases.map((release) => ({
    "@type": "MusicAlbum",
    name: release.title,
    datePublished: release.date.match(/\d{4}/)?.[0] ?? "2026",
  })),
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <HomePageContent t={copy.fr} lang="fr" />
    </>
  );
}
