"use client";

import { usePathname } from "next/navigation";
import {
  addTransitionType,
  createContext,
  startTransition,
  useCallback,
  useContext,
  useState,
} from "react";

// React skips view transitions for popstate updates, so router.back() alone cannot animate.
// Closing therefore happens in two steps: mark the disease as closing inside a transition
// (the overlay leaves, the card takes its shared-element names back), then go back.
const CLOSE_TYPE = "detail-close";

// view-transition-class of the card <-> prescription morph, used on both ends of it.
// Closing keeps the base class and adds one, so globals.css only overrides the cross-fade.
export const diseaseCardShare = {
  [CLOSE_TYPE]: "disease-card disease-card-close",
  default: "disease-card",
};

const DetailClosingContext = createContext({ closingId: null, markClosing: () => {} });

export function DetailClosingProvider({ children }) {
  const pathname = usePathname();
  const [closingId, setClosingId] = useState(null);

  // Forget the mark once history has moved, so the same disease can be reopened.
  if (closingId !== null && pathname !== `/diseases/${closingId}`) setClosingId(null);

  const markClosing = useCallback((id) => {
    startTransition(() => {
      addTransitionType(CLOSE_TYPE);
      setClosingId(id);
    });
  }, []);

  return (
    <DetailClosingContext.Provider value={{ closingId, markClosing }}>
      {children}
    </DetailClosingContext.Provider>
  );
}

export const useDetailClosing = () => useContext(DetailClosingContext);
