"use client";

import { useState, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { VirtuosoGrid } from "react-virtuoso";
import DiseaseCard from "./DiseaseCard";
import styles from "./CardsWithSpecialty.module.css";
import clsx from "clsx";

// One viewport for SSR/first paint; keep below the 20-item page size or Virtuoso fires
// endReached on mount and auto-loads every page during the entrance transition.
const INITIAL_ITEM_COUNT = 8;

export default function InfiniteDiseaseList({ initialDiseases, q, specialty, initialCount }) {
  const [diseases, setDiseases] = useState(initialDiseases);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialDiseases.length < initialCount);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const wrapperRef = useRef(null);
  const abortRef = useRef(null);
  const [gridHeight, setGridHeight] = useState(null);

  // Size the scroller to a whole number of rows so the last visible card is never cut off.
  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const measure = () => {
      const list = wrapper.querySelector('[data-testid="virtuoso-item-list"]');
      const item = list?.firstElementChild;
      const gap = list ? parseFloat(getComputedStyle(list).rowGap) || 0 : 8;
      // 106 = card (90) + wrapper py-2; only a fallback until Virtuoso renders the first item.
      const stride = item ? item.getBoundingClientRect().height + gap : 106 + gap;
      // Below lg the page scrolls and the flex chain has no definite height; use the viewport.
      const available = window.matchMedia("(min-width: 1024px)").matches
        ? wrapper.clientHeight
        : window.innerHeight - 128;
      const rows = Math.max(1, Math.floor((available + gap) / stride));
      const next = rows * stride - gap;
      setGridHeight((prev) => (prev === next ? prev : next));
    };

    measure();
    // Virtuoso renders its items after mount; re-measure once they exist.
    const raf = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(wrapper);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [diseases.length]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const loadNextPage = useCallback(async (force = false) => {
    if (isLoading || !hasMore) return;
    setIsLoading(true);
    if (force) setError(false);

    const nextPage = currentPage + 1;
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (specialty) params.set("specialty", specialty);
      params.set("page", String(nextPage));

      const response = await fetch(`/api/disease?${params.toString()}`, {
        signal: controller.signal,
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Erreur lors du chargement des maladies");
      }

      setDiseases((prev) => {
        const seen = new Set(prev.map((d) => d._id));
        const fresh = result.diseases.filter((d) => !seen.has(d._id));
        return [...prev, ...fresh];
      });
      setCurrentPage(result.page ?? nextPage);
      setHasMore(result.hasMore);
    } catch (err) {
      if (controller.signal.aborted) return;
      console.error("Error loading more diseases:", err);
      setError(true);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }, [currentPage, hasMore, isLoading, q, specialty]);

  const loadMore = useCallback(() => {
    if (error) return;
    loadNextPage();
  }, [error, loadNextPage]);

  const retry = useCallback(() => {
    if (isLoading) return;
    loadNextPage(true);
  }, [isLoading, loadNextPage]);



  return (
    // <LayoutGroup> // Removed wrapper
      <div className="w-full flex-1 min-h-0 flex flex-col items-center">


      <div ref={wrapperRef} className="w-[120%] -ml-[10%] flex-1 flex flex-col min-h-0 h-full">
        <VirtuosoGrid
          style={{ height: gridHeight ?? "100%" }}
          data={diseases}
          initialItemCount={Math.min(initialDiseases.length, INITIAL_ITEM_COUNT)}
          endReached={loadMore}
          // Preserve the original grid layouts
          listClassName={clsx(
            "w-full grid place-items-center gap-2 px-6",
            "grid-cols-1"
          )}
          itemClassName="w-full max-w-2xl flex justify-center !overflow-visible"
          itemContent={(index, d) => (
            <DiseaseCard i={index} key={`${d._id}-${index}`} d={d} />
          )}
          components={{
            Footer: () => (
              <div className="h-32 flex items-center justify-center w-full col-span-full">
                {isLoading && (
                  <div className="flex flex-col items-center space-y-2">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-500"></div>
                    <p className="text-sm text-gray-500">Chargement de plus de maladies...</p>
                  </div>
                )}
                {error && !isLoading && (
                  <div className="flex flex-col items-center space-y-2">
                    <p className="text-sm text-gray-500" role="alert">
                      Impossible de charger plus de maladies.
                    </p>
                    <button
                      type="button"
                      onClick={retry}
                      className="px-4 py-1.5 text-sm font-medium rounded-md border border-teal-500 text-teal-600 hover:bg-teal-50 transition-colors"
                    >
                      Réessayer
                    </button>
                  </div>
                )}
              </div>
            )
          }}
        />
      </div>
      </div>
    // </LayoutGroup>
  );
}
