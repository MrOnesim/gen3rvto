import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRelease, releases } from "@/components/data";
import { ReleasePageContent } from "@/components/pages/release";
import { alternatesFor } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return releases.map((release) => ({ slug: release.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const release = getRelease(slug);
  if (!release) return {};
  return {
    title: release.title,
    description: `${release.title} — ${release.date}. Discover the music of GEN3RVTO and the 3KIP movement.`,
    alternates: alternatesFor(`/musique/${slug}`, "en"),
  };
}

export default async function EnReleasePage({ params }: Params) {
  const { slug } = await params;
  const release = getRelease(slug);
  if (!release) notFound();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    name: release.title,
    datePublished: release.date.match(/\d{4}/)?.[0] ?? "2026",
    byArtist: { "@type": "MusicGroup", name: "GEN3RVTO" },
    sameAs: [release.spotify, release.apple, ...(release.youtube ? [release.youtube] : [])],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <ReleasePageContent release={release} lang="en" />
    </>
  );
}
