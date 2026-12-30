"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import Navbar from "./Navbar";
import { DetailClosingProvider } from "./details/DetailClosing";
import { ThemeProvider } from "./ThemeContext";
import { initViewportTracking } from "@/app/libs/event-utils";

const isDetailPath = (path) =>
  /^\/diseases\/[^/]+$/.test(path) && path !== "/diseases/add";

const routeMarker = (to) =>
  to === "/"
    ? "route-to-home"
    : to === "/diseases"
      ? "route-to-diseases"
      : "route-to-other";

// Swaps the route marker for data-enter="home", which starts the home page's CSS entrance.
let enterTimer = 0;
const playHomeEntrance = (root) => {
  root.dataset.enter = "home";
  delete root.dataset.vt;
  clearTimeout(enterTimer);
  enterTimer = window.setTimeout(() => delete root.dataset.enter, 2000);
};

// Design entrance/exit animations are static view-transition names (see globals.css).
// The marker is set before React captures the old snapshot, and cleared when the
// browser's transition finishes, so detail morphs and in-page updates never replay them.
export default function AppShell({ children, detail }) {
  const pathname = usePathname();
  const hasOwnMobileBottomSpace = pathname === "/" || pathname === "/diseases";
  const transitionRef = useRef(null);

  // Initialize viewport tracking for dynamic --vw/--vh CSS variables
  useEffect(() => initViewportTracking(), []);

  useEffect(() => {
    if (typeof document.startViewTransition !== "function") return;
    const root = document.documentElement;
    let fallbackTimer = 0;

    const clear = () => {
      delete root.dataset.vt;
      delete root.dataset.vtPlaying;
      for (const el of document.querySelectorAll("[data-vt-captured]")) {
        delete el.dataset.vtCaptured;
      }
    };
    const arm = (marker) => {
      delete root.dataset.enter;
      root.dataset.vt = marker;
      clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(() => {
        if (!transitionRef.current) clear();
      }, 4000);
    };
    const original = document.startViewTransition;
    document.startViewTransition = function (...args) {
      const transition = original.apply(this, args);
      transitionRef.current = transition;
      const armed = root.dataset.vt;
      clearTimeout(fallbackTimer);
      // Mark once the new snapshot is captured so late-mounted virtualized cards
      // stay hidden underneath the running transition while captured cards stay visible.
      transition.ready.then(
        () => {
          if (transitionRef.current !== transition) return;
          if (armed === "route-to-diseases") {
            for (const el of document.querySelectorAll("[data-inview]")) {
              el.dataset.vtCaptured = "1";
            }
          }
          root.dataset.vtPlaying = "1";
        },
        () => {},
      );
      const done = () => {
        if (transitionRef.current !== transition) return;
        transitionRef.current = null;
        if (!armed || root.dataset.vt !== armed) return;
        if (armed === "route-to-home") {
          delete root.dataset.vtPlaying;
          for (const el of document.querySelectorAll("[data-vt-captured]")) {
            delete el.dataset.vtCaptured;
          }
          playHomeEntrance(root);
        } else clear();
      };
      transition.finished.then(done, done);
      return transition;
    };

    const shouldMark = (from, to) => {
      if (from === to) return null;
      if (from === "/diseases" && isDetailPath(to)) return null;
      if (
        isDetailPath(from) &&
        to === "/diseases" &&
        document.querySelector('[role="dialog"]')
      )
        return null;
      if (from === "/" || from === "/diseases" || to === "/" || to === "/diseases")
        return routeMarker(to);
      return null;
    };
    const onClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link =
        event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link || link.hasAttribute("download")) return;
      if (link.target && link.target !== "_self") return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const marker = shouldMark(window.location.pathname, url.pathname);
      if (marker) arm(marker);
    };
    // History traversal (back/forward) does not start a React view transition in
    // Next 16.5, so mark link navigations only instead of leaving stale names armed.
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimeout(fallbackTimer);
      document.startViewTransition = original;
      clear();
    };
  }, []);

  // Arriving home from a page with nothing to animate out: React starts no view transition.
  useEffect(() => {
    const root = document.documentElement;
    if (pathname === "/" && root.dataset.vt === "route-to-home" && !transitionRef.current)
      playHomeEntrance(root);
  }, [pathname]);

  return (
    <ThemeProvider>
      <DetailClosingProvider>
        <div
          className="relative flex min-h-screen w-full flex-row overflow-clip"
          style={{ backgroundColor: "var(--background-color, transparent)" }}
        >
          <Navbar />
          <main className={hasOwnMobileBottomSpace ? "flex-1" : "flex-1 max-lg:pb-[96px]"}>{children}</main>
          {detail}
        </div>
      </DetailClosingProvider>
    </ThemeProvider>
  );
}
