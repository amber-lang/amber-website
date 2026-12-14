"use client";

import { useEffect, useState } from "react";
import styles from "./CopyButton.module.css";

type Props = {
    text: string;
    label: string;
    onCopy?: () => void;
};

export default function CopyButton({ text, label, onCopy }: Props) {
    const [status, setStatus] = useState("");

    useEffect(() => {
        if (!status) return;
        const timer = setTimeout(() => setStatus(""), 2000);
        return () => clearTimeout(timer);
    }, [status]);

    async function copy() {
        try {
            await navigator.clipboard.writeText(text);
            setStatus("Copied!");
            onCopy?.();
        } catch {
            setStatus("Copy failed");
        }
    }

    return (
        <button type="button" className={styles.copy} aria-label={label} title={label} onClick={copy}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="8" y="8" width="13" height="13" rx="2.5" />
                <path d="M15.5 5V4.5a2 2 0 0 0-2-2h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2H5" />
            </svg>
            <span role="status">{status}</span>
        </button>
    );
}
