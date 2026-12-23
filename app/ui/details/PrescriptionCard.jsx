"use client";

import Rx from "@/app/ui/icons/Rx";
import { listAlternatives, normalizeRx } from "@/app/libs/rx";
import { RX_DOCTOR_NAME, RX_DOCTOR_NUMBER } from "@/app/libs/brand";
import { getSpecialtyColorsWithShading } from "@/app/libs/specialties";
import { Suspense, use, useEffect, useRef } from "react";

/**
 * Prescription card. Pass either `Rx` (already loaded) or `diseasePromise` (streamed from the
 * server): with a promise, the card frame renders immediately and only the medication list waits.
 */
export default function PrescriptionCard({ id, Rx: medications, diseasePromise, specialty }) {
    const scrollContainerRef = useRef(null);

    // Get specialty colors with pre-computed shading
    const { darker } = getSpecialtyColorsWithShading(specialty || "Médecine générale");

    // Dynamic styles for text/icons
    const dynamicStyle = {
        color: darker,
        backgroundColor: darker
    };

    return (
        <div
            style={{
                borderRadius: "1.5rem",
            }}
            className="bg-[var(--rx-surface)] shadow-xl w-full max-w-2xl h-full max-h-full flex flex-col relative overflow-hidden text-gray-800"
        >
            {/* Header */}
            <div className="flex items-start justify-between p-8 pb-6 border-b border-dashed border-gray-300 shrink-0">
                <div className="flex items-center gap-4">
                    <div
                        className="p-3 rounded-2xl text-white transition-colors duration-300"
                        style={{ backgroundColor: dynamicStyle.backgroundColor }}
                    >
                        <Rx className="w-8 h-8 fill-current text-white" />
                    </div>
                    <div>
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                            TRAITEMENT SUGGÉRÉ
                        </h3>
                        <h2
                            className="text-xl font-bold transition-colors duration-300"
                            style={{ color: dynamicStyle.color }}
                        >
                            Ordonnance Médicale
                        </h2>
                    </div>
                </div>
                {RX_DOCTOR_NAME && RX_DOCTOR_NUMBER && (
                    <div className="text-right hidden sm:block">
                        <p className="font-bold text-gray-800">{RX_DOCTOR_NAME}</p>
                        <p className="text-xs text-gray-400">N° {RX_DOCTOR_NUMBER}</p>
                    </div>
                )}
            </div>

            {/* Medication List Section - Scrollable */}
            <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-8 py-6 space-y-8 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                {diseasePromise ? (
                    <Suspense fallback={<MedicationListSkeleton />}>
                        <StreamedMedicationList diseasePromise={diseasePromise} containerRef={scrollContainerRef} />
                    </Suspense>
                ) : (
                    <MedicationList medications={medications} containerRef={scrollContainerRef} />
                )}
            </div>

            {/* Footer / Actions - Fixed at bottom of card */}
            <div className="p-8 pt-6 border-t border-dashed border-gray-300 flex flex-col sm:flex-row justify-end items-center gap-4 shrink-0 bg-[var(--rx-surface)] z-10">
                {/* Buttons */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button disabled className="px-6 py-2 rounded-full text-gray-400 bg-gray-50 hover:bg-gray-100 transition-colors font-medium text-sm flex-1 sm:flex-none">
                        Modifier
                    </button>
                    {/* The print page is its own route (patient fields + print stylesheet), so it
                        opens in a tab instead of navigating the prescription away. */}
                    <a
                        href={`/diseases/${id}/print`}
                        target="_blank"
                        rel="noopener"
                        className="px-6 py-2 rounded-full bg-white border border-gray-200 text-gray-700 shadow-sm hover:shadow transition-shadow font-bold text-sm flex items-center justify-center gap-2 flex-1 sm:flex-none"
                    >
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                            />
                        </svg>
                        Imprimer / Envoyer
                    </a>
                </div>
            </div>
        </div>
    );
}

function StreamedMedicationList({ diseasePromise, containerRef }) {
    const found = use(diseasePromise);
    return <MedicationList medications={found?.Rx} containerRef={containerRef} />;
}

function MedicationList({ medications, containerRef }) {
    // Scroll Hint Animation
    useEffect(() => {
        const container = containerRef.current;
        if (container) {
            // Check if scrollable
            if (container.scrollHeight > container.clientHeight) {
                let backTimer;
                const timer = setTimeout(() => {
                    // Smooth scroll down
                    container.scrollTo({ top: 50, behavior: 'smooth' });

                    // Then back up
                    backTimer = setTimeout(() => {
                        container.scrollTo({ top: 0, behavior: 'smooth' });
                    }, 800);
                }, 800);
                return () => {
                    clearTimeout(timer);
                    clearTimeout(backTimer);
                };
            }
        }
    }, [medications, containerRef]);

    // Defensive until the project owner applies the Rx migration.
    const sections = normalizeRx(medications);

    const renderInstructions = (instructions) => {
        if (!instructions?.length) return;
        // A single instruction has always rendered as plain text, not as a list.
        if (instructions.length === 1) return instructions[0];
        return (
            <ul className="list-disc pl-4 space-y-1">
                {instructions.map((i, idx) => <li key={idx}>{i}</li>)}
            </ul>
        );
    };

    if (sections.length === 0) {
        return (
            <p className="text-center text-gray-400 italic py-10">
                Aucun médicament listé.
            </p>
        );
    }

    return sections.map((section, sectionIdx) => (
        <div key={sectionIdx} className="space-y-6">
            {/* Section Header if exists */}
            {section.title && (
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 border-b border-gray-100 pb-2 mt-4 mb-4">
                    {section.title}
                </h3>
            )}

            {section.items.map((med, medIdx) => {
                const displayIndex = (medIdx + 1).toString().padStart(2, "0");

                return (
                    <div key={medIdx} className="relative pl-10 mb-6 last:mb-0">
                        <span className="absolute left-0 top-1 text-gray-300 font-bold text-sm">
                            {displayIndex}
                        </span>

                        <div className="flex flex-row items-end justify-between mb-2 w-full">
                            <h4 className="text-lg font-bold text-gray-800 leading-tight block shrink-0 max-w-[70%]">
                                {med.name}
                            </h4>

                            {med.quantity && (
                                <>
                                    <div className="flex-1 mx-2 mb-2 border-b-2 border-gray-300"></div>
                                    <div className="shrink-0 text-right">
                                        <span className="text-sm font-bold text-gray-900 bg-gray-50 px-2 py-0.5 rounded border border-gray-100 whitespace-nowrap">
                                            Qté : {med.quantity}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Dosage Badge */}
                        {med.dosage && (
                            <div className="inline-block bg-gray-100 rounded px-3 py-1 text-sm font-medium text-gray-600 mb-2">
                                {med.dosage}
                            </div>
                        )}

                        {/* Instructions */}
                        <div className="text-gray-500 text-sm leading-relaxed">
                            {renderInstructions(med.instructions)}
                        </div>

                        {/* Notes */}
                        {med.note && (
                            <p className="text-gray-400 text-xs mt-2 italic border-l-2 border-gray-200 pl-2">
                                Note : {med.note}
                            </p>
                        )}

                        {listAlternatives(med).map((alt, altIdx) => (
                            <div key={altIdx} className="mt-3 rounded-lg border border-dashed border-gray-300 px-3 py-2">
                                <p className="text-sm font-bold text-gray-700">
                                    <span className="mr-2 text-xs uppercase tracking-wider text-gray-400">Ou</span>
                                    {alt.name}
                                    {alt.quantity && <span className="font-medium text-gray-500"> · Qté : {alt.quantity}</span>}
                                </p>
                                {alt.dosage && <p className="text-sm text-gray-600">{alt.dosage}</p>}
                                {alt.instructions?.length > 0 && (
                                    <div className="text-sm text-gray-500">{renderInstructions(alt.instructions)}</div>
                                )}
                                {alt.note && <p className="text-xs italic text-gray-400">Note : {alt.note}</p>}
                            </div>
                        ))}
                    </div>
                );
            })}
        </div>
    ));
}

function MedicationListSkeleton() {
    return (
        <div className="space-y-6 animate-pulse" aria-hidden="true">
            {[0, 1, 2].map((i) => (
                <div key={i} className="relative pl-10 space-y-2">
                    <div className="absolute left-0 top-1 h-4 w-5 rounded bg-gray-100" />
                    <div className="h-5 w-2/3 rounded bg-gray-200" />
                    <div className="h-6 w-1/3 rounded bg-gray-100" />
                </div>
            ))}
        </div>
    );
}
