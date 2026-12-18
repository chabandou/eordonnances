import { ViewTransition } from "react";

/**
 * Home decorative shapes.
 * Settled state is CSS (.home-shape), both directions are view transitions
 * (.home-bg-* in globals.css). No mount animation: the browser snapshots
 * this page at commit time, so anything animating on mount would be captured mid-flight and
 * then jump when the transition hands over to the live DOM.
 */
export default function HomeBackground() {
  return (
    <>
      <ViewTransition
        name="home-bg-back"
        default="none"
        enter="home-bg-back-in"
        exit="home-bg-back-out"
      >
        <div className="background home-shape home-shape--back" />
      </ViewTransition>
      <ViewTransition
        name="home-bg-front"
        default="none"
        enter="home-bg-front-in"
        exit="home-bg-front-out"
      >
        <div className="background home-shape home-shape--front" />
      </ViewTransition>
    </>
  );
}
