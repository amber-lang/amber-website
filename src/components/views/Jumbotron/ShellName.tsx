"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./Jumbotron.module.css";

// Shells amber compiles to. The name rolls like a counter: the old word turns
// up and away while the new one comes in from below. Each word stays one run
// of text, so the font keeps its own spacing between the letters.
const shells = ["bash", "zsh", "ksh"];

export default function ShellName() {
    const [index, setIndex] = useState(0);
    const [width, setWidth] = useState<string>();
    const incoming = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        // Rolls only while motion is allowed, and stops or restarts as soon
        // as the visitor changes the setting.
        const query = matchMedia("(prefers-reduced-motion: reduce)");
        let timer: number | undefined;
        const sync = () => {
            window.clearInterval(timer);
            timer = query.matches ? undefined : window.setInterval(() => setIndex(index => index + 1), 2800);
        };
        sync();
        query.addEventListener("change", sync);
        return () => {
            query.removeEventListener("change", sync);
            window.clearInterval(timer);
        };
    }, []);

    // The wheel eases to the width of the new word instead of jumping. It is
    // kept in em, so it holds when the heading resizes with the window.
    useLayoutEffect(() => {
        const measure = () => {
            const word = incoming.current;
            if (!word) return;
            const size = parseFloat(getComputedStyle(word).fontSize);
            setWidth(`${word.getBoundingClientRect().width / size}em`);
        };
        measure();
        document.fonts?.ready.then(measure);
    }, [index]);

    const current = shells[index % shells.length];
    const previous = index ? shells[(index - 1) % shells.length] : null;

    return (
        <>
            <span className={styles.shell} style={{ width }} aria-hidden="true">
                {previous && <span className={`${styles.letter} ${styles.out}`} key={`out-${index}`}>{previous}</span>}
                <span className={`${styles.letter} ${previous ? styles.in : ""}`} key={`in-${index}`} ref={incoming}>{current}</span>
            </span>
            <span className={styles.hidden}>bash, zsh or ksh</span>
        </>
    );
}
