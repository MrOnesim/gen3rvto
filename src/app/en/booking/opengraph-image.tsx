import { ogImage, ogSize } from "@/lib/og";
export const alt = "GEN3RVTO — Booking";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return ogImage("Booking", "Festival · Concert · Media · Collaboration");
}
