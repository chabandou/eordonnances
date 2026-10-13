'use client';

import { motion } from "framer-motion";
import { ViewTransition } from "react";
import { EASINGS, DURATIONS } from "@/app/libs/easings";

// Static variants defined outside component to prevent recreation
const backShapeVariants = {
    initial: {
        x: 300,
        y: 300,
        rotate: 55,
        scaleY: 2,
        clipPath: 'polygon(20% 5%, 100% 0, 100% 100%, 5% 95%)',
    },
    animate: {
        x: 0,
        y: 0,
        rotate: 15,
        scaleY: 1.5,
        clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 0 100%)',
        transition: {
            duration: DURATIONS.backgroundMorph,
            ease: EASINGS.easeOutExpo,
        }
    },
};

const frontShapeVariants = {
    initial: {
        x: 300,
        y: 300,
        rotate: 55,
        scaleY: 2,
        clipPath: 'polygon(30% 0, 95% 5%, 100% 100%, 0 95%)',
    },
    animate: {
        x: 0,
        y: 0,
        rotate: 15,
        scaleY: 1.5,
        clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 0 100%)',
        transition: {
            duration: DURATIONS.backgroundMorph,
            ease: EASINGS.easeOutExpo,
            delay: 0.2,
        }
    },
};

export default function HomeBackground() {
    // Entrance is framer-motion (initial -> animate); leaving the page is a view transition
    // (.home-bg-exit in globals.css), one per shape so each slides away on its own.
    return (
        <>
            <ViewTransition default="none" exit="home-bg-exit">
                <motion.div
                    className="background origin-left"
                    style={{
                        height: '300%',
                        width: '55%',
                        right: '10%',
                        backgroundColor: 'var(--shape-bg-1)',
                        pointerEvents: 'none',
                    }}
                    variants={backShapeVariants}
                    initial="initial"
                    animate="animate"
                />
            </ViewTransition>
            <ViewTransition default="none" exit="home-bg-exit">
                <motion.div
                    className="background origin-left"
                    style={{
                        height: '300%',
                        width: '55%',
                        right: '0%',
                        backgroundColor: 'var(--shape-bg-2)',
                        pointerEvents: 'none',
                    }}
                    variants={frontShapeVariants}
                    initial="initial"
                    animate="animate"
                />
            </ViewTransition>
        </>
    );
}
