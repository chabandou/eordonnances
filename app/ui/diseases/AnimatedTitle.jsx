"use client";

import { motion } from "framer-motion";
import { EASINGS, DURATIONS } from "@/app/libs/easings";

// Leaving the page is handled by its <PageTransition>; this only animates the entrance
export default function AnimatedTitle({ specialty, className }) {
  return (
    <div className="relative overflow-hidden">
      <motion.h1
        key={specialty || "default"}
        className={className}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          opacity: { duration: DURATIONS.fast, ease: "easeInOut" },
          y: { duration: DURATIONS.normal, ease: EASINGS.easeOutBack },
        }}
      >
        {specialty ? (
          specialty
        ) : (
          <>
            Recherchez
            <br />
            des maladies
          </>
        )}
      </motion.h1>
    </div>
  );
}
