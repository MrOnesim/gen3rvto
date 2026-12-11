import { ogImage, ogSize } from "@/lib/og";
export const alt = "GEN3RVTO — Galerie";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return ogImage("Galerie", "Hors cadre · Press · Studio · Live");
}
