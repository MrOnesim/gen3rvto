/** Domaine canonique, surchargeable par NEXT_PUBLIC_SITE_URL en production. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://gen3rvto.com").replace(/\/$/, "");

/** Date de dernière mise à jour éditoriale (à bumper quand le contenu change). */
export const CONTENT_UPDATED_AT = new Date("2026-07-18T00:00:00.000Z");

export type Alternates = {
  canonical: string;
  languages: Record<string, string>;
};

/** Canonical + hreflang FR/EN pour une route donnée. */
export function alternatesFor(path: string, lang: "fr" | "en" = "fr"): Alternates {
  const suffix = path === "/" ? "" : path;
  const fr = `${SITE_URL}${suffix}`;
  const en = `${SITE_URL}/en${suffix}`;
  return {
    canonical: lang === "fr" ? fr : en,
    languages: { fr, en, "x-default": fr },
  };
}
