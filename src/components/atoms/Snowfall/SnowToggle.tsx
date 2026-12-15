"use client";

import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./Snowfall.module.css";

const Snowfall = lazy(() => import("./Snowfall"));

const storageKey = "amber-snow";

// The snow is decoration. If its chunk fails to load, it quietly stays away
// instead of taking the whole page down with it.
class SnowBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        return this.state.failed ? null : this.props.children;
    }
}

// Navbar switch for the seasonal snow. The snow itself is portalled into
// the body, because the bar's backdrop filter would trap a fixed canvas.
export default function SnowToggle() {
    const [mounted, setMounted] = useState(false);
    const [enabled, setEnabled] = useState(true);

    useEffect(() => {
        try {
            if (localStorage.getItem(storageKey) === "off") setEnabled(false);
        } catch {}
        setMounted(true);
    }, []);

    function toggle() {
        const next = !enabled;
        setEnabled(next);
        try {
            localStorage.setItem(storageKey, next ? "on" : "off");
        } catch {}
    }

    const label = enabled ? "Turn off snow" : "Turn on snow";

    return (
        <>
            <button className={styles.toggle} type="button" onClick={toggle} aria-pressed={enabled} aria-label={label} title={label}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
                    <path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2M4 10.2l3-.5-1-3M20 13.8l-3 .5 1 3M4 13.8l3 .5-1 3M20 10.2l-3-.5 1-3" />
                    {!enabled && <path className={styles.slash} d="M3 3l18 18" />}
                </svg>
            </button>
            {mounted && enabled && createPortal(
                <SnowBoundary>
                    <Suspense fallback={null}>
                        <Snowfall />
                    </Suspense>
                </SnowBoundary>,
                document.body,
            )}
        </>
    );
}
