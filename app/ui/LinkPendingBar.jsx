"use client";

import { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";

/**
 * Top loading bar shown while the parent <Link>'s navigation is pending.
 * Must be rendered inside a next/link <Link>. CSS delays it so fast navigations never show it.
 */
export default function LinkPendingBar() {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  return createPortal(
    <div role="progressbar" aria-label="Chargement de la page" className="nav-pending-bar">
      <div />
    </div>,
    document.body,
  );
}
