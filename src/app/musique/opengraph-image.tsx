import { ogImage, ogSize } from "@/lib/og";
export const alt = "GEN3RVTO — Musique";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return ogImage("Musique", "Le son de la 3KIP");
}
