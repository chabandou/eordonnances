import { ViewTransition } from "react";

/**
 * Home decorative shapes.
 * Settled state is CSS (.home-shape), both directions are view transitions
 * (.home-bg-enter / .home-bg-exit in globals.css). No mount animation: the browser snapshots
 * this page at commit time, so anything animating on mount would be captured mid-flight and
 * then jump when the transition hands over to the live DOM.
 */
export default function HomeBackground() {
  return (
    <>
      <ViewTransition default="none" enter="home-bg-enter" exit="home-bg-exit">
        <div className="background home-shape home-shape--back" />
      </ViewTransition>
      <ViewTransition default="none" enter="home-bg-enter" exit="home-bg-exit">
        <div className="background home-shape home-shape--front" />
      </ViewTransition>
    </>
  );
}
