"use client";

import { ViewTransition } from "react";
import DetailsBackground from "./DetailsBackground";

// Shared-element names: the list's DiseaseCard uses the same ones, so the browser morphs
// the card into the prescription card (and its title into this title) on navigation.
export const diseaseCardTransitionName = (id) => `disease-card-${id}`;
export const diseaseTitleTransitionName = (id) => `disease-title-${id}`;

/**
 * Disease detail layout, used by the standalone /diseases/[id] page and by the overlay
 * opened from the list. Content slots are nodes so the overlay can pass streamed (Suspense)
 * versions while the standalone page passes fully loaded ones.
 */
export default function DiseaseDetailView({
  id,
  name,
  specialty,
  backAction,
  definition,
  diagnostics,
  prescription,
  titleId,
}) {
  return (
    <>
      {/* Background Layer */}
      <DetailsBackground specialty={specialty} />

      <div className="relative z-10 flex min-h-[calc(100vh-80px)] w-full flex-col overflow-hidden font-sans lg:h-[calc(100vh)] lg:flex-row">
        {/* LEFT PANEL - Disease Info */}
        <div className="scrollbar-none flex h-screen w-full flex-col gap-4 p-6 text-white lg:w-[48%] lg:gap-4 lg:p-8">
          {/* Navigation / Header */}
          <div className="flex flex-col items-start gap-4">{backAction}</div>

          {/* Title & Specialty */}
          <div className="flex flex-row items-end gap-4">
            <ViewTransition
              name={diseaseTitleTransitionName(id)}
              share="disease-title"
              default="none"
            >
              <h1
                id={titleId}
                className="mb-3 font-sans text-4xl font-black capitalize leading-tight tracking-tight lg:mb-0 lg:text-5xl"
              >
                {name}
              </h1>
            </ViewTransition>

            <div className="mb-4 flex flex-wrap gap-3 lg:mb-0">
              <span className="rounded-full border border-white/10 bg-white/20 px-4 py-1.5 text-sm font-semibold uppercase tracking-wide backdrop-blur-md">
                {specialty}
              </span>
            </div>
          </div>

          {definition}

          {/* Recommended Diagnostics */}
          <div className="mt-auto pb-4 pt-8">
            <h3 className="mb-2 w-fit text-sm font-bold uppercase tracking-widest text-white">
              DIAGNOSTICS RECOMMANDÉS
            </h3>
            {diagnostics}
          </div>
        </div>

        {/* RIGHT PANEL - Prescription Card */}
        <div className="flex h-full w-full flex-col items-center justify-center overflow-hidden p-6 lg:w-[52%] lg:p-6">
          <ViewTransition
            name={diseaseCardTransitionName(id)}
            share="disease-card"
            default="none"
          >
            {prescription}
          </ViewTransition>
        </div>
      </div>
    </>
  );
}

export function DiseaseDefinition({ definition }) {
  return (
    <div className="text-justify text-lg font-medium leading-snug text-white shadow-sm">
      {definition || "Aucune définition disponible."}
    </div>
  );
}

export function BackIcon() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
    </svg>
  );
}

export const backButtonClassName =
  "inline-flex shrink-0 items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-medium transition-colors hover:bg-white/10";
