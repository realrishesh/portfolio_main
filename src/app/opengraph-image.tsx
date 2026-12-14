import { ImageResponse } from "next/og";
import { getCachedPublishedPortfolio } from "@/lib/portfolio-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const alt = "Rishesh Shukla — Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const portfolio = await getCachedPublishedPortfolio();
  const { settings } = portfolio;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background:
            "radial-gradient(circle at 20% 20%, #2e1065 0%, #070913 55%, #083344 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: 22,
            color: "#22d3ee",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          <span>PORTFOLIO</span>
          <span>•</span>
          <span>{settings.rotatingRoles.join(" • ")}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>
            {settings.name}
          </div>
          <div style={{ fontSize: 30, color: "#cbd5e1", maxWidth: 960, lineHeight: 1.35 }}>
            {settings.tagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(148,163,184,0.25)",
            paddingTop: "24px",
            fontSize: 22,
            color: "#94a3b8",
          }}
        >
          <span>{settings.location}</span>
          <span>{settings.email}</span>
        </div>
      </div>
    ),
    size,
  );
}
