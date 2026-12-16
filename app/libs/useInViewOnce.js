"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Reveals once, when the element first scrolls into view.
 * Replaces framer-motion's useInView, which was the last thing keeping the library around.
 */
export default function useInViewOnce(margin = "-50px") {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || inView) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [inView, margin]);

  return [ref, inView];
}
