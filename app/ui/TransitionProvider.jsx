'use client';

import { TransitionRouter, useTransitionState } from 'next-transition-router';
import { usePathname } from 'next/navigation';
import {
    createContext,
    use,
    useCallback,
    useContext,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';

// Safety net: never hold a navigation longer than this waiting on exit animations
const MAX_EXIT_MS = 1500;
// Only show the loading indicator if the next page is still not ready after this
const LOADER_DELAY_MS = 150;

const ExitRegistryContext = createContext(() => () => {});

/**
 * Page transition flow:
 * 1. Click → stage becomes 'leaving' and the navigation starts IMMEDIATELY,
 *    so the next page is fetched while the exit animations play.
 * 2. Components registered via `usePageExit` report when their exit is done.
 * 3. <ExitGate> suspends the incoming route render until every exit has finished.
 *    Because router.push runs inside a React transition, React keeps the old page
 *    on screen meanwhile — the swap happens at max(exit finished, page ready).
 */
export function TransitionProvider({ children }) {
    // { from, tasks: Set<Promise>, promise } for the navigation in flight.
    // State drives <ExitGate> renders; the ref is for registrations and timers.
    const [activeSession, setActiveSession] = useState(null);
    const sessionRef = useRef(null);
    const [isWaiting, setIsWaiting] = useState(false);

    const register = useCallback(() => {
        const session = sessionRef.current;
        if (!session) return () => {};
        let done;
        session.tasks.add(new Promise((resolve) => (done = resolve)));
        return () => done();
    }, []);

    const leave = useCallback((next, from, to) => {
        // Detail pages are handled by in-page layout animations
        if (to && /^\/diseases\/[a-f0-9]{24}$/.test(to)) {
            next();
            return;
        }

        const session = { from, tasks: new Set(), promise: null };
        let resolveExit;
        session.promise = new Promise((resolve) => (resolveExit = resolve));
        const finishExit = () => {
            // Mark as fulfilled so `use()` reads it synchronously on re-render
            session.promise.status = 'fulfilled';
            resolveExit();
        };
        sessionRef.current = session;
        setActiveSession(session);

        let loaderTimer;
        const showLoaderLater = () => {
            clearTimeout(loaderTimer);
            loaderTimer = setTimeout(() => {
                if (sessionRef.current === session) setIsWaiting(true);
            }, LOADER_DELAY_MS);
        };
        // Started right away (not in rAF/animation callbacks) so it also fires in background tabs
        const capTimer = setTimeout(() => {
            finishExit();
            showLoaderLater();
        }, MAX_EXIT_MS);
        // The 'leaving' re-render (and its layout effects) flushes before this macrotask,
        // so every exiting component has registered by now
        setTimeout(() => {
            Promise.all(session.tasks).then(() => {
                clearTimeout(capTimer);
                finishExit();
                showLoaderLater();
            });
        }, 0);

        next();

        // Called by next-transition-router once the new page has committed
        return () => {
            clearTimeout(capTimer);
            clearTimeout(loaderTimer);
            finishExit();
            if (sessionRef.current === session) sessionRef.current = null;
            setActiveSession((current) => (current === session ? null : current));
            setIsWaiting(false);
        };
    }, []);

    return (
        <TransitionRouter auto={true} leave={leave}>
            <ExitRegistryContext.Provider value={register}>
                <ExitGate session={activeSession} />
                {isWaiting && <NavigationLoader />}
                {children}
            </ExitRegistryContext.Provider>
        </TransitionRouter>
    );
}

function ExitGate({ session }) {
    const pathname = usePathname();
    // Only the incoming route render (new pathname) waits; the old page keeps rendering normally
    if (session && session.from !== pathname) use(session.promise);
    return null;
}

function NavigationLoader() {
    return (
        <div
            role="progressbar"
            aria-label="Chargement de la page"
            className="pointer-events-none fixed left-0 right-0 top-0 z-[100] h-[3px] overflow-hidden"
        >
            <div className="h-full w-1/3 animate-[nav-loader_1s_ease-in-out_infinite] rounded-full bg-[var(--nav-brand-color)]" />
        </div>
    );
}

/**
 * Registers an exit animation for the current page transition.
 * Call `onExitComplete` when the exit animation finishes (e.g. from framer-motion's
 * `onAnimationComplete` or AnimatePresence's `onExitComplete`).
 * Unmounting also counts as complete, so a missed callback can't block navigation.
 *
 * @param {boolean} enabled - set to false to skip the exit for this component
 */
export function usePageExit(enabled = true) {
    const { stage } = useTransitionState();
    const register = useContext(ExitRegistryContext);
    const isLeaving = enabled && stage === 'leaving';
    const doneRef = useRef(null);

    useLayoutEffect(() => {
        if (!isLeaving) return;
        doneRef.current = register();
        return () => {
            doneRef.current?.();
            doneRef.current = null;
        };
    }, [isLeaving, register]);

    const onExitComplete = useCallback(() => {
        doneRef.current?.();
        doneRef.current = null;
    }, []);

    return { isLeaving, onExitComplete };
}
