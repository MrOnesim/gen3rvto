import { ogImage, ogSize } from "@/lib/og";
export const alt = "GEN3RVTO — Music";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return ogImage("Music", "The sound of 3KIP");
}
