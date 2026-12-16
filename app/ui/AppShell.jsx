"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";

import Navbar from "./Navbar";
import { ThemeProvider } from "./ThemeContext";
import { initViewportTracking } from "@/app/libs/event-utils";

// Client-side app frame (theme, navbar). Page transitions are React <ViewTransition>s
// inside each page (see PageTransition.jsx); this file stays out of app/layout.js so the
// root layout remains a server component and can export metadata.
export default function AppShell({ children, detail }) {
  // Initialize viewport tracking for dynamic --vw/--vh CSS variables
  useEffect(() => initViewportTracking(), []);

  return (
    // reducedMotion="user" makes every framer-motion animation below respect
    // prefers-reduced-motion; the view transitions do the same in globals.css.
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <div
          className="relative flex min-h-screen w-full flex-row overflow-clip"
          style={{ backgroundColor: "var(--background-color, transparent)" }}
        >
          <Navbar />
          <main className="flex-1 max-lg:pb-[78px]">{children}</main>
          {detail}
        </div>
      </ThemeProvider>
    </MotionConfig>
  );
}
