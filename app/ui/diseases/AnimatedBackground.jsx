"use client";

import { motion } from "framer-motion";
import { ViewTransition } from "react";
import { getSpecialtyColorsWithShading } from "@/app/libs/specialties";
import { useTheme } from "@/app/ui/ThemeContext";
import { EASINGS, DURATIONS } from "@/app/libs/easings";

// Colors ease both ways so returning from a prescription doesn't read as a snap. Geometry is
// CSS (.specialty-shape): framer must not animate anything the browser snapshots on mount.
const colorTransition = {
  backgroundColor: { duration: DURATIONS.colorMorph, ease: EASINGS.inOutCubic },
  filter: { duration: DURATIONS.colorMorph, ease: EASINGS.inOutCubic },
};

// Static variants that accept custom props for dynamic values
// This ensures the variant objects never change, preventing Framer Motion resets
// initial and animate match, so mounting does not animate; a specialty change animates the color.
const backVariants = {
  initial: ({ backgroundColor, filter }) => ({ backgroundColor, filter }),
  animate: ({ backgroundColor, filter }) => ({
    backgroundColor,
    filter,
    transition: colorTransition,
  }),
};

const frontVariants = {
  initial: ({ backgroundColor, filter }) => ({ backgroundColor, filter }),
  animate: ({ backgroundColor, filter }) => ({
    backgroundColor,
    filter,
    transition: colorTransition,
  }),
};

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

  // Colors are animated by framer-motion (in-page specialty change); geometry is CSS
  // (.specialty-shape). Enter/exit are the .diseases-bg-* view transitions, one per shape so
  // each slides in/out on its own.
  return (
    <>
      <ViewTransition default="none" enter="diseases-bg-enter" exit="diseases-bg-exit">
        <motion.div
          className={`${className} specialty-shape specialty-shape--back`}
          initial="initial"
          custom={{ backgroundColor: bgBack, filter }}
          animate="animate"
          variants={backVariants}
          style={{ pointerEvents: "none", position: "absolute" }}
        />
      </ViewTransition>
      <ViewTransition default="none" enter="diseases-bg-enter" exit="diseases-bg-exit">
        <motion.div
          className={`${className} specialty-shape specialty-shape--front`}
          initial="initial"
          custom={{ backgroundColor: bgFront, filter }}
          animate="animate"
          variants={frontVariants}
          style={{ pointerEvents: "none", position: "absolute" }}
        />
      </ViewTransition>
    </>
  );
}
