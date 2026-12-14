"use client";

import { useSyncExternalStore } from "react";
import CopyButton from "../CopyButton/CopyButton";
import styles from "./CopyInstaller.module.css";

const SNIPPET = 'bash <(curl -sL "https://github.com/amber-lang/amber/releases/latest/download/install.sh")';

function installLabel() {
    const agent = navigator.userAgent;
    if (/Windows/i.test(agent)) return "Install on WSL";
    if (/Macintosh/i.test(agent)) return "Install on macOS";
    if (/Linux/i.test(agent) && !/Android/i.test(agent)) return "Install on Linux";
    return "Install Amber";
}

// The platform is stable for the lifetime of the page.
const subscribe = () => () => {};

export default function CopyInstaller() {
    const label = useSyncExternalStore(subscribe, installLabel, () => "Install Amber");

    return (
        <div className={styles.container}>
            <details>
                <summary title="Show install command">
                    <span aria-hidden="true">&gt;_</span>
                    {label}
                    <svg width="15" height="15" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" fill="none" aria-hidden="true">
                        <path d="m3 6 5 5 5-5" />
                    </svg>
                </summary>
                <code>{SNIPPET}</code>
            </details>
            <CopyButton
                text={SNIPPET}
                label="Copy install command"
                onCopy={() => { void fetch("/api/visit?name=download", { cache: "no-store" }); }}
            />
        </div>
    );
}
