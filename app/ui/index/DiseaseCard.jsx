"use client";

import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ViewTransition, useMemo, useRef } from "react";
import clsx from "clsx";
import styles from "./DiseaseCard.module.css";
import SpecialtyIcon from "../SpecialtyIcon";
import LinkPendingBar from "../LinkPendingBar";
import { getSpecialtyColors } from "@/app/libs/specialties";
import { getSpecialtyName } from "@/app/libs/specialtyName";
import { DURATIONS, EASINGS } from "@/app/libs/easings";
import { rememberDiseasePreview } from "../details/diseasePreview";
import {
  diseaseCardTransitionName,
  diseaseTitleTransitionName,
} from "../details/DiseaseDetailView";

const MotionLink = motion.create(Link);

// Variants for cleaner state management
const cardVariants = {
  hidden: { opacity: 0, y: 20, pointerEvents: "none" },
  visible: { opacity: 1, y: 0, pointerEvents: "auto" },
};

// Stable pseudo-score in [74, 99] from the disease id (replaces Math.random during render)
function getMatchScore(id) {
  let hash = 0;
  for (const char of String(id)) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return 74 + (Math.abs(hash) % 26);
}

// Props: d = disease object, i = index for staggered animation
export default function DiseaseCard({ d, i }) {
  const inViewRef = useRef(null);
  const isInView = useInView(inViewRef, { once: true, margin: "-50px" });
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const specialtyName = getSpecialtyName(d.disease);
  const colors = getSpecialtyColors(specialtyName);
  const detailPath = `/diseases/${d._id}`;
  // Keep the list's query (?specialty=, ?q=) on the detail URL so the list underneath the
  // overlay keeps its filters (its useSearchParams would otherwise go empty)
  const query = searchParams.toString();
  const href = query ? `${detailPath}?${query}` : detailPath;

  // While this disease's detail is open, the detail view owns the shared-element names
  // (two mounted <ViewTransition>s can't share a name), and the card is hidden behind it.
  // Closing remounts the names here, so the browser morphs the detail back into this card.
  const isOpen = pathname === detailPath;

  // Derived from the id so it's identical on server and client and across re-renders
  const matchScore = useMemo(() => getMatchScore(d._id), [d._id]);

  const title = <h2 className={styles.title}>{d.disease.name}</h2>;

  const card = (
    <MotionLink
      href={href}
      scroll={false}
      onClick={() =>
        rememberDiseasePreview(d._id, {
          name: d.disease.name,
          specialty: specialtyName,
        })
      }
      whileHover={{ x: -12 }}
      transition={{
        x: { type: "tween", duration: 0.3, ease: EASINGS.easeOutBack },
      }}
      className={clsx(styles.card, "group", "cursor-pointer", "text-left")}
      style={{
        "--g1": colors.g1,
        "--g2": colors.g2,
        "--g3": colors.g3,
        borderRadius: "9999px",
      }}
    >
      <div className={styles.iconContainer}>
        <div className={styles.icon}>
          <SpecialtyIcon specialty={specialtyName} className="h-full w-full" />
        </div>
      </div>

      <div className={styles.textContainer}>
        {isOpen ? (
          title
        ) : (
          <ViewTransition
            name={diseaseTitleTransitionName(d._id)}
            share="disease-title"
            default="none"
          >
            {title}
          </ViewTransition>
        )}
        <p className={styles.subtitle}>{specialtyName}</p>
      </div>

      <div className={styles.tail}>{matchScore}%</div>
      <LinkPendingBar />
    </MotionLink>
  );

  return (
    <motion.div
      ref={inViewRef}
      variants={cardVariants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      transition={{
        delay: i * 0.03, // Stagger effect
        duration: DURATIONS.normal,
        ease: EASINGS.outSwift,
      }}
      className="w-full px-0 py-2"
      style={{ visibility: isOpen ? "hidden" : undefined }}
    >
      {isOpen ? (
        card
      ) : (
        <ViewTransition
          name={diseaseCardTransitionName(d._id)}
          share="disease-card"
          default="none"
        >
          {card}
        </ViewTransition>
      )}
    </motion.div>
  );
}
