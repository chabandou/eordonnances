"use client";

import { useRouter } from "next/navigation";
import { Suspense, ViewTransition, use, useEffect, useRef } from "react";
import { getSpecialtyName } from "@/app/libs/specialtyName";
import { useDetailClosing } from "./DetailClosing";
import DiagnosticsGrid from "./DiagnosticsGrid";
import DiseaseDetailView, {
  BackIcon,
  DiseaseDefinition,
  backButtonClassName,
} from "./DiseaseDetailView";
import PrescriptionCard from "./PrescriptionCard";
import { getDiseasePreview } from "./diseasePreview";

/**
 * Disease detail shown over the list (intercepted /diseases/[id] route).
 * Closing goes back in history, so the list's URL (with its filters) and scroll position return.
 */
export default function DiseaseDetailOverlay({ id, diseasePromise }) {
  const router = useRouter();
  const backButtonRef = useRef(null);

  // Name/specialty from the clicked card render instantly. Without one (e.g. reached via
  // the forward button), wait for the record instead.
  const preview = getDiseasePreview(id);
  const found = preview ? null : use(diseasePromise);
  const name = preview?.name ?? found?.disease?.name ?? "Maladie introuvable";
  const specialty = preview?.specialty ?? getSpecialtyName(found?.disease);

  const { closingId, markClosing } = useDetailClosing();
  const closing = closingId === id;
  const close = () => markClosing(id);

  // Runs after the closing commit, when the view transition has already captured both states.
  useEffect(() => {
    if (closing) router.back();
  }, [closing, router]);

  useEffect(() => {
    backButtonRef.current?.focus({ preventScroll: true });
    const onKeyDown = (e) => {
      if (e.key === "Escape") markClosing(id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [id, markClosing]);

  if (closing) return null;

  return (
    <ViewTransition default="none" enter="detail-enter" exit="detail-exit">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="disease-detail-title"
        className="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-[var(--background-color)] lg:overflow-hidden"
      >
        <DiseaseDetailView
          id={id}
          name={name}
          specialty={specialty}
          titleId="disease-detail-title"
          backAction={
            <button ref={backButtonRef} type="button" onClick={close} className={backButtonClassName}>
              <BackIcon />
              RECHERCHE
            </button>
          }
          definition={
            <Suspense fallback={<DefinitionSkeleton />}>
              <StreamedDefinition diseasePromise={diseasePromise} />
            </Suspense>
          }
          diagnostics={
            <Suspense fallback={<DiagnosticsGrid Dx={[]} />}>
              <StreamedDiagnostics diseasePromise={diseasePromise} />
            </Suspense>
          }
          prescription={<PrescriptionCard id={id} diseasePromise={diseasePromise} specialty={specialty} />}
        />
      </div>
    </ViewTransition>
  );
}

function StreamedDefinition({ diseasePromise }) {
  const found = use(diseasePromise);
  return (
    <DiseaseDefinition
      definition={found ? found.disease?.definition : "Cette maladie n’existe pas ou a été supprimée."}
    />
  );
}

function StreamedDiagnostics({ diseasePromise }) {
  const found = use(diseasePromise);
  return <DiagnosticsGrid Dx={found?.Dx} />;
}

function DefinitionSkeleton() {
  return (
    <div className="animate-pulse space-y-2" aria-hidden="true">
      <div className="h-5 w-full rounded bg-white/20" />
      <div className="h-5 w-11/12 rounded bg-white/20" />
      <div className="h-5 w-3/4 rounded bg-white/20" />
    </div>
  );
}
