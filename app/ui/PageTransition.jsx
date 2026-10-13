"use client";

import { ViewTransition } from "react";

/**
 * Animates a page's content when it is navigated to/away from.
 * Must be a top-level element of the page (no DOM node above it) for enter/exit to fire.
 * Animations live in globals.css (`.page-enter` / `.page-exit`).
 * `default="none"` keeps in-page updates (search, filters) from animating.
 */
export default function PageTransition({ children }) {
  return (
    <ViewTransition default="none" enter="page-enter" exit="page-exit">
      {children}
    </ViewTransition>
  );
}
