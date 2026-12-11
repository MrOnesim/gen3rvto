import type { Metadata } from "next";
import { releases, social } from "@/components/data";
import { HomePageContent } from "@/components/pages/home";
import { copy } from "@/lib/copy";
import { alternatesFor } from "@/lib/site";

export const metadata: Metadata = {
  alternates: alternatesFor("/", "en"),
  title: "Official website | 3KIP",
  description: "Official website of GEN3RVTO, Beninese rap and trap artist in Cotonou. Music, videos, news, shows and booking. Never without the 3KIP.",
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  name: "GEN3RVTO",
  genre: ["Rap", "Trap", "Melo Trap", "Drill", "Hood Trap"],
  description: "Beninese artist based in Cotonou and founder of the 3KIP movement.",
  foundingLocation: { "@type": "Place", name: "Cotonou, Benin" },
  sameAs: [social.spotify, social.apple, social.youtube, social.instagram, social.tiktok],
  album: releases.map((release) => ({
    "@type": "MusicAlbum",
    name: release.title,
    datePublished: release.date.match(/\d{4}/)?.[0] ?? "2026",
  })),
};

export default function EnHomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <HomePageContent t={copy.en} lang="en" />
    </>
  );
}
