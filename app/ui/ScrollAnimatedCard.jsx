import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';


// Extra props (animate, variants, custom, onAnimationComplete...) are forwarded to the motion wrapper
export default function ScrollAnimatedCard({ render, children, className = '', style = {}, rootMargin = '-30% 0px -40% 0px', ...motionProps }) {
  const cardRef = useRef(null);
  const [isCenterFocus, setIsCenterFocus] = useState(false);
  const [supportsHover, setSupportsHover] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const handleMediaChange = () => {
      setSupportsHover(mediaQuery.matches);
    };
    handleMediaChange();

    // Listen for media query changes (orientation/window resize)
    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, []);

  useEffect(() => {
    // Only set up scroll animation on non-hover devices
    if (supportsHover || !cardRef.current) return;

    const element = cardRef.current;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        // Extra animation when element is centered
        setIsCenterFocus(entry.intersectionRatio > 0.7);
      });
    }, {
      root: null,
      rootMargin: rootMargin, // Adjust based on card height
      threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [supportsHover, rootMargin]);

  return (
    <motion.div
      ref={cardRef}
      style={style}
      className={className}
      {...motionProps}
    >
      {render ? render({ isCenterFocus, supportsHover }) : children}
    </motion.div>
  );
};
