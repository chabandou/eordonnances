"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import ScrollAnimatedCard from "./ScrollAnimatedCard";
import Lungs from "@/app/ui/icons/Lungs";
import Brain from "@/app/ui/icons/Brain";
import Skin from "@/app/ui/icons/Skin";
import Ambulance from "@/app/ui/icons/Ambulance";
import Stomach from "@/app/ui/icons/Stomach";
import Heart from "@/app/ui/icons/Heart";
import Uterus from "@/app/ui/icons/Uterus";
import Throat from "@/app/ui/icons/Throat";
import Bladder from "@/app/ui/icons/Bladder";

import Card from "./Card";
import styles from "./SpecialtyCards.module.css";
import clsx from "clsx";

import { getSpecialtyColors } from "@/app/libs/specialties";
import LinkPendingBar from "./LinkPendingBar";

// ... specialties array remains same
const specialties = [
  { name: "Dermatologie", icon: <Skin className={styles.icon} /> },
  { name: "Cardiologie", icon: <Heart className={styles.icon} /> },
  {
    name: "Gastro-entérologie",
    shortName: "Gastro",
    icon: <Stomach className={styles.icon} />,
  },
  { name: "Urologie", icon: <Bladder className={styles.icon} /> },
  { name: "Neurologie", icon: <Brain className={styles.icon} /> },
  {
    name: "Gynécologie",
    icon: <Uterus className={styles.icon} />,
    href: "Gynéco-Obstétrique",
  },
  { name: "Pneumologie", icon: <Lungs className={styles.icon} /> },
  {
    name: "ORL",
    icon: <Throat className={styles.icon} />,
    href: "Oto-rhino-laryngologie",
  },
  { name: "Urgences", icon: <Ambulance className={styles.icon} /> },
];

export default function SpecialtyCards() {
  const router = useRouter();

  return (
    <>
      <h1 className="mx-2 text-[40px] font-extrabold leading-none tracking-[-0.045em] text-left text-[#0a2e2a] dark:text-white lg:hidden uppercase">
        Spécialités
      </h1>
      <div className={styles.container}>
        {specialties.map((s, index) => {
          const colors = getSpecialtyColors(s.href || s.name);
          const bg = colors.g1;
          const targetHref = `/diseases?specialty=${s.href || s.name}`;
          // Design stacks the stagger up to 4 so late circles don't wait seconds.
          const stagger = Math.min(index, 4);
          // Route enter/exit are static view transitions (gated in globals.css); the
          // icon only gets a view-transition-name when this page is the destination.
          const specStyle = {
            "--vt-name": `home-spec-${index}`,
            "--vt-class": `home-spec-in-${stagger}`,
            "--spec-stagger": stagger,
          };
          const iconStyle = {
            "--vt-name": `home-spec-icon-${index}`,
            "--vt-class": `home-icon-in-${stagger}`,
          };
          const labelStyle = {
            "--vt-name": `home-spec-label-${index}`,
            "--vt-class": `home-label-in-${stagger}`,
            "--spec-stagger": stagger,
          };

          return (
            <ScrollAnimatedCard
              key={s.name}
              className={styles.wrapper} // Wrapper gets the scroll ref logic if possible, or we wrap internal
              render={({ isCenterFocus }) => (
                <Link
                  href={targetHref}
                  className={styles.link}
                  aria-label={s.name}
                  style={{ "--specialty-bg": bg }}
                  onMouseEnter={() => router.prefetch(targetHref)}
                >
                  <Card
                    glow={true}
                    specialty={false} // We handle custom coloring via border
                    isCenterFocus={isCenterFocus}
                    className={clsx(
                      styles.specialtyCard,
                      "vt-home-spec",
                    )}
                    style={specStyle}
                    // We don't pass style bg here to avoid overriding internal card bg to white
                  >
                    <div
                      className={clsx(
                        styles.iconContainer,
                        "vt-home-icon",
                      )}
                      style={iconStyle}
                    >
                      {s.icon}
                    </div>
                  </Card>
                  <span
                    className={clsx(
                      styles.text,
                      isCenterFocus && styles.visible,
                      "vt-home-label",
                    )}
                    style={labelStyle}
                  >
                    {s.shortName ? (
                      <>
                        <span className="lg:hidden">{s.shortName}</span>
                        <span className="hidden lg:inline">{s.name}</span>
                      </>
                    ) : (
                      s.name
                    )}
                  </span>
                  <LinkPendingBar />
                </Link>
              )}
            />
          );
        })}
      </div>
    </>
  );
}
