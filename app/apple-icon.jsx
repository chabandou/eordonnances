import { ImageResponse } from "next/og";
import { BRAND_GRADIENT, RX_ICON_PATH } from "./libs/brand";

// Home-screen icon; also used as the publisher logo in the homepage structured data
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: BRAND_GRADIENT,
        }}
      >
        <svg width="124" height="124" viewBox="0 0 64 64">
          <path d={RX_ICON_PATH} fill="white" />
        </svg>
      </div>
    ),
    size,
  );
}
