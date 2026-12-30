"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ViewTransition } from "react";
import clsx from "clsx";
import styles from "./DiseaseCard.module.css";
import SpecialtyIcon from "../SpecialtyIcon";
import Rx from "../icons/Rx";
import LinkPendingBar from "../LinkPendingBar";
import { getSpecialtyColors } from "@/app/libs/specialties";
import { getSpecialtyName } from "@/app/libs/specialtyName";
import { rememberDiseasePreview } from "../details/diseasePreview";
import useInViewOnce from "@/app/libs/useInViewOnce";
import {
  diseaseCardTransitionName,
  diseaseTitleTransitionName,
} from "../details/DiseaseDetailView";
import { diseaseCardShare, useDetailClosing } from "../details/DetailClosing";

// Props: d = disease object, i = index for staggered animation
export default function DiseaseCard({ d, i }) {
  const [inViewRef, isInView] = useInViewOnce();
  const stagger = Math.min(i ?? 0, 5);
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
  const { closingId } = useDetailClosing();
  const isOpen = pathname === detailPath && closingId !== d._id;

  const title = <h2 className={styles.title}>{d.disease.name}</h2>;

  const card = (
    <Link
      href={href}
      scroll={false}
      onClick={() =>
        rememberDiseasePreview(d._id, {
          name: d.disease.name,
          specialty: specialtyName,
        })
      }
      className={clsx(
        styles.card,
        "group",
        "cursor-pointer",
        "text-left",
        "vt-diseases-card",
      )}
      style={{
        "--g1": colors.g1,
        "--g2": colors.g2,
        "--g3": colors.g3,
        "--vt-name": diseaseCardTransitionName(d._id),
        "--vt-class": `diseases-card-in-${stagger}`,
        borderRadius: "9999px",
      }}
    >
      <div
        className={clsx(styles.iconContainer, "vt-diseases-card-icon")}
        style={{
          "--vt-name": `${diseaseCardTransitionName(d._id)}-icon`,
          "--vt-class": `diseases-card-icon-in-${stagger}`,
        }}
      >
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

      <div
        className={clsx(styles.tail, "vt-diseases-card-tail")}
        style={{
          "--vt-name": `${diseaseCardTransitionName(d._id)}-tail`,
          "--vt-class": `diseases-card-tail diseases-card-tail-in-${stagger}`,
        }}
      >
        <span
          className="vt-diseases-card-pct flex items-baseline gap-1"
          title="Nombre de médicaments"
          style={{
            "--vt-name": `${diseaseCardTransitionName(d._id)}-pct`,
            "--vt-class": `diseases-card-pct-in-${stagger}`,
          }}
        >
          {/* viewBox cropped to the glyph, so the bottle's base sits on the number's baseline */}
          <Rx aria-hidden="true" viewBox="36 28 184 208" className="h-[23px] w-[20px]" />
          {d.medCount}
          <span className="sr-only">médicaments</span>
        </span>
      </div>
      <LinkPendingBar />
    </Link>
  );

  return (
    <div
      ref={inViewRef}
      data-inview={isInView}
      className={clsx("w-full px-0 py-0 lg:py-2", styles.reveal)}
      style={{
        visibility: isOpen ? "hidden" : undefined,
        // Capped: the index keeps growing with infinite scroll, so an uncapped stagger delay
        // would leave late cards invisible for seconds.
        "--reveal-delay": `${Math.min(i, 8) * 0.03}s`,
      }}
    >
      {isOpen ? (
        card
      ) : (
        <ViewTransition
          name={diseaseCardTransitionName(d._id)}
          share={diseaseCardShare}
          default="none"
        >
          {card}
        </ViewTransition>
      )}
    </div>
  );
}
