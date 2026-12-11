import type { Metadata } from "next";
import { GaleriePageContent } from "@/components/pages/galerie";
import { copy } from "@/lib/copy";
import { alternatesFor } from "@/lib/site";

export const metadata: Metadata = {
  alternates: alternatesFor("/galerie", "en"),
  title: "Gallery & Press",
  description: "Live, studio and press photos of GEN3RVTO. Latest news from the 3KIP movement.",
};

export default function EnGaleriePage() {
  return <GaleriePageContent t={copy.en} lang="en" />;
}
