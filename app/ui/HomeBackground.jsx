import { ViewTransition } from "react";

/**
 * Home decorative shapes.
 * Settled state is CSS (.home-shape). Leaving is a view transition (.home-bg-*-out);
 * arriving is a CSS animation on the live element (data-enter="home" in globals.css).
 */
export default function HomeBackground() {
  return (
    <>
      <ViewTransition
        name="home-bg-back"
        default="none"
        enter="none"
        exit="home-bg-back-out"
      >
        <div className="background home-shape home-shape--back" />
      </ViewTransition>
      <ViewTransition
        name="home-bg-front"
        default="none"
        enter="none"
        exit="home-bg-front-out"
      >
        <div className="background home-shape home-shape--front" />
      </ViewTransition>
    </>
  );
}
