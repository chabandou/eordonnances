import { ImageResponse } from "next/og";
import { BRAND_GRADIENT, RX_ICON_PATH } from "./libs/brand";
import { DEFAULT_TITLE } from "./libs/seo";

// Default social preview image for every page (pages can add their own opengraph-image)
export const alt = DEFAULT_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: "0 96px",
          background: BRAND_GRADIENT,
          color: "white",
        }}
      >
        <div
          style={{
            width: 240,
            height: 240,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 9999,
            background: "white",
          }}
        >
          <svg width="150" height="150" viewBox="0 0 64 64">
            <path d={RX_ICON_PATH} fill="#007A68" />
          </svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 88, fontWeight: 800, letterSpacing: -2 }}>
            eOrdonnances
          </div>
          <div style={{ fontSize: 40, lineHeight: 1.25, opacity: 0.9, maxWidth: 680 }}>
            Guide des ordonnances médicales par spécialité
          </div>
        </div>
      </div>
    ),
    size,
  );
}
