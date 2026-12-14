"use client";

import { useEffect, useState } from "react";
import styles from "./Jumbotron.module.css";

// Shells amber compiles to. The name rolls like a counter: every letter
// column turns on its own, a little after the previous one.
const shells = ["bash", "zsh", "ksh"];
const columns = Math.max(...shells.map(shell => shell.length));
const letters = (shell: string) => Array.from({ length: columns }, (_, i) => shell[i] ?? " ");

export default function ShellName() {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timer = window.setInterval(() => setIndex(index => index + 1), 2800);
        return () => window.clearInterval(timer);
    }, []);

    const current = letters(shells[index % shells.length]);
    const previous = index ? letters(shells[(index - 1) % shells.length]) : current;
    let delay = 0;

    return (
        <>
            <span className={styles.shell} aria-hidden="true">
                {current.map((char, i) => {
                    if (char === previous[i]) {
                        return <span className={styles.column} key={i}><span className={styles.letter}>{char}</span></span>;
                    }
                    const style = { animationDelay: `${delay++ * 70}ms` };
                    return (
                        <span className={styles.column} key={i}>
                            <span className={`${styles.letter} ${styles.out}`} key={`out-${index}`} style={style}>{previous[i]}</span>
                            <span className={`${styles.letter} ${styles.in}`} key={`in-${index}`} style={style}>{char}</span>
                        </span>
                    );
                })}
            </span>
            <span className={styles.hidden}>bash, zsh or ksh</span>
        </>
    );
}
