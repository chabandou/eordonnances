"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Keeps a failed load inside the overlay, so the list underneath survives.
export default function DetailError({ error, retry }) {
  const router = useRouter();

  useEffect(() => {
    console.error("Disease overlay error:", error);
  }, [error]);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="detail-error-title"
      className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-[var(--background-color)] p-6 text-center"
    >
      <h2 id="detail-error-title" className="text-2xl font-bold">
        Impossible de charger cette maladie
      </h2>
      <div className="flex gap-3">
        <button type="button" onClick={() => retry()} className="rounded-lg bg-teal-600 px-5 py-2 font-medium text-white">
          Réessayer
        </button>
        <button type="button" onClick={() => router.back()} className="rounded-lg border border-gray-300 px-5 py-2 font-medium">
          Retour
        </button>
      </div>
    </div>
  );
}
