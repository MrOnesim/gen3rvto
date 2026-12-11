import type { Metadata } from "next";
import { GaleriePageContent } from "@/components/pages/galerie";
import { copy } from "@/lib/copy";
import { alternatesFor } from "@/lib/site";

export const metadata: Metadata = {
  alternates: alternatesFor("/galerie"),
  title: "Galerie & Press",
  description: "Photos live, studio et press de GEN3RVTO. Dernières nouvelles du mouvement 3KIP.",
};

export default function GaleriePage() {
  return <GaleriePageContent t={copy.fr} lang="fr" />;
}
