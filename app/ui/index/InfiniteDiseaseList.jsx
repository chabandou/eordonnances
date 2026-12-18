"use client";

import { useState, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { VirtuosoGrid } from "react-virtuoso";
import DiseaseCard from "./DiseaseCard";
import { getDiseasesWithCountAction } from "@/app/actions/diseaseActions";
import styles from "./CardsWithSpecialty.module.css";
import clsx from "clsx";

export default function InfiniteDiseaseList({ initialDiseases, q, specialty, initialCount }) {
  const [diseases, setDiseases] = useState(initialDiseases);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialDiseases.length < initialCount);
  const [isLoading, setIsLoading] = useState(false);
  const wrapperRef = useRef(null);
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

  // Reset state when q or specialty changes (to handle client-side searches if any)
  useEffect(() => {
    setDiseases(initialDiseases);
    setCurrentPage(1);
    setHasMore(initialDiseases.length < initialCount);
  }, [initialDiseases, initialCount, q, specialty]);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) return;
    setIsLoading(true);

    const nextPage = currentPage + 1;
    try {
      const result = await getDiseasesWithCountAction(q, nextPage, specialty);
      setDiseases((prev) => [...prev, ...result.diseases]);
      setCurrentPage(nextPage);
      setHasMore(result.hasMore);
    } catch (error) {
      console.error("Error loading more diseases:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, hasMore, isLoading, q, specialty]);



  return (
    // <LayoutGroup> // Removed wrapper
      <div className="w-full flex-1 min-h-0 flex flex-col items-center">


      <div ref={wrapperRef} className="w-[120%] -ml-[10%] flex-1 flex flex-col min-h-0 h-full">
        <VirtuosoGrid
          style={{ height: gridHeight ?? "100%" }}
          data={diseases}
          initialItemCount={diseases.length}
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
              </div>
            )
          }}
        />
      </div>
      </div>
    // </LayoutGroup>
  );
}
