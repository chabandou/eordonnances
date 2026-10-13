"use client";

import { motion } from "framer-motion";
import { ViewTransition } from "react";
import { getSpecialtyColorsWithShading } from "@/app/libs/specialties";
import { useTheme } from "@/app/ui/ThemeContext";
import { EASINGS, DURATIONS } from "@/app/libs/easings";

// Duration synchronized with geometry animation for consistent feel
const transitionConfig = {
  duration: DURATIONS.backgroundMorph,
  ease: EASINGS.easeOutExpo,
  // Colors ease both ways so returning from a prescription doesn't read as a snap
  backgroundColor: { delay: 0, duration: DURATIONS.colorMorph, ease: EASINGS.inOutCubic },
  filter: { delay: 0, duration: DURATIONS.colorMorph, ease: EASINGS.inOutCubic },
};

// Static variants that accept custom props for dynamic values
// This ensures the variant objects never change, preventing Framer Motion resets
const backVariants = {
  initial: ({ backgroundColor, filter }) => ({
    x: -300,
    y: 300,
    rotate: -70,
    scaleY: 2,
    clipPath: "polygon(0 0, 70% 5%, 85% 100%, 0 100%)",
    backgroundColor,
    filter,
    height: "300%",
    top: "-100%",
    width: "52%",
  }),
  animate: ({ backgroundColor, filter }) => ({
    x: 0,
    y: 0,
    rotate: 0,
    scaleY: 1,
    clipPath: "polygon(0 0, 85% 0, 100% 100%, 0 100%)",
    backgroundColor,
    filter,
    height: "100%",
    top: "0%",
    left: "0%",
    width: "52%",
    transition: transitionConfig,
  }),
};

const frontVariants = {
  initial: ({ backgroundColor, filter }) => ({
    x: -300,
    y: 300,
    rotate: -70,
    scaleY: 2,
    clipPath: "polygon(0 0, 70% 5%, 85% 100%, 0 100%)",
    backgroundColor,
    filter,
    height: "300%",
    top: "-100%",
    width: "52%",
  }),
  animate: ({ backgroundColor, filter }) => ({
    x: 0,
    y: 0,
    rotate: 0,
    scaleY: 1,
    clipPath: "polygon(0 0, 85% 0, 100% 100%, 0 100%)",
    backgroundColor,
    filter,
    height: "100%",
    left: "-10%",
    top: "0%",
    width: "52%",
    transition: { ...transitionConfig, delay: 0.2 },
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

  // Entrance is framer-motion (initial -> animate); leaving the page is a view transition
  // (.diseases-bg-exit in globals.css). Each shape is its own <ViewTransition> so it can
  // slide away independently of the page content.
  return (
    <>
      <ViewTransition default="none" exit="diseases-bg-exit">
        <motion.div
          className={`${className} origin-right`}
          initial="initial"
          custom={{ backgroundColor: bgBack, filter }}
          animate="animate"
          variants={backVariants}
          style={{ pointerEvents: "none", position: "absolute" }}
        />
      </ViewTransition>
      <ViewTransition default="none" exit="diseases-bg-exit">
        <motion.div
          className={`${className} origin-right`}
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
