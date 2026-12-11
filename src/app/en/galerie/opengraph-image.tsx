import { ogImage, ogSize } from "@/lib/og";
export const alt = "GEN3RVTO — Gallery";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return ogImage("Gallery", "Off frame · Press · Studio · Live");
}
