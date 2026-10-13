"use client";

import { LayoutGroup } from "framer-motion";
import { useEffect } from "react";

import Navbar from "./Navbar";
import { ThemeProvider } from "./ThemeContext";
import { TransitionProvider } from "./TransitionProvider";
import { UIProvider } from "./UIContext";
import { initViewportTracking } from "@/app/libs/event-utils";

// Client-side app frame (providers, navbar, page transitions).
// Kept out of app/layout.js so the root layout stays a server component and can export metadata.
export default function AppShell({ children }) {
  // Initialize viewport tracking for dynamic --vw/--vh CSS variables
  useEffect(() => initViewportTracking(), []);

  return (
    <UIProvider>
      <ThemeProvider>
        <div
          className="relative flex min-h-screen w-full flex-row overflow-clip"
          style={{ backgroundColor: "var(--background-color, transparent)" }}
        >
          <Navbar />
          <LayoutGroup>
            <TransitionProvider>
              <main className="flex-1 max-lg:pb-[78px]">{children}</main>
            </TransitionProvider>
          </LayoutGroup>
        </div>
      </ThemeProvider>
    </UIProvider>
  );
}
