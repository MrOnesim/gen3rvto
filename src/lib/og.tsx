import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

export function ogImage(title: string, subtitle: string): ImageResponse {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: "#050505", color: "#f2f1ed", padding: 72, borderTop: "12px solid #ef2828" }}>
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#ef2828" }}>GEN3RVTO · 3KIP</div>
        <div style={{ display: "flex", fontSize: 92, fontWeight: 900, lineHeight: 1.05 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 28, color: "#aaa" }}>{subtitle}</div>
      </div>
    ),
    ogSize
  );
}
