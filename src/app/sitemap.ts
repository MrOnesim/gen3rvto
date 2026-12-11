import type { MetadataRoute } from "next";
import { releases } from "@/components/data";
import { CONTENT_UPDATED_AT, SITE_URL } from "@/lib/site";

const paths = [
  { path: "", priority: 1, changeFrequency: "weekly" as const },
  { path: "/musique", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/galerie", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/booking", priority: 0.8, changeFrequency: "monthly" as const },
  ...releases.map((release) => ({
    path: `/musique/${release.slug}`,
    priority: 0.7,
    changeFrequency: "monthly" as const,
  })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.flatMap((route) => {
    const fr = `${SITE_URL}${route.path}`;
    const en = `${SITE_URL}/en${route.path}`;
    const alternates = { languages: { fr, en } };
    return [
      { url: fr, lastModified: CONTENT_UPDATED_AT, changeFrequency: route.changeFrequency, priority: route.priority, alternates },
      { url: en, lastModified: CONTENT_UPDATED_AT, changeFrequency: route.changeFrequency, priority: route.priority * 0.8, alternates },
    ];
  });
}
