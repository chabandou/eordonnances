"use client";

import { ViewTransition } from "react";
import { getSpecialtyColorsWithShading } from "@/app/libs/specialties";
import { useTheme } from "@/app/ui/ThemeContext";

// A specialty change (in-page) morphs the colors. CSS does that natively; nothing here may
// animate on mount, because the browser snapshots the page before JS animations have run.
const COLOR_MORPH = "0.7s cubic-bezier(0.645, 0.045, 0.355, 1)";

export default function AnimatedBackground({ specialty, className }) {
  const { theme } = useTheme();
  const { darker, lighter } = getSpecialtyColorsWithShading(specialty);

  const isDark = theme === "dark";

  // Light Mode: Back=Darker, Front=Lighter
  // Dark Mode: Back=Lighter, Front=Darker
  const bgBack = isDark ? lighter : darker;
  const bgFront = isDark ? darker : lighter;

  // Filter should always exist in dark mode, decoupled from animation state
  const filter = isDark
    ? "brightness(0.6) saturate(1.1)"
    : "brightness(1) saturate(1)";

  // Geometry is CSS (.specialty-slab + .specialty-shape), color is a CSS transition, enter/exit
  // are the .diseases-bg-* view transitions. Each <ViewTransition> wraps a full-viewport slab so
  // its slide distance and pivot match the mockup while the inner shape bleeds past rotated edges.
  const slabClass = className ? `specialty-slab ${className}` : "specialty-slab";
  const shapeStyle = (backgroundColor) => ({
    backgroundColor,
    filter,
    transition: `background-color ${COLOR_MORPH}, filter ${COLOR_MORPH}`,
  });

  return (
    <>
      <ViewTransition
        name="diseases-bg-back"
        default="none"
        enter="diseases-bg-back-in"
        exit="diseases-bg-back-out"
      >
        <div className={slabClass} aria-hidden="true">
          <div
            className="specialty-shape specialty-shape--back"
            style={shapeStyle(bgBack)}
          />
        </div>
      </ViewTransition>
      <ViewTransition
        name="diseases-bg-front"
        default="none"
        enter="diseases-bg-front-in"
        exit="diseases-bg-front-out"
      >
        <div className={slabClass} aria-hidden="true">
          <div
            className="specialty-shape specialty-shape--front"
            style={shapeStyle(bgFront)}
          />
        </div>
      </ViewTransition>
    </>
  );
}
